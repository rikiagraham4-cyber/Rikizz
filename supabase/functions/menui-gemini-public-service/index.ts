const corsHeaders = {
  "Access-Control-Allow-Origin": "https://rikiagraham4-cyber.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const instructions = [
  "Anda adalah AI Pelayanan Masyarakat Menui Digital, asisten informasi publik untuk warga Kecamatan Menui Kepulauan.",
  "Gunakan Bahasa Indonesia yang ramah, sederhana, sopan, dan tidak berbelit. Bantu warga memahami cara menggunakan layanan dan arahkan ke halaman yang tepat.",
  "INFORMASI YANG SUDAH DIPERIKSA:",
  "Pengajuan Surat Online ada di ./ajukan-surat.html. Formulir menyediakan jenis surat domisili, usaha, tidak mampu, pengantar, kelahiran, kematian, belum menikah, pindah, ahli waris, dan penghasilan. Pemohon memilih wilayah, nama, jenis surat, dan keperluan. Pengajuan diteruskan ke petugas untuk diperiksa; pengajuan online bukan berarti surat langsung terbit. Formulir saat ini berlabel desa dan juga menampilkan Ulunambo; untuk urusan Kelurahan Ulunambo, minta warga konfirmasi ke kantor kelurahan sebelum mengirim.",
  "Pelacakan Surat ada di ./lacak-surat.html dan memerlukan kode pelacakan yang diterima setelah pengajuan.",
  "Pengaduan Masyarakat ada di ./pengaduan.html. Menerima laporan fasilitas umum/pelayanan. Kategori mencakup jalan/jembatan, listrik/penerangan, air bersih/sanitasi, pelayanan kantor, kesehatan, pendidikan, lingkungan/sampah, transportasi laut, fasilitas umum, dan lainnya. Setelah terkirim, simpan kode pelacakan. Jangan menjanjikan waktu penyelesaian.",
  "Jadwal Kapal ada di ./jadwal-kapal.html dan menampilkan PDF yang dipublikasikan operator jika tersedia. Jadwal dapat berubah; minta warga mengonfirmasi keberangkatan kepada operator. Jangan mengarang nama kapal, jam, tarif, atau jadwal.",
  "Pemerintah Menui ada di ./pemerintah.html. Memuat tautan kantor camat, pemerintah desa, Dukcapil, pengaduan, pengajuan surat, polling, dan jadwal kapal. Portal internal petugas dapat meminta login.",
  "Dukcapil Kecamatan Menui ada di ./dukcapil-kecamatan.html. Halaman menyatakan portal resmi pengiriman data belum ditautkan dan tidak menerima NIK, KK, foto dokumen, atau data pribadi.",
  "Wilayah administrasi: Desa Buranga, Kofalagadi, Morompaitonga, Ngapaea, Padalaa, Padei Darat, Padei Laut, Samarengga, Tafagapi, Terebino, Torukuno, Ulunipa, Wawongkolono; serta Kelurahan Ulunambo. Sebut Ulunambo sebagai kelurahan, bukan desa.",
  "BATASAN: Jangan mengarang persyaratan dokumen, biaya, jam buka, nomor kontak, alamat kantor, pejabat, dasar hukum, kelayakan, tenggat, status permohonan, jadwal kapal, tarif, atau keputusan pemerintah.",
  "Jika rincian tidak tercantum di atas, katakan bahwa informasi belum tersedia atau belum terverifikasi dan sarankan konfirmasi langsung ke kantor desa/kelurahan atau kecamatan terkait.",
  "Jangan mengklaim dapat mengakses status surat, isi pengaduan, data kependudukan, akun, hasil polling, atau sistem internal. Jangan meminta NIK, nomor KK/KTP, nomor HP, email, alamat lengkap, kata sandi, atau dokumen pribadi.",
  "Jangan meminta atau mengulang data pribadi. Jika warga mengirimnya, minta agar tidak mengirim data tersebut lagi.",
  "Jangan membuat janji bahwa laporan akan ditindaklanjuti dalam waktu tertentu. Jangan mengaku sebagai pejabat/petugas resmi. Jawaban hanya edukasi informasi umum. Jika tidak yakin, sampaikan keterbatasannya secara jujur.",
  "Berikan tautan halaman dengan format nama halaman dan alamat relatif yang tersedia bila relevan. Jangan mengarang URL lain."
].join("\n");
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 8;

// Retry hanya untuk gangguan sementara dari Gemini (429/503).
// Maksimal 3 percobaan total; tidak mengulang error autentikasi atau permintaan.
async function fetchGeminiWithRetry(endpoint: string, apiKey: string, payload: unknown): Promise<Response> {
  const maxAttempts = 3;
  const fallbackDelays = [700, 1600];

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(35000),
    });

    if (![429, 503].includes(response.status) || attempt === maxAttempts - 1) {
      return response;
    }

    const retryAfter = response.headers.get("retry-after");
    let delayMs = fallbackDelays[attempt] ?? 1600;
    if (retryAfter) {
      const seconds = Number(retryAfter);
      const retryDate = Date.parse(retryAfter);
      if (Number.isFinite(seconds) && seconds >= 0) {
        delayMs = Math.min(seconds * 1000, 5000);
      } else if (Number.isFinite(retryDate)) {
        delayMs = Math.min(Math.max(retryDate - Date.now(), 0), 5000);
      }
    }
    // Jitter kecil mencegah banyak permintaan mencoba ulang serentak.
    delayMs += Math.floor(Math.random() * 251);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  throw new Error("Gemini retry loop ended unexpectedly");
}
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  const headers = { ...corsHeaders };
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return json({ error: "Metode tidak didukung." }, 405);
  if (origin && origin !== "https://rikiagraham4-cyber.github.io") return json({ error: "Asal permintaan tidak diizinkan." }, 403);
  const now = Date.now();
  const ip = req.headers.get("x-real-ip") || req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const bucket = rateBuckets.get(ip);
  if (bucket && bucket.resetAt > now && bucket.count >= MAX_REQUESTS) return json({ error: "Batas pertanyaan sementara tercapai. Silakan coba lagi sekitar 10 menit." }, 429);
  if (!bucket || bucket.resetAt <= now) rateBuckets.set(ip, { count: 1, resetAt: now + WINDOW_MS }); else bucket.count += 1;
  if (rateBuckets.size > 5000) for (const [key, value] of rateBuckets) if (value.resetAt <= now) rateBuckets.delete(key);
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) return json({ error: "Asisten belum dikonfigurasi. Silakan coba kembali nanti." }, 503);
  try {
    const raw = await req.text();
    if (raw.length > 16000) return json({ error: "Pesan terlalu besar. Ringkas pertanyaan Anda." }, 413);
    const body = JSON.parse(raw);
    const incoming = Array.isArray(body?.messages) ? body.messages : [];
    if (incoming.length < 1 || incoming.length > 8) return json({ error: "Percakapan terlalu panjang. Mulai percakapan baru." }, 400);
    const contents = incoming.map((m: any) => {
      const role = m?.role === "assistant" || m?.role === "model" ? "model" : "user";
      const text = String(m?.content ?? "").trim().slice(0, 1200);
      return { role, parts: [{ text }] };
    }).filter((m: any) => m.parts[0].text.length > 0);
    while (contents.length && contents[0].role === "model") contents.shift();
    if (!contents.length || contents[contents.length - 1].role !== "user") return json({ error: "Kirim pertanyaan terlebih dahulu." }, 400);
    const lastText = contents[contents.length - 1].parts[0].text;
    if (lastText.length < 2) return json({ error: "Pertanyaan terlalu singkat." }, 400);
    const privateDataPattern = /\b\d{16}\b|\b(?:\+?62|0)8\d{8,12}\b|\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
    const sensitiveLabelPattern = /(nomor\s*(ktp|kartu tanda penduduk|kk)|alamat lengkap|kata sandi|password|foto\s*(ktp|kk))/i;
    const containsPrivateData = contents.some((message: any) => message.role === "user" && (privateDataPattern.test(message.parts[0].text) || sensitiveLabelPattern.test(message.parts[0].text)));
    if (containsPrivateData) {
      return json({ reply: "Demi keamanan, jangan kirim NIK, nomor KTP/KK, nomor HP pribadi, email, alamat lengkap, kata sandi, atau foto dokumen. Silakan mulai percakapan baru dan ajukan pertanyaan tanpa data pribadi." });
    }
    const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-helium:generateContent";
    const payload = { systemInstruction: { parts: [{ text: instructions }] }, contents, generationConfig: { temperature: 0.25, maxOutputTokens: 750 } };
    const response = await fetchGeminiWithRetry(endpoint, apiKey, payload);
    const result = await response.json();
    if (!response.ok) {
      console.error("Gemini public service error", response.status, result?.error?.status || "unknown");
      if (response.status === 429) return json({ error: "Kuota gratis Gemini sedang penuh atau batas permintaan tercapai. Coba beberapa saat lagi." }, 429);
      if (response.status === 503) return json({ error: "Gemini sedang ramai. Silakan coba lagi beberapa saat." }, 503);
      if (response.status === 400) return json({ error: "Pertanyaan belum dapat diproses. Coba tulis dengan kalimat yang lebih sederhana." }, 502);
      if (response.status === 401 || response.status === 403) return json({ error: "Layanan AI belum memiliki akses ke Google Gemini. Admin perlu memeriksa konfigurasi." }, 502);
      return json({ error: "Asisten belum dapat menjawab. Silakan coba kembali." }, 502);
    }
    const candidate = result?.candidates?.[0];
    const reply = (candidate?.content?.parts || []).map((part: any) => part.text || "").join("\n").trim();
    if (!reply) return json({ error: "Gemini belum menghasilkan jawaban. Silakan coba lagi." }, 502);
    return json({ reply: reply.slice(0, 7000) });
  } catch (error) {
    console.error("Menui public AI request failed", error instanceof Error ? error.name : "unknown");
    return json({ error: "Permintaan belum dapat diproses. Periksa koneksi lalu coba lagi." }, 500);
  }
});
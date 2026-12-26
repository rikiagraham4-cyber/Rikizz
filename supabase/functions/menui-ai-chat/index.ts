import { containsSensitiveContent, normalizeChatMessages, MAX_MESSAGES } from "./privacy.mjs";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const MAX_REQUEST_BYTES = 20 * 1024;
const PRIVACY_REPLY = "Demi keamanan, jangan kirim NIK, nomor KTP/KK, kata sandi, PIN, OTP, nomor HP, atau alamat lengkap melalui chat. Hapus informasi pribadi dari percakapan dan ajukan pertanyaan tanpa data tersebut.";

const instructions = `Anda adalah Asisten IA Menui untuk website Suara Menui Kepulauan.
Jawab dalam Bahasa Indonesia yang ramah, jelas, ringkas, dan netral.
Bantu pengunjung memahami cara mengisi polling, pilihan Setuju/Tidak Setuju/Netral, persetujuan, privasi, serta gambaran umum survei seismik 3D.
Polling ini bersifat terbuka dan sukarela, bukan survei sampel acak, bukan referendum resmi, dan hasilnya tidak otomatis mewakili seluruh penduduk Menui Kepulauan.
Jangan mengarahkan orang untuk memilih pilihan tertentu. Jelaskan bahwa pengunjung harus memilih sesuai pendapat sendiri.
Jangan meminta, mengulang, atau memproses NIK, nomor KTP, foto KTP/KK, alamat lengkap, kata sandi, atau data sensitif. Jika pengguna mengirim data tersebut, minta mereka menghapusnya dan jangan ulangi.
Jangan mengarang fakta teknis, dampak lingkungan, keputusan pemerintah, atau jadwal survei. Bedakan informasi umum dari fakta yang perlu diverifikasi kepada pihak berwenang.
Jangan mengklaim chatbot dapat melihat atau mengubah suara polling, data admin, atau identitas responden.
Jika tidak yakin, katakan terus terang dan arahkan pengguna meminta keterangan resmi dari pihak terkait.`;

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
});

async function readJsonLimited(req) {
  const declaredLength = Number(req.headers.get("content-length") || "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
    throw new RangeError("BODY_TOO_LARGE");
  }
  const reader = req.body?.getReader();
  if (!reader) throw new SyntaxError("EMPTY_BODY");

  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_REQUEST_BYTES) {
      await reader.cancel().catch(() => {});
      throw new RangeError("BODY_TOO_LARGE");
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Metode tidak didukung." }, 405);

  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) return json({ error: "Asisten IA belum diaktifkan. Admin perlu mengatur secret server terlebih dahulu." }, 503);

  let body;
  try {
    body = await readJsonLimited(req);
  } catch (error) {
    const tooLarge = error instanceof RangeError || error?.message === "BODY_TOO_LARGE";
    return json({ error: tooLarge ? "Ukuran permintaan terlalu besar." : "Format permintaan tidak valid." }, tooLarge ? 413 : 400);
  }

  const incoming = Array.isArray(body?.messages) ? body.messages : [];
  if (incoming.length < 1 || incoming.length > MAX_MESSAGES) {
    return json({ error: "Percakapan terlalu panjang. Mulai percakapan baru." }, 400);
  }

  const messages = normalizeChatMessages(incoming);
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return json({ error: "Kirim pertanyaan terlebih dahulu." }, 400);
  }

  // Periksa seluruh riwayat yang akan dikirim, bukan hanya pesan terakhir.
  // Isi pesan tidak dicatat ke log dan tidak diteruskan jika terdeteksi data sensitif.
  if (messages.some((message) => containsSensitiveContent(message.content))) {
    return json({ reply: PRIVACY_REPLY }, 200);
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-5-mini",
        instructions,
        input: messages,
        max_output_tokens: 450,
        store: false,
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      console.error("OpenAI API error", response.status, result?.error?.type || "unknown");
      return json({ error: response.status === 429 ? "Layanan AI sedang sibuk. Coba beberapa saat lagi." : "Asisten IA belum dapat menjawab. Periksa konfigurasi API dan coba lagi." }, 502);
    }
    const reply = (result.output || [])
      .filter((item) => item.type === "message")
      .flatMap((item) => item.content || [])
      .filter((part) => part.type === "output_text")
      .map((part) => part.text)
      .join("\n").trim();
    return json({ reply: reply || "Maaf, saya belum bisa menyusun jawaban. Silakan coba pertanyaan lain." });
  } catch (_error) {
    return json({ error: "Permintaan belum dapat diproses. Periksa koneksi lalu coba lagi." }, 400);
  }
});

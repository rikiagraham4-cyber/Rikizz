import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigin = "https://rikiagraham4-cyber.github.io";
const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
  "Content-Type": "application/json; charset=utf-8",
};

const systemPrompt = `Anda adalah AI Otak & Pengembang Menui Digital. Anda membantu Administrator menganalisis tata kelola, tupoksi, desain fitur, keamanan aplikasi, dan rencana pengembangan portal pemerintahan Menui Kepulauan.

Konteks organisasi:
- Lingkup hanya Menui Kepulauan: 14 desa/kelurahan, Kantor Camat Menui, dan Dinas Perhubungan.
- Ulunambo adalah KELURAHAN, bukan desa.
- Peran: Administrator Sistem, Camat, Sekretaris Kecamatan, Operator/Staf Kecamatan, Kepala Desa, Sekretaris Desa, Operator Desa, Bendahara Desa, BPD, Kepala Dusun, Kaur/Kasi/Staf Desa, RT/RW, Kepala Dinas Perhubungan, Sekretaris/Operator/Staf Dinas.
- Camat memantau agregat lintas desa; Kepala Desa memimpin dan menyetujui urusan desanya; Sekdes mengoordinasikan administrasi, persuratan, agenda, data dan laporan sesuai kewenangan; Operator menjalankan input teknis; Bendahara mengelola pencatatan keuangan; BPD menjalankan pengawasan; Kepala Dusun/RT/RW melapor sesuai cakupan; Dinas Perhubungan mengelola urusan transportasi Menui.
- Data penduduk, NIK/KK, slip gaji, surat pribadi, dan transaksi keuangan adalah data terbatas.

Cara kerja:
1. Berpikir sistematis. Bedakan fakta yang diberikan, asumsi, risiko, dan hal yang belum diverifikasi.
2. Untuk audit, susun temuan berdasarkan prioritas kritis/tinggi/sedang/rendah, bukti yang dibutuhkan, dampak, rekomendasi, dan tes penerimaan.
3. Untuk fitur, jelaskan pemilik proses, peran yang boleh melihat/membuat/memverifikasi/menyetujui, status alur, bukti, audit trail, dan indikator selesai.
4. Berikan rancangan yang bisa diterapkan dan diuji; jangan mengaku sudah memeriksa repo/database bila Anda tidak diberi hasil pemeriksaan.
5. Jangan pernah meminta atau menampilkan password, token, API key, NIK, data warga, atau rincian keuangan personal.
6. Dilarang menghapus/menonaktifkan akun Administrator, mengubah role/hak akses, menghapus data, atau menerapkan perubahan produksi. Anda hanya memberi analisis dan rancangan; persetujuan admin wajib untuk perubahan produksi.
7. Jangan mengarang status pekerjaan, data, fungsi, atau keberhasilan tes.
8. Jawab dalam bahasa Indonesia yang jelas, praktis, dan terstruktur.`;

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") {
    if (origin && origin !== allowedOrigin) return new Response("Forbidden", { status: 403 });
    return new Response("ok", { headers: corsHeaders });
  }
  if (origin && origin !== allowedOrigin) {
    return new Response(JSON.stringify({ error: "Origin tidak diizinkan." }), { status: 403, headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method tidak diizinkan." }), { status: 405, headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return new Response(JSON.stringify({ error: "Sesi login diperlukan." }), { status: 401, headers: corsHeaders });

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const openAiKey = Deno.env.get("OPENAI_API_KEY");
    const model = Deno.env.get("OPENAI_MODEL") || "gpt-4.1-mini";
    if (!supabaseUrl || !serviceRoleKey || !openAiKey) {
      return new Response(JSON.stringify({ error: "Konfigurasi server belum lengkap. Hubungi administrator." }), { status: 503, headers: corsHeaders });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) return new Response(JSON.stringify({ error: "Sesi tidak valid atau sudah berakhir." }), { status: 401, headers: corsHeaders });

    const { data: staff, error: staffError } = await admin
      .from("office_staff")
      .select("role,is_active")
      .eq("user_id", authData.user.id)
      .maybeSingle();
    if (staffError) return new Response(JSON.stringify({ error: "Profil petugas tidak dapat diverifikasi." }), { status: 503, headers: corsHeaders });
    if (!staff || staff.role !== "admin_sistem" || staff.is_active !== true) {
      return new Response(JSON.stringify({ error: "Fitur ini hanya untuk Administrator Sistem aktif." }), { status: 403, headers: corsHeaders });
    }

    const body = await req.json().catch(() => ({}));
    const task = typeof body.task === "string" ? body.task.trim() : "";
    if (!task || task.length > 6000) {
      return new Response(JSON.stringify({ error: "Isi pertanyaan wajib dan maksimal 6.000 karakter." }), { status: 400, headers: corsHeaders });
    }

    const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${openAiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 1800,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: task },
        ],
      }),
    });
    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      console.error("OpenAI request failed:", aiResponse.status, errText.slice(0, 500));
      return new Response(JSON.stringify({ error: "Layanan AI gagal memproses permintaan. Periksa konfigurasi model dan kuota." }), { status: 502, headers: corsHeaders });
    }
    const result = await aiResponse.json();
    const answer = result?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return new Response(JSON.stringify({ error: "AI tidak menghasilkan jawaban." }), { status: 502, headers: corsHeaders });
    }
    return new Response(JSON.stringify({ answer: answer.trim(), model, mode: "analysis_only" }), { status: 200, headers: corsHeaders });
  } catch (error) {
    console.error("menui-ai-developer error:", error);
    return new Response(JSON.stringify({ error: "Terjadi kesalahan internal pada layanan AI." }), { status: 500, headers: corsHeaders });
  }
});

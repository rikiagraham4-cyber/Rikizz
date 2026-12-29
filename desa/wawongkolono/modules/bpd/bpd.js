/* Ruang kerja BPD Wawongkolono — kartu berisi tupoksi, alur kerja, dan hasil. */
(function (window) {
  "use strict";
  const MODULE = Object.freeze({
    id: "bpd", village: "wawongkolono", role: "bpd",
    title: "Ruang Kerja Badan Permusyawaratan Desa (BPD)",
    description: "Pusat kerja BPD Desa Wawongkolono untuk menampung aspirasi, bermusyawarah, membahas rancangan peraturan desa, mengawasi pemerintahan dan pembangunan, serta menyusun laporan kelembagaan.",
    groups: [
      { title: "1. Aspirasi dan Musyawarah Masyarakat", items: [
        { name: "Penerimaan Aspirasi dan Pengaduan", detail: "Terima masukan warga, catat pokok persoalan, kelompokkan bidangnya, dan pastikan identitas serta informasi sensitif dijaga.", route: "fieldReports", output: "Daftar aspirasi, pokok masalah, pihak yang perlu dimintai keterangan, dan status tindak lanjut.", flow: ["Warga menyampaikan aspirasi", "BPD mencatat dan memeriksa informasi", "Kelompokkan isu dan tentukan prioritas", "Bahas dalam rapat atau musyawarah", "Salurkan kepada Pemerintah Desa", "Pantau jawaban dan tindak lanjut"] },
        { name: "Musyawarah dan Penyaluran Aspirasi", detail: "Siapkan pokok pembahasan, undang pihak terkait, catat pendapat, dan rumuskan kesepakatan secara tertib.", planned: true, output: "Agenda, daftar hadir, notulen, kesepakatan, dan daftar tindak lanjut musyawarah.", flow: ["Himpun aspirasi dan isu", "Susun agenda serta bahan rapat", "Undang peserta dan pihak terkait", "Laksanakan musyawarah", "Catat pendapat dan kesepakatan", "Sampaikan hasil dan pantau tindak lanjut"] }
      ]},
      { title: "2. Pembahasan Peraturan dan Keputusan Desa", items: [
        { name: "Pembahasan Rancangan Peraturan Desa", detail: "Pelajari rancangan, telaah substansi dan dampaknya bagi warga, bahas bersama Pemerintah Desa, lalu catat masukan dan hasil pembahasan.", planned: true, output: "Catatan telaah, daftar masukan BPD, berita acara pembahasan, dan hasil kesepakatan sesuai prosedur.", flow: ["Rancangan diterima untuk dibahas", "BPD memeriksa materi dan kelengkapan", "Kaji dampak terhadap masyarakat", "Bahas bersama Pemerintah Desa", "Catat masukan dan kesepakatan", "Dokumentasikan hasil pembahasan"] }
      ]},
      { title: "3. Pengawasan Pemerintahan, Program, dan APBDes", items: [
        { name: "Pengawasan Kinerja Pemerintah Desa", detail: "Pantau penyelenggaraan pemerintahan, periksa mutu pelayanan dan pelaksanaan tugas, kumpulkan bahan klarifikasi, lalu rumuskan rekomendasi BPD. Kartu ini belum dihubungkan ke formulir pengawasan tersendiri.", planned: true, output: "Catatan pengawasan, pertanyaan atau klarifikasi, rekomendasi, dan pemantauan tindak lanjut.", flow: ["Tentukan objek pengawasan", "Kumpulkan laporan dan bukti", "Periksa kesesuaian pelaksanaan", "Minta klarifikasi bila diperlukan", "Susun catatan dan rekomendasi", "Pantau tindak lanjut"] },
        { name: "Pemantauan Program Pembangunan", detail: "Pantau rencana, lokasi, target waktu, progres, dokumentasi, dan kendala kegiatan di Desa Wawongkolono saja.", route: "programMonitor", output: "Rekap status program, temuan lapangan, kendala, dan rekomendasi pengawasan.", flow: ["Pilih program yang dipantau", "Pelajari rencana dan target", "Tinjau progres dan lokasi", "Cocokkan bukti dengan laporan", "Catat temuan atau kendala", "Sampaikan rekomendasi dan pantau"] },
        { name: "Pengawasan Pelaksanaan APBDes", detail: "Tinjau ringkasan anggaran dan realisasi untuk kepentingan pengawasan. BPD tidak melakukan pencatatan transaksi, pembayaran, atau pembukuan Bendahara.", route: "programFinance", output: "Catatan pemantauan anggaran, pertanyaan klarifikasi, dan rekomendasi pengawasan.", flow: ["Pelajari ringkasan APBDes", "Pilih program atau kegiatan", "Bandingkan anggaran dan realisasi", "Periksa bukti pendukung yang tersedia", "Catat selisih atau hal yang perlu dijelaskan", "Sampaikan hasil pengawasan"] },
        { name: "Dokumentasi dan Bukti Pengawasan", detail: "Kumpulkan rujukan dokumen, foto kegiatan, berita acara, dan bukti pendukung secara tertib tanpa mengubah dokumen sumber.", route: "programEvidence", output: "Indeks bukti, dokumentasi per kegiatan, tanggal, lokasi, dan catatan pemeriksaan.", flow: ["Tentukan kegiatan yang diperiksa", "Kumpulkan bukti yang tersedia", "Periksa tanggal dan keterkaitan bukti", "Kelompokkan menurut kegiatan", "Catat kekurangan atau temuan", "Simpan sebagai bahan laporan"] }
      ]},
      { title: "4. Evaluasi dan Administrasi Kelembagaan BPD", items: [
        { name: "Evaluasi Laporan Penyelenggaraan Pemerintahan", detail: "Pelajari laporan keterangan Kepala Desa, rangkum hal penting, susun pertanyaan atau catatan evaluasi, dan dokumentasikan hasilnya.", planned: true, output: "Ringkasan telaah, catatan evaluasi BPD, dan rekomendasi sesuai kewenangan.", flow: ["Terima dan pelajari laporan", "Periksa kelengkapan informasi", "Bandingkan dengan aspirasi dan temuan", "Bahas dalam forum BPD", "Susun catatan evaluasi", "Sampaikan hasil sesuai ketentuan"] },
        { name: "Laporan Kinerja dan Kegiatan BPD", detail: "Rekap kegiatan, rapat, aspirasi yang disalurkan, hasil pengawasan, dan tindak lanjut BPD secara berkala.", route: "reports", output: "Laporan kegiatan BPD per periode beserta lampiran dan status tindak lanjut.", flow: ["Kumpulkan catatan kegiatan", "Periksa tanggal dan bukti", "Kelompokkan menurut bidang", "Susun ringkasan hasil", "Periksa dan sahkan secara internal", "Arsipkan laporan BPD"] },
        { name: "Arsip Digital BPD", detail: "Kelola arsip surat, agenda, notulen, berita acara, keputusan, laporan, dan dokumen pengawasan sesuai hak akses.", route: "archive", output: "Arsip terindeks berdasarkan jenis dokumen, tanggal, kegiatan, dan status.", flow: ["Terima dokumen BPD", "Periksa jenis dan kelengkapan", "Beri nama dan kategori arsip", "Simpan pada folder yang sesuai", "Catat lokasi dan metadata", "Cari atau unduh sesuai hak akses"] }
      ]},
      { title: "5. Kehadiran Anggota BPD", items: [
        { name: "Absensi Anggota BPD", detail: "Catat kehadiran anggota BPD pada kegiatan atau hari kerja yang ditetapkan, serta periksa riwayat kehadiran sesuai hak akses.", route: "officeAttendance", output: "Rekap kehadiran anggota, status hadir/izin/sakit, waktu pencatatan, dan laporan periode.", flow: ["Anggota membuka menu absensi", "Pilih kegiatan atau jadwal", "Pilih status kehadiran", "Isi keterangan bila diperlukan", "Simpan catatan kehadiran", "Periksa rekap dan riwayat"] }
      ]}
    ]
  });

  function createFlow(item) {
    const wrap = document.createElement("div");
    wrap.className = "md-bpd__flow-wrap";
    const label = document.createElement("strong");
    label.className = "md-bpd__flow-label";
    label.textContent = "Flowchart alur kerja";
    const list = document.createElement("ol");
    list.className = "md-bpd__flow";
    item.flow.forEach((step, index) => {
      const li = document.createElement("li");
      li.className = "md-bpd__flow-step";
      const number = document.createElement("span");
      number.className = "md-bpd__flow-number";
      number.textContent = String(index + 1);
      const text = document.createElement("span");
      text.className = "md-bpd__flow-text";
      text.textContent = step;
      li.append(number, text);
      list.append(li);
    });
    const result = document.createElement("p");
    result.className = "md-bpd__output";
    const resultLabel = document.createElement("strong");
    resultLabel.textContent = "Hasil yang diharapkan: ";
    result.append(resultLabel, document.createTextNode(item.output));
    wrap.append(label, list, result);
    return wrap;
  }

  function mount(options) {
    const o = options || {}, root = o.root, profile = o.profile || {};
    if (!root || !root.replaceChildren) throw new Error("Root BPD tidak tersedia.");
    if (o.villageSlug !== MODULE.village || profile.scope_type !== "desa" ||
        profile.role !== MODULE.role || profile.village_id !== o.villageId) {
      root.textContent = "Akses ruang BPD tidak sesuai dengan profil desa yang terverifikasi.";
      return { destroy() { root.replaceChildren(); } };
    }
    const shell = document.createElement("section");
    shell.className = "md-bpd__shell";
    const header = document.createElement("header");
    header.className = "md-bpd__header";
    const title = document.createElement("h2");
    title.textContent = MODULE.title;
    const description = document.createElement("p");
    description.textContent = MODULE.description;
    const scope = document.createElement("span");
    scope.className = "md-bpd__scope";
    scope.textContent = "Cakupan: Desa Wawongkolono";
    header.append(title, description, scope);
    shell.append(header);

    MODULE.groups.forEach(group => {
      const section = document.createElement("section");
      section.className = "md-bpd__group";
      const heading = document.createElement("h3");
      heading.textContent = group.title;
      const grid = document.createElement("div");
      grid.className = "md-bpd__grid";
      group.items.forEach(item => {
        const card = document.createElement("article");
        card.className = "md-bpd__card";
        const top = document.createElement("div");
        top.className = "md-bpd__card-top";
        const name = document.createElement("h4");
        name.textContent = item.name;
        const detail = document.createElement("p");
        detail.className = "md-bpd__detail";
        detail.textContent = item.detail;
        top.append(name, detail);
        card.append(top, createFlow(item));
        const actions = document.createElement("div");
        actions.className = "md-bpd__actions";
        if (item.route) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "md-bpd__open";
          button.textContent = "Buka ruang kerja";
          button.addEventListener("click", () => {
            if (typeof o.onNavigate === "function") o.onNavigate(item.route);
          });
          actions.append(button);
        } else {
          const status = document.createElement("span");
          status.className = "md-bpd__planned";
          status.textContent = "Alur disiapkan — fitur digital belum diaktifkan";
          actions.append(status);
        }
        card.append(actions);
        grid.append(card);
      });
      section.append(heading, grid);
      shell.append(section);
    });

    const note = document.createElement("p");
    note.className = "md-bpd__notice";
    note.textContent = "BPD mengawasi dan menjalankan fungsi permusyawaratan. BPD bukan pelaksana pembukuan Bendahara, bukan pengelola data induk penduduk, dan bukan pelaksana teknis pembangunan. Flowchart pada kartu merupakan panduan alur kerja; menu yang berstatus belum aktif belum menyimpan data digital. Absensi BPD tetap disediakan.";
    shell.append(note);
    root.replaceChildren(shell);
    return { destroy() { root.replaceChildren(); } };
  }
  window.MenuiWawongkolonobpd = Object.freeze({ mount, metadata: MODULE });
})(window);

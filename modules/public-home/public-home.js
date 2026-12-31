(() => {
  "use strict";

  const frame = document.querySelector(".feed");
  if (!frame) return;

  const MAX_VIDEO_SECONDS = 30 * 60;
  const MAX_VIDEO_BYTES = 80 * 1024 * 1024;

  const immersiveStyle = `
    html, body, body.vm-page {
      width: 100% !important;
      height: 100% !important;
      min-height: 100% !important;
      margin: 0 !important;
      overflow: hidden !important;
      background: #000 !important;
    }
    .vm-topbar {
      position: static !important;
      height: 0 !important;
      min-height: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      overflow: visible !important;
      background: transparent !important;
    }
    .vm-brand, .vm-top-note { display: none !important; }
    .vm-upload-open {
      position: fixed !important;
      z-index: 30 !important;
      top: calc(env(safe-area-inset-top, 0px) + 12px) !important;
      right: 12px !important;
      padding: 9px 13px !important;
      background: #111c !important;
      color: #fff !important;
      border: 1px solid #ffffff55 !important;
      backdrop-filter: blur(12px) !important;
    }
    .vm-main {
      width: 100% !important;
      max-width: none !important;
      height: 100dvh !important;
      min-height: 100dvh !important;
      margin: 0 !important;
      padding: 0 !important;
    }
    .vm-feed-head, .vm-notice { display: none !important; }
    .vm-feed {
      width: 100% !important;
      max-width: none !important;
      height: 100dvh !important;
      min-height: 100dvh !important;
      margin: 0 !important;
      border: 0 !important;
      border-radius: 0 !important;
      box-shadow: none !important;
      overflow-y: auto !important;
      scroll-snap-type: y mandatory !important;
      background: #000 !important;
    }
    .vm-reel {
      width: 100% !important;
      height: 100dvh !important;
      min-height: 100dvh !important;
      border-radius: 0 !important;
      scroll-snap-align: start !important;
    }
    .vm-reel video {
      width: 100% !important;
      height: 100% !important;
      object-fit: cover !important;
    }
    .vm-reel-info {
      left: 16px !important;
      right: 82px !important;
      bottom: calc(env(safe-area-inset-bottom, 0px) + 88px) !important;
    }
    .vm-actions {
      right: 12px !important;
      bottom: calc(env(safe-area-inset-bottom, 0px) + 92px) !important;
    }
    .vm-dialog { z-index: 50 !important; }
    @media (min-width: 760px) {
      .vm-feed, .vm-reel {
        height: 100dvh !important;
        min-height: 100dvh !important;
      }
      .vm-reel video { object-fit: contain !important; }
    }
  `;

  function inspectVideoDuration(file) {
    return new Promise((resolve, reject) => {
      const probe = document.createElement("video");
      const objectUrl = URL.createObjectURL(file);
      const timeout = window.setTimeout(() => finish(new Error("Video tidak dapat diperiksa. Coba file MP4 atau WebM lain.")), 15000);
      let settled = false;
      function finish(error, duration) {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeout);
        probe.removeAttribute("src");
        probe.load();
        URL.revokeObjectURL(objectUrl);
        if (error) reject(error);
        else resolve(duration);
      }
      probe.preload = "metadata";
      probe.onloadedmetadata = () => {
        if (!Number.isFinite(probe.duration) || probe.duration <= 0) {
          finish(new Error("Durasi video tidak dapat dibaca."));
          return;
        }
        finish(null, probe.duration);
      };
      probe.onerror = () => finish(new Error("File video tidak dapat dibaca."));
      probe.src = objectUrl;
    });
  }

  function installUploadDurationGuard(doc) {
    const input = doc.getElementById("vmVideoFile");
    const form = doc.getElementById("vmUploadForm");
    const status = doc.getElementById("vmUploadStatus");
    const pickerHint = doc.querySelector(".vm-file-picker small");
    if (!input || !form || !status || form.dataset.menuiDurationGuard === "installed") return;
    form.dataset.menuiDurationGuard = "installed";
    if (pickerHint) pickerHint.textContent = "MP4 atau WebM · Maksimal 30 menit · Maksimal 80 MB";

    let validating = false;
    let allowNextSubmit = false;

    input.addEventListener("change", async () => {
      const file = input.files && input.files[0];
      if (!file) return;
      if (file.size > MAX_VIDEO_BYTES) return;
      try {
        const duration = await inspectVideoDuration(file);
        if (duration > MAX_VIDEO_SECONDS) {
          status.textContent = "Video melebihi batas 30 menit. Pilih video yang lebih pendek.";
          input.value = "";
          const preview = doc.getElementById("vmPreview");
          if (preview) { preview.pause(); preview.removeAttribute("src"); preview.hidden = true; }
          return;
        }
        status.textContent = "Durasi video " + Math.ceil(duration / 60) + " menit. Video memenuhi batas durasi.";
      } catch (error) {
        status.textContent = error.message;
      }
    }, true);

    form.addEventListener("submit", async event => {
      if (allowNextSubmit) {
        allowNextSubmit = false;
        return;
      }
      const file = input.files && input.files[0];
      if (!file || validating) {
        if (validating) event.preventDefault();
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      if (file.size > MAX_VIDEO_BYTES) {
        status.textContent = "Ukuran video maksimal 80 MB.";
        return;
      }
      validating = true;
      const submit = doc.getElementById("vmSubmitUpload");
      if (submit) submit.disabled = true;
      status.textContent = "Memeriksa durasi video…";
      try {
        const duration = await inspectVideoDuration(file);
        if (duration > MAX_VIDEO_SECONDS) {
          status.textContent = "Video tidak dapat diterbitkan karena melebihi 30 menit.";
          input.value = "";
          const preview = doc.getElementById("vmPreview");
          if (preview) { preview.pause(); preview.removeAttribute("src"); preview.hidden = true; }
          return;
        }
        allowNextSubmit = true;
        form.requestSubmit();
      } catch (error) {
        status.textContent = error.message || "Durasi video gagal diperiksa.";
      } finally {
        validating = false;
        if (submit) submit.disabled = false;
      }
    }, true);
  }

  function applyImmersiveView() {
    try {
      const doc = frame.contentDocument;
      if (!doc || !doc.head || !doc.body) return;
      let style = doc.getElementById("menui-public-home-immersive");
      if (!style) {
        style = doc.createElement("style");
        style.id = "menui-public-home-immersive";
        doc.head.appendChild(style);
      }
      style.textContent = immersiveStyle;
      doc.documentElement.classList.add("menui-public-home");
      installUploadDurationGuard(doc);
    } catch (error) {
      console.error("Beranda Video Menui: tampilan atau pemeriksaan durasi tidak dapat diterapkan.", error);
    }
  }

  frame.addEventListener("load", applyImmersiveView);
  if (frame.contentDocument?.readyState === "complete") applyImmersiveView();
})();

(() => {
  "use strict";

  const frame = document.querySelector(".feed");
  if (!frame) return;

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
      bottom: calc(env(safe-area-inset-bottom, 0px) + 22px) !important;
    }
    .vm-actions {
      right: 12px !important;
      bottom: calc(env(safe-area-inset-bottom, 0px) + 26px) !important;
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
    } catch (error) {
      console.error("Beranda Video Menui: gaya layar penuh tidak dapat diterapkan.", error);
    }
  }

  frame.addEventListener("load", applyImmersiveView);
  if (frame.contentDocument?.readyState === "complete") applyImmersiveView();
})();
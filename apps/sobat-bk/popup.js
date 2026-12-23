// Semua popup: latar buram dan halaman di belakangnya tidak bisa di-scroll.
(function () {
  var POPUP = "dialog[open], .swal2-popup:not(.swal2-toast), #iframe-modal, #crud-modal-overlay, #guru-chat-popup-mobile, #konsultasi-panel-chat, #rw";
  var css = document.createElement("style");
  css.textContent = `
dialog::backdrop,.swal2-container.swal2-backdrop-show:not(.sb-latar),#iframe-modal,#crud-modal-overlay{-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#rw:has(form.rp){background:rgba(15,27,61,.55)!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
html.kunci-scroll,html.kunci-scroll body{overflow:hidden!important;overscroll-behavior:none}
${POPUP}{overscroll-behavior:contain}
.swal2-container:not(:has(.swal2-html-container :is(input,select,textarea),.swal2-popup>:is(.swal2-input,.swal2-textarea,.swal2-select,.swal2-file)[style*="display: flex"])){-webkit-backdrop-filter:none!important;backdrop-filter:none!important}`;
  document.head.appendChild(css);

  var antre = false;
  function periksa() {
    antre = false;
    var ada = Array.prototype.some.call(document.querySelectorAll(POPUP), function (x) {
      return x.getClientRects().length > 0 && getComputedStyle(x).visibility !== "hidden";
    });
    document.documentElement.classList.toggle("kunci-scroll", ada);
  }
  new MutationObserver(function () {
    if (!antre) { antre = true; requestAnimationFrame(periksa); }
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "style", "open", "hidden"] });
  // iPhone masih bisa menggeser latar lewat sentuhan di area gelap.
  document.addEventListener("touchmove", function (e) {
    if (document.documentElement.classList.contains("kunci-scroll") && !(e.target.closest && e.target.closest(POPUP))) e.preventDefault();
  }, { passive: false });
  periksa();
})();

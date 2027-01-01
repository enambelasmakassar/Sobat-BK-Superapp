/* Super App SOBAT BK — shell: login terpusat, launcher, dan pembungkus aplikasi (iframe). */
(function () {
  "use strict";
  var CFG = window.SUPERAPP_CONFIG, KEY = CFG.SESSION_KEY;
  var SESSION_MS = 11.5 * 60 * 60 * 1000;                 // token server berlaku 12 jam
  // Sesi milik aplikasi anak yang tersimpan di localStorage -> dibersihkan saat ganti/akhiri sesi,
  // supaya akun guru sebelumnya tidak "tersisa" di perangkat bersama.
  var CHILD_SESSION_KEYS = ["bk_user", "personaedu_session", "sipedas_sesi"];

  var APPS = [
    { slug: "biodata",   group: "Data Induk",              name: "Ruang Data Sekolah", sub: "SOBAT BK",
      desc: "Satu ruang terpadu untuk data siswa, layanan, dan administrasi Bimbingan & Konseling.", c: ["#2563eb", "#1e3a8a"] },
    { slug: "titip-bk",  group: "Layanan BK",              name: "TITIP BK",       sub: "Barang Sitaan BK",
      desc: "Pencatatan barang sitaan siswa: foto, status, serah terima, dan berita acara.", c: ["#0d9488", "#115e59"] },
    { slug: "agenda",    group: "Layanan BK",              name: "Agenda Guru BK", sub: "Jadwal & Pengingat",
      desc: "Buku agenda digital: jadwal layanan, catatan kecil, dan booking siswa.", c: ["#f97316", "#c2410c"] },
    { slug: "buku-tamu", group: "Layanan BK",              name: "Buku Tamu",      sub: "Buku Tamu Digital",
      desc: "Buku tamu ruang BK: diisi tamu lewat QR, lengkap dengan tanda tangan dan rekap cetak.", c: ["#b7831f", "#152c58"] },
    { slug: "siap-bk",   group: "Layanan BK",              name: "SIAP BK",        sub: "Administrasi & Pelayanan BK",
      desc: "Sistem Informasi Administrasi & Pelayanan BK untuk pencatatan layanan sehari-hari.", c: ["#0ea5e9", "#0369a1"] },
    { slug: "pintar-bk", group: "Layanan BK",              name: "PINTAR BK",      sub: "Perencanaan Layanan",
      desc: "Rancang RPLBK, modul, dan LKPD secara cepat dengan bantuan AI.", c: ["#8b5cf6", "#5b21b6"] },
    { slug: "aum",       group: "Asesmen",                 name: "AUM Online",     sub: "Alat Ungkap Masalah",
      desc: "Pengungkapan masalah siswa secara daring, lengkap dengan skoring dan program layanan.", c: ["#f59e0b", "#b45309"] },
    { slug: "persona",   group: "Asesmen",                 name: "Persona Edu",    sub: "Asesmen Non Kognitif",
      desc: "Platform asesmen non kognitif & akademik terpadu untuk sekolah.", c: ["#ec4899", "#9d174d"] },
    { slug: "sosiometri", group: "Asesmen",               name: "Sosiometri",     sub: "Peta Relasi Sosial Siswa",
      desc: "Angket sosiometri berbasis token kelas, dengan sosiogram, analisis, dan laporan PDF.", c: ["#6366f1", "#3730a3"] },
    { slug: "evaluasi",  group: "Evaluasi & Administrasi", name: "Ruang Evaluasi", sub: "Evaluasi Kinerja BK",
      desc: "Mengukur proses, memastikan hasil, dan mengoptimalkan layanan BK.", c: ["#10b981", "#047857"] },
    { slug: "sipedas",   group: "Evaluasi & Administrasi", name: "SIPEDAS",        sub: "Kehadiran Siswa",
      desc: "Sistem pencatatan kehadiran siswa.", c: ["#14b8a6", "#0f766e"] },
    { slug: "aksara",    group: "Evaluasi & Administrasi", name: "AKSARA",         sub: "Persuratan",
      desc: "Administrasi surat: surat masuk, surat keluar, dan surat otomatis.", c: ["#ef4444", "#991b1b"] },
    { slug: "sobat-bk",  group: "Portal Publik",           name: "Portal Layanan", sub: "SOBAT BK Online",
      desc: "Beranda layanan BK untuk siswa & orang tua (booking, konsultasi, laporan). Memiliki login sendiri.", c: ["#64748b", "#334155"], standalone: true }
  ];

  // Ikon menu (SVG garis, grid 24px)
  var ICONS = {
    "":          '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    "biodata":   '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    "titip-bk":  '<path d="M3 8l9-5 9 5v9l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v9"/>',
    "agenda":    '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    "buku-tamu": '<path d="M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2zM5 18a2 2 0 012-2h12M9 8h6"/>',
    "siap-bk":   '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 13l2.5 2.5 4.5-5"/>',
    "pintar-bk": '<path d="M9 18h6M10 22h4"/><path d="M8.5 14.5A6.5 6.5 0 1 1 15.5 14.5c-.8.7-1 1.5-1 3.5h-5c0-2-.2-2.8-1-3.5z"/>',
    "aum":       '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5M9 9a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6 1.1M11 14.5v.1"/>',
    "persona":   '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    "sosiometri": '<circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="7" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.5 7h7M7.3 9.2l3.5 6.6M16.7 9.2l-3.5 6.6"/>',
    "evaluasi":  '<path d="M4 3v18h17"/><path d="M8 17v-5M13 17V7M18 17v-8"/>',
    "sipedas":   '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18M8.5 15.5l2.5 2 4.5-4.5"/>',
    "aksara":    '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/>',
    "sobat-bk":  '<path d="M21 12a8 8 0 0 1-11.5 7.2L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h6M9 14h4"/>'
  };
  function icon(slug) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[slug] + '</svg>';
  }

  // Ikon 3D menu beranda: sisi tebal (bayangan) + permukaan bergradasi, bentuk sesuai nama aplikasi.
  function ikonBeranda(slug) {
    if (!document.getElementById("hm-warna")) {
      var warna = { b: ["#a9e2ff", "#2f7fd6"], h: ["#b7f3d3", "#1f9e6e"], k: ["#ffe0a8", "#e0861f"], p: ["#ffc3d8", "#dc4a7e"], u: ["#d9ccff", "#6d4fc9"], y: ["#fff3a8", "#eda80f"], r: ["#ffb4a8", "#d93f35"], w: ["#ffffff", "#dfe3f5"] };
      document.body.insertAdjacentHTML("beforeend", '<svg id="hm-warna" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + Object.keys(warna).map(function (k) {
        return '<radialGradient id="hm-' + k + '" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="' + warna[k][0] + '"/><stop offset="1" stop-color="' + warna[k][1] + '"/></radialGradient>'; }).join("") + "</defs></svg>");
    }
    var T = { b: "#22609f", h: "#157250", k: "#a9610f", p: "#a82f5b", u: "#4c3598", y: "#b07a06", r: "#9e2a22", w: "#aab0d0" };
    var B = function (d, w) { return '<path d="' + d + '" fill="' + T[w] + '" transform="translate(0 3)"/><path d="' + d + '" fill="url(#hm-' + w + ')"/>'; };
    var G = function (d, c, t) { return '<path d="' + d + '" fill="none" stroke="' + (c || "#fff") + '" stroke-width="' + (t || 3.5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
    var R = function (x, y, w, h, c) { return B("M" + x + " " + y + "h" + w + "v" + h + "h" + -w + "z", c); };
    var O = function (x, y, r, c) { return B("M" + (x - r) + " " + y + "a" + r + " " + r + " 0 1 0 " + 2 * r + " 0a" + r + " " + r + " 0 1 0 " + -2 * r + " 0", c); };
    var sosok = function (x, y, r, w) { return B("M" + (x - r * 1.4) + " " + (y + r * 2.6) + "q0-" + r * 1.7 + " " + r * 1.4 + "-" + r * 1.7 + "t" + r * 1.4 + " " + r * 1.7 + "z", w) + O(x, y, r, "k"); };
    var I = {
      "tim": sosok(11, 17, 6, "h") + sosok(37, 17, 6, "p") + sosok(24, 20, 9, "b"),
      "orang": sosok(24, 17, 11, "b"),
      "keluar": R(8, 6, 22, 38, "k") + O(24, 26, 2.5, "y") + G("M24 25h20M36 16l9 9-9 9", "#dc4a7e", 5),
      "": R(8, 22, 32, 21, "w") + B("M24 5l22 19H2z", "r") + R(19, 29, 10, 14, "k"),
      "biodata": R(6, 21, 36, 21, "k") + B("M24 8l22 15H2z", "r") + R(20, 30, 8, 12, "u") + R(9, 27, 7, 7, "b") + R(32, 27, 7, 7, "b") + G("M24 8V2h8l-2 3 2 3h-8", "#dc4a7e", 2),
      "titip-bk": R(8, 20, 32, 22, "k") + R(5, 11, 38, 10, "k") + R(20, 11, 8, 31, "p") + G("M24 10q-13-12-12 0zq13-12 12 0z", "#dc4a7e", 3),
      "agenda": R(5, 10, 34, 33, "w") + R(5, 10, 34, 10, "r") + G("M13 6v8M31 6v8", "#4c3598", 4) + G("M12 27h6M24 27h6M12 35h6", "#2f7fd6", 4) + B("M36 25c7 0 7 8 8 13l3 4H25l3-4c1-5 1-13 8-13z", "y") + O(36, 45, 3, "k"),
      "buku-tamu": R(9, 6, 30, 36, "b") + R(15, 12, 18, 8, "w") + G("M15 28h18M15 35h12", "#e6c675", 3),
      "siap-bk": B("M4 10h15l5 6h20v26H4z", "k") + R(10, 14, 28, 18, "w") + B("M3 23h42l-4 20H7z", "y") + G("M18 33l5 5 9-9", "#157250", 4),
      "pintar-bk": B("M24 4c10 0 16 7 16 15 0 7-7 10-8 17H16c-1-7-8-10-8-17C8 11 14 4 24 4z", "y") + R(17, 36, 14, 9, "u") + G("M20 22l4 6 4-6M24 28v7", "#a9610f", 2.5) + G("M15 17q1-7 8-8"),
      "aum": G("M30 30l13 13", "#a9610f", 9) + G("M30 30l13 13", "#f0a23a", 5) + O(20, 20, 17, "u") + O(20, 20, 11, "w") + G("M16 17q0-5 5-5t4 6q-4 2-4 5M21 28h.1", "#4c3598", 3.5),
      "persona": B("M20 6q12-5 26 0 2 24-13 30Q18 30 20 6z", "u") + B("M2 14q13-5 27 0 2 24-13 30Q0 38 2 14z", "y") + G("M9 22h.1M22 22h.1", "#5a3b00", 5) + G("M9 30q7 7 13 0", "#5a3b00", 3),
      "sosiometri": G("M24 11L9 37h30zM24 11v17M9 37l15-9 15 9", "#8b93c4", 3) + O(24, 11, 9, "p") + O(9, 37, 8, "b") + O(39, 37, 8, "h") + O(24, 28, 5, "y"),
      "evaluasi": R(5, 30, 9, 13, "b") + R(19, 22, 9, 21, "u") + R(33, 12, 9, 31, "h") + G("M5 21l13-9 7 4 14-12M31 4h8v8", "#dc4a7e", 4),
      "sipedas": R(8, 8, 32, 36, "h") + R(12, 14, 24, 26, "w") + R(16, 4, 16, 9, "y") + G("M16 22l3 3 5-6M16 32l3 3 5-6M28 23h4M28 33h4", "#157250", 3),
      "aksara": R(3, 14, 38, 28, "r") + G("M4 16l18 14 18-14", "#fff", 3) + B("M38 3l8 8-18 18-10 3 3-10z", "y") + G("M22 25l-3 6 6-2", "#4c3598", 3),
      "sobat-bk": B("M8 6h32q5 0 5 5v21q0 5-5 5H22L10 46v-9H8q-5 0-5-5V11q0-5 5-5z", "b") + B("M24 32C10 23 13 12 19 13q4 0 5 4 1-4 5-4c6-1 9 10-5 19z", "p")
    }[slug] || "";
    return '<svg viewBox="0 0 48 50" aria-hidden="true">' + I + "</svg>";
  }

  /* ---------------------------------------------------------------- profil pembuat */
  function tombolPembuat() {
    var P = { orang: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>', kartu: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>', toga: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5"/>', versi: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>' };
    var ik = function (k) { return '<span class="ikp" aria-hidden="true"><svg viewBox="0 0 24 24">' + P[k] + "</svg></span>"; };
    var lama = document.getElementById("dlg-pembuat");
    if (!lama) {
      var st = document.createElement("style");
      st.textContent = [
        ".btn-pembuat{display:inline-flex;align-items:center;gap:8px;margin:10px 0 0 10px;padding:8px 14px;border:0;border-radius:12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;color:#1c1503;background:linear-gradient(#fbe7ad,#d3a13a);box-shadow:inset 0 1px 0 #fff8,0 4px 0 #8a6116,0 8px 12px -4px #0007}",
        ".btn-pembuat:active{transform:translateY(3px);box-shadow:0 1px 0 #8a6116}",
        ".ikp{display:inline-grid;place-items:center;flex:none;width:30px;height:30px;margin-right:9px;vertical-align:middle;border-radius:9px;background:linear-gradient(145deg,#3b5f96,#0b1b3a);box-shadow:inset 0 1px 0 #fff6,0 3px 0 #b7831f}",
        ".ikp svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
        ".btn-pembuat .ikp{width:24px;height:24px;margin:0}.btn-pembuat .ikp svg{width:15px;height:15px}",
        "#dlg-pembuat header .ikp{width:56px;height:56px;border-radius:17px;margin:0 0 12px}#dlg-pembuat header .ikp svg{width:30px;height:30px}",
        "#dlg-pembuat{width:min(520px,94vw);max-height:88vh;padding:0;border:0;border-radius:22px;background:#f1f4f9;color:#0b1b3a;box-shadow:0 8px 0 #b7831f,0 34px 70px rgba(11,27,58,.55);overscroll-behavior:contain}",
        "#dlg-pembuat::backdrop{background:rgba(11,27,58,.45);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);touch-action:none}",
        "html:has(#dlg-pembuat[open]),html:has(#dlg-pembuat[open]) body{overflow:hidden}",
        "#dlg-pembuat header{background:linear-gradient(#21427c,#0b1b3a);color:#fff;text-align:center;padding:22px 18px;border-bottom:3px solid #b7831f}",
        "#dlg-pembuat h2{outline:0;margin:0;font-size:20px;color:#fff}#dlg-pembuat header p{margin:6px 0 0;color:#e6c675;font-size:14px}",
        "#dlg-pembuat section{margin:14px;padding:14px 16px;background:#fff;border-radius:16px;box-shadow:0 4px 0 #c3ccdc;font-size:14px;line-height:1.6}",
        "#dlg-pembuat h3{margin:0 0 6px;font-size:15px;color:#8a6116}#dlg-pembuat p,#dlg-pembuat ul{margin:0}#dlg-pembuat ul{padding-left:18px}",
        "#dlg-pembuat .aksi{display:flex;gap:10px;padding:4px 14px 18px}",
        "#dlg-pembuat .aksi>*{flex:1;min-height:46px;display:grid;place-items:center;border:0;border-radius:12px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer;background:#fff;color:#0b1b3a;box-shadow:0 4px 0 #b9c4d6}",
        "#dlg-pembuat .aksi>a{background:#0b6b47;color:#fff;box-shadow:0 4px 0 #064430}",
        "#dlg-pembuat{text-align:center;font-family:'Plus Jakarta Sans',system-ui,sans-serif}",
        "#dlg-pembuat header{padding:28px 20px 22px}#dlg-pembuat h2{font-size:19px;line-height:1.4;text-wrap:balance}",
        "#dlg-pembuat header p{font-size:13px;margin-top:10px;padding-top:10px;border-top:1px solid #e6c67555}",
        "#dlg-pembuat section{padding:18px 18px 16px}",
        "#dlg-pembuat h3{display:flex;flex-direction:column;align-items:center;gap:10px;margin-bottom:8px;color:#0b1b3a}",
        "#dlg-pembuat h3 .ikp{margin:0}",
        "#dlg-pembuat ul{list-style:none;padding:0}#dlg-pembuat li{padding:8px 0;text-wrap:balance}#dlg-pembuat li+li{border-top:1px solid #e3e8f1}",
        "#dlg-pembuat section p{text-wrap:pretty}#dlg-pembuat .skl{font-weight:700;color:#8a6116}",
        "#dlg-pembuat[open]{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:start;width:min(820px,94vw);max-height:96vh;max-height:96dvh;padding:0 0 14px;overflow:auto}",
        "#dlg-pembuat>*{grid-column:1/-1;min-width:0}",
        "#dlg-pembuat header{padding:16px 16px 12px}#dlg-pembuat header p{margin-top:8px;padding-top:8px}",
        "#dlg-pembuat section{margin:0 14px;padding:11px 14px;font-size:13.5px;line-height:1.5}",
        "#dlg-pembuat h3{flex-direction:row;justify-content:center;gap:9px;margin-bottom:6px;font-size:14px}",
        "#dlg-pembuat h3 .ikp{width:26px;height:26px}#dlg-pembuat h3 .ikp svg{width:15px;height:15px}",
        "#dlg-pembuat li{padding:3px 0}#dlg-pembuat .aksi{padding:0 14px 4px}#dlg-pembuat .aksi>*{min-height:42px}",
        "@media (min-width:700px){#dlg-pembuat section:nth-of-type(2){grid-column:1;margin-right:0}#dlg-pembuat section:nth-of-type(3){grid-column:2;margin-left:0}}",
        "@media (max-width:699px){#dlg-pembuat[open]{gap:8px}#dlg-pembuat h2{font-size:17px}}",
        "@media (max-height:820px){#dlg-pembuat[open]{gap:7px;padding-bottom:10px}#dlg-pembuat header{padding:10px 12px 8px}#dlg-pembuat h2{font-size:15px}#dlg-pembuat header p{font-size:11.5px;margin-top:4px;padding-top:4px}#dlg-pembuat section{padding:7px 10px;font-size:12px;line-height:1.35}#dlg-pembuat h3{font-size:12.5px;margin-bottom:3px}#dlg-pembuat h3 .ikp{width:20px;height:20px}#dlg-pembuat li{padding:1px 0}#dlg-pembuat .aksi>*{min-height:38px}}"
      ].join("");
      document.head.appendChild(st);
      var d = document.createElement("dialog"); d.id = "dlg-pembuat"; d.setAttribute("aria-label", "Pembuat aplikasi");
      d.innerHTML =
        "<header><h2 tabindex='-1' autofocus>Muhammad Hasratul, S.Pd., Gr., M.M., CH</h2><p>Guru Bimbingan dan Konseling · Pembuat Aplikasi</p></header>" +
        "<section><h3>" + ik("info") + "Tentang aplikasi</h3><p>SUPERAPP SOBAT BK adalah ruang kerja digital terpadu untuk layanan Bimbingan dan Konseling. Data siswa, asesmen, pencatatan layanan, dan administrasi disatukan agar pekerjaan guru BK lebih tertata, sehingga lebih banyak waktu untuk mendampingi siswa.</p></section>" +
        "<section><h3>" + ik("kartu") + "Profil</h3><p>Lahir di Bone, 21 Maret 1991<br>Tinggal di Makassar<br>Kontak: 085111032103</p></section>" +
        "<section><h3>" + ik("toga") + "Pendidikan dan keahlian</h3><ul><li>S1 Bimbingan dan Konseling, Universitas Negeri Makassar</li><li>S2 Pascasarjana Amkop Makassar</li><li>Alumni PPG dan SM3T Angkatan 4</li><li>Alumni Master Hypnotist IBH (CH)</li></ul></section>" +
        "<section><h3>" + ik("versi") + "Versi aplikasi</h3><p>SUPERAPP SOBAT BK 2.0 © " + new Date().getFullYear() + '</p><p data-identitas="nama" class="skl"></p></section>' +
        '<div class="aksi"><a href="https://wa.me/6285111032103" target="_blank" rel="noopener">WhatsApp</a><button type="button">Tutup</button></div>';
      d.querySelector("button").onclick = function () { d.close(); };
      d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
      window.addEventListener("hashchange", function () { if (d.open) d.close(); });
      document.body.appendChild(d);
    }
    var c = el("button", "btn-pembuat"); c.type = "button";
    c.innerHTML = ik("orang") + "Pembuat Aplikasi";
    c.onclick = function () { document.querySelector("#dlg-pembuat .skl").textContent = (window.SUPERAPP_IDENTITAS || {}).nama || ""; document.getElementById("dlg-pembuat").showModal(); };
    return c;
  }

  function tombolPanduan() {
    if (!document.getElementById("dlg-panduan")) {
      var st = document.createElement("style");
      st.textContent = [
        "#dlg-panduan{width:min(880px,94vw);max-height:92vh;max-height:92dvh;padding:0;border:0;border-radius:22px;background:#f1f4f9;color:#0b1b3a;text-align:center;font-family:'Plus Jakarta Sans',system-ui,sans-serif;box-shadow:0 8px 0 #b7831f,0 34px 70px rgba(11,27,58,.55);overscroll-behavior:contain}",
        "#dlg-panduan::backdrop{background:rgba(11,27,58,.45);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);touch-action:none}",
        "html:has(#dlg-panduan[open]),html:has(#dlg-panduan[open]) body{overflow:hidden}",
        "#dlg-panduan header{background:linear-gradient(#21427c,#0b1b3a);color:#fff;padding:18px;border-bottom:3px solid #b7831f}",
        "#dlg-panduan h2{margin:0;font-size:20px;color:#fff;outline:0}#dlg-panduan header p{margin:6px 0 0;font-size:13px;color:#e6c675}",
        "#dlg-panduan .isi{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;padding:14px}",
        "#dlg-panduan section{padding:14px;background:#fff;border-radius:16px;box-shadow:0 4px 0 #c3ccdc;font-size:13.5px;line-height:1.55}",
        "#dlg-panduan .ikn{display:grid;place-items:center;width:42px;height:42px;margin:0 auto 10px;border-radius:13px;color:#fff;background:linear-gradient(145deg,#3b5f96,#0b1b3a);box-shadow:inset 0 1px 0 #fff6,0 4px 0 #b7831f}#dlg-panduan .ikn svg{width:23px;height:23px}#dlg-panduan h3{margin:0 0 5px;font-size:15px}#dlg-panduan section p{margin:0}",
        "#dlg-panduan .lebar{grid-column:1/-1}#dlg-panduan .kuat{background:#fff6dc;box-shadow:0 4px 0 #d9a93f;font-weight:600}",
        "#dlg-panduan .tutup{position:sticky;bottom:0;padding:10px 14px 14px;background:#f1f4f9}",
        "#dlg-panduan button{width:100%;min-height:44px;border:0;border-radius:12px;font:inherit;font-weight:700;cursor:pointer;background:linear-gradient(#21427c,#0b1b3a);color:#fff;box-shadow:0 4px 0 #b7831f}"
      ].join("");
      document.head.appendChild(st);
      var isi = [
        ["biodata", "Ruang Data SOBAT BK", "Mengelola data siswa, guru, dan warga sekolah. Jaga kerahasiaannya, terutama kunci login siswa. Tanggung jawab Admin berbeda dengan Guru BK."],
        ["titip-bk", "TITIP BK", "Jika BK ditugaskan menangani barang sitaan: catat dan foto barang, perbarui status, lalu cetak berita acara."],
        ["agenda", "Agenda BK", "Isi agenda, pantau jadwal, lalu tandai kegiatan yang sudah terlaksana."],
        ["buku-tamu", "Buku Tamu", "Pasang QR di ruang BK, tekan Refresh untuk melihat tamu baru, lalu cetak rekapnya."],
        ["siap-bk", "SIAP BK", "Dokumentasi semua layanan BK: pilih jenis layanan, isi catatan, lalu simpan atau cetak."],
        ["pintar-bk", "PINTAR BK", "Susun RPL BK klasikal, konseling individu, konseling kelompok, dan bimbingan kelompok. Periksa hasilnya sebelum dipakai."],
        ["aum", "AUM", "Bagikan AUM Umum, olah hasilnya, lalu susun Program Tahunan BK."],
        ["persona", "Persona Edu", "Asesmen diagnostik nonkognitif untuk mengenali kondisi dan kebutuhan siswa."],
        ["sosiometri", "Sosiometri", "Asesmen nontes: bagikan angket, lalu baca hubungan sosial siswa lewat sosiogram."],
        ["evaluasi", "Ruang Evaluasi", "Evaluasi proses dan hasil layanan, serta atur jam efektif BK per semester dan tahun ajaran."],
        ["sipedas", "SIPEDAS", "Catat, olah, dan rekap kehadiran siswa."],
        ["aksara", "AKSARA", "Kelola persuratan pendukung layanan BK, termasuk surat yang berkaitan dengan SIAP BK."],
        ["sobat-bk", "Portal Layanan", "Satu pintu untuk konsultasi, laporan, saran, izin, dan jadwal pertemuan dengan siswa atau orang tua. Isi situs untuk umum juga diatur di sini."]
      ];
      var d = document.createElement("dialog"); d.id = "dlg-panduan"; d.setAttribute("aria-label", "Panduan singkat Guru BK");
      d.innerHTML = "<header><h2 tabindex='-1' autofocus>Panduan Singkat</h2><p>Khusus Guru BK</p></header><div class='isi'>" +
        "<section class='lebar'><h3>Sebelum mulai</h3><p>Masuk dengan akun sendiri, ganti PIN, lalu periksa identitas sekolah. Setiap Guru BK bertanggung jawab atas isi layanannya. Layanan guru lain tidak dapat dilihat, kecuali yang bersifat umum.</p></section>" +
        isi.map(function (x) { return "<section>" + "<span class='ikn'>" + icon(x[0]) + "</span><h3>" + x[1] + "</h3><p>" + x[2] + "</p></section>"; }).join("") +
        "<section class='lebar'><h3>Keamanan data</h3><p>Jangan bagikan PIN, keluar setelah memakai perangkat bersama, dan jaga rahasia konseling.</p></section>" +
        "<section class='lebar kuat'><p>Terima kasih, Guru BK. Satu catatan yang rapi dan satu telinga yang mau mendengar bisa sangat berarti bagi seorang siswa. Teruslah hadir untuk mereka, dan jangan lupa menjaga diri sendiri.</p></section>" +
        "</div><div class='tutup'><button type='button'>Tutup</button></div>";
      d.querySelector("button").onclick = function () { d.close(); };
      window.addEventListener("hashchange", function () { if (d.open) d.close(); });
      document.body.appendChild(d);
    }
    var c = el("button", "btn-pembuat"); c.type = "button"; c.innerHTML = "📘 Panduan";
    c.onclick = function () { document.getElementById("dlg-panduan").showModal(); };
    return c;
  }

  var $ = function (id) { return document.getElementById(id); };
  var session = null, currentSlug = null, frames = {};

  /* ---------------------------------------------------------------- sesi */
  function loadSession() {
    var raw = null;
    try { raw = sessionStorage.getItem(KEY) || localStorage.getItem(KEY); } catch (e) {}
    if (!raw) return null;
    try {
      var s = JSON.parse(raw);
      if (!s || !s.token || !s.user || !s.user.username) return null;
      if (s.exp && Date.now() > s.exp) return null;
      return s;
    } catch (e) { return null; }
  }
  function clearSession() { try { sessionStorage.removeItem(KEY); } catch (e) {} try { localStorage.removeItem(KEY); } catch (e) {} }
  function clearChildSessions() { CHILD_SESSION_KEYS.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); }
  function saveSession(s, remember) {
    clearSession();
    try { (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }

  /* ---------------------------------------------------------------- API */
  function api(body) {
    var ctrl = new AbortController(), t = setTimeout(function () { ctrl.abort(); }, 25000);
    return fetch(CFG.API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctrl.signal })
      .then(function (r) { return r.json(); })
      .finally(function () { clearTimeout(t); });
  }

  /* ---------------------------------------------------------------- tampilan */
  function show(view) {
    $("splash").hidden = true;
    $("login-view").hidden = view !== "login";
    $("app-view").hidden = view !== "app";
  }
  function setMsg(el, text, ok) { el.hidden = !text; el.textContent = text || ""; el.classList.toggle("ok", !!ok); }

  var kode = "";
  function kodeBaru() {
    var huruf = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", acak = crypto.getRandomValues(new Uint32Array(5));
    kode = Array.prototype.map.call(acak, function (n) { return huruf[n % huruf.length]; }).join("");
    $("kode-acak").textContent = kode; $("lg-kode").value = "";
  }

  // Popup sederhana: judul, pesan, dan tombol
  function popup(ikon, judul, pesan, teksYa, aksi, teksBatal) {
    var m = document.createElement("div");
    m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="modal-card" style="text-align:center"><div style="font-size:48px"></div><h2></h2><p></p><div class="modal-actions" style="justify-content:center"></div></div>';
    m.querySelector(".modal-card > div").textContent = ikon;
    m.querySelector("h2").textContent = judul;
    m.querySelector("p").textContent = pesan;
    function tombol(teks, kelas, fn) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "btn " + kelas; b.textContent = teks;
      b.addEventListener("click", function () { m.remove(); if (fn) fn(); });
      m.querySelector(".modal-actions").appendChild(b);
      return b;
    }
    if (teksBatal) tombol(teksBatal, "ghost");
    var ya = tombol(teksYa, "primary", aksi);
    document.body.appendChild(m); ya.focus();
  }

  // Popup isian PIN. kolom = [[nama, label, tipe]]; kirim(nilai) dipanggil saat OK.
  function formPin(judul, kolom, kirim) {
    var m = document.createElement("div");
    m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = '<form class="modal-card" novalidate><h2></h2><div class="isian"></div><p class="msg" role="alert" hidden></p>' +
      '<div class="modal-actions" style="justify-content:center"><button type="button" class="btn ghost">Batal</button><button type="submit" class="btn primary">OK</button></div></form>';
    m.querySelector("h2").textContent = judul;
    kolom.forEach(function (k) {
      var l = document.createElement("label"), i = document.createElement("input");
      l.textContent = k[1]; i.name = k[0]; i.type = k[2] || "password"; i.autocomplete = "off";
      if (i.type === "password") { i.inputMode = "numeric"; i.maxLength = 6; }
      l.appendChild(i); m.querySelector(".isian").appendChild(l);
    });
    m.querySelector(".ghost").addEventListener("click", function () { m.remove(); });
    m.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = {}, msg = m.querySelector(".msg");
      kolom.forEach(function (k) { v[k[0]] = e.target.elements[k[0]].value.trim(); });
      if (kolom.some(function (k) { return !v[k[0]]; })) return setMsg(msg, "Semua kolom wajib diisi.");
      if ("ulang" in v && v.ulang !== v.pin_baru) return setMsg(msg, "PIN tidak sama.");
      m.remove(); kirim(v);
    });
    document.body.appendChild(m); m.querySelector("input").focus();
  }
  var BUAT = [["pin_baru", "PIN baru (6 angka)"], ["ulang", "Ulangi PIN baru"]];

  function aksiPin(data) {
    data.username = session.user.username; data.token = session.token;
    api(data).then(function (r) {
      if (r.status === "success" && data.action === "ganti_pin") return logout(r.message);
      popup(r.status === "success" ? "✅" : "⚠️", "PIN", r.message || "Gagal.", "Tutup");
    }).catch(function () { popup("⚠️", "PIN", "Tidak dapat terhubung ke server.", "Tutup"); });
  }
  function bukaGantiPin() {
    formPin("Ganti PIN", [["pin_lama", "PIN lama"]].concat(BUAT), function (v) {
      aksiPin({ action: "ganti_pin", pin_lama: v.pin_lama, pin_baru: v.pin_baru });
    });
  }

  function showLogin(notice) {
    kodeBaru();
    show("login");
    setMsg($("login-msg"), notice || "");
    $("lg-pass").value = "";
    setTimeout(function () { $("lg-user").focus(); }, 50);
  }

  function roleLabel(r) { r = String(r || "").toUpperCase(); return r === "ADMIN" ? "Guru BK" : r === "GURU" ? "Guru BK" : (r || "Pengguna"); }
  function initials(n) { var p = String(n || "?").replace(/[,.].*$/, "").trim().split(/\s+/); return ((p[0] || "?")[0] + (p[1] ? p[1][0] : "")).toUpperCase(); }
  function greet() { return waktu().salam; }

  function groups() {
    var order = [], map = {};
    APPS.forEach(function (a) { if (!map[a.group]) { map[a.group] = []; order.push(a.group); } map[a.group].push(a); });
    return order.map(function (g) { return { name: g, apps: map[g] }; });
  }
  function tileStyle(a) { return "background:linear-gradient(135deg," + a.c[0] + "," + a.c[1] + ")"; }

  function buildNav() {
    $("btn-guru").querySelector(".ico").innerHTML = ikonBeranda("tim");
    $("btn-logout").querySelector(".ico").innerHTML = ikonBeranda("keluar");
    var nav = $("nav"); nav.textContent = "";
    function item(slug, title, sub, style) {
      var b = document.createElement("button");
      b.className = "nav-item"; b.type = "button"; b.dataset.slug = slug;
      var i = document.createElement("span"); i.className = "ico"; i.innerHTML = ikonBeranda(slug);
      var t = document.createElement("span"); t.textContent = title;
      if (sub) { var s = document.createElement("small"); s.textContent = sub; t.appendChild(s); }
      b.appendChild(i); b.appendChild(t);
      b.addEventListener("click", function () { go(slug); closeMenu(); });
      nav.appendChild(b);
    }
    item("", "Beranda", "", "background:linear-gradient(135deg,#e9b949,#b7791f)");
    groups().forEach(function (g) {
      var h = document.createElement("div"); h.className = "nav-group"; h.textContent = g.name; nav.appendChild(h);
      g.apps.forEach(function (a) { item(a.slug, a.name, a.sub, tileStyle(a)); });
    });
  }

  var IKON_WAKTU = {
    pagi:  '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 9V3M9 6l3-3 3 3M4.5 12l2 1.5M19.5 12l-2 1.5M6 21h12"/>',
    siang: '<circle cx="12" cy="12" r="4.5"/><g class="sinar"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></g>',
    sore:  '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 3v6M9 6l3 3 3-3M4.5 12l2 1.5M19.5 12l-2 1.5M6 21h12"/>',
    malam: '<path d="M20 14.5A8.5 8.5 0 1 1 10 3.5a7 7 0 0 0 10 11z"/><path d="M17 4v3M15.5 5.5h3M21 9v1"/>'
  };
  function waktu() {
    var d = new Date(), h = d.getHours();
    var k = h >= 4 && h < 11 ? "pagi" : h >= 11 && h < 15 ? "siang" : h >= 15 && h < 18 ? "sore" : "malam";
    return { kelas: k, salam: "Selamat " + k,
             jam: d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZoneName: "short" }),
             tanggal: d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) };
  }
  function segarkanSapaan() {
    var hero = document.querySelector(".hero");
    if (!hero || !session) return;
    var w = waktu();
    if (hero.dataset.waktu !== w.kelas) {
      hero.dataset.waktu = w.kelas; hero.className = "hero " + w.kelas;
      hero.querySelector(".langit").innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">' + IKON_WAKTU[w.kelas] + '</svg>';
    }
    hero.querySelector(".tgl").textContent = w.tanggal;
    hero.querySelector(".jam").textContent = w.jam;
    hero.querySelector("h2").textContent = w.salam + ", " + (session.user.nama || session.user.username);
  }
  setInterval(segarkanSapaan, 15000);

  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; return x; }

  // Hanya angka rekap; disimpan 10 menit agar server tidak sering dipanggil
  function muatStatistik() {
    function tampil(d) {
      $("st-total").textContent = d.total; $("st-kelas").textContent = d.kelas;
      $("st-l").textContent = d.laki; $("st-p").textContent = d.perempuan;
      var jumlah = d.laki + d.perempuan, pl = jumlah ? Math.round(d.laki * 100 / jumlah) : 0;
      $("st-pl").textContent = jumlah ? pl + "%" : ""; $("st-pp").textContent = jumlah ? (100 - pl) + "%" : "";
      $("st-donat").style.setProperty("--l", (d.laki + d.perempuan ? d.laki * 100 / (d.laki + d.perempuan) : 0) + "%");
      $("st-donat").classList.toggle("ada", d.laki + d.perempuan > 0);
      $("st-bar-l").style.flexGrow = d.laki; $("st-bar-p").style.flexGrow = d.perempuan;
      // angka tidak aktif hanya tampil bila server sudah diperbarui
      if ($("st-nonaktif") && d.lulus !== undefined) {
        $("st-nonaktif").hidden = false;
        ["lulus", "keluar", "pindah"].forEach(function (k) { $("st-" + k).textContent = d[k]; });
        $("st-na").textContent = d.lulus + d.keluar + d.pindah;
      }
      $("st-catatan").textContent = d.kosong ? d.kosong + " siswa belum mengisi jenis kelamin di Ruang Data." : "";
    }
    var c = null;
    try { c = JSON.parse(sessionStorage.getItem("superapp_statistik_v2")); } catch (e) {}
    if (c && c.token === session.token && Date.now() - c.waktu < 600000) return tampil(c.data);
    var token = session.token;
    function gagal() {
      ["st-total", "st-kelas", "st-l", "st-p"].forEach(function (id) { $(id).textContent = "–"; });
      $("st-catatan").textContent = "Angka siswa belum bisa dimuat. Pastikan function superapp-api sudah diperbarui.";
    }
    api({ action: "statistik", username: session.user.username, token: token }).then(function (r) {
      if (!session || session.token !== token) return;
      if (r.status !== "success") return gagal();
      tampil(r.statistik);
      try { sessionStorage.setItem("superapp_statistik_v2", JSON.stringify({ token: token, waktu: Date.now(), data: r.statistik })); } catch (e) {}
    }).catch(gagal);
  }

  /* ringkasan: satu panggilan, disimpan 5 menit */
  var CACHE_RINGKASAN = "superapp_ringkasan_v2";
  var STAT = [["booking", "Booking menunggu", "sobat-bk"], ["konsultasi", "Konsultasi aktif", "sobat-bk"],
              ["izin", "Izin masuk", "sobat-bk"], ["laporan", "Laporan baru", "sobat-bk"], ["absen", "Tidak hadir hari ini", "sipedas"]];
  function angka(v) { return v === null || v === undefined ? "—" : Number(v).toLocaleString("id-ID"); }
  function baris(ul, kiri, bawah, kanan) {
    var li = el("li"), t = el("div");
    t.appendChild(el("span", "", kiri)); if (bawah) t.appendChild(el("small", "", bawah));
    li.appendChild(t); if (kanan) li.appendChild(el("b", "", kanan)); ul.appendChild(li);
  }
  function isiRingkasan(d) {
    STAT.forEach(function (s) {
      var a = document.querySelector('.stat[data-k="' + s[0] + '"]'); if (!a) return;
      a.querySelector("b").textContent = angka(d && d[s[0]]);
      if (s[0] === "absen") a.querySelector("small").textContent = !d ? "" : d.kelasTerisi ? d.kelasTerisi + " kelas terisi" : "Belum diisi";
    });
    ["layanan", "pelanggaran", "prestasi"].forEach(function (k) {
      var box = document.querySelector('.kotak[data-k="' + k + '"]'); if (!box) return;
      var ul = box.querySelector("ul"), total = box.querySelector("h3 b"), v = d && d[k];
      ul.textContent = "";
      if (!v) { total.textContent = "—"; return baris(ul, "Belum bisa dimuat"); }
      if (k === "layanan") {
        total.textContent = angka(v.reduce(function (n, x) { return n + x.n; }, 0));
        v.forEach(function (x) { baris(ul, x.nama, "", angka(x.n)); });
        if (!v.length) baris(ul, "Belum ada layanan bulan ini");
        return;
      }
      total.textContent = angka(v.jumlah);
      v.daftar.forEach(function (x) {
        baris(ul, x.nama + (x.kelas ? " (" + x.kelas + ")" : ""), [x.ket, x.tanggal.split("-").reverse().join("-")].filter(Boolean).join(", "));
      });
      if (!v.daftar.length) baris(ul, "Belum ada catatan");
    });
  }
  function muatRingkasan() {
    if (!session) return;
    var u = session.user.username, c = null;
    try { c = JSON.parse(sessionStorage.getItem(CACHE_RINGKASAN)); } catch (e) {}
    if (c && c.u === u && Date.now() - c.t < 300000) return isiRingkasan(c.d);
    api({ action: "ringkasan", username: u, token: session.token })
      .then(function (r) {
        if (!session || session.user.username !== u) return;
        if (r.status !== "success") return isiRingkasan(null);
        try { sessionStorage.setItem(CACHE_RINGKASAN, JSON.stringify({ u: u, t: Date.now(), d: r.ringkasan })); } catch (e) {}
        isiRingkasan(r.ringkasan);
      })
      .catch(function () { isiRingkasan(null); });
  }

  function buildHome() {
    var home = $("home"); home.textContent = "";
    var hero = el("div", "hero"), teks = el("div", "hero-teks"), info = el("p", "sekolah");
    ["nama", "tahun", "semester"].forEach(function (k) {
      var s = el("span", "", (window.SUPERAPP_IDENTITAS || {})[k] || ""); s.setAttribute("data-identitas", k); info.appendChild(s);
    });
    var pin = el("button", "btn ghost", "🔒 Ganti PIN");
    pin.type = "button"; pin.setAttribute("style", "margin-top:10px;padding:8px 14px;font-size:13px");
    pin.addEventListener("click", bukaGantiPin);
    [el("p", "tgl"), el("h2"), info, pin, tombolPembuat(), tombolPanduan()].forEach(function (x) { teks.appendChild(x); });
    var sisi = el("div", "hero-sisi"), langit = el("div", "langit"); langit.setAttribute("aria-hidden", "true");
    sisi.appendChild(langit); sisi.appendChild(el("div", "jam"));
    hero.appendChild(teks); hero.appendChild(sisi); home.appendChild(hero);
    segarkanSapaan();
    home.appendChild(kotakCari());

    var stats = el("div", "stats");
    STAT.forEach(function (s) {
      var a = el("a", "stat"); a.href = "#/" + s[2]; a.dataset.k = s[0];
      [el("b", "", "—"), el("span", "", s[1]), el("small")].forEach(function (x) { a.appendChild(x); });
      stats.appendChild(a);
    });
    home.appendChild(stats);

    var kotak = el("div", "kotak-baris");
    [["layanan", "Layanan saya bulan ini", "siap-bk"], ["pelanggaran", "Pelanggaran bulan ini", "siap-bk"],
     ["prestasi", "Prestasi bulan ini", "siap-bk"]].forEach(function (k) {
      var box = el("section", "kotak"); box.dataset.k = k[0];
      var h = el("h3"), link = el("a", "", k[1]); link.href = "#/" + k[2];
      h.appendChild(link); h.appendChild(el("b", "", "…")); box.appendChild(h); box.appendChild(el("ul")); kotak.appendChild(box);
    });
    home.appendChild(kotak);

    var bawah = el("div", "bawah"), grid = el("div", "grid menu tiga-d");
    APPS.forEach(function (a) {
      var c = el("a", "card"); c.href = "#/" + a.slug; c.title = a.desc;
      c.dataset.grup = a.group.split(" ")[0];
      var tile = el("div", "tile"); tile.innerHTML = ikonBeranda(a.slug);
      var t = el("div", "card-teks"); t.appendChild(el("h3", "", a.name)); t.appendChild(el("p", "sub", a.sub));
      c.appendChild(tile); c.appendChild(t); grid.appendChild(c);
    });
    bawah.appendChild(grid);
    var SEMANGAT = [
      "Satu percakapan yang tulus bisa mengubah hari seorang siswa.",
      "Mendengar dengan sabar adalah bantuan yang besar.",
      "Tidak semua hasil terlihat hari ini. Teruslah menanam.",
      "Setiap siswa punya waktunya sendiri untuk bertumbuh.",
      "Jaga dirimu juga, agar bisa terus menjaga mereka.",
      "Langkah kecil yang konsisten lebih kuat daripada niat besar yang ditunda.",
      "Kehadiranmu membuat sekolah terasa lebih aman."
    ];
    var papan = el("div", "papan");
    papan.innerHTML =
      '<section class="rekap" aria-label="Rekap siswa">' +
        '<div class="atas"><div><span>Siswa aktif</span><b id="st-total">…</b></div>' +
        '<div class="kanan"><span>Jumlah kelas</span><b id="st-kelas">…</b></div></div>' +
        '<div class="donat3d" id="st-donat" aria-hidden="true"></div>' +
        '<div class="bilah" aria-hidden="true"><i id="st-bar-l"></i><i id="st-bar-p"></i></div>' +
        '<ul><li class="l"><span>Laki-laki</span><b id="st-l">…</b><small id="st-pl"></small></li>' +
        '<li class="p"><span>Perempuan</span><b id="st-p">…</b><small id="st-pp"></small></li></ul>' +
      '<div class="nonaktif" id="st-nonaktif" hidden><span>Tidak aktif lagi: <strong id="st-na"></strong> siswa</span>' +
        '<dl><div class="lulus"><dt>Lulus</dt><dd id="st-lulus"></dd></div><div class="keluar"><dt>Keluar</dt><dd id="st-keluar"></dd></div>' +
        '<div class="pindah"><dt>Pindah</dt><dd id="st-pindah"></dd></div></dl></div>' +
      '</section>' +
      '<p class="catatan" id="st-catatan"></p>' +
      '<figure class="semangat"><blockquote></blockquote><figcaption>Penyemangat hari ini</figcaption></figure>';
    papan.querySelector("blockquote").textContent = SEMANGAT[Math.floor(Date.now() / 86400000) % SEMANGAT.length];
    bawah.appendChild(papan); home.appendChild(bawah);
    muatStatistik();
  }

  function showApp() {
    show("app");
    $("user-name").textContent = session.user.nama || session.user.username;
    $("user-role").textContent = roleLabel(session.user.role);
    $("user-ava").textContent = initials(session.user.nama || session.user.username);
    buildNav(); buildHome(); route();
  }

  /* ---------------------------------------------------------------- routing */
  function go(slug) { var h = slug ? "#/" + slug : "#/"; if (location.hash === h) route(); else location.hash = h; }
  function route() {
    if (!session) return;
    var m = /^#\/([a-z0-9-]+)/.exec(location.hash || "");
    var slug = m ? m[1] : "";
    var app = APPS.filter(function (a) { return a.slug === slug; })[0];
    if (slug === "guru-bk") { $("profil").hidden = true; return openGuru(); }
    if (slug === "profil") { $("guru").hidden = true; return openProfil(/^#\/profil\/([\w-]+)/.exec(location.hash || "")); }
    $("guru").hidden = true; $("profil").hidden = true;
    if (app) openApp(app); else goHome();
  }
  function setActive(slug) {
    Array.prototype.forEach.call(document.querySelectorAll(".nav-item[data-slug]"), function (b) { b.classList.toggle("active", b.dataset.slug === slug); });
  }
  function goHome() {
    currentSlug = null; setActive("");
    $("home").hidden = false; $("frames").hidden = true;
    $("crumb-title").textContent = "Beranda"; document.title = "SOBAT BK — Super App";
    $("btn-reload").hidden = true; $("btn-newtab").hidden = true;
    Object.keys(frames).forEach(function (k) { frames[k].classList.remove("on"); });
    muatRingkasan();
  }
  function openApp(app) {
    currentSlug = app.slug; setActive(app.slug);
    $("home").hidden = true; $("frames").hidden = false;
    $("crumb-title").textContent = app.name + " · " + app.sub; document.title = app.name + " — SOBAT BK";
    $("btn-reload").hidden = false;
    var nt = $("btn-newtab"); nt.hidden = !app.standalone;   // hanya portal publik
    nt.href = "apps/" + app.slug + "/index.html";

    Object.keys(frames).forEach(function (k) { frames[k].classList.toggle("on", k === app.slug); });
    var f = frames[app.slug];
    if (!f) {
      var loader = $("frame-loader"); loader.hidden = false;
      f = document.createElement("iframe");
      f.title = app.name;
      f.setAttribute("allow", "clipboard-read; clipboard-write; fullscreen; camera; microphone; geolocation");
      f.src = "apps/" + app.slug + "/index.html";
      var done = function () { if (currentSlug === app.slug) loader.hidden = true; };
      f.addEventListener("load", done);
      setTimeout(done, 20000);
      $("frames").appendChild(f); frames[app.slug] = f;
      f.classList.add("on");
    } else { $("frame-loader").hidden = true; }
  }

  /* ---------------------------------------------------------------- aksi */
  function logout(notice) {
    var tok = session && session.token;
    if (tok) { api({ action: "logout", token: tok }).catch(function () {}); }
    session = null; guru = null; $("guru-isi").textContent = ""; $("guru").hidden = true; $("profil-isi").textContent = ""; $("profil").hidden = true; profilCache = {}; profilData = null; clearSession(); clearChildSessions();
    try { sessionStorage.removeItem(CACHE_RINGKASAN); sessionStorage.removeItem("superapp_statistik_v2"); } catch (e) {}
    try { Object.keys(localStorage).filter(function (k) { return k.indexOf("pbk_") === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {} // cache RPLBK
    Object.keys(frames).forEach(function (k) { frames[k].remove(); }); frames = {};
    currentSlug = null; if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    showLogin(notice);
  }
  function closeMenu() { $("sidebar").classList.remove("open"); $("scrim").hidden = true; }

  $("login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var u = $("lg-user").value.trim(), p = $("lg-pass").value;
    if (!u || !p) return setMsg($("login-msg"), "Username dan password wajib diisi.");
    if ($("lg-kode").value.trim().toUpperCase() !== kode) { kodeBaru(); return setMsg($("login-msg"), "Kode keamanan salah. Ketik kode yang baru."); }
    masuk({ action: "login", username: u, password: p }, $("lg-remember").checked);
  });

  // Animasi gembok saat PIN diperiksa: berputar, lalu terbuka (benar) atau bergetar merah (salah)
  function animasiGembok() {
    if (!document.getElementById("css-gembok")) {
      var c = document.createElement("style"); c.id = "css-gembok";
      c.textContent = ".gbk{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:rgba(11,20,64,.88);color:#fff;font-weight:700}" +
        ".gbk-bulat{position:relative;width:132px;height:132px;display:flex;align-items:center;justify-content:center;color:#f6c945}" +
        ".gbk-bulat:before{content:'';position:absolute;inset:0;border-radius:50%;border:5px solid #ffffff2b;border-top-color:#f6c945;animation:gbk-putar .8s linear infinite}" +
        ".gbk svg{width:68px;height:68px;overflow:visible}.gbk-kait{transition:transform .35s ease;transform-origin:17px 11px}" +
        ".gbk.benar .gbk-bulat{color:#4ade80}.gbk.benar .gbk-bulat:before{animation:none;border-color:#4ade80}" +
        ".gbk.benar .gbk-kait{transform:translateY(-4px) rotate(-35deg)}" +
        ".gbk.salah .gbk-bulat{color:#f87171;animation:gbk-getar .45s ease 2}.gbk.salah .gbk-bulat:before{animation:none;border-color:#f87171}" +
        "@keyframes gbk-putar{to{transform:rotate(360deg)}}@keyframes gbk-getar{0%,100%{transform:translateX(0)}25%{transform:translateX(-12px)}75%{transform:translateX(12px)}}";
      document.head.appendChild(c);
    }
    var m = document.createElement("div"), mulai = Date.now();
    m.className = "gbk"; m.setAttribute("role", "status");
    m.innerHTML = '<div class="gbk-bulat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path class="gbk-kait" d="M7 11V7a5 5 0 0 1 10 0v4"/><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M12 15v2"/></svg></div><p></p>';
    var teks = m.querySelector("p"); teks.textContent = "Memeriksa PIN\u2026";
    document.body.appendChild(m);
    return {
      tutup: function () { m.remove(); },
      hasil: function (benar) {
        return new Promise(function (selesai) {
          setTimeout(function () {
            m.classList.add(benar ? "benar" : "salah");
            teks.textContent = benar ? "Berhasil masuk" : "Gagal masuk";
            setTimeout(function () { m.remove(); selesai(); }, 1000);
          }, Math.max(0, 600 - (Date.now() - mulai)));
        });
      }
    };
  }

  function masuk(data, ingat) {
    var btn = $("lg-submit"); btn.disabled = true; btn.textContent = "Memeriksa…"; setMsg($("login-msg"), "");
    var gembok = data.pin || data.pin_baru ? animasiGembok() : null;
    api(data)
      .then(function (r) {
        return gembok ? gembok.hasil(r.status === "success").then(function () { return r; }) : r;
      })
      .then(function (r) {
        if (r.status === "perlu_pin") return formPin("Masukkan PIN", [["pin", "PIN 6 angka"]], function (v) {
          masuk({ action: "login", username: data.username, password: data.password, pin: v.pin }, ingat);
        });
        if (r.status === "buat_pin" || r.kode === "LEMAH") {
          if (r.message) setMsg($("login-msg"), r.message);
          return formPin("Buat PIN Anda", BUAT, function (v) {
            masuk({ action: "login", username: data.username, password: data.password, pin_baru: v.pin_baru }, ingat);
          });
        }
        if (r.status !== "success") { kodeBaru(); return setMsg($("login-msg"), r.message || "Login gagal."); }
        clearChildSessions();                                   // buang sisa sesi akun lain
        session = { user: r.user, token: r.token, exp: Date.now() + SESSION_MS };
        saveSession(session, ingat);
        $("lg-pass").value = "";
        history.replaceState(null, "", location.pathname + location.search);
        showApp();
        popup("👋", greet() + "!", "Selamat datang, " + (session.user.nama || session.user.username) + ". Selamat bertugas mendampingi siswa.", "Mulai bekerja");
      })
      .catch(function () { if (gembok) gembok.tutup(); setMsg($("login-msg"), "Tidak dapat terhubung ke server. Periksa internet Anda."); })
      .finally(function () { btn.disabled = false; btn.textContent = "Masuk"; });
  }

  $("pw-toggle").addEventListener("click", function () {
    var i = $("lg-pass"), show = i.type === "password";
    i.type = show ? "text" : "password"; this.textContent = show ? "Sembunyi" : "Lihat";
    this.setAttribute("aria-label", show ? "Sembunyikan password" : "Tampilkan password");
  });
  $("btn-logout").addEventListener("click", function () { closeMenu(); popup("⚠️", "Yakin ingin keluar?", "Data yang belum disimpan di aplikasi akan hilang.", "Ya, keluar", function () { logout(); }, "Batal"); });
  $("btn-menu").addEventListener("click", function () {
    if (window.matchMedia("(max-width:860px)").matches) { $("sidebar").classList.add("open"); $("scrim").hidden = false; return; }
    var sembunyi = $("app-view").classList.toggle("tanpa-menu");
    try { localStorage.setItem("superapp_tanpa_menu", sembunyi ? "1" : ""); } catch (e) {}
  });
  try { if (localStorage.getItem("superapp_tanpa_menu")) $("app-view").classList.add("tanpa-menu"); } catch (e) {}
  $("scrim").addEventListener("click", closeMenu);
  $("kode-ganti").addEventListener("click", kodeBaru);
  $("btn-reload").addEventListener("click", function () {
    if (currentSlug === "guru-bk") return muatGuru(true);
    if (currentSlug === "profil") return muatProfil(nisnAktif, true);
    var f = frames[currentSlug]; if (!f) return;
    $("frame-loader").hidden = false;
    try { f.contentWindow.location.reload(); } catch (e) { f.src = f.src; }
  });
  window.addEventListener("hashchange", route);


  /* ---------------------------------------------------------------- PROFIL 360 */
  // Layanan SIAP BK hanya milik guru yang login (disaring di SERVER, siap-bk-api -> profil360).
  function apiBK(body) {
    var ctrl = new AbortController(), t = setTimeout(function () { ctrl.abort(); }, 30000);
    body.token = session && session.token;
    return fetch(CFG.fn("siap-bk-api"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctrl.signal })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (r && r.code === "SESI_HABIS") { logout("Sesi Anda telah berakhir. Silakan masuk kembali."); throw new Error("sesi"); } return r; })
      .finally(function () { clearTimeout(t); });
  }
  function kotakCari() {
    var k = el("section", "cari360");
    k.innerHTML = '<div class="c-judul"><b>Profil Siswa 360°</b><small>Cari siswa untuk melihat rekam jejak layanan Anda</small></div>' +
      '<div class="c-isian"><input type="search" id="cari360-q" placeholder="Ketik nama atau NISN siswa…" autocomplete="off" aria-label="Cari siswa"></div>' +
      '<ul class="c-hasil" id="cari360-hasil" hidden></ul>';
    var q = k.querySelector("input"), ul = k.querySelector("ul"), tunda = null, nomor = 0;
    function tampil(daftar, pesan) {
      ul.hidden = false; ul.textContent = "";
      if (pesan) { var li = el("li", "kosong", pesan); ul.appendChild(li); return; }
      daftar.forEach(function (x) {
        var li = el("li"), a = el("a"); a.href = "#/profil/" + encodeURIComponent(x.nisn);
        a.innerHTML = "<b></b><small></small>"; a.querySelector("b").textContent = x.nama_lengkap || "-";
        a.querySelector("small").textContent = [x.kelas, "NISN " + x.nisn, ].filter(Boolean).join(" · ");
        if (x.status_sekolah && x.status_sekolah !== "Aktif") a.querySelector("b").appendChild(el("span", "st-siswa " + x.status_sekolah.toLowerCase(), x.status_sekolah));
        li.appendChild(a); ul.appendChild(li);
      });
    }
    q.addEventListener("input", function () {
      clearTimeout(tunda); var v = q.value.trim();
      if (v.length < 2) { ul.hidden = true; return; }
      tunda = setTimeout(function () {
        var n = ++nomor;
        apiBK({ action: "cariSiswa", q: v }).then(function (r) {
          if (n !== nomor) return;
          if (r.status !== "success") return tampil([], r.message || "Pencarian gagal.");
          tampil(r.data, r.data.length ? "" : "Siswa tidak ditemukan.");
        }).catch(function (e) { if (n === nomor && e.message !== "sesi") tampil([], "Tidak dapat terhubung ke server."); });
      }, 300);
    });
    return k;
  }
  function tglId(t) { var d = new Date(t); return t && !isNaN(d) ? d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-"; }
  var profilData = null, profilMuat = 0, tabAktif = "ringkas", saringan = { tahun: "", semester: "", dari: "", sampai: "" };
  function tgl10(t) { return String(t || "").slice(0, 10); }
  function lolos(tahun, semester, tanggal) {
    var f = saringan;
    if (f.tahun && String(tahun || "").trim() && String(tahun).trim() !== f.tahun) return false;
    if (f.semester && String(semester || "").trim() && String(semester).trim().toLowerCase() !== f.semester.toLowerCase()) return false;
    var t = tgl10(tanggal);
    if (t && f.dari && t < f.dari) return false;
    if (t && f.sampai && t > f.sampai) return false;
    return true;
  }
  function tampilProfil(d, waktuMuat) { profilData = d; profilMuat = waktuMuat || Date.now(); tabAktif = "ringkas"; saringan = { tahun: "", semester: "", dari: "", sampai: "" }; gambarProfil(true); }
  function gambarProfil(awal) {
    var d = profilData, p = d.profil || {}, f = saringan;
    var riwayat = d.riwayat.filter(function (r) { return lolos(r.tahun, r.semester, r.tanggal); }),
        absen = d.absen.filter(function (a) { return lolos(a.tahun, a.semester, a.tanggal); }),
        aum = d.aum.filter(function (h) { return lolos(h.id_tahun, "", h.timestamp); }),
        persona = d.persona.filter(function (x) { return lolos(x.tahun_ajaran, x.semester, ""); });
    var saya = riwayat.filter(function (r) { return !r.umum; }),
        pel = riwayat.filter(function (r) { return r.sheet === "19_Catatan_Pelanggaran"; }),
        pre = riwayat.filter(function (r) { return r.sheet === "20_Catatan_Prestasi"; }),
        sit = riwayat.filter(function (r) { return r.sheet === "titip_sitaan"; }),
        simpan = sit.filter(function (r) { return r.disimpan; }).length;
    var hit = { hadir: 0, sakit: 0, izin: 0, alpa: 0 };
    absen.forEach(function (a) { var k = String(a.status || "").toLowerCase(); if (k in hit) hit[k]++; });
    var totAbsen = hit.hadir + hit.sakit + hit.izin + hit.alpa;
    // Rekap Persona disimpan 1 baris per tes (kolom tes lain kosong) -> gabungkan; baris lebih baru menimpa
    var per = null;
    persona.forEach(function (x) {
      per = per || {};
      Object.keys(x).forEach(function (k) { if (x[k] !== null && x[k] !== undefined && x[k] !== "") per[k] = x[k]; });
    });
    var tesBlok = function (judul, dominan, dimensi, persenTotal, tambahan) {
      var skor = dimensi.map(function (m) { return per && per[m[1]] !== undefined && per[m[1]] !== null ? Number(per[m[1]]) : null; });
      var ada = !!dominan || skor.some(function (v) { return v !== null; });
      if (!ada) return '<div class="p-aum"><h4>' + esc(judul) + '</h4><p class="p-kosong">Belum mengisi tes ini.</p></div>';
      var total = skor.reduce(function (a, v) { return a + (v || 0); }, 0), maks = Math.max.apply(null, skor.map(function (v) { return v || 0; }));
      var bars = dimensi.map(function (m, i) {
        var v = skor[i]; if (v === null) return "";
        var lebar = persenTotal ? (total ? Math.round(v * 100 / total) : 0) : (maks ? Math.round(v * 100 / maks) : 0);
        var label = m[0] + (persenTotal && total ? " · " + Math.round(v * 100 / total) + "%" : "");
        var tebal = (v === maks && maks > 0) ? "font-weight:700;" : "";
        return '<div class="p-bar"><span style="' + tebal + '">' + esc(label) + '</span><i><u style="width:' + lebar + '%"></u></i><b>' + esc(v) + "</b></div>";
      }).join("");
      return '<div class="p-aum"><h4>' + esc(judul) + ': <b>' + esc(dominan || "-") + "</b></h4>" + bars + (tambahan || "") + "</div>";
    };
    // Ikon 3D sesuai nama: bentuk bersisi tebal (bayangan) + permukaan bergradasi.
    if (!document.getElementById("ik3d-warna")) {
      var warna = { b: ["#a9e2ff", "#2f7fd6"], h: ["#b7f3d3", "#1f9e6e"], k: ["#ffe0a8", "#e0861f"], p: ["#ffc3d8", "#dc4a7e"], u: ["#d9ccff", "#6d4fc9"], y: ["#fff3a8", "#eda80f"], r: ["#ffb4a8", "#d93f35"] };
      document.body.insertAdjacentHTML("beforeend", '<svg id="ik3d-warna" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + Object.keys(warna).map(function (k) {
        return '<radialGradient id="ik-' + k + '" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="' + warna[k][0] + '"/><stop offset="1" stop-color="' + warna[k][1] + '"/></radialGradient>'; }).join("") + "</defs></svg>");
    }
    var ikon3d = function (label) {
      var T = { b: "#22609f", h: "#157250", k: "#a9610f", p: "#a82f5b", u: "#4c3598", y: "#b07a06", r: "#9e2a22" };
      var B = function (d, w) { return '<path d="' + d + '" fill="' + T[w] + '" transform="translate(0 3)"/><path d="' + d + '" fill="url(#ik-' + w + ')"/>'; };
      var G = function (d, c, t) { return '<path d="' + d + '" fill="none" stroke="' + (c || "#fff") + '" stroke-width="' + (t || 3.5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
      var O = function (x, y, r, w) { return B("M" + (x - r) + " " + y + "a" + r + " " + r + " 0 1 0 " + 2 * r + " 0a" + r + " " + r + " 0 1 0 " + -2 * r + " 0", w); };
      var kertas = "M10 10h28q4 0 4 4v24q0 4-4 4H10q-4 0-4-4V14q0-4 4-4z", badan = "M10 43q0-17 14-17t14 17z";
      var I = {
        "Layanan Anda": B("M6 8h26q4 0 4 4v13q0 4-4 4H18l-9 7v-7H6q-4 0-4-4V12q0-4 4-4z", "b") + B("M24 21h18q4 0 4 4v10q0 4-4 4h-2v6l-8-6h-8q-4 0-4-4V25q0-4 4-4z", "p") + G("M24 30h.1M32 30h.1M40 30h.1", "#fff", 4),
        "Pelanggaran": B("M24 4q3 0 5 3l16 29q3 7-5 7H8q-8 0-5-7L19 7q2-3 5-3z", "y") + G("M24 16v13M24 36h.1", "#5a3b00", 5),
        "Prestasi": G("M13 11H6q0 13 11 13M35 11h7q0 13-11 13", "#d99a0c", 4) + B("M13 6h22v13q0 12-11 12T13 19z", "y") + B("M20 30h8v7h7v6H13v-6h7z", "k") + G("M19 12v7q0 4 2 6", "#fff", 3),
        "Barang disita": B("M8 20h32v22H8z", "k") + B("M5 11h38v10H5z", "k") + B("M20 11h8v31h-8z", "p") + G("M24 10q-13-12-12 0zq13-12 12 0z", "#dc4a7e", 3),
        "Hadir": B(kertas, "h") + G("M14 27l7 7 13-14", "#fff", 5),
        "Sakit": B("M18 7a6 6 0 0 1 12 0v22a11 11 0 1 1-12 0z", "b") + O(24, 37, 7, "r") + G("M24 36V14", "#d93f35", 5),
        "Izin": B(kertas, "k") + G("M9 15l15 13 15-13"),
        "Alpa": B(kertas, "r") + G("M16 19l16 16M32 19L16 35", "#fff", 5),
        "Jenis kelamin": O(17, 29, 11, "b") + O(32, 18, 11, "p") + G("M17 29h.1M32 18h.1", "#fff", 7),
        "Tempat, tgl lahir": B("M7 24h34v19H7z", "p") + B("M11 17h26v9H11z", "y") + G("M7 30q5 6 9 0t8 0 8 0 9 0") + G("M24 16V9", "#2f7fd6", 4) + O(24, 6, 3, "k"),
        "Agama": B("M4 11q11-5 20 2 9-7 20-2v27q-11-4-20 3-9-7-20-3z", "h") + G("M24 14v26M10 19l8 2M10 27l8 2M38 19l-8 2M38 27l-8 2", "#fff", 2.5),
        "Alamat": B("M24 3c10 0 17 7 17 16 0 11-17 26-17 26S7 30 7 19C7 10 14 3 24 3z", "r") + O(24, 19, 7, "y"),
        "No. HP": B("M15 3h18q4 0 4 4v34q0 4-4 4H15q-4 0-4-4V7q0-4 4-4z", "u") + B("M15 10h18v27H15z", "b") + G("M22 41h4"),
        "Tinggal bersama": B("M10 22h28v21H10z", "k") + B("M24 4l22 19H2z", "r") + B("M19 30h10v13H19z", "u"),
        "Cita-cita": B("M24 3l6 13 14 2-10 10 3 15-13-8-13 8 3-15L4 18l14-2z", "y") + G("M18 22l4-7", "#fff", 3),
        "Ayah": B(badan, "b") + O(24, 14, 10, "k") + G("M24 29l-3 9 3 4 3-4z", "#22609f", 3),
        "Ibu": O(24, 17, 14, "u") + B(badan, "p") + O(24, 16, 9, "k"),
        "Wali": B("M24 3l18 7v13q0 15-18 22Q6 38 6 23V10z", "u") + O(24, 18, 6, "y") + B("M14 34q1-9 10-9t10 9q-4 5-10 7-6-2-10-7z", "y")
      }[String(label).replace(/ \d+%$/, "").trim()];
      return I ? '<svg class="p-ikon" viewBox="0 0 48 50" aria-hidden="true">' + I + "</svg>" : "";
    };
    var kartu = function (angka, label, kelas) { return '<div class="p-angka ' + (kelas || "") + '">' + ikon3d(label) + '<b>' + esc(angka) + "</b><span>" + esc(label) + "</span></div>"; };
    var baris = function (a, b) { return '<div class="p-id">' + ikon3d(a) + "<span><dt>" + esc(a) + "</dt><dd>" + esc(b || "-") + "</dd></span></div>"; };

    // opsi filter dari data yang ada
    var tahunSet = {};
    [].concat(d.riwayat.map(function (r) { return r.tahun; }), d.absen.map(function (a) { return a.tahun; }),
              d.aum.map(function (h) { return h.id_tahun; }), d.persona.map(function (x) { return x.tahun_ajaran; }))
      .forEach(function (t) { t = String(t || "").trim(); if (t && t !== "-") tahunSet[t] = 1; });
    var tahunOpsi = Object.keys(tahunSet).sort().reverse();
    var opsi = function (nilai, teks, pilih) { return '<option value="' + esc(nilai) + '"' + (pilih === nilai ? " selected" : "") + ">" + esc(teks) + "</option>"; };
    var saring = '<details class="p-saring-wrap" id="p-saring-wrap"><summary><span>Filter</span> <small id="p-saring-info"></small></summary><form class="p-saring" id="p-saring"><label>Tahun ajaran<select name="tahun">' + opsi("", "Semua", f.tahun) +
      tahunOpsi.map(function (t) { return opsi(t, t, f.tahun); }).join("") + '</select></label>' +
      '<label>Semester<select name="semester">' + opsi("", "Semua", f.semester) + opsi("Ganjil", "Ganjil", f.semester) + opsi("Genap", "Genap", f.semester) + "</select></label>" +
      '<label>Dari tanggal<input type="date" name="dari" value="' + esc(f.dari) + '"></label>' +
      '<label>Sampai tanggal<input type="date" name="sampai" value="' + esc(f.sampai) + '"></label>' +
      '<button type="button" class="btn ghost" id="p-reset">Atur ulang</button></form></details>';

    var kS = riwayat.filter(function (r) { return r.konsul === "Siswa"; }).length,
        kO = riwayat.filter(function (r) { return r.konsul === "Orangtua"; }).length;
    var ringkasKonsul = kS + kO ? "<p><b>Konsultasi " + (kS + kO) + " kali</b> (Siswa " + kS + ", Orang Tua/Wali " + kO + ")</p>" : "";

    // Timeline riwayat: kategori -> [kelas warna, ikon]
    var KAT = {
      "titip_sitaan": ["pel", "📦"], "19_Catatan_Pelanggaran": ["pel", "⚠️"], "20_Catatan_Prestasi": ["pre", "🏆"],
      "7_Layanan_Individu": ["kon", "💬"], "8_Layanan_Kelompok": ["kon", "👥"], "9_Bimbingan_Kelompok": ["kon", "👥"],
      "10_Konsultasi": ["tin", "🗣️"], "12_Konferensi_Kasus": ["tin", "📋"], "13_Alih_Tangan_Kasus": ["tin", "🔁"],
      "14_Mediasi": ["tin", "⚖️"], "15_Advokasi": ["tin", "🛡️"], "21_Layanan_Kolaborasi": ["tin", "🤝"],
      "17_Catatan_Anekdot": ["cat", "📝"], "18_Kunjungan_Rumah": ["cat", "🏠"]
    };
    var tl = riwayat.length ? riwayat.map(function (r, n) {
      var k = r.surat ? ["sur", "✉️"] : (KAT[r.sheet] || ["kon", "💬"]),
          besar = k[0] === "pel" || k[0] === "pre",
          panjang = String(r.uraian || "").length > 110,
          tgl = esc(tglId(r.tanggal)),
          meta = [r.bidang, [r.tahun, r.semester].filter(Boolean).join(" ")].filter(Boolean).join(" · "),
          tag = r.surat ? "Persuratan" : r.umum ? (r.milikSaya ? "Catatan Anda" : "Umum, semua guru BK") : "";
      return '<li class="tl-' + k[0] + (besar ? " tl-besar" : "") + '" style="--i:' + Math.min(n, 10) + '">' +
        '<span class="tl-dot" aria-hidden="true"><i>' + k[1] + "</i></span>" +
        '<article class="tl-kartu"><time class="tl-tgl tl-dalam">' + tgl + "</time>" +
        '<div class="tl-judul"><b>' + esc(r.jenis) + "</b>" +
        (r.konsul ? '<span class="tl-chip ' + (r.konsul === "Orangtua" ? "ortu" : "siswa") + '">' + (r.konsul === "Orangtua" ? "👪 Orang tua" : "👤 Siswa") + "</span>" : "") +
        (tag ? '<span class="tl-tag">' + esc(tag) + "</span>" : "") + "</div>" +
        (meta ? '<small class="tl-meta">' + esc(meta) + "</small>" : "") +
        (r.uraian ? '<p class="tl-uraian' + (panjang ? " potong" : "") + '">' + esc(r.uraian) + "</p>" +
          (panjang ? '<button type="button" class="tl-lagi" aria-expanded="false">Selengkapnya</button>' : "") : "") +
        '</article><time class="tl-tgl tl-luar" aria-hidden="true">' + tgl + "</time></li>";
    }).join("") : '<li class="kosong">Tidak ada riwayat layanan pada pilihan ini.</li>';

    // AUM: skor_akhir berupa teks JSON {"seluruh":[{bidang,pct,skor,...}]}
    var aumHtml = aum.length ? aum.map(function (h) {
      var isi = []; try { isi = JSON.parse(h.skor_akhir).seluruh || []; } catch (e) {}
      isi = isi.slice().sort(function (a, b) { return b.pct - a.pct; });
      return '<div class="p-aum"><h4>' + esc(h.id_tahun || "-") + " · " + esc(tglId(h.timestamp)) + "</h4>" +
        (isi.length ? isi.map(function (t) {
          return '<div class="p-bar' + (t.pct >= 71 ? " tinggi" : "") + '"><span>' + esc(t.bidang) + "</span><i><u style=\"width:" + Math.max(0, Math.min(100, Number(t.pct) || 0)) + '%"></u></i><b>' + esc(t.pct) + "%</b></div>";
        }).join("") : "<p>Rincian skor tidak terbaca.</p>") + "</div>";
    }).join("") : "<p class=\"p-kosong\">Belum ada hasil AUM pada pilihan ini.</p>";

    var fotoUrl = String(p.foto_url || ""), m = fotoUrl.indexOf("drive.google") > -1 && fotoUrl.match(/[-\w]{25,}/);
    if (m) fotoUrl = "https://drive.google.com/thumbnail?sz=w300&id=" + m[0];
    var persen = function (n) { return totAbsen ? Math.round(n * 100 / totAbsen) + "%" : ""; };
    var badan =
      '<div class="p-pane" data-pane="ringkas">' +
        '<div class="p-angka-baris">' + kartu(saya.length, "Layanan Anda") + kartu(pel.length, "Pelanggaran") + kartu(pre.length, "Prestasi") + kartu(d.sitaanGagal ? "?" : sit.length, "Barang disita") + "</div>" +
        (d.sitaanGagal ? '<p class="p-kosong">Data barang sitaan gagal dimuat.</p>' : simpan ? "<p><b>⚠️ " + simpan + " barang sitaan masih disimpan di BK.</b></p>" : "") +
        '<h3 class="p-sub">Kehadiran' + (totAbsen ? " (" + totAbsen + " hari tercatat)" : "") + "</h3>" +
        (totAbsen ? '<div class="p-angka-baris">' + kartu(hit.hadir, "Hadir " + persen(hit.hadir), "h") + kartu(hit.sakit, "Sakit " + persen(hit.sakit), "s") +
          kartu(hit.izin, "Izin " + persen(hit.izin), "i") + kartu(hit.alpa, "Alpa " + persen(hit.alpa), "a") + "</div>" : '<p class="p-kosong">Belum ada data absen pada pilihan ini.</p>') +
        '<p class="p-aturan">Layanan konseling yang tampil hanya yang Anda catat sendiri. Pelanggaran, prestasi, barang sitaan, dan persuratan siswa bersifat umum untuk semua guru BK. Data dimuat pukul ' + jam(profilMuat) + ' (tombol ⟳ di atas untuk memuat ulang).</p></div>' +
      '<div class="p-pane" data-pane="riwayat">' + ringkasKonsul + '<ul class="p-tl">' + tl + "</ul></div>" +
      '<div class="p-pane" data-pane="tes"><h3 class="p-sub">Hasil AUM (persentase per topik masalah)</h3>' + aumHtml +
        '<h3 class="p-sub">Hasil PERSONA</h3>' +
        tesBlok("Minat Karir (RIASEC)", per && per.dominan_riasec, [["Realistis", "skor_r"], ["Investigatif", "skor_i"], ["Artistik", "skor_a"], ["Sosial", "skor_s"], ["Wirausaha", "skor_e"], ["Konvensional", "skor_c"]]) +
        tesBlok("Bakat / Kecerdasan Majemuk", per && per.dominan_bakat, [["Linguistik", "skor_ling"], ["Logika-Matematika", "skor_log"], ["Spasial", "skor_spas"], ["Kinestetik-Jasmani", "skor_kin"], ["Musikal", "skor_mus"], ["Interpersonal", "skor_inter"], ["Intrapersonal", "skor_intra"], ["Naturalis", "skor_nat"], ["Eksistensial", "skor_eks"]]) +
        tesBlok("Gaya Belajar", per && per.dominan_gayabelajar, [["Visual", "skor_visual"], ["Auditori", "skor_auditori"], ["Kinestetik", "skor_kinestetik"]], true) +
        tesBlok("Kepribadian", per && per.dominan_kepribadian, [["Keterbukaan", "skor_o_kep"], ["Kehati-hatian", "skor_c_kep"], ["Ekstraversi", "skor_e_kep"], ["Mudah Bersepakat", "skor_a_kep"], ["Ketidakstabilan Emosi", "skor_n_kep"]], false, '<p class="p-kosong">Pada Ketidakstabilan Emosi, skor tinggi berarti lebih mudah cemas, bukan nilai yang lebih baik.</p>') +
        tesBlok("Kebiasaan Belajar" + (per && per.total_skor_kebiasaan != null && per.total_skor_kebiasaan !== "" ? " (total " + per.total_skor_kebiasaan + ")" : ""), per && per.kategori_kebiasaan, [["Manajemen Waktu", "keb_manajemen_waktu"], ["Motivasi & Presensi", "keb_motivasi_presensi"], ["Konsentrasi & Strategi", "keb_konsentrasi_strategi"], ["Regulasi Gawai", "keb_regulasi_digital"], ["Kecemasan & Integritas", "keb_kecemasan_integritas"]]) +
        '<p class="p-aturan">Batang menunjukkan perbandingan antar dimensi pada tes yang sama (Gaya Belajar: proporsi dari seluruh soal). Dimensi dengan skor tertinggi dicetak tebal.</p></div>' +
      '<div class="p-pane" data-pane="identitas"><dl>' + baris("Jenis kelamin", p.jenis_kelamin) + baris("Tempat, tgl lahir", [p.tempat_lahir, p.tanggal_lahir].filter(Boolean).join(", ")) +
        baris("Agama", p.agama) + baris("Alamat", p.alamat_siswa) + baris("No. HP", p.no_hp_siswa) + baris("Tinggal bersama", p.tinggal_bersama) +
        baris("Cita-cita", p.cita_cita) + baris("Ayah", p.nama_ayah) + baris("Ibu", p.nama_ibu) + baris("Wali", p.nama_wali) + "</dl>" +
        '<a class="btn ghost" href="#/siap-bk" style="margin-top:10px">Cetak Buku Siswa di SIAP BK</a></div>';
    var aktif = [f.tahun, f.semester, f.dari && "dari " + f.dari, f.sampai && "s.d. " + f.sampai].filter(Boolean);
    var info = aktif.length ? aktif.join(" · ") : "Semua data";
    var tabs = [["ringkas", "Ringkasan"], ["riwayat", "Riwayat (" + riwayat.length + ")"], ["tes", "Tes"], ["identitas", "Identitas"]];

    if (!awal && $("p-badan")) {
      $("p-badan").innerHTML = badan; $("p-saring-info").textContent = info;
      Array.prototype.forEach.call(document.querySelectorAll(".p-tab"), function (b) { var t = tabs.filter(function (x) { return x[0] === b.dataset.tab; })[0]; if (t) b.textContent = t[1]; });
      return;
    }   // filter diubah: hanya isi yang diganti, kolom filter tetap fokus
    $("profil-isi").innerHTML =
      '<a class="btn ghost g-balik" href="#/">‹ Beranda</a>' +
      '<article class="g-detail p360"><header><span class="guru-foto">' + esc(String(p.nama_lengkap || "?").charAt(0)) +
      (/^https?:/.test(fotoUrl) ? '<img src="' + esc(fotoUrl) + '" alt="" onerror="this.remove()">' : "") + "</span>" +
      "<h2>" + esc(p.nama_lengkap) + "</h2><p>" + esc([p.kelas, "NISN " + p.nisn].filter(Boolean).join(" · ")) + "</p>" +
      '<span class="st-siswa ' + esc(String(p.status_sekolah || "Aktif").toLowerCase()) + '">' + esc(p.status_sekolah || "Aktif") + "</span></header>" +
      '<div class="g-data">' + (p.status_sekolah && p.status_sekolah !== "Aktif" ?
        '<p class="st-pita ' + esc(p.status_sekolah.toLowerCase()) + '" role="status">' + esc(({ Lulus: "Siswa ini sudah lulus.", Keluar: "Siswa ini sudah keluar dari sekolah.", Pindah: "Siswa ini sudah pindah sekolah." })[p.status_sekolah] || "Siswa ini tidak aktif.") + "</p>" : "") + saring + '<nav class="p-tabs" role="tablist">' +
      tabs.map(function (t) { return '<button type="button" role="tab" class="p-tab" data-tab="' + t[0] + '">' + esc(t[1]) + "</button>"; }).join("") +
      '</nav><div id="p-badan" data-tab="' + esc(tabAktif) + '">' + badan + "</div></div></article>";
    $("p-saring-info").textContent = info;
    Array.prototype.forEach.call(document.querySelectorAll(".p-tab"), function (b) {
      b.setAttribute("aria-selected", b.dataset.tab === tabAktif ? "true" : "false");
      b.addEventListener("click", function () {
        tabAktif = b.dataset.tab; $("p-badan").dataset.tab = tabAktif;
        Array.prototype.forEach.call(document.querySelectorAll(".p-tab"), function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
        $("profil").scrollTop = 0;
      });
    });
    $("p-badan").addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest(".tl-lagi"); if (!t) return;
      var p = t.previousElementSibling, terpotong = p.classList.toggle("potong");
      t.textContent = terpotong ? "Selengkapnya" : "Sembunyikan"; t.setAttribute("aria-expanded", terpotong ? "false" : "true");
    });
    var form = $("p-saring");
    function baca() { var fd = new FormData(form); saringan = { tahun: fd.get("tahun") || "", semester: fd.get("semester") || "", dari: fd.get("dari") || "", sampai: fd.get("sampai") || "" }; gambarProfil(false); }
    form.addEventListener("change", baca);
    $("p-reset").addEventListener("click", function () { form.reset(); baca(); });
  }
  // Cache profil 10 menit, hanya di memori tab ini (hilang saat tutup tab / keluar). Dipisah per guru.
  var CACHE_PROFIL_MS = 10 * 60 * 1000, profilCache = {}, nisnAktif = "";
  function jam(t) { return new Date(t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }); }
  function muatProfil(nisn, paksa) {
    var kunci = session.user.username + "|" + nisn, c = profilCache[kunci];
    if (!paksa && c && Date.now() - c.t < CACHE_PROFIL_MS) { tampilProfil(c.d, c.t); $("profil").scrollTop = 0; return; }
    $("profil-isi").innerHTML = "<p>Memuat profil…</p>";
    var tok = session.token;
    apiBK({ action: "profil360", nisn: nisn }).then(function (r) {
      if (!session || session.token !== tok || currentSlug !== "profil" || nisnAktif !== nisn) return;
      if (r.status !== "success") { $("profil-isi").innerHTML = '<a class="btn ghost g-balik" href="#/">‹ Beranda</a><p>' + esc(r.message || "Gagal memuat profil.") + "</p>"; return; }
      var t = Date.now(); profilCache[kunci] = { t: t, d: r.data };
      tampilProfil(r.data, t);
      $("profil").scrollTop = 0;
    }).catch(function (e) { if (e.message !== "sesi") $("profil-isi").innerHTML = '<a class="btn ghost g-balik" href="#/">‹ Beranda</a><p>Tidak dapat terhubung ke server.</p>'; });
  }
  function openProfil(m) {
    currentSlug = "profil"; setActive("");
    $("home").hidden = true; $("frames").hidden = true; $("guru").hidden = true; $("profil").hidden = false;
    $("crumb-title").textContent = "Profil Siswa 360°"; document.title = "Profil Siswa — SOBAT BK";
    $("btn-reload").hidden = false; $("btn-newtab").hidden = true;
    Object.keys(frames).forEach(function (k) { frames[k].classList.remove("on"); });
    var nisn = m && decodeURIComponent(m[1]); if (!nisn) return go("");
    nisnAktif = nisn; muatProfil(nisn, false);
  }

  // ---- daftar Guru BK (diambil hanya saat dibuka, lalu disimpan di memori)
  var guru = null, guruToken = "";
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function foto(g) {
    var u = String(g.foto || ""), m = u.indexOf("drive.google") > -1 && u.match(/[-\w]{25,}/);
    if (m) u = "https://drive.google.com/thumbnail?sz=w200&id=" + m[0];
    return '<span class="guru-foto">' + esc(String(g.nama || "?").charAt(0)) +
      (/^https?:/.test(u) ? '<img src="' + esc(u) + '" alt="" loading="lazy" onerror="this.remove()">' : "") + "</span>";
  }
  function kartuGuru(g) {
    return '<button type="button" class="gk' + (g.saya ? " saya" : "") + '" data-i="' + guru.indexOf(g) + '">' + foto(g) +
      "<span><b>" + esc(g.nama) + "</b><small>" + esc(g.status_id + " " + (g.nip || "-")) + "</small>" + (g.saya ? "<em>Profil Anda</em>" : "") + '</span><i aria-hidden="true">›</i></button>';
  }
  function daftarGuru() {
    var urut = guru.filter(function (g) { return g.saya; }).concat(guru.filter(function (g) { return !g.saya; }));
    $("guru-isi").innerHTML = '<div class="g-kepala"><span class="g-ikon">' + ikonBeranda("tim") + '</span><h2>Tim Guru BK</h2><p>' + guru.length + " guru. Pilih nama untuk melihat data lengkap.</p></div>" +
      '<div class="g-grid">' + urut.map(kartuGuru).join("") + "</div>";
  }
  function detailGuru(g) {
    var wa = String(g.wa || "").replace(/\D/g, "").replace(/^0/, "62");
    var tgl = /^(\d{4})-(\d\d)-(\d\d)$/.exec(g.tanggal_lahir || "");
    var bagian = function (judul, isi) {
      return "<section><h3>" + ikonBeranda({ "Kepegawaian": "siap-bk", "Data pribadi": "orang", "Kontak": "sobat-bk" }[judul]) + judul + "</h3><dl>" + isi.map(function (x) { return "<div><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1] || "-") + "</dd></div>"; }).join("") + "</dl></section>";
    };
    $("guru-isi").innerHTML = '<button type="button" class="btn ghost g-balik" data-i="-1">‹ Semua guru</button><article class="g-detail"><header>' + foto(g) +
      "<h2>" + esc(g.nama) + "</h2><p>Guru Bimbingan dan Konseling</p><div>" +
      (wa ? '<a target="_blank" rel="noopener" href="https://wa.me/' + wa + '">Chat WhatsApp</a>' : "") +
      (g.email ? '<a href="mailto:' + esc(g.email) + '">Kirim email</a>' : "") + '</div></header><div class="g-data">' +
      bagian("Kepegawaian", [[g.status_id, g.nip], ["Pendidikan terakhir", g.pendidikan]]) +
      bagian("Data pribadi", [["Jenis kelamin", g.kelamin], ["Tempat lahir", g.tempat_lahir], ["Tanggal lahir", tgl ? tgl[3] + "-" + tgl[2] + "-" + tgl[1] : g.tanggal_lahir], ["Agama", g.agama]]) +
      bagian("Kontak", [["No. WA", g.wa], ["Email", g.email], ["Alamat", g.alamat]]) + "</div></article>";
    $("guru").scrollTop = 0;
  }
  function muatGuru(paksa) {
    if (!paksa && guru && guruToken === session.token) return daftarGuru();
    var token = session.token;
    $("guru-isi").innerHTML = "<p>Memuat…</p>";
    api({ action: "guru_bk", username: session.user.username, token: token })
      .then(function (r) {
        if (!session || session.token !== token) return;
        if (r.status !== "success") { $("guru-isi").innerHTML = "<p>" + esc(r.message || "Gagal memuat data.") + "</p>"; return; }
        guru = r.data; guruToken = token; daftarGuru();
      })
      .catch(function () { $("guru-isi").innerHTML = "<p>Tidak dapat terhubung ke server. Tekan tombol muat ulang di atas.</p>"; });
  }
  function openGuru() {
    currentSlug = "guru-bk"; setActive(currentSlug);
    $("home").hidden = true; $("frames").hidden = true; $("guru").hidden = false;
    $("crumb-title").textContent = "Guru BK"; document.title = "Guru BK — SOBAT BK";
    $("btn-reload").hidden = false; $("btn-newtab").hidden = true;
    muatGuru();
  }
  $("btn-guru").addEventListener("click", function () { go("guru-bk"); closeMenu(); });
  $("guru-isi").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-i]"); if (!b) return;
    if (b.dataset.i < 0) daftarGuru(); else detailGuru(guru[b.dataset.i]);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  // ---- offline & kedaluwarsa sesi
  function netState() { $("offline").hidden = navigator.onLine; }
  window.addEventListener("online", netState); window.addEventListener("offline", netState);
  setInterval(function () { if (session && session.exp && Date.now() > session.exp) logout("Sesi Anda telah berakhir. Silakan masuk kembali."); }, 30000);

  /* ---------------------------------------------------------------- mulai */
  Array.prototype.forEach.call(document.querySelectorAll(".yr"), function (e) { e.textContent = new Date().getFullYear(); });
  
  netState();
  session = loadSession();
  if (!session) { showLogin(); }
  else {
    api({ action: "cek", username: session.user.username, token: session.token })
      .then(function (r) {
        if (r.status === "success") { session.user = r.user; showApp(); }
        else { session = null; clearSession(); clearChildSessions(); showLogin(r.message || "Sesi berakhir, silakan masuk kembali."); }
      })
      .catch(function () { showApp(); });   // offline / server tidak terjangkau: tetap tampilkan, server akan menolak bila token tak sah
  }
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
})();
// Alamat & Kontak: tampil di bagian bawah Beranda, diisi Admin lewat menu sidebar.
(function () {
  var HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"], ZONA = { WIB: 7, WITA: 8, WIT: 9 };
  var SOSIAL = [["instagram", "Instagram"], ["facebook", "Facebook"], ["youtube", "YouTube"], ["tiktok", "TikTok"]];
  var data = {};
  var css = document.createElement("style");
  css.textContent = `
.kt{margin:28px auto;width:min(1100px,calc(100% - 32px));box-sizing:border-box;padding:24px 18px;border-radius:24px;color:#fff;background:linear-gradient(160deg,#0b1440,#14225c 55%,#2a3f8f);border:1.5px solid #d4af37}
.kt h3{margin:0 0 18px;text-align:center;font:700 22px 'Playfair Display',Georgia,serif;color:#f6e3a1}
.kt-isi{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))}
.kt iframe{width:100%;height:100%;min-height:240px;border:0;border-radius:16px;background:#e3eafb}
.kt-peta{min-height:240px;width:100%;border:1.5px dashed #d4af37;border-radius:16px;background:#ffffff14;color:#fff;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer}
.kt p{margin:0 0 14px;line-height:1.6;font-size:14px;overflow-wrap:anywhere}.kt b{color:#f6e3a1}
.kt a{display:inline-block;margin:0 8px 8px 0;padding:9px 16px;border:1px solid #d4af37;border-radius:99px;color:#fff;font-size:13px;font-weight:700;text-decoration:none}
.kt a.wa{background:#15803d;border-color:#15803d}.kt a:focus-visible{outline:3px solid #f59e0b}
.kt table{width:100%;margin:6px 0 12px;font-size:14px;border-collapse:collapse;color:#fff}.kt td{padding:4px 0;border-bottom:1px solid #ffffff22}.kt td+td{text-align:right}
.kt .st{margin-left:8px;padding:2px 10px;border-radius:99px;font-size:12px;font-weight:800;background:#fee2e2;color:#991b1b}.kt .st.on{background:#dcfce7;color:#166534}
.kf{margin:auto;width:min(560px,calc(100% - 24px));max-height:88vh;padding:22px;border:0;border-radius:20px;color:#0f1b3d;background:#fff;overflow:auto}
.kf::backdrop{background:rgba(15,27,61,.6)}.kf h3{margin:0 0 12px;font-size:20px;font-weight:800}
.kf label{display:block;margin-top:12px;font-size:13px;font-weight:700}
.kf :is(input,select,textarea){box-sizing:border-box;width:100%;margin-top:4px;padding:10px;font:inherit;font-size:16px;border:1px solid #c9d0e3;border-radius:10px;background:#fff}
.kf .jam{display:grid;grid-template-columns:70px 1fr 1fr;gap:8px;align-items:center;font-size:13px}
.kf button{margin:16px 8px 0 0;padding:12px 20px;border:0;border-radius:12px;font:inherit;font-weight:800;cursor:pointer;background:#e3eafb;color:#14225c}.kf button[type=submit]{background:#14225c;color:#fff}`;
  document.head.appendChild(css);
  function api(isi) { return fetch(GAS_API_URL, { method: "POST", body: JSON.stringify(isi) }).then(function (r) { return r.json(); }); }
  function el(tag, teks, kelas) { var x = document.createElement(tag); if (teks) x.textContent = teks; if (kelas) x.className = kelas; return x; }
  function link(teks, url, kelas) { var a = el("a", teks, kelas); a.href = url; a.target = "_blank"; a.rel = "noopener"; return a; }
  function nomorWa(n) { return String(n || "").replace(/\D/g, "").replace(/^0/, "62"); }
  function sedangBuka() {
    var t = new Date(Date.now() + (ZONA[data.zona] || 8) * 3600000), h = (t.getUTCDay() + 6) % 7;
    var kini = t.toISOString().slice(11, 16);
    return !!data["buka" + h] && kini >= data["buka" + h] && kini < data["tutup" + h];
  }

  function tampil() {
    var lama = document.querySelector(".kt"); if (lama) lama.remove();
    var beranda = document.getElementById("page-beranda");
    var adaJam = HARI.some(function (_, i) { return data["buka" + i] && data["tutup" + i]; });
    if (!beranda || !(data.alamat || data.wa || adaJam)) return;
    var s = el("section", "", "kt"), isi = el("div", "", "kt-isi"), info = el("div");
    s.append(el("h3", "Alamat dan Kontak"), isi);
    if (data.peta || data.alamat) {
      // Peta baru dimuat setelah diklik, supaya cookie Google Maps tidak ikut saat halaman dibuka
      var q = encodeURIComponent(data.peta || data.alamat);
      var tombol = el("button", "📍 Tampilkan peta", "kt-peta");
      tombol.type = "button";
      tombol.onclick = function () {
        var f = el("iframe"); f.title = "Peta lokasi sekolah";
        f.src = "https://maps.google.com/maps?output=embed&q=" + q;
        tombol.replaceWith(f);
      };
      isi.append(tombol);
      if (!data.maps) info.append(link("Buka di Google Maps", "https://www.google.com/maps/search/?api=1&query=" + q));
    }
    isi.append(info);
    if (data.alamat) info.append(el("p", data.alamat));
    if (data.maps) info.append(link("Petunjuk arah", data.maps));
    if (data.wa) info.append(link("WhatsApp " + data.wa, "https://wa.me/" + nomorWa(data.wa) + "?text=" + encodeURIComponent("Halo, saya ingin bertanya tentang layanan BK."), "wa"));
    SOSIAL.forEach(function (m) { if (data[m[0]]) info.append(link(m[1], data[m[0]])); });
    if (adaJam) {
      var judul = el("p"), tabel = el("table");
      judul.append(el("b", "Jam pelayanan (" + (data.zona || "WITA") + ")"), el("span", sedangBuka() ? "Buka" : "Tutup", sedangBuka() ? "st on" : "st"));
      HARI.forEach(function (h, i) {
        var tr = tabel.insertRow(); tr.insertCell().textContent = h;
        tr.insertCell().textContent = data["buka" + i] && data["tutup" + i] ? data["buka" + i] + " - " + data["tutup" + i] : "Libur";
      });
      info.append(judul, tabel);
    }
    if (data.catatan) info.append(el("p", data.catatan));
    beranda.append(s);
  }

  function simpan() { try { localStorage.setItem("sobatbk_kontak", JSON.stringify(data)); } catch (e) {} }

  function muat() {
    return api({ action: "kontak" }).then(function (r) { if (r.status === "success") { data = r.data; simpan(); tampil(); } return r; });
  }

  function formulir() {
    muat().then(function (r) {
      if (r.status !== "success") return alert(r.message || "Data kontak belum bisa dimuat.");
      var d = el("dialog", "", "kf"), f = el("form");
      function isian(k, label, jenis, contoh) {
        var l = el("label", label), i = el(jenis === "textarea" ? "textarea" : "input");
        if (jenis !== "textarea") i.type = jenis || "text";
        i.name = k; i.value = data[k] || ""; i.placeholder = contoh || ""; i.maxLength = 300; l.append(i); f.append(l);
      }
      f.append(el("h3", "Alamat & Kontak"));
      isian("alamat", "Alamat sekolah", "textarea");
      isian("peta", "Titik peta (nama tempat atau koordinat)", "text", "Kosongkan untuk memakai alamat");
      isian("maps", "Tautan Google Maps", "url", "https://maps.app.goo.gl/...");
      isian("wa", "Nomor WA sekolah/BK", "tel", "08...");
      SOSIAL.forEach(function (m) { isian(m[0], m[1], "url", "https://..."); });
      var lz = el("label", "Zona waktu"), z = el("select"); z.name = "zona";
      Object.keys(ZONA).forEach(function (k) { z.append(new Option(k, k)); }); z.value = data.zona || "WITA"; lz.append(z); f.append(lz);
      f.append(el("label", "Jam pelayanan (kosongkan bila libur)"));
      HARI.forEach(function (h, i) {
        var b = el("div", "", "jam"); b.append(el("span", h));
        ["buka", "tutup"].forEach(function (k) { var x = el("input"); x.type = "time"; x.name = k + i; x.value = data[k + i] || ""; x.setAttribute("aria-label", k + " " + h); b.append(x); });
        f.append(b);
      });
      isian("catatan", "Catatan", "textarea", "Di luar jam pelayanan, untuk keadaan darurat hubungi orang dewasa terdekat atau 112.");
      var pesan = el("p"), simpan = el("button", "Simpan"), tutup = el("button", "Tutup");
      pesan.setAttribute("role", "status"); simpan.type = "submit"; tutup.type = "button";
      tutup.onclick = function () { d.close(); };
      f.append(pesan, simpan, tutup);
      f.onsubmit = function (e) {
        e.preventDefault(); simpan.disabled = true; pesan.textContent = "Menyimpan…";
        var baru = Object.fromEntries(new FormData(f));
        api({ action: "kontak_simpan", data: baru }).then(function (r) {
          if (r.status === "success") { data = baru; simpan(); tampil(); pesan.textContent = "Tersimpan."; } else pesan.textContent = r.message || "Gagal menyimpan.";
        }).catch(function () { pesan.textContent = "Tidak dapat terhubung."; }).then(function () { simpan.disabled = false; });
      };
      d.append(f); d.onclose = function () { d.remove(); }; document.body.append(d); d.showModal();
    }).catch(function () { alert("Tidak dapat terhubung."); });
  }

  // Kotak menu khusus Admin di Blok Administrasi & Moderasi (sidebar disembunyikan oleh website).
  setInterval(function () {
    var acuan = document.querySelector("#dynamic-content-wrapper [onclick=\"loadTableData('Pengaturan')\"]");
    var admin = typeof loggedInUser !== "undefined" && loggedInUser && loggedInUser.role === "ADMIN";
    var lama = document.getElementById("menu-kontak");
    if (!admin) { if (lama) lama.remove(); return; }
    if (!acuan || lama) return;
    var tombol = el("button", "", "bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4 text-left hover:-translate-y-1 hover:shadow-lg transition-all duration-300 cursor-pointer shadow-sm");
    var ikon = el("div", "", "w-12 h-12 shrink-0 rounded-xl bg-gradient-to-br from-blue-950 to-blue-800 flex items-center justify-center text-white shadow-md");
    var teks = el("div", "", "min-w-0 flex-1");
    tombol.type = "button"; tombol.id = "menu-kontak";
    ikon.append(el("i", "", "ph-fill ph-map-pin text-2xl"));
    teks.append(el("h5", "Alamat & Kontak", "font-extrabold text-slate-800 text-sm"), el("p", "Peta, WA, jam pelayanan", "text-slate-400 text-[10px] font-semibold"));
    tombol.append(ikon, teks); tombol.onclick = formulir;
    acuan.after(tombol);
  }, 500);
  // Tampilkan simpanan dulu; data terbaru diambil oleh fetchPublicData()
  try { data = JSON.parse(localStorage.getItem("sobatbk_kontak")) || {}; tampil(); } catch (e) {}
  window.muatKontak = muat;
})();
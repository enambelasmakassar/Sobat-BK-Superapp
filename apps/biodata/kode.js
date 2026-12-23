// Menu "Kode Login" siswa (khusus Admin; server tetap memeriksa role).
(function () {
  var data = [], kelas = "", cari = "", pilih = new Set();
  // Cache hanya di memori (isinya password): hilang saat halaman dimuat ulang/ditutup.
  var waktu = null, pemilik = "";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var css = document.createElement("style");
  css.textContent = "#cetakKode{display:none}@media print{html,body.cetak-kode{margin:0!important;padding:0!important;background:#fff!important;min-height:0!important;height:auto!important}" +
    "body.cetak-kode>*{display:none!important}body.cetak-kode>#cetakKode{display:block!important}" +
    "#cetakKode,#cetakKode *{box-sizing:border-box;font-family:Arial,Helvetica,sans-serif!important;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
    "#cetakKode .lembar{display:grid;grid-template-columns:repeat(2,95mm);grid-template-rows:repeat(4,67mm);gap:3mm;justify-content:center;break-after:page}" +
    "#cetakKode .lembar:last-child{break-after:auto}" +
    "#cetakKode .kartu{border:.3mm solid #0b2447;border-radius:3mm;overflow:hidden;display:flex;flex-direction:column}" +
    "#cetakKode header{display:flex;align-items:center;gap:2.5mm;padding:2mm 3mm;background:#fff;height:15mm;border-bottom:.5mm solid #0b2447}" +
    "#cetakKode header img{width:11mm;height:11mm;object-fit:contain}" +
    "#cetakKode header b{display:block;font-size:9.5pt;line-height:1.2;max-height:2.4em;overflow:hidden}#cetakKode header span{font-size:8pt}" +
    "#cetakKode .nama{font-size:11pt;font-weight:700;padding:2mm 3mm 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "#cetakKode .kelas{font-size:8.5pt;padding:.5mm 3mm 0}" +
    "#cetakKode .isi{flex:1;display:flex;align-items:center;justify-content:space-between;gap:2mm;padding:0 3mm}" +
    "#cetakKode dl{margin:0}#cetakKode dt{font-size:8pt}#cetakKode dd{margin:0 0 1.5mm;font-size:13pt;font-weight:700;letter-spacing:.4mm}" +
    "#cetakKode .qr{text-align:center;font-size:7pt}#cetakKode .qr img{display:block;width:25mm;height:25mm;image-rendering:pixelated}" +
    "#cetakKode footer{font-size:7.5pt;text-align:center;padding:1.5mm;border-top:.2mm solid #999}}";
  document.head.appendChild(css);
  var halaman = document.createElement("style"); halaman.textContent = "@page{size:A4 portrait;margin:8mm}";
  var area = document.createElement("div"); area.id = "cetakKode"; document.body.appendChild(area);
  addEventListener("afterprint", function () { document.body.classList.remove("cetak-kode"); halaman.remove(); });
  // Pembuat QR dimuat dari folder ini; bila gagal, kartu tetap tercetak tanpa QR.
  var pustaka = document.createElement("script"); pustaka.src = "qrcode.js"; document.head.appendChild(pustaka);

  async function muat() {
    var r = await postData("get_kode_siswa");
    if (!r || r.status !== "success") { if (r) Swal.fire("Gagal", r.message, "error"); return false; }
    data = r.data; waktu = new Date(); pemilik = currentUser.username;
    var ada = new Set(data.map(function (s) { return String(s.nisn); }));
    pilih.forEach(function (n) { if (!ada.has(n)) pilih.delete(n); });
    return true;
  }
  function urut(a, b) { return String(a.kelas || "").localeCompare(String(b.kelas || ""), "id", { numeric: true }) || String(a.nama).localeCompare(String(b.nama), "id"); }
  function terpilih() {
    var q = cari.trim().toLowerCase();
    return data.filter(function (s) { return (kelas === "*" || s.kelas === kelas) && (!q || (s.nama + " " + s.nisn).toLowerCase().indexOf(q) > -1); }).sort(urut);
  }
  function dicentang() { return data.filter(function (s) { return pilih.has(String(s.nisn)); }).sort(urut); }
  function isiTabel() {
    var isi = terpilih(), el = document.getElementById("pills-kode");
    el.querySelector("tbody").innerHTML = isi.map(function (s, i) {
      return '<tr><td class="text-center"><input type="checkbox" class="form-check-input" data-c="' + esc(s.nisn) + '"' + (pilih.has(String(s.nisn)) ? " checked" : "") + '></td><td class="text-center">' + (i + 1) + "</td><td>" + esc(s.nama) + "</td><td>" + esc(s.kelas) + "</td><td>" + esc(s.nisn) + "</td><td><code>" + esc(s.kode || "-") +
        '</code></td><td class="text-center text-nowrap"><button class="btn btn-sm btn-light border me-1" data-n="' + esc(s.nisn) + '">Ubah</button><button class="btn btn-sm btn-light border" data-p="' + esc(s.nisn) + '"' + (s.kode ? "" : " disabled") + ">Cetak</button></td></tr>";
    }).join("") || '<tr><td colspan="7" class="text-center py-4 text-muted">Tidak ada siswa yang cocok</td></tr>';
    el.querySelector("#kdCetak").textContent = pilih.size ? "Cetak terpilih (" + pilih.size + ")" : "Cetak kartu";
    el.querySelectorAll("[data-n]").forEach(function (b) { b.onclick = function () { ubah(b.dataset.n); }; });
    el.querySelectorAll("[data-p]").forEach(function (b) { b.onclick = function () { cetak(data.filter(function (s) { return String(s.nisn) === b.dataset.p; })); }; });
    el.querySelectorAll("[data-c]").forEach(function (c) { c.onchange = function () { c.checked ? pilih.add(c.dataset.c) : pilih.delete(c.dataset.c); isiTabel(); }; });
    var semua = el.querySelector("#kdSemua");
    semua.checked = !!isi.length && isi.every(function (s) { return pilih.has(String(s.nisn)); });
    semua.onchange = function () { isi.forEach(function (s) { semua.checked ? pilih.add(String(s.nisn)) : pilih.delete(String(s.nisn)); }); isiTabel(); };
  }
  function tampil() {
    var daftar = Array.from(new Set(data.map(function (s) { return s.kelas; }))).sort(function (a, b) { return String(a).localeCompare(String(b), "id", { numeric: true }); });
    if (kelas !== "*" && daftar.indexOf(kelas) < 0) kelas = daftar[0] || "";
    var el = document.getElementById("pills-kode");
    el.innerHTML = '<div class="card card-custom p-4"><div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">' +
      '<h6 class="fw-bold mb-0 text-dark"><i class="fas fa-key me-2"></i>Kode Login Siswa</h6><div class="d-flex gap-2 flex-wrap">' +
      '<input id="kdCari" type="search" class="form-control w-auto" placeholder="Cari nama atau NISN" value="' + esc(cari) + '">' +
      '<select id="kdKelas" class="form-select w-auto"><option value="*"' + (kelas === "*" ? " selected" : "") + ">Semua kelas</option>" + daftar.map(function (k) { return "<option" + (k === kelas ? " selected" : "") + ">" + esc(k) + "</option>"; }).join("") + "</select>" +
      '<button id="kdSegar" class="btn btn-light border fw-bold"><i class="fas fa-sync-alt me-2"></i>Refresh</button>' +
      '<button id="kdAcak" class="btn btn-success-custom fw-bold"><i class="fas fa-shuffle me-2"></i>Buat kode acak</button><button id="kdCetak" class="btn btn-outline-dark fw-bold">Cetak kartu</button></div></div>' +
      '<p class="small text-muted">Data dimuat pukul ' + waktu.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + ". Cetak: A4, 8 kartu per lembar, skala 100%.</p>" +
      '<div class="table-container-scroll"><table class="table table-custom table-hover align-middle mb-0"><thead><tr><th class="text-center"><input type="checkbox" class="form-check-input" id="kdSemua" aria-label="Pilih semua"></th><th class="text-center">No</th><th>Nama</th><th>Kelas</th><th>NISN</th><th>Kode</th><th class="text-center">Aksi</th></tr></thead><tbody></tbody></table></div></div>';
    el.querySelector("#kdKelas").onchange = function (e) { kelas = e.target.value; pilih.clear(); tampil(); };
    el.querySelector("#kdCari").oninput = function (e) { cari = e.target.value; isiTabel(); };
    el.querySelector("#kdSegar").onclick = async function () { this.disabled = true; await muat(); tampil(); };
    el.querySelector("#kdAcak").onclick = acak;
    el.querySelector("#kdCetak").onclick = function () { cetak(pilih.size ? dicentang() : terpilih()); };
    isiTabel();
  }
  async function ubah(nisn) {
    var r = await Swal.fire({ title: "Password baru", text: "Minimal 6 karakter, otomatis huruf kapital. Kosongkan untuk diacak.", input: "text", showCancelButton: true,
      inputValidator: function (v) { if (v && v.trim().length < 6) return "Minimal 6 karakter"; } });
    if (r.isConfirmed) {
      var h = await postData("set_kode_siswa", { nisn: nisn, kode: r.value.trim() });
      if (!h || h.status !== "success") return Swal.fire("Gagal", h ? h.message : "", "error");
      await muat();
    }
    tampil();
  }
  async function acak() {
    var r = await Swal.fire({ title: kelas === "*" ? "Kode acak SEMUA KELAS" : "Kode acak kelas " + kelas, icon: "question", showCancelButton: true, showDenyButton: true,
      confirmButtonText: "Hanya yang belum punya", denyButtonText: "Ganti semua" });
    if (r.isConfirmed || r.isDenied) {
      var target = kelas === "*" ? Array.from(new Set(data.map(function (s) { return s.kelas; }).filter(Boolean))) : [kelas];
      for (var i = 0; i < target.length; i++) {
        var h = await postData("acak_kode_siswa", { kelas: target[i], semua: r.isDenied });
        if (!h || h.status !== "success") { await Swal.fire("Gagal di kelas " + target[i], h ? h.message : "", "error"); break; }
      }
      await muat();
    }
    tampil();
  }
  function qrAlamat() {
    if (!window.qrcode) return "";
    var q = window.qrcode(0, "M");
    q.addData(new URL("../sobat-bk/", location.href).href); q.make();
    return q.createDataURL(6, 0);
  }
  async function cetak(daftar) {
    var isi = daftar.filter(function (s) { return s.kode; });
    if (!isi.length) return Swal.fire("Belum ada kode", "Buat kode dulu sebelum mencetak kartu.", "info");
    var I = window.SUPERAPP_IDENTITAS || {}, logo = new URL("../../assets/logo-sobatbk.png", location.href).href, qr = qrAlamat();
    var kartu = function (s) {
      return '<div class="kartu"><header>' + '<img src="' + esc(logo) + '" alt="">' + "<div><b>" + esc(I.nama || "Sekolah") + "</b><span>Kartu Login SOBAT BK</span></div></header>" +
        '<div class="nama">' + esc(s.nama) + '</div><div class="kelas">Kelas ' + esc(s.kelas || "-") + (I.tahun ? " &nbsp; Tahun ajaran " + esc(I.tahun) : "") + "</div>" +
        '<div class="isi"><dl><dt>NISN (username)</dt><dd>' + esc(s.nisn) + "</dd><dt>Password</dt><dd>" + esc(s.kode) + "</dd></dl>" +
        (qr ? '<div class="qr"><img src="' + qr + '" alt="">Pindai untuk membuka</div>' : "") + "</div><footer><b>Berlaku selama siswa bersekolah.</b><br>Rahasia. Jangan diberikan kepada orang lain.</footer></div>";
    };
    // tiap kelas mulai di lembar baru; cetak pilihan siswa digabung agar hemat kertas
    var grup = [], perKelas = !pilih.size;
    isi.forEach(function (s) {
      var g = grup[grup.length - 1];
      if (!g || g.length === 8 || (perKelas && g[0].kelas !== s.kelas)) grup.push(g = []);
      g.push(s);
    });
    area.innerHTML = grup.map(function (g) { return '<div class="lembar">' + g.map(kartu).join("") + "</div>"; }).join("");
    await Promise.all(Array.from(area.querySelectorAll("img")).map(function (g) { return g.decode().catch(function () { g.remove(); }); }));
    document.head.appendChild(halaman);
    document.body.classList.add("cetak-kode"); print();
  }
  window.bukaKodeLogin = async function () {
    if (!waktu || pemilik !== currentUser.username) { pilih.clear(); if (!(await muat())) return; }
    tampil();
  };
})();

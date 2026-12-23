// Menu "Riwayat Siswa": cari dengan nama atau NISN, lalu lihat kelas & status per tahun.
(function () {
  var MAKS = 30, terpilih = "", el = document.getElementById("pills-riwayat");

  el.innerHTML = '<div class="card card-custom p-4"><h6 class="fw-bold mb-3 text-dark"><i class="fas fa-history me-2"></i>Riwayat Siswa</h6>' +
    '<input type="search" id="rwCari" class="form-control mb-3" placeholder="Ketik nama siswa atau NISN" autocomplete="off" aria-label="Cari nama siswa atau NISN">' +
    '<div class="row g-3"><div class="col-lg-5"><div id="rwDaftar" class="list-group" style="max-height:60vh;overflow-y:auto"></div></div>' +
    '<div class="col-lg-7" id="rwHasil"></div></div></div>';
  var cari = el.querySelector("#rwCari"), daftar = el.querySelector("#rwDaftar"), hasil = el.querySelector("#rwHasil");

  function info(teks) { return '<p class="text-muted small text-center py-4 mb-0">' + teks + "</p>"; }

  function tampilDaftar() {
    var q = cari.value.trim().toLowerCase();
    if (!q) { daftar.innerHTML = info("Ketik nama atau NISN untuk mencari."); return; }
    var cocok = allStudentsData.filter(function (s) {
      return String(s.Nama_Lengkap || "").toLowerCase().indexOf(q) >= 0 || String(s.NISN || "").indexOf(q) >= 0;
    }).sort(function (a, b) { return String(a.Nama_Lengkap).localeCompare(String(b.Nama_Lengkap)); });
    daftar.innerHTML = cocok.slice(0, MAKS).map(function (s) {
      return '<button type="button" class="list-group-item list-group-item-action' + (String(s.NISN) === terpilih ? " active" : "") + '" data-n="' + bdEsc(s.NISN) + '">' +
        '<span class="fw-bold d-block">' + bdEsc(s.Nama_Lengkap || "(tanpa nama)") + "</span>" +
        '<span class="small">NISN ' + bdEsc(s.NISN) + " &middot; " + bdEsc(s.Kelas || "-") + " &middot; " + bdEsc(s.Status_Sekolah || "-") + "</span></button>";
    }).join("") || info("Siswa tidak ditemukan.");
    if (cocok.length > MAKS) daftar.innerHTML += info("Menampilkan " + MAKS + " dari " + cocok.length + " siswa. Persempit pencarian.");
  }

  async function buka(nisn) {
    terpilih = nisn; tampilDaftar();
    hasil.innerHTML = info("Memuat riwayat...");
    var res = await postData("get_riwayat", { nisn: nisn }, true);
    if (terpilih !== nisn) return;   // sudah memilih siswa lain
    if (!res || res.status !== "success") { hasil.innerHTML = info(bdEsc((res && res.message) || "Riwayat tidak terbaca")); return; }
    var siswa = allStudentsData.find(function (s) { return String(s.NISN) === nisn; }) || {};
    // satu baris per tahun: keadaan terakhir pada tahun itu
    var perTahun = new Map();
    res.data.forEach(function (r) { perTahun.set(r.tahun_ajaran || "-", r); });
    var baris = Array.from(perTahun).sort().map(function (p) {
      return "<tr><td>" + bdEsc(p[0]) + "</td><td>" + bdEsc(p[1].kelas || "-") + "</td><td>" + bdEsc(p[1].status || "-") + "</td></tr>";
    }).join("");
    hasil.innerHTML = '<h6 class="fw-bold mb-0">' + bdEsc(siswa.Nama_Lengkap || nisn) + '</h6><p class="small text-muted">NISN ' + bdEsc(nisn) + "</p>" +
      (baris ? '<table class="table table-sm"><thead><tr><th>Tahun</th><th>Kelas</th><th>Status</th></tr></thead><tbody>' + baris + "</tbody></table>"
             : info("Belum ada riwayat untuk siswa ini."));
  }

  cari.oninput = tampilDaftar;
  daftar.onclick = function (e) { var b = e.target.closest("[data-n]"); if (b) buka(b.dataset.n); };

  // Dipanggil saat menu dibuka. Siswa yang dicentang di Data Peserta Didik langsung ditampilkan.
  window.bukaRiwayat = function () {
    var c = document.querySelector(".student-checkbox:checked");
    if (c) { var s = allStudentsData.find(function (x) { return String(x.NISN) === c.value; }); cari.value = s ? s.Nama_Lengkap : c.value; }
    tampilDaftar();
    if (c) buka(c.value); else if (terpilih) buka(terpilih);
  };
})();

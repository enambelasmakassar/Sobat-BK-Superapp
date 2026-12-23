// PIN wajib + Riwayat BK Saya (siswa & orang tua).
(function () {
  var API = SUPERAPP_CONFIG.fn("sobat-bk-api"), pinSimpan = "", pemilik = "", tombolKetik = null;
  var css = document.createElement("style");
  var G = "#grid-layanan-dashboard";
  css.textContent = `
#rw{position:fixed;inset:0;z-index:300;overflow:auto;padding:0 16px 32px;color:#334155;font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:#f5f8ff}
#rw .w{max-width:820px;margin:auto}#rw button{cursor:pointer;border:0;font:inherit;font-weight:700}#rw :is(button,input):focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
#rw .rp{max-width:400px;margin:8vh auto;padding:32px 28px;text-align:center;border-radius:20px;background:#fff;border-top:5px solid #eab308;box-shadow:0 24px 60px -24px #1e3a8a59}
#rw .rp h4{font-size:22px;font-weight:800;color:#172554;margin:12px 0 4px}#rw .rp p{font-size:14px}
#rw .lambang{width:60px;height:60px;margin:auto;fill:#1d4ed8;stroke:#eab308;stroke-width:1.2}
#rw input{box-sizing:border-box;width:100%;margin-top:18px;padding:14px;text-align:center;font-size:22px;letter-spacing:8px;border:1.5px solid #cbd5e1;border-radius:12px;color:#172554;background:#fff}
#rw label{display:block;margin:10px 0;font-size:13px}#rw #pm{min-height:20px;color:#b91c1c;margin:4px 0}
#rw .utama{width:100%;padding:14px;border-radius:12px;color:#fff;background:#1d4ed8}#rw .polos{margin-top:10px;padding:8px;background:none;color:#475569}
#rw .atas{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 -16px;padding:22px 20px;color:#fff;background:linear-gradient(120deg,#1e3a8a,#2563eb);border-bottom:4px solid #eab308}
#rw .atas h3{font-size:22px;font-weight:800;margin:0;order:-1}#rw .kembali{padding:10px 18px;border-radius:10px;background:#fff;color:#1e3a8a}
#rw .rg{display:grid;grid-template-columns:repeat(4,1fr);margin:20px 0;padding:16px 0;text-align:center;background:#fff;border-radius:16px;box-shadow:0 10px 30px -18px #1e3a8a66}
#rw .rg p{margin:0;font-size:13px;color:#475569}#rw .rg p+p{border-left:1px solid #e2e8f0}#rw .rg b{display:block;font-size:30px}
#rw .tab{display:flex;overflow-x:auto;gap:4px;border-bottom:2px solid #dbeafe}#rw .tab button{white-space:nowrap;padding:12px 14px;background:none;color:#475569;border-bottom:3px solid transparent}#rw .tab button.on{color:#1d4ed8;border-color:#1d4ed8}
#rw .item{display:flex;gap:14px;margin:12px 0;padding:16px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;font-size:13px}
#rw .item i{flex:none;width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center}#rw .item svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2;stroke-linejoin:round}
#rw .item div{flex:1;min-width:0}#rw .item b{display:block;font-size:15px;color:#172554}
#rw .alat{font-size:13px}#rw .alat button,#rw .hal button{padding:8px 12px;border-radius:10px;background:#fff;color:#1e3a8a;border:1px solid #bfdbfe}
#rw .saring{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:14px 0}#rw .saring :is(select,input){margin:0;padding:10px;font:inherit;font-size:16px;letter-spacing:0;text-align:left;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#172554}
#rw .hal{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}#rw .hal button.on{background:#1d4ed8;color:#fff}#rw .hal button:disabled{opacity:.4;cursor:default}
#rw h4{margin:20px 0 10px;font-size:17px;color:#172554}#rw .kotak{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr));gap:12px}
#rw .kotak button{padding:0;background:none;text-align:left;color:#475569}#rw .kotak .item{margin:0;align-items:center;box-shadow:0 10px 24px -18px #1e3a8a}#rw .kotak button:hover .item{border-color:#60a5fa}
#rw .item i{box-shadow:inset 0 2px 3px #fff9,inset 0 -3px 5px #0003,0 8px 14px -6px #0007}
#rw .status{display:inline-block;margin-left:8px;padding:3px 10px;border-radius:99px;background:#dbeafe;color:#1e3a8a;font-weight:700}#rw .hal{align-items:center;justify-content:space-between}
#rw .saring{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:16px 0 8px}#rw .saring label{margin:0;font-weight:700;color:#172554}#rw .saring :is(select,input){box-sizing:border-box;height:46px;text-align:left;letter-spacing:0;display:block;width:100%;margin-top:4px;padding:11px;font:inherit;font-size:16px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#172554}
#rw .panduan{margin:16px 0 0;padding:12px 16px;border-radius:12px;background:#fef9c3;border:1px solid #fde047;color:#713f12;font-size:14px;font-weight:600;line-height:1.5}
#rw .bar{height:8px;margin:3px 0 8px;border-radius:9px;background:#e2e8f0}#rw .bar u{display:block;height:100%;border-radius:9px;background:#2563eb}`;
  // Warna biru navy & putih, mengikuti website (hanya warna; isi dan susunan tidak berubah).
  css.textContent += `
#rw{background:#eef3fb}
#rw .atas{background:#14225c;border-bottom-color:#f59e0b}#rw .kembali{background:#eef3fb;color:#14225c}
#rw :is(.rp,.rg,.item,.alat button,.hal button,.saring select,.saring input){background:#ffffff}
#rw :is(.rg,.item,.rp){border-color:#d5dff0}#rw .rp{border-top:5px solid #f59e0b}
#rw .item i{background:#14225c!important}#rw .item svg{stroke:#eef3fb}
#rw :is(.utama,.hal button.on){background:#14225c;color:#eef3fb}#rw .lambang{fill:#14225c;stroke:#f59e0b}
#rw :is(h4,.item b,.rp h4,.saring label){color:#14225c}#rw :is(.alat button,.hal button){color:#14225c;border-color:#c3d0ec}
#rw .tab button.on{color:#14225c;border-color:#14225c}#rw .kotak button:hover .item{border-color:#14225c}
#rw :is(.status,.panduan){background:#e3eafb;border-color:#c3d0ec;color:#14225c}#rw .bar u{background:#14225c}`;
  css.textContent += `
#rw .atas{margin:12px 0 0;padding:24px 22px;border:1px solid #f59e0b;border-radius:22px;outline:1px solid #f59e0b80;outline-offset:-7px;background:linear-gradient(135deg,#0b1440,#14225c 55%,#23357d);box-shadow:0 22px 40px -24px #0b1440}
#rw .atas h3{font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:600;font-size:24px;color:#ffffff}#rw .atas small{color:#fcd34d}
#rw .kembali{background:transparent;color:#fcd34d;border:1px solid #f59e0b;border-radius:99px}`;
  css.textContent += `
#rw .dim{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px;margin-top:10px;color:#14225c}#rw .item p{margin:10px 0 0;line-height:1.55}`;
  document.head.appendChild(css);
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function tgl(t) { var d = new Date(t); return t && !isNaN(d) ? d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-"; }
  function api(isi) { return fetch(API, { method: "POST", body: JSON.stringify(isi) }).then(function (r) { return r.json(); }); }
  function tutup() { var x = document.getElementById("rw"); if (x) x.remove(); if (tombolKetik) document.removeEventListener("keydown", tombolKetik); tombolKetik = null; }
  function layar(html) { tutup(); var x = document.createElement("div"); x.id = "rw"; x.innerHTML = '<div class="w">' + html + "</div>"; document.body.appendChild(x); return x; }

  // Formulir PIN. selesai(pin, pesan) dipanggil saat formulir dikirim.
  function papan(judul, ket, batal, aksiBatal, selesai) {
    var x = layar('<form class="rp" novalidate><svg class="lambang" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l9 3v6c0 6-4 9-9 11-5-2-9-5-9-11V5z"/></svg><h4>' + judul + '</h4><p>' + ket + '</p>' +
      '<input type="password" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="PIN"><label><input type="checkbox" style="width:auto;margin:0 6px 0 0">Tampilkan PIN</label>' +
      '<p id="pm" role="alert"></p><button type="submit" class="utama">Lanjutkan</button><button type="button" class="polos">' + batal + '</button></form>');
    var f = x.querySelector("form"), isi = f.querySelector("input"), pm = f.querySelector("#pm");
    isi.oninput = function () { isi.value = isi.value.replace(/\D/g, ""); pm.textContent = ""; };
    f.querySelector("[type=checkbox]").onchange = function (e) { isi.type = e.target.checked ? "text" : "password"; };
    f.onsubmit = function (e) { e.preventDefault(); if (isi.value.length < 4) pm.textContent = "PIN minimal 4 angka."; else selesai(isi.value, pm); };
    f.querySelector(".polos").onclick = aksiBatal;
    isi.focus();
  }
  function formPin(ganti, galat) {
    var batal = ganti ? "Batal" : "Keluar", keluar = function () { tutup(); if (!ganti) logoutPengguna(); };
    function baru(lama, pesan) {
      papan(ganti ? "PIN baru" : "Buat PIN", "Pilih 4-8 angka yang hanya Anda tahu", batal, keluar, function (p1) {
        papan("Ulangi PIN", "Ketik sekali lagi PIN baru", batal, keluar, function (p2, pm) {
          if (p1 !== p2) return baru(lama, "PIN tidak sama. Coba lagi.");
          pm.textContent = "Menyimpan…";
          api({ action: "atur_pin", pin_lama: lama, pin_baru: p1 }).then(function (r) {
            if (r.status === "success") { pinSimpan = p1; tutup(); } else if (ganti) formPin(true, r.message); else pm.textContent = r.message;
          }).catch(function () { pm.textContent = "Tidak dapat terhubung."; });
        });
      });
      if (pesan) document.getElementById("pm").textContent = pesan;
    }
    if (!ganti) return baru("");
    papan("PIN lama", "Masukkan PIN yang sekarang", batal, keluar, function (p) { baru(p); });
    if (galat) document.getElementById("pm").textContent = galat;
  }
  // PIN diminta sekali saat masuk (orang tua memakai PIN yang diketik di halaman login).
  function gerbang(lanjut) {
    papan("Masukkan PIN", "Cukup sekali setelah masuk. Lupa PIN? Hubungi admin BK.", "Keluar", function () { tutup(); logoutPengguna(); }, function (p, pm) {
      pm.textContent = "Memeriksa…";
      api({ action: "riwayat", pin: p }).then(function (r) {
        if (r.status !== "success") { pm.textContent = r.message; return; }
        pinSimpan = p; tutup(); if (lanjut) muat(r.data);
      }).catch(function () { pm.textContent = "Tidak dapat terhubung."; });
    });
  }
  // Cache hanya di memori (hilang saat keluar atau halaman dimuat ulang), berlaku 5 menit.
  var simpan = null, bagian = "";
  var JENIS = [["Laporan", "⚠️"], ["Konsultasi", "💬"], ["Booking", "📅"], ["Saran", "✉️"], ["Izin", "📦"]];
  var asli = window.fetch;
  window.fetch = function (u, o) {
    var tulis = o && typeof o.body === "string" && /"action":"(create|update|delete|kirim_pesan)"/.test(o.body);
    var janji = asli.apply(this, arguments);
    if (tulis) { simpan = null; janji.then(function () { simpan = null; }, function () {}); }
    return janji;
  };
  function bukaRiwayat() {
    if (!pinSimpan) return gerbang(true);
    if (simpan && Date.now() - simpan.waktu < 300000) return gambar(simpan);
    muat();
  }
  function muat(catatan) {
    var x = layar('<div class="rp"><p>Memuat riwayat…</p><button class="polos">Batal</button></div>'), sesi = pemilik;
    x.querySelector("button").onclick = tutup;
    var baca = JENIS.map(function (j) { return api({ action: "read", sheet: j[0] }).catch(function () { return {}; }); });
    Promise.all([catatan ? { status: "success", data: catatan } : api({ action: "riwayat", pin: pinSimpan })].concat(baca)).then(function (h) {
      if (!x.isConnected || sesi !== pemilik) return;
      var r = h[0];
      if (r.status !== "success") { pinSimpan = ""; if (/Buat PIN/.test(r.message)) formPin(false); else gerbang(true); return; }
      var ajuan = [], gagal = r.data.gagal.slice();
      JENIS.forEach(function (j, i) {
        var a = h[i + 1];
        if (a.status !== "success") return gagal.push(j[0]);
        a.data.forEach(function (b) {
          var d = {}; try { d = JSON.parse(b.data_json) || {}; } catch (e) {}
          var v = Object.assign({}, b, d);
          ajuan.push({ jenis: j[0], ikon: j[1], t: v.tanggal_lapor || v.tanggal_mulai || v.tanggal_booking || v.tanggal_kirim || v.tanggal_izin || "",
            judul: v.judul_laporan || v.topik || v.judul || v.jenis_izin || v.keperluan || j[0], status: v.status || "" });
        });
      });
      var data = { waktu: Date.now(), catatan: r.data, ajuan: ajuan, gagal: gagal };
      simpan = gagal.length ? null : data;
      gambar(data);
    }).catch(function () { if (x.isConnected) x.querySelector("p").textContent = "Tidak dapat terhubung. Coba lagi."; });
  }
  function item(ikon, warna, judul, ket) {
    var P = { "🏆": "M7 4h10v5a5 5 0 0 1-10 0zM12 14v5M8 20h8", "⚠️": "M12 4l9 16H3zM12 10v4M12 17v.5", "✉️": "M3 6h18v12H3zM3 7l9 7 9-7", "📅": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", "📦": "M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9" };
    return '<div class="item"><i style="background:' + warna + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (P[ikon] || "M4 5h16v11H10l-5 4z") + '"/></svg></i><div><b>' + esc(judul) + "</b>" + ket + "</div></div>";
  }
  // Menu kategori: tiap jenis data punya halaman sendiri, tanpa filter.
  var MENU = [
    ["Pengajuan yang dikirim", [["Konsultasi", "Konsultasi", "💬", "#38bdf8,#1d4ed8"], ["Laporan", "Laporan", "⚠️", "#fb7185,#be123c"], ["Booking", "Booking jadwal", "📅", "#34d399,#0f766e"], ["Saran", "Kotak saran", "✉️", "#fbbf24,#c2410c"], ["Izin", "Izin", "📦", "#a78bfa,#6d28d9"]]],
    ["Catatan dari sekolah", [["layanan", "Layanan BK", "💬", "#60a5fa,#1e40af"], ["absen", "Kehadiran", "📅", "#fb923c,#c2410c"], ["prestasi", "Prestasi", "🏆", "#facc15,#a16207"], ["pelanggaran", "Pelanggaran", "⚠️", "#f87171,#991b1b"], ["sitaan", "Barang disita", "📦", "#f472b6,#9d174d"], ["persona", "Persona Edu", "💬", "#2dd4bf,#115e59"], ["aum", "AUM", "✉️", "#818cf8,#3730a3"]]]
  ];
  function isiData(data) {
    var d = data.catatan, o = {};
    function baris(judul, t, status, tambahan) { return { judul: judul, t: t || "", status: status || "", tambahan: tambahan || "" }; }
    function garis(nama, ket, pct) { return '<div class="dim"><strong>' + nama + "</strong><span>" + ket + '</span></div><div class="bar"><u style="width:' + Math.max(0, Math.min(100, Number(pct) || 0)) + '%"></u></div>'; }
    function layanan(r) { return baris(r.jenis, r.tanggal, "", esc([r.detail, r.guru].filter(Boolean).join(", "))); }
    MENU[0][1].forEach(function (m) {
      o[m[0]] = data.ajuan.filter(function (a) { return a.jenis === m[0]; }).map(function (a) { return baris(a.judul, a.t, a.status === "Masuk" ? "Terkirim" : a.status); });
    });
    o.layanan = d.layanan.filter(function (r) { return r.jenis !== "Prestasi" && r.jenis !== "Pelanggaran"; }).map(layanan);
    o.prestasi = d.layanan.filter(function (r) { return r.jenis === "Prestasi"; }).map(layanan);
    o.pelanggaran = d.layanan.filter(function (r) { return r.jenis === "Pelanggaran"; }).map(layanan);
    o.absen = d.absen.filter(function (a) { return String(a.status).toLowerCase() !== "hadir"; }).map(function (a) { return baris(a.status, a.tanggal); });
    o.sitaan = d.sitaan.map(function (b) { return baris(b.barang + " (" + b.jumlah + ")", b.tanggal, b.status); });
    // Persona Edu: semua skor tiap tes. Server lama (belum di-deploy) tetap memakai tampilan lama.
    if (d.persona_lengkap) o.persona = d.persona_lengkap.map(function (t) {
      var isi = t.dimensi.map(function (m) {
        return garis(esc(m.label) + (m.dominan ? " ★" : ""), m.tingkat ? "Skor " + esc(m.skor) + ", " + esc(m.tingkat) : esc(m.skor) + " soal (" + esc(m.pct) + "%)", m.pct);
      }).join("");
      if (t.kategori) isi = "<p>Kategori keseluruhan: <strong>" + esc(t.kategori) + "</strong></p>" + isi;
      if (t.dimensi.some(function (m) { return m.dominan; })) isi += "<p>★ Skor tertinggi</p>";
      if (t.arti) isi += "<p><strong>Artinya:</strong> " + esc(t.arti) + "</p>";
      if (t.saran) isi += "<p><strong>Saran:</strong> " + esc(t.saran) + "</p>";
      return baris(t.nama, t.tanggal, "", isi);
    });
    else o.persona = Object.keys(d.persona).map(function (k) { return baris(d.persona[k], "", "", esc(k.replace(/_/g, " "))); });
    // AUM: semua bidang, urut dari persentase tertinggi.
    if (d.aum) o.aum = d.aum.map(function (a) {
      return baris("Hasil AUM", a.tanggal, "", a.bidang.slice().sort(function (p, q) { return q.pct - p.pct; }).map(function (b) {
        var pct = Number(b.pct) || 0, ket = pct >= 60 ? "Tinggi (Prioritas)" : pct >= 30 ? "Sedang (Perhatian)" : "Rendah (Stabil)";
        return garis(esc(b.nama), pct + "%" + (b.jumlah == null ? "" : ", " + esc(b.jumlah) + " masalah") + ", " + ket, pct);
      }).join(""));
    });
    Object.keys(o).forEach(function (k) { o[k].sort(function (p, q) { return (Date.parse(q.t) || 0) - (Date.parse(p.t) || 0); }); });
    return o;
  }
  var PANDUAN = {
    menu: "Ketuk salah satu kotak untuk melihat datanya.",
    Konsultasi: "Daftar konsultasi ke Guru BK beserta statusnya.",
    Laporan: "Daftar laporan yang sudah dikirim dan tindak lanjutnya.",
    Booking: "Jadwal konseling yang sudah dipesan. Cek statusnya sebelum datang.",
    Saran: "Saran yang sudah dikirim untuk sekolah.",
    Izin: "Pengajuan izin dan status persetujuannya.",
    layanan: "Layanan BK yang sudah dicatat oleh Guru BK.",
    absen: "Jumlah kehadiran, beserta daftar sakit, izin, dan alpa. Hubungi wali kelas bila ada yang keliru.",
    prestasi: "Prestasi yang tercatat di sekolah.",
    pelanggaran: "Catatan pelanggaran. Bicarakan dengan Guru BK bila ada pertanyaan.",
    sitaan: "Barang yang dititipkan di sekolah dan statusnya.",
    persona: "Hasil tes untuk mengenali diri. Diskusikan dengan Guru BK.",
    aum: "Persentase = jumlah masalah yang dijawab Ya dibanding jumlah soal di bidang itu. Bicarakan dengan Guru BK bila ada yang mengganggu."
  };
  function panduan(k) { return '<p class="panduan">' + PANDUAN[k] + "</p>"; }
  function gambar(data) {
    var o = isiData(data), pilih = null, hal = 1, fb = "", fd = "", fe = "", fs = "", fy = "";
    MENU.forEach(function (g) { g[1].forEach(function (m) { if (m[0] === bagian) pilih = m; }); });
    var x = layar('<div class="atas"><button class="kembali">‹ Kembali</button><div><h3></h3><small data-identitas="nama"></small></div></div><div id="rl" aria-live="polite"></div>');
    var rl = x.querySelector("#rl");
    function isi() {
      x.querySelector("h3").textContent = pilih ? pilih[1] : "Riwayat BK Saya";
      var galat = data.gagal.length ? '<p class="item">Sebagian data gagal dimuat: ' + esc(data.gagal.join(", ")) + ". Tekan Perbarui.</p>" : "";
      if (!pilih) {
        rl.innerHTML = panduan("menu") + '<p class="alat">Diperbarui pukul ' + new Date(data.waktu).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + ' <button class="baru">Perbarui</button></p>' + galat +
          MENU.map(function (g) {
            return "<h4>" + g[0] + '</h4><div class="kotak">' + g[1].filter(function (m) { return o[m[0]]; }).map(function (m) {
              return '<button data-k="' + m[0] + '" style="--g:linear-gradient(145deg,' + m[3] + ')">' + item(m[2], "var(--g)", m[1], o[m[0]].length ? o[m[0]].length + " data" : "Belum ada") + "</button>";
            }).join("") + "</div>";
          }).join("");
        return;
      }
      var absen = pilih[0] === "absen" ? data.catatan.absen.map(function (a) { return { t: a.tanggal, status: String(a.status).toLowerCase() }; }) : [];
      var semua = o[pilih[0]] || [], adaTanggal = semua.concat(absen).some(function (r) { return r.t; });
      function hari(t) { var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
      var cocok = function (r) {
        if (!(fb || fd || fe || fs || fy)) return true;
        var d = new Date(r.t);
        if (!r.t || isNaN(d)) return false;
        return (!fd || hari(r.t) >= fd) && (!fe || hari(r.t) <= fe) && (!fb || d.getMonth() + 1 === +fb) && (!fy || d.getFullYear() === +fy) && (!fs || (d.getMonth() >= 6 ? "ganjil" : "genap") === fs);
      };
      var list = semua.filter(cocok);
      // Jumlah hadir, sakit, izin, alpa mengikuti pilihan tanggal/bulan/semester/tahun.
      var ringkas = "";
      if (pilih[0] === "absen") {
        var dipilih = absen.filter(cocok);
        ringkas = '<div class="rg">' + [["hadir", "#15803d"], ["sakit", "#1d4ed8"], ["izin", "#b45309"], ["alpa", "#b91c1c"]].map(function (k) {
          return '<p><b style="color:' + k[1] + '">' + dipilih.filter(function (a) { return a.status === k[0]; }).length + "</b>" + k[0].charAt(0).toUpperCase() + k[0].slice(1) + "</p>";
        }).join("") + "</div>";
      }
      var n = Math.max(1, Math.ceil(list.length / 5)); hal = Math.min(hal, n);
      var tahun = semua.map(function (r) { return new Date(r.t).getFullYear(); }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).sort().reverse();
      function opsi(id, label, daftar, nilai) {
        return '<label>' + label + '<select data-f="' + id + '"><option value="">Semua</option>' + daftar.map(function (v) { return '<option value="' + v[0] + '"' + (String(v[0]) === nilai ? " selected" : "") + ">" + v[1] + "</option>"; }).join("") + "</select></label>";
      }
      var saring = !adaTanggal ? "" : '<div class="saring">' +
        '<label>Dari tanggal<input type="date" data-f="d" value="' + fd + '"></label>' +
        '<label>Sampai tanggal<input type="date" data-f="e" value="' + fe + '"></label>' +
        opsi("b", "Bulan", ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"].map(function (v, i) { return [i + 1, v]; }), fb) +
        opsi("s", "Semester", [["ganjil", "Ganjil (Juli–Desember)"], ["genap", "Genap (Januari–Juni)"]], fs) +
        opsi("y", "Tahun", tahun.map(function (v) { return [v, v]; }), fy) + "</div>" +
        (fb || fd || fe || fs || fy ? '<p class="alat"><button class="reset">Tampilkan semua</button></p>' : "");
      rl.innerHTML = panduan(pilih[0]) + saring + ringkas + '<p class="alat">' + list.length + " data, terbaru di atas.</p>" + galat + (list.slice((hal - 1) * 5, hal * 5).map(function (r) {
        return item(pilih[2], "linear-gradient(145deg," + pilih[3] + ")", r.judul, (r.t ? tgl(r.t) : "") + (r.status ? '<span class="status">' + esc(r.status) + "</span>" : "") + (r.tambahan ? "<br>" + r.tambahan : ""));
      }).join("") || '<p class="item">' + (fd && fe && fd > fe ? "Tanggal Dari harus sebelum tanggal Sampai." : fb || fd || fe || fs || fy ? "Tidak ada data yang sesuai pilihan." : "Belum ada data.") + "</p>") +
        (n > 1 ? '<div class="hal"><button data-h="-1"' + (hal === 1 ? " disabled" : "") + ">‹ Sebelumnya</button><span>Halaman " + hal + " dari " + n + '</span><button data-h="1"' + (hal === n ? " disabled" : "") + ">Berikutnya ›</button></div>" : "");
    }
    rl.onchange = function (e) {
      var f = e.target.dataset.f;
      if (!f) return;
      var v = e.target.value;
      if (f === "d" || f === "e") { if (f === "d") fd = v; else fe = v; fb = fs = fy = ""; } else { fd = fe = ""; if (f === "b") fb = v; else if (f === "s") fs = v; else fy = v; }
      hal = 1; isi();
    };
    rl.onclick = function (e) {
      var t = e.target.closest("button");
      if (!t) return;
      if (t.classList.contains("baru")) { simpan = null; return muat(); }
      if (t.classList.contains("reset")) { fb = fd = fe = fs = fy = ""; hal = 1; }
      else if (t.dataset.h) hal += +t.dataset.h;
      else { bagian = t.dataset.k; hal = 1; fb = fd = fe = fs = fy = ""; MENU.forEach(function (g) { g[1].forEach(function (m) { if (m[0] === bagian) pilih = m; }); }); x.scrollTop = 0; }
      isi();
    };
    x.querySelector(".kembali").onclick = function () { if (!pilih) return tutup(); pilih = null; bagian = ""; x.scrollTop = 0; isi(); };
    isi();
  }
  function cekPin() {
    var info = document.getElementById("rw-info");
    function lapor(p) { if (info) info.textContent = p ? "⚠️ PIN belum bisa diperiksa: " + p : ""; }
    api({ action: "status_pin" }).then(function (r) {
      if (r.status !== "success") return lapor(r.message || "server menolak");
      lapor("");
      var lama = document.getElementById("btn-atur-pin"); if (lama) lama.classList.add("hidden");
      if (!r.punya_pin) return formPin(false);
      var u = JSON.parse(sessionStorage.getItem("sobatbk_pengguna") || "{}"), ketik = document.getElementById("login-pin");
      if (u.peran === "Orang Tua" && ketik && ketik.value.trim()) pinSimpan = ketik.value.trim();
      if (!pinSimpan) gerbang(false);
    }).catch(function () { lapor("tidak dapat terhubung ke server"); });
  }
  var tampak = false;
  setInterval(function () {
    var ds = document.getElementById("layanan-dashboard"), ada = !!ds && ds.offsetParent !== null;
    var sesi = sessionStorage.getItem("sesi_sobat-bk-api") || "";
    if (sesi !== pemilik) { pemilik = sesi; simpan = null; bagian = ""; pinSimpan = ""; tampak = false; tutup(); }
    if (!ada) { if (tampak) tutup(); tampak = false; return; }
    var grid = document.getElementById("grid-layanan-dashboard");
    if (grid.children.length && !grid.querySelector(".ds-riwayat")) {
      grid.insertAdjacentHTML("beforeend", '<button type="button" class="ds-kartu ds-riwayat"><span class="ds-ikon">📚</span><b>Riwayat BK</b><small>Layanan, kehadiran, dan prestasi Anda</small></button>');
      grid.querySelector(".ds-riwayat").onclick = bukaRiwayat;
    }
    if (!document.getElementById("rw-menu")) {
      grid.insertAdjacentHTML("afterend", '<div id="rw-menu"><button type="button">🔐 Ganti PIN</button><p id="rw-info"></p></div>');
      document.querySelector("#rw-menu button").onclick = function () { formPin(true); };
    }
    if (!tampak) { tampak = true; cekPin(); }
  }, 500);
})();

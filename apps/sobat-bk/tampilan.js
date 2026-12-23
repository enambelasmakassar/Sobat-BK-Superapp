// Tampilan baru beranda siswa & orang tua: menu samping (laptop) / bawah (HP), ikon 3D.
// Hanya tampilan: database dan API tidak disentuh. Hapus baris <script> di index.html untuk kembali.
(function () {
  const W = { lapor: ['#fb7185', '#dc2626', '#991b1b'], konsultasi: ['#38bdf8', '#2563eb', '#1e3a8a'], booking: ['#34d399', '#0d9488', '#115e59'],
    saran: ['#fbbf24', '#ea580c', '#9a3412'], izin: ['#a78bfa', '#7c3aed', '#4c1d95'], rumah: ['#60a5fa', '#1d4ed8', '#172554'], akun: ['#fcd34d', '#f59e0b', '#92400e'] };
  const P = { lapor: '<path d="M5 21V4h11l-1 4h4v6H5"/>', konsultasi: '<path d="M4 5h16v11H10l-5 4zM8 10h8"/>',
    booking: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>', saran: '<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0l-1 2H9z"/>',
    izin: '<path d="M6 21V3h11v18M4 21h16M13 12h1"/>', rumah: '<path d="M4 11l8-7 8 7v9H4z"/>', akun: '<path d="M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M5 21c1-8 13-8 14 0"/>' };
  const ikon = (k, s) => `<span class="sb-ikon" aria-hidden="true" style="--s:${s}px;--a:${W[k][0]};--b:${W[k][1]};--c:${W[k][2]}"><svg viewBox="0 0 24 24">${P[k]}</svg></span>`;
  const DATA = {
    siswa: { judul: 'Ada yang ingin diceritakan?', ket: 'Guru BK siap mendengarkan.', cta: ['konsultasi', 'Curhat ke Guru BK'],
      menu: [['konsultasi', 'Konsultasi', 'Chat dengan Guru BK'], ['lapor', 'Lapor', 'Bisa tanpa nama'], ['booking', 'Booking Jadwal', 'Konseling tatap muka'], ['saran', 'Kotak Saran', 'Ide untuk sekolah'], ['izin', 'Izin', 'Sakit atau berhalangan']] },
    ortu: { judul: 'Dampingi putra-putri Anda', ket: 'Ajukan izin atau jadwalkan pertemuan dengan Guru BK.', cta: ['izin', 'Ajukan Izin Anak'],
      menu: [['izin', 'Izin Anak', 'Sakit atau berhalangan'], ['booking', 'Temui Guru BK', 'Jadwalkan pertemuan'], ['konsultasi', 'Konsultasi', 'Pesan ke Guru BK'], ['lapor', 'Lapor', 'Sampaikan masalah'], ['saran', 'Saran', 'Masukan untuk sekolah']] }
  };
  const $ = id => document.getElementById(id);

  // Menggantikan kartu layanan bawaan
  window.renderKartuLayananDashboard = function () {
    const d = DATA[penggunaLogin && penggunaLogin.peran === 'Orang Tua' ? 'ortu' : 'siswa'];
    let hero = $('sb-hero');
    if (!hero) { hero = document.createElement('section'); hero.id = 'sb-hero'; $('ds-baru').before(hero); }
    hero.innerHTML = `<h4>${d.judul}</h4><p>${d.ket}</p><button type="button" data-ke="${d.cta[0]}">${d.cta[1]}</button>`;
    $('grid-layanan-dashboard').innerHTML = d.menu.map(([k, n, t]) => `<button type="button" class="sb-kartu" data-ke="${k}">${ikon(k, 58)}<b>${n}</b><small>${t}</small></button>`).join('');
  };

  const nav = document.createElement('nav');
  nav.id = 'sb-nav'; nav.setAttribute('aria-label', 'Menu layanan');
  nav.innerHTML = `<div class="sb-merek">${ikon('akun', 36)}SOBAT BK</div>` + [['rumah', 'Beranda', 'dashboard'], ['booking', 'Riwayat', 'riwayat'], ['konsultasi', 'Chat', 'konsultasi'], ['akun', 'Akun', 'akun']]
    .map(([k, n, ke]) => `<button type="button" data-ke="${ke}">${ikon(k, 30)}<span>${n}</span></button>`).join('');
  document.body.appendChild(nav);

  async function akun() {
    const r = await Swal.fire({ title: 'Akun', text: penggunaLogin.nama, showDenyButton: true, showCancelButton: true, confirmButtonText: 'Ganti PIN', denyButtonText: 'Keluar', cancelButtonText: 'Tutup', confirmButtonColor: '#1e3a8a', customClass: { popup: 'rounded-3xl' } });
    if (r.isDenied) logoutPengguna();
    else if (r.isConfirmed) { const b = document.querySelector('#rw-menu button'); if (b) b.click(); else aturPinOrtu(); }
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('#sb-nav [data-ke], #sb-hero [data-ke], .sb-kartu, .sb-semua');
    if (!t) return;
    const ke = t.dataset.ke;
    if (ke === 'akun') return akun();
    if (ke === 'riwayat') {
      const b = document.querySelector('#grid-layanan-dashboard .ds-riwayat'); // dibuat oleh riwayat.js
      if (b) return b.click();
      navigasiLayanan('layanan-dashboard');
      return setTimeout(() => $('riwayat-container').scrollIntoView({ behavior: 'smooth' }), 100);
    }
    navigasiLayanan('layanan-' + ke);
  });

  // Logo, nama sekolah (diisi identitas.js), dan kalimat panduan
  const LOGO = '../../assets/logo-sobatbk.png';
  nav.querySelector('.sb-merek').innerHTML = `<img src="${LOGO}" alt="" width="40" height="40">SOBAT BK`;
  const sapa = document.querySelector('#layanan-dashboard .ds-kepala p');
  sapa.insertAdjacentHTML('afterend', '<p class="sb-sekolah" data-identitas="nama"></p>');
  document.querySelector('#layanan-dashboard .ds-kepala').insertAdjacentHTML('afterbegin', `<img class="sb-logo-hp" src="${LOGO}" alt="Logo SOBAT BK" width="48" height="48">`);
  const semua = document.createElement('button');
  semua.type = 'button'; semua.className = 'sb-semua'; semua.dataset.ke = 'riwayat'; semua.textContent = 'Lihat semua riwayat';
  $('riwayat-container').after(semua);
  const PANDUAN = {
    konsultasi: ['Ceritakan yang kamu rasakan. Pilih Guru BK, lalu mulai chat.', 'Pilih Guru BK, lalu sampaikan hal yang ingin dibicarakan.'],
    lapor: ['Tulis apa yang terjadi, di mana, dan siapa yang terlibat. Kamu boleh anonim.', 'Jelaskan kejadiannya dengan runtut. Sertakan bukti bila ada.'],
    booking: ['Pilih guru, tanggal, dan jam, lalu tunggu persetujuan.', 'Pilih jadwal pertemuan, lalu tunggu konfirmasi Guru BK.'],
    saran: ['Sampaikan idemu dengan sopan dan jelas.', 'Masukan Anda membantu sekolah menjadi lebih baik.'],
    izin: ['Pilih jenis izin, isi alasan, dan lampirkan surat.', 'Isi alasan izin anak dan lampirkan surat.']
  };
  function panduan() {
    const i = penggunaLogin && penggunaLogin.peran === 'Orang Tua' ? 1 : 0;
    Object.keys(PANDUAN).forEach(k => {
      const h = document.querySelector('#layanan-' + k + ' h3'), p = h && h.parentElement.querySelector('p');
      // Ubah hanya bila berbeda: menulis class ulang memicu MutationObserver tanpa henti.
      if (p && p.textContent !== PANDUAN[k][i]) p.textContent = PANDUAN[k][i];
      if (p && !p.classList.contains('sb-panduan')) p.classList.add('sb-panduan');
    });
  }

  function atur() {
    panduan();
    const buka = id => !$(id).classList.contains('hidden');
    const masuk = !!penggunaLogin && buka('page-layanan') && !buka('layanan-landing') && !buka('layanan-login') && !buka('layanan-register');
    document.body.classList.toggle('sb-masuk', masuk);
    document.body.classList.toggle('sb-beranda', masuk && buka('layanan-dashboard'));
    const aktif = document.querySelector('.layanan-sub:not(.hidden)');
    nav.querySelectorAll('[data-ke]').forEach(b => b.classList.toggle('aktif', !!aktif && aktif.id === 'layanan-' + b.dataset.ke));
  }
  new MutationObserver(atur).observe($('public-view'), { subtree: true, attributes: true, attributeFilter: ['class'] });

  const B = 'body.sb-beranda #layanan-dashboard', css = document.createElement('style');
  css.textContent = `
.sb-ikon{flex:none;width:var(--s);height:var(--s);border-radius:30%;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,var(--a),var(--b));box-shadow:inset 0 2px 3px #fff9,inset 0 -3px 5px #0003,0 4px 0 var(--c),0 12px 18px -6px var(--c)}
.sb-ikon svg{width:55%;height:55%;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 2px 1px #0005)}
#sb-nav{display:none}
body.sb-masuk :is(#public-header,.ab-footer){display:none!important}
body.sb-masuk #sb-nav{display:flex;position:fixed;z-index:45;inset:auto 0 0 0;justify-content:space-around;background:#fff;border-top:1px solid #e2e8f0;padding:8px 4px calc(8px + env(safe-area-inset-bottom,0px))}
#sb-nav .sb-merek{display:none}
#sb-nav button{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:64px;padding:6px;border:0;border-radius:14px;background:none;color:#475569;font-size:12px;font-weight:700;cursor:pointer}
#sb-nav button.aktif{background:#e0e7ff;color:#1e3a8a}
body.sb-masuk #page-layanan{padding-bottom:96px}
@media (max-width:899px){body.sb-masuk:has(#konsultasi-panel-chat:not(.hidden)) #sb-nav{display:none}}
@media (min-width:900px){
body.sb-masuk #public-view{padding-left:220px}
body.sb-masuk #page-layanan{padding-bottom:0}
body.sb-masuk #sb-nav{inset:0 auto 0 0;width:220px;box-sizing:border-box;flex-direction:column;justify-content:flex-start;gap:10px;padding:24px 16px;background:#0f172a;border:0}
#sb-nav .sb-merek{display:flex;align-items:center;gap:10px;color:#fff;font-weight:800;margin-bottom:18px}
#sb-nav button{flex-direction:row;gap:12px;font-size:14px;color:#cbd5e1;padding:10px 12px}
#sb-nav button.aktif{background:#1e293b;color:#fff}}
body.sb-beranda :is(#public-view,#page-layanan,.ab-main-shell){background:#f1f5f9!important}
${B} .ds-wrap{padding-top:20px;max-width:1040px}
${B} .ds-kepala{background:none!important;border:0;padding:0;margin-bottom:16px}
${B} .ds-kepala :is(h3,p){color:#172554!important}
${B} .ds-kepala span{color:#92400e!important;background:#fef3c7}
${B} .ds-kepala>div:last-child,${B} :is(.ds-riwayat.ds-kartu,#rw-menu,.ds-judul){display:none!important}
#sb-hero{border-radius:26px;padding:24px;margin-bottom:20px;color:#fff;background:linear-gradient(120deg,#172554,#1e40af)}
#sb-hero h4{font-size:22px;font-weight:800;margin:0 0 4px}
#sb-hero p{color:#dbeafe;margin:0 0 16px;font-size:14px}
#sb-hero button{border:0;border-radius:14px;min-height:44px;padding:0 20px;font-weight:800;background:#fbbf24;color:#0f172a;box-shadow:0 4px 0 #b45309;cursor:pointer}
${B} .ds-kolom{grid-template-columns:minmax(0,1fr)}
${B} #grid-layanan-dashboard{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:14px}
.sb-kartu{display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left;padding:18px;border:1px solid #e2e8f0;border-radius:22px;background:#fff;color:#1e293b;box-shadow:0 8px 24px -16px #0f172a59;cursor:pointer}
.sb-kartu .sb-ikon{margin-bottom:8px}
.sb-kartu small{color:#475569;font-size:12px}
.sb-kartu:hover{border-color:#60a5fa}
@media (max-width:420px){.sb-kartu:first-child{grid-column:span 2}}
${B} .ds-kolom>div:last-child{background:#fff!important;border:1px solid #e2e8f0}
${B} .ds-kolom>div:last-child h4{color:#172554}
${B} #riwayat-container>div{background:#f8fafc;border-color:#e2e8f0}
${B} #riwayat-container p{color:#475569}
${B} #riwayat-container p.text-white{color:#0f172a}
${B} #riwayat-container span[class*="-300"]{filter:brightness(.55) saturate(1.6)}
/* cerah & berwibawa */
body.sb-masuk :is(#public-view,#page-layanan,.ab-main-shell){background:#f5f8ff!important}
@media (min-width:900px){body.sb-masuk #sb-nav{background:linear-gradient(180deg,#1e3a8a,#1d4ed8);border-right:4px solid #eab308}#sb-nav button{color:#e0e7ff}#sb-nav button.aktif{background:#fff;color:#1e3a8a}}
${B} .ds-kepala{background:linear-gradient(120deg,#1e3a8a,#2563eb)!important;padding:24px;border-radius:20px;border-bottom:4px solid #eab308;box-shadow:0 20px 40px -24px #1e3a8a}
${B} .ds-kepala :is(h3,p){color:#fff!important}${B} .ds-kepala h3{font-size:24px}
#sb-hero{display:flex;flex-wrap:wrap;align-items:center;gap:4px 24px;background:#fff;color:#334155;border:1px solid #dbeafe;border-radius:16px;padding:20px 24px}
#sb-hero h4{color:#172554;width:100%;font-size:20px}#sb-hero p{color:#475569;flex:1;margin:0;min-width:200px}
#sb-hero button{background:#1d4ed8;color:#fff;border-radius:10px;box-shadow:none}
${B} #grid-layanan-dashboard{grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr))}
.sb-kartu{display:grid;grid-template-columns:auto 1fr auto;column-gap:16px;row-gap:2px;align-items:center;border-radius:16px;box-shadow:0 10px 30px -20px #1e3a8a80}
.sb-kartu .sb-ikon{grid-row:span 2;margin:0}.sb-kartu b{align-self:end;color:#172554;font-size:16px}.sb-kartu small{grid-column:2;align-self:start;font-size:13px}
.sb-kartu::after{content:"›";grid-column:3;grid-row:1/3;font-size:26px;color:#94a3b8}
@media (max-width:420px){.sb-kartu:first-child{grid-column:auto}}
/* halaman isian dibuat terang */
body.sb-masuk .layanan-sub:not(#layanan-dashboard) [class*="bg-white/"]:not(#konsultasi-panel-chat *){background:#fff!important;border-color:#cbd5e1!important}
body.sb-masuk .layanan-sub:not(#layanan-dashboard) [class*="text-white"]:not([class*="bg-gradient"],[class*="bg-blue-"],[class*="bg-gradient"] *,#konsultasi-panel-chat *){color:#172554!important}
body.sb-masuk .layanan-sub:not(#layanan-dashboard) :is([class*="text-blue-200"],[class*="text-blue-300"]):not(#konsultasi-panel-chat *){color:#475569!important}
body.sb-masuk .layanan-sub:not(#layanan-dashboard) :is(input,textarea)::placeholder{color:#64748b!important}
body.sb-masuk #public-view #page-layanan p.sb-panduan.sb-panduan{margin-top:8px;padding:10px 14px;border-radius:12px;background:#fef9c3;border:1px solid #fde047;color:#713f12!important;font-size:14px;font-weight:600;line-height:1.5}
.sb-sekolah{font-size:13px;font-weight:700;margin:0 0 4px}
.sb-semua{width:100%;margin-top:14px;padding:12px;border:1px solid #bfdbfe;border-radius:10px;background:#fff;color:#1d4ed8;font-weight:800;cursor:pointer}
#riwayat-container>div:nth-child(n+4){display:none}
.sb-logo-hp{background:#fff;border-radius:14px;padding:4px;object-fit:contain}
@media (min-width:900px){.sb-logo-hp{display:none}}
@media (max-width:899px){body.sb-beranda .ds-kepala .w-14{display:none}}
`;
  // Warna biru navy & putih, mengikuti website untuk siswa dan orang tua (menimpa warna di atas saja).
  css.textContent += `
body.sb-masuk :is(#public-view,#page-layanan,.ab-main-shell){background:#eef3fb!important}
body.sb-masuk .sb-ikon{background:#14225c;box-shadow:inset 0 0 0 1.5px #f59e0b}body.sb-masuk .sb-ikon svg{stroke:#eef3fb}
body.sb-masuk #sb-nav{background:#ffffff;border-color:#d5dff0}#sb-nav button.aktif{background:#e3eafb;color:#14225c}
@media (min-width:900px){body.sb-masuk #sb-nav{background:#14225c;border-right:4px solid #f59e0b}#sb-nav button{color:#eef3fb}#sb-nav button.aktif{background:#eef3fb;color:#14225c}}
${B} .ds-kepala{background:#14225c!important;border-bottom-color:#f59e0b;box-shadow:0 20px 40px -24px #14225c}
#sb-hero,.sb-kartu,${B} .ds-kolom>div:last-child{background:#ffffff!important;border-color:#d5dff0}
#sb-hero h4,.sb-kartu b,${B} .ds-kolom>div:last-child h4{color:#14225c}
#sb-hero button{background:#14225c;color:#eef3fb}
.sb-kartu:hover{border-color:#14225c}
${B} #riwayat-container>div{background:#eef3fb;border-color:#d5dff0}
.sb-semua{background:#14225c;border-color:#14225c;color:#eef3fb}
body.sb-masuk #public-view #page-layanan p.sb-panduan.sb-panduan{background:#e3eafb;border-color:#c3d0ec;color:#14225c!important}`;
  // Formulir, daftar riwayat 5 layanan, dan header mewah (warna saja).
  ['lapor', 'konsultasi', 'booking', 'saran', 'izin'].forEach(k => {
    const h = document.querySelector('#layanan-' + k + ' > div > div:first-child');
    if (h) h.classList.add('sb-kep');
  });
  const L = 'body.sb-masuk #public-view #page-layanan .layanan-sub:not(#layanan-dashboard)';
  const MEWAH = 'background:linear-gradient(135deg,#0b1440 0%,#14225c 55%,#23357d 100%)!important;border:1px solid #f59e0b!important;border-radius:22px;outline:1px solid #f59e0b80;outline-offset:-7px;box-shadow:0 22px 40px -24px #0b1440';
  css.textContent += `
${B} .ds-kepala{${MEWAH};padding:26px 24px}
${B} .ds-kepala h3{font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:600;font-size:26px;color:#ffffff!important}
${B} .ds-kepala p{color:#fcd34d!important}
${B} .ds-kepala span{background:transparent!important;border:1px solid #f59e0b;color:#fcd34d!important}
${B} .ds-kepala .w-14{background:linear-gradient(145deg,#f1dc9c,#b8892f)!important;border-radius:50%;box-shadow:0 0 0 3px #14225c,0 0 0 4px #f59e0b}
${B} .ds-kepala .w-14 i{color:#14225c!important}
${L} .sb-kep{${MEWAH};padding:22px 20px}
${L} .sb-kep h3{font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:600;font-size:24px;color:#ffffff!important}
${L} .sb-kep p:not(.sb-panduan){color:#fcd34d!important}
${L} .sb-kep button{background:transparent!important;border:1px solid #f59e0b!important;border-radius:50%}
${L} .sb-kep button i{color:#fcd34d!important}
${L} :is(.ds-form,.ds-riwayat){background:#ffffff!important;border:1px solid #d5dff0!important;border-top:4px solid #f59e0b!important}
${L} :is(.ds-form,.ds-riwayat) :is(h4,label){color:#14225c!important}
${L} :is(.ds-form,.ds-riwayat) h4 i{color:#a8812c!important}
${L} :is(.ds-form,.ds-riwayat) :is(input,textarea,select){background-color:#fff!important;border-color:#c3d0ec!important;color:#14225c!important;color-scheme:light}
${L} .ds-riwayat [class*="rounded"][class*="bg-white/"]:not(input){background:#f5f8ff!important;border-color:#d5dff0!important}
${L} :is(.ds-form,.ds-riwayat) button:is([class*="bg-gradient"],[class*="bg-amber-500"],[class*="bg-blue-900"],[class*="bg-blue-600"],[class*="bg-emerald-"],[class*="bg-violet-"]){background:#14225c!important;border-color:#f59e0b!important;color:#ffffff!important}
${L} :is(.ds-form,.ds-riwayat) button:is([class*="bg-gradient"],[class*="bg-amber-500"],[class*="bg-blue-900"],[class*="bg-blue-600"],[class*="bg-emerald-"],[class*="bg-violet-"]) *{color:#ffffff!important}
${L} .ds-tambah{background:#14225c;color:#ffffff;border:1px solid #f59e0b}
body.sb-masuk,body.sb-masuk #public-view,body.sb-masuk #public-view #page-layanan,body.sb-masuk #public-view .ab-main-shell,body.sb-masuk #public-view .layanan-sub{background:#eef3fb!important}`;
  // ---------- Jejak status, rentang tanggal, dan tampilan kosong untuk riwayat 5 layanan ----------
  (function () {
    if (typeof renderDataLaporanPengguna !== 'function') return;
    function jejak(jenis, status) {
      const s = String(status || '');
      const alur = { lapor: ['Terkirim', 'Diproses', 'Selesai'], booking: ['Terkirim', 'Dikonfirmasi', 'Selesai'], izin: ['Terkirim', 'Disetujui'],
        saran: ['Terkirim', 'Ditanggapi'], konsultasi: ['Terkirim', 'Berlangsung', 'Selesai'] }[jenis];
      let langkah = alur, n;
      if (s === 'Ditolak' || s === 'Dibatalkan') { langkah = ['Terkirim', s]; n = 1; }
      else if (s === 'Masuk' || s === 'Menunggu') n = 0;
      else if (s === 'Aktif') n = 1;
      else n = alur.indexOf(s);
      if (n < 0) return ''; // status tak dikenal: jangan menebak tahapnya
      return '<ol class="sb-jejak" aria-label="Tahap pengajuan">' + langkah.map((t, i) =>
        `<li class="${i > n ? '' : (s === 'Ditolak' || s === 'Dibatalkan') && i === n ? 'henti' : 'lewat'}"${i === n ? ' aria-current="step"' : ''}>${t}</li>`).join('') + '</ol>';
    }
    const sisip = (html, j) => { const i = html.lastIndexOf('</div>'); return html.slice(0, i) + j + html.slice(i); };
    [['renderItemLaporanPengguna', 'lapor'], ['renderItemIzinPengguna', 'izin'], ['renderItemBookingPengguna', 'booking'], ['renderItemSaran', 'saran']].forEach(([f, jenis]) => {
      const asli = window[f];
      window[f] = item => sisip(asli(item), jejak(jenis, item.status));
    });

    const INFO = {
      lapor: { list: 'lapor-pengguna-list', halaman: 'lapor-pengguna-paginasi', tgl: 'tanggal_lapor', kosong: 'Belum ada laporan', muat: 'muatRiwayatLaporan', tombol: '.lapor-filter-btn' },
      konsultasi: { list: 'konsultasi-sesi-list', tgl: 'tanggal_mulai', kosong: 'Belum ada konsultasi', muat: 'muatSesiKonsultasi', tombol: '.sesi-filter-btn' },
      booking: { list: 'booking-pengguna-list', halaman: 'booking-pengguna-paginasi', tgl: 'tanggal_booking', kosong: 'Belum ada booking', muat: 'muatRiwayatBooking', tombol: '.booking-filter-btn' },
      saran: { list: 'riwayat-saran', tgl: 'tanggal_kirim', kosong: 'Belum ada saran', muat: 'muatRiwayatSaran', tombol: '.lm-filter-btn' },
      izin: { list: 'izin-pengguna-list', halaman: 'izin-pengguna-paginasi', tgl: 'tanggal_izin', kosong: 'Belum ada izin', muat: 'muatRiwayatIzin', tombol: '.izin-filter-btn' }
    };
    const rentang = {}, siap = {}, total = {};
    let pemilik = '', saringSesi = 'semua';
    const hari = t => { const d = new Date(t); return !t || isNaN(d) ? '' : d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
    const cocok = (k, item) => {
      const r = rentang[k], h = hari(item[INFO[k].tgl]);
      return (!r.dari && !r.sampai) || (!!h && (!r.dari || h >= r.dari) && (!r.sampai || h <= r.sampai));
    };
    function kosong(k, adaData) {
      const el = document.getElementById(k === 'saran' && document.getElementById('riwayat-saran-list') ? 'riwayat-saran-list' : INFO[k].list);
      if (!el) return;
      el.innerHTML = adaData
        ? '<div class="sb-kosong"><b>Tidak ada data pada pilihan ini</b><p>Coba ubah tanggal atau status.</p><button type="button" data-semua="' + k + '">Tampilkan semua</button></div>'
        : '<div class="sb-kosong"><b>' + INFO[k].kosong + '</b><p>Mulai kapan saja, Guru BK siap membantu.</p><button type="button" data-buat="' + k + '">Buat sekarang</button></div>';
      const p = document.getElementById(INFO[k].halaman || 'riwayat-saran-paginasi');
      if (p) p.innerHTML = '';
    }
    // Saring menurut tanggal hanya saat menggambar; data dan saringan status asli tidak diubah.
    function bungkusKeadaan(k, namaFungsi, keadaan) {
      const asli = window[namaFungsi];
      window[namaFungsi] = function (...a) {
        const s = keadaan(), simpan = s.filtered;
        siap[k] = true; total[k] = s.data.length;
        s.filtered = simpan.filter(x => cocok(k, x));
        try {
          asli.apply(this, a);
          if (!s.filtered.length) kosong(k, !!s.data.length);
        } finally { s.filtered = simpan; }
      };
    }
    bungkusKeadaan('lapor', 'renderDataLaporanPengguna', () => stateLaporPengguna);
    bungkusKeadaan('izin', 'renderDataIzinPengguna', () => stateIzinPengguna);
    bungkusKeadaan('booking', 'renderDataBookingPengguna', () => stateBookingPengguna);
    bungkusKeadaan('saran', 'renderDataLayanan', () => loadMoreState);

    const gambarSesi = window.renderListKonsultasi;
    window.renderListKonsultasi = function (filter) {
      saringSesi = filter; siap.konsultasi = true;
      const semua = sesiKonsultasiList;
      const tampil = semua.filter(x => cocok('konsultasi', x) && (filter === 'semua' || x.status === filter));
      sesiKonsultasiList = tampil;
      try { gambarSesi('semua'); } finally { sesiKonsultasiList = semua; }
      if (!tampil.length) return kosong('konsultasi', !!semua.length);
      [...document.getElementById('konsultasi-sesi-list').children].forEach((el, i) => {
        el.classList.add('sb-sesi');
        el.insertAdjacentHTML('beforeend', jejak('konsultasi', tampil[i].status));
      });
    };

    // Izin yang baru dikirim tersimpan berstatus "Masuk", jadi tombol "Menunggu" harus mencakupnya.
    const saringIzin = window.filterIzinPengguna;
    window.filterIzinPengguna = function (status, btn) {
      saringIzin(status, btn);
      if (status !== 'Menunggu') return;
      stateIzinPengguna.filtered = stateIzinPengguna.data.filter(d => d.status === 'Masuk' || d.status === 'Menunggu');
      renderDataIzinPengguna();
    };

    function gambarUlang(k) {
      if (!siap[k]) return;
      if (k === 'konsultasi') return renderListKonsultasi(saringSesi);
      if (k === 'saran') { loadMoreState.halaman = 1; return renderDataLayanan('riwayat-saran', 'renderItemSaran'); }
      const s = { lapor: stateLaporPengguna, izin: stateIzinPengguna, booking: stateBookingPengguna }[k];
      s.halaman = 1;
      ({ lapor: renderDataLaporanPengguna, izin: renderDataIzinPengguna, booking: renderDataBookingPengguna })[k]();
    }
    Object.keys(INFO).forEach(k => {
      rentang[k] = { dari: '', sampai: '' };
      const list = document.getElementById(INFO[k].list);
      if (!list) return;
      const bar = document.createElement('div');
      bar.className = 'sb-rentang'; bar.dataset.k = k;
      bar.innerHTML = '<label>Dari tanggal<input type="date" data-r="dari"></label><label>Sampai tanggal<input type="date" data-r="sampai"></label><p role="alert"></p>';
      list.before(bar);
      bar.onchange = e => {
        const r = rentang[k];
        r[e.target.dataset.r] = e.target.value;
        bar.querySelector('p').textContent = r.dari && r.sampai && r.dari > r.sampai ? 'Tanggal "Dari" harus sebelum tanggal "Sampai".' : '';
        gambarUlang(k);
      };
      const muatAsli = window[INFO[k].muat];
      window[INFO[k].muat] = async function (...a) {
        // Ganti akun: saringan tanggal akun sebelumnya dikosongkan.
        const id = penggunaLogin ? penggunaLogin.id_pengguna : '';
        if (id !== pemilik) { pemilik = id; Object.values(rentang).forEach(r => r.dari = r.sampai = ''); document.querySelectorAll('.sb-rentang input').forEach(i => i.value = ''); }
        siap[k] = false;
        await muatAsli.apply(this, a);
        if (k === 'saran' && !document.getElementById('riwayat-saran-list') && /Belum ada saran/.test(list.textContent)) kosong(k, false);
      };
    });

    document.addEventListener('click', e => {
      const b = e.target.closest('.sb-kosong button');
      if (!b) return;
      const k = b.dataset.semua || b.dataset.buat;
      if (b.dataset.semua) {
        rentang[k].dari = rentang[k].sampai = '';
        document.querySelectorAll('.sb-rentang[data-k="' + k + '"] input').forEach(i => i.value = '');
        document.querySelector('.sb-rentang[data-k="' + k + '"] p').textContent = '';
        const semua = document.querySelector(INFO[k].tombol);
        return semua ? semua.click() : gambarUlang(k);
      }
      const wadah = document.querySelector('#layanan-' + k + ' > div'), tambah = wadah.querySelector('.ds-tambah');
      if (tambah && !wadah.classList.contains('ds-buat')) tambah.click();
      const form = wadah.querySelector('.ds-form');
      form.scrollIntoView({ behavior: 'smooth' });
      const isian = form.querySelector('input:not([type=hidden]):not([type=file]), textarea, select');
      if (isian) isian.focus({ preventScroll: true });
    });
    css.textContent += `
.sb-rentang{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0 0 14px}
body.sb-masuk #public-view #page-layanan .layanan-sub .sb-rentang label{font-size:12px;font-weight:700;margin:0;text-transform:none;letter-spacing:0}
.sb-rentang input{display:block;box-sizing:border-box;width:100%;height:42px;margin-top:4px;padding:8px 10px;border:1px solid #c3d0ec;border-radius:10px;font:inherit;font-size:16px}
.sb-rentang p{grid-column:1/-1;margin:0;color:#b91c1c;font-size:12px}.sb-rentang p:empty{display:none}
.sb-jejak{display:flex;list-style:none;margin:0;padding:14px 8px 16px;counter-reset:n}
.sb-jejak li{flex:1;position:relative;text-align:center;font-size:11px;font-weight:700;color:#7c7460;counter-increment:n}
.sb-jejak li::before{content:counter(n);position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:24px;height:24px;margin:0 auto 4px;border-radius:50%;background:#ffffff;border:2px solid #c3d0ec}
.sb-jejak li+li::after{content:"";position:absolute;top:13px;right:calc(50% + 14px);width:calc(100% - 28px);height:2px;background:#c3d0ec}
.sb-jejak li.lewat{color:#14225c}.sb-jejak li.lewat::before{content:"✓";background:#14225c;border-color:#f59e0b;color:#ffffff}
.sb-jejak li.lewat::after,.sb-jejak li.henti::after{background:#f59e0b}
.sb-jejak li.henti{color:#b91c1c}.sb-jejak li.henti::before{content:"✕";background:#b91c1c;border-color:#b91c1c;color:#fff}
.sb-sesi{flex-wrap:wrap}.sb-sesi .sb-jejak{width:100%;padding:8px 0 0}
.sb-kosong{text-align:center;padding:24px 12px;color:#14225c}.sb-kosong p{margin:6px 0 14px;font-size:13px;color:#6b6450}
.sb-kosong button{padding:11px 22px;border-radius:99px;border:1px solid #f59e0b;background:#14225c;color:#ffffff;font-weight:800;cursor:pointer}`;
  })();

  document.head.appendChild(css);
  atur();
})();

// Pengenal siswa di data layanan. NISN diutamakan; nama hanya untuk data lama.
(() => {
  const norm = s => String(s || '').trim().toLowerCase();
  const kls = s => { const k = String(s || '').replace(/\s+/g, '').toUpperCase(); return k === '-' ? '' : k; };
  const sah = s => { const v = String(s || '').trim(); return v && v !== '-' ? v : ''; };
  const semua = () => (typeof metaData !== 'undefined' && metaData && metaData.siswa) || [];
  const senama = nama => semua().filter(s => norm(s.nama) === norm(nama));
  // Status Lulus / Pindah / Keluar: tidak ditawarkan untuk input baru, tetap ada di riwayat & cetakan
  const masihAktif = s => !s.status || s.status === 'Aktif';
  const tanda = s => masihAktif(s) ? '' : ` (${s.status})`;
  const aktif = () => semua().filter(masihAktif);

  // Tulisan status di cetakan: (LULUS), (PINDAH), (KELUAR). Siswa aktif tidak diberi tulisan.
  let adaTanda = false;
  const cap = s => { if (!s || masihAktif(s)) return ''; adaTanda = true; return `(${s.status.toUpperCase()})`; };
  // Tempelkan tulisan status setelah setiap nama siswa di dalam teks
  function beri(teks, item, sela) {
    let hasil = String(teks ?? '');
    const sudah = new Set();
    daftar(item).forEach(e => {
      const t = cap(temukan(e));
      if (!t || sudah.has(e.nama)) return;
      sudah.add(e.nama);
      const pola = new RegExp('(^|[,:\\n]\\s*)(' + e.nama.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?=$|\\s*[,(\\[\\n])', 'g');
      hasil = hasil.replace(pola, (m, depan, nama) => depan + nama + (sela || (hasil.trim() === nama ? '\n' : ' ')) + t);
    });
    return hasil;
  }
  // Keterangan di bawah halaman terakhir, hanya bila cetakan memuat tulisan status
  function catatan(doc) {
    if (!adaTanda) return;
    adaTanda = false;
    doc.setPage(doc.internal.getNumberOfPages());
    doc.setFontSize(8); doc.setTextColor(0, 0, 0);
    doc.text('Keterangan: (LULUS), (PINDAH), (KELUAR) = status siswa saat dokumen ini dicetak.', 15, doc.internal.pageSize.getHeight() - 5);
  }

  // Daftar siswa untuk cetakan per kelas. Tahun lalu diambil dari Riwayat Siswa. null = batal.
  async function roster(tahun) {
    if (!tahun || tahun === 'Semua' || tahun === metaData.sekolah?.tahun_ajar) return aktif();
    const res = await apiCall({ action: 'rosterTahun', tahun });
    if (res?.status === 'success' && res.data.length) return res.data;
    await Swal.fire('Data kelas tidak tersedia', res?.status === 'success'
      ? `Riwayat Siswa belum mencatat penghuni kelas tahun ajaran ${tahun}.`
      : (res?.message || 'Riwayat kelas tidak bisa diambil.'), 'warning');
    return null;
  }
  const MAJEMUK = { Anggota_Kelompok_Siswa: 'NISN_Anggota', Nama_Siswa_1: 'NISN_1', Nama_Siswa_2: 'NISN_2' };

  function urai(teks, kelas, nisn) {
    teks = String(teks || '');
    const detail = (teks.match(/\(([^)]*)\)/) || [])[1] || '';
    if (detail.includes('Kelas:')) kelas = detail.split('Kelas:')[1];
    else if (detail && !detail.includes('NISN:')) kelas = detail;
    return { nama: teks.split('(')[0].trim(), kelas: String(kelas || '').trim(), nisn: sah(nisn) || sah((detail.match(/NISN:\s*([^|]+)/) || [])[1]) };
  }

  // Semua siswa yang dibahas dalam satu catatan layanan
  function daftar(item) {
    const hasil = [];
    if (item.Status_Konsulti) {
      const t = String(item.Nama_Konsulti || '');
      if (item.Status_Konsulti === 'Siswa') hasil.push(urai(t, item.Kelas, item.NISN));
      else if (item.Status_Konsulti === 'Orangtua' && t.includes('Orangtua dari: ')) {
        const [anak, sisa] = t.split('Orangtua dari: ')[1].split(' [Kelas ');
        hasil.push({ nama: anak.trim(), kelas: (sisa || '').replace(/\].*$/, '').trim(), nisn: sah(item.NISN), ortu: t.split(' (HP:')[0].trim() });
      }
    } else {
      if (item.Nama_Siswa) hasil.push(urai(item.Nama_Siswa, item.Kelas, item.NISN));
      for (const [kolom, kolomNisn] of Object.entries(MAJEMUK)) {
        const nisn = String(item[kolomNisn] || '').split(',');
        String(item[kolom] || '').split(',').forEach((n, i) => { if (n.trim()) hasil.push(urai(n, '', nisn[i])); });
      }
    }
    return hasil.filter(e => sah(e.nama));
  }

  function temukan(e) {
    if (e.nisn) return semua().find(s => String(s.nisn) === String(e.nisn)) || e;
    let c = senama(e.nama);
    if (c.length > 1) c = c.filter(s => kls(s.kelas) === kls(e.kelas));
    return c.length === 1 ? c[0] : null;
  }

  function cocok(e, t) {
    if (e.nisn && sah(t.nisn)) return String(e.nisn) === String(t.nisn);
    if (norm(e.nama) !== norm(t.nama)) return false;
    const kembar = senama(t.nama);
    if (kembar.length <= 1) return true;
    // Nama kembar tanpa NISN: hanya diterima bila kelasnya menunjuk tepat satu siswa
    return !!kls(e.kelas) && kls(e.kelas) === kls(t.kelas) && kembar.filter(s => kls(s.kelas) === kls(t.kelas)).length === 1;
  }

  // Label konsultasi: dengan siswa atau dengan orang tua/wali
  const jenis = (item, e, dasar) => !item.Status_Konsulti ? dasar : dasar + (e.ortu ? ' - Orang Tua/Wali (' + e.ortu + ')' : item.Status_Konsulti === 'Siswa' ? ' - Siswa' : '');
  const ringkas = daftarItem => {
    const n = st => daftarItem.filter(i => i.Status_Konsulti === st).length, s = n('Siswa'), o = n('Orangtua');
    return s + o ? `Konsultasi ${s + o} kali (Siswa ${s}, Orang Tua/Wali ${o})` : '';
  };
  // Warna label di layar
  const warna = item => item.Status_Konsulti === 'Orangtua' ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800';

  window.Siswa = {
    jenis, ringkas, warna,
    MAJEMUK, daftar, temukan, cocok,
    ada: (item, target) => daftar(item).find(e => cocok(e, target)),
    kunci: e => { const s = temukan(e); return s && sah(s.nisn) ? 'n:' + s.nisn : norm(e.nama) + '|' + kls(e.kelas); },
    pilih: (nama, nisn) => { let c = senama(nama); if (!nisn && c.length > 1) c = c.filter(masihAktif); return c.find(s => nisn && String(s.nisn) === String(nisn)) || (c.length === 1 ? c[0] : null); },
    masihAktif, tanda, cap, beri, catatan, aktif, roster,
    label: s => `${s.nama} | ${s.kelas || '-'} | NISN ${s.nisn || '-'}${tanda(s)}`,
    dariLabel: v => {
      const m = String(v || '').match(/^(.*?) \| (.*?) \| NISN (.*?)(?: \((?:Lulus|Pindah|Keluar)\))?$/);
      if (m) return semua().find(s => s.nama === m[1] && (String(s.nisn || '-') === m[3])) || null;
      const c = senama(v);
      return c.length === 1 ? c[0] : null;
    }
  };
})();

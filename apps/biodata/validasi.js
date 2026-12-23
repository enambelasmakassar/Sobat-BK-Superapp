// Layar Validasi + form pengajuan versi baru. Dimuat SESUDAH script.js (menimpa fungsi lama).
let valStatus = 'PENDING', valRiwayat = [], valCari = '', valKelas = '', valUrut = 'lama', tiketSaya = null;

const valLabel = {}, valGrup = {};
Object.entries(fieldMap).forEach(([g, f]) => Object.entries(f).forEach(([l, k]) => { valLabel[k] = l; valGrup[k] = g; }));
valLabel.Foto_URL = 'Foto profil'; valGrup.Foto_URL = 'FOTO';
const valNorm = v => String(v == null ? '' : v).trim();
const valWaktu = w => w ? new Date(w).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-';
function valUmur(w) { const j = Math.floor((Date.now() - new Date(w)) / 36e5); return isNaN(j) ? '' : j < 1 ? 'baru saja' : j < 24 ? j + ' jam lalu' : Math.floor(j / 24) + ' hari lalu'; }
function valBeda(r) {
    return Object.entries(r.data_baru || {}).filter(([k, v]) => valLabel[k] && (valStatus !== 'PENDING' || valNorm(v) !== valNorm((r.lama || {})[k])));
}

// ---------- LAYAR VALIDASI (Guru BK) ----------
async function loadRequests() {
    const res = await postData('get_pending_requests', {}, true);
    if (!res || res.status !== 'success') return;
    allPendingRequests = res.data || [];
    const badge = document.getElementById('badgeReq');
    badge.innerText = allPendingRequests.length; badge.style.display = allPendingRequests.length ? 'inline-block' : 'none';
    const st = document.getElementById('statMenunggu'); if (st) st.innerText = allPendingRequests.length;
    reqCurrentPage = 1; renderRequests();
}

async function valTab(s) {
    valStatus = s; reqCurrentPage = 1;
    if (s !== 'PENDING') {
        const res = await postData('get_pending_requests', { status_tiket: s });
        valRiwayat = (res && res.status === 'success') ? res.data : [];
    }
    renderRequests();
}

function valToolbar() {
    if (document.getElementById('valBar')) return;
    const bar = document.createElement('div'); bar.id = 'valBar';
    bar.innerHTML = '<div class="val-tabs">' + [['PENDING', 'Menunggu'], ['DISETUJUI', 'Disetujui'], ['DITOLAK', 'Ditolak']]
        .map(([v, t]) => `<button type="button" data-s="${v}" onclick="valTab('${v}')">${t}</button>`).join('') +
        '</div><div class="val-saring"><input type="search" class="form-control form-control-sm" placeholder="Cari nama atau NISN" aria-label="Cari nama atau NISN" oninput="valCari=this.value.toLowerCase();reqCurrentPage=1;renderRequests()">' +
        '<select id="valKelas" class="form-select form-select-sm" aria-label="Kelas" onchange="valKelas=this.value;reqCurrentPage=1;renderRequests()"></select>' +
        '<select class="form-select form-select-sm" aria-label="Urutan" onchange="valUrut=this.value;renderRequests()"><option value="lama">Terlama dulu</option><option value="baru">Terbaru dulu</option></select></div>';
    document.getElementById('selectAllContainer').before(bar);
}

function renderRequests() {
    valToolbar();
    const box = document.getElementById('reqListContainer'), pending = valStatus === 'PENDING';
    const semua = pending ? allPendingRequests : valRiwayat;
    document.querySelectorAll('.val-tabs button').forEach(b => {
        b.classList.toggle('on', b.dataset.s === valStatus);
        if (b.dataset.s === 'PENDING') b.textContent = `Menunggu (${allPendingRequests.length})`;
    });
    const kelas = [...new Set(semua.map(r => (r.lama || {}).Kelas).filter(Boolean))].sort();
    if (!kelas.includes(valKelas)) valKelas = '';
    document.getElementById('valKelas').innerHTML = '<option value="">Semua kelas</option>' + kelas.map(k => `<option ${k === valKelas ? 'selected' : ''}>${bdEsc(k)}</option>`).join('');
    const list = semua.filter(r => (!valKelas || (r.lama || {}).Kelas === valKelas) && (!valCari || `${r.nama} ${r.nisn}`.toLowerCase().includes(valCari)))
        .sort((a, b) => valUrut === 'lama' ? a.id - b.id : b.id - a.id);
    const hal = Math.max(1, Math.ceil(list.length / reqRowsPerPage)); reqCurrentPage = Math.min(reqCurrentPage, hal);
    const awal = (reqCurrentPage - 1) * reqRowsPerPage;

    box.innerHTML = list.slice(awal, awal + reqRowsPerPage).map(r => {
        const s = r.lama || {}, beda = valBeda(r); let grup = '';
        const baris = beda.map(([k, v]) => {
            const kepala = valGrup[k] !== grup ? `<h6>${bdEsc(bdJudul(grup = valGrup[k]))}</h6>` : '';
            const isi = x => k === 'Foto_URL' && x ? `<img src="${bdEsc(convertToLH3(x))}" alt="Foto">` : (valNorm(x) ? bdEsc(x) : '<em>kosong</em>');
            return kepala + `<div class="val-baris${pending ? '' : ' satu'}"><span>${bdEsc(valLabel[k])}</span>${pending ? `<del>${isi(s[k])}</del>` : ''}<ins>${isi(v)}</ins></div>`;
        }).join('');
        return `<div class="col-12"><div class="val-tiket">
            ${pending ? `<input class="form-check-input req-checkbox" type="checkbox" value="${Number(r.id)}" onchange="updateBulkUI()" aria-label="Pilih tiket">` : ''}
            <details><summary><img src="${bdEsc(fotoSiswaSrc(s))}" alt="">
                <span class="val-siapa"><b>${bdEsc(s.Nama_Lengkap || r.nama || '(tanpa nama)')}</b><small>Kelas ${bdEsc(s.Kelas || '-')}, NISN ${bdEsc(r.nisn)}</small></span>
                <span class="val-info"><b>${beda.length} perubahan</b><small>${valUmur(r.waktu)}</small></span></summary>
              <div class="val-detail">${pending ? '<div class="val-baris val-judul"><span>Data</span><span>Sebelum</span><span>Usulan</span></div>' : ''}
                ${baris || '<p class="text-muted small">Tidak ada perbedaan dengan data sekarang.</p>'}
                <p class="small text-muted mt-2 mb-0">Diajukan ${valWaktu(r.waktu)}${!pending && r.alasan ? '. Catatan: ' + bdEsc(r.alasan) : ''}</p>
                ${pending ? `<div class="val-aksi"><button class="btn btn-sm btn-outline-danger" onclick="processReq(${Number(r.id)},'DITOLAK')">Tolak</button><button class="btn btn-sm btn-success-custom fw-bold" onclick="processReq(${Number(r.id)},'DISETUJUI')">Setujui</button></div>` : ''}
              </div></details></div></div>`;
    }).join('') || `<div class="col-12 text-center py-5 text-muted">${valCari || valKelas ? 'Tidak ada tiket yang cocok.' : 'Belum ada tiket di daftar ini.'}</div>`;

    document.getElementById('selectAllContainer').classList.toggle('d-none', !pending || !list.length);
    document.getElementById('paginationControls').classList.toggle('d-none', !list.length);
    document.getElementById('pageInfo').innerText = `${list.length ? awal + 1 : 0}-${Math.min(awal + reqRowsPerPage, list.length)} dari ${list.length}`;
    document.getElementById('btnPrev').disabled = reqCurrentPage === 1;
    document.getElementById('btnNext').disabled = reqCurrentPage >= hal;
    document.getElementById('selectAllReq').checked = false; updateBulkUI();
}

async function valAlasan() {
    const { value } = await Swal.fire({ title: 'Alasan penolakan', input: 'text', showCancelButton: true, confirmButtonText: 'Tolak', cancelButtonText: 'Batal',
        inputPlaceholder: 'mis. Data kurang jelas, perlu bukti', inputValidator: v => v.trim() ? undefined : 'Isi alasannya agar siswa tahu' });
    return value;
}
async function processReq(id, status) {
    let alasan = 'Divalidasi';
    if (status === 'DITOLAK' && !(alasan = await valAlasan())) return;
    const res = await postData('approve_request', { id_request: id, status, alasan });
    if (res && res.status === 'error') Swal.fire('Gagal diproses', bdEsc(res.message), 'warning');
    loadRequests(); loadDashboard();
}

// ---------- SISI SISWA ----------
const valSiswa = () => currentUser && currentUser.role === 'SISWA';
async function cekTiketSaya() {
    const res = await postData('get_my_request', {}, true);
    tiketSaya = (res && res.status === 'success') ? res.data : null;
    let el = document.getElementById('tiketSiswa');
    if (!el) { el = document.createElement('div'); el.id = 'tiketSiswa'; document.getElementById('siswaDetailContainer').before(el); }
    const t = tiketSaya, tunggu = t && t.status === 'PENDING';
    const teks = !t ? '' : tunggu ? `<b>Menunggu validasi Guru BK</b><span>Diajukan ${valWaktu(t.waktu)}. Pengajuan baru bisa dibuat setelah ini diproses.</span>`
        : t.status === 'DITOLAK' ? `<b>Pengajuan terakhir ditolak</b><span>${bdEsc(t.alasan || '-')}. Silakan perbaiki lalu ajukan lagi.</span>`
        : `<b>Pengajuan terakhir disetujui</b><span>Diajukan ${valWaktu(t.waktu)}.</span>`;
    el.className = t ? 'tiket-siswa ' + t.status.toLowerCase() : ''; el.innerHTML = teks;
    document.querySelectorAll('#siswaPage [onclick="openEditModal(false)"]').forEach(b => b.disabled = !!tunggu);
}
const profilLama = renderSiswaProfile;
renderSiswaProfile = function (data) { profilLama(data); cekTiketSaya(); };

// ---------- FORM PERUBAHAN DATA ----------
function openEditModal(isGuru) {
    if (!isGuru && tiketSaya && tiketSaya.status === 'PENDING') return Swal.fire('Masih menunggu', 'Pengajuan sebelumnya belum diproses Guru BK.', 'info');
    const box = document.getElementById('formEditContainer');
    document.getElementById('editModalTitle').innerText = isGuru ? 'Pembaruan Data Master' : 'Ajukan Perubahan Biodata';
    document.getElementById('editAlertSiswa').classList.toggle('d-none', !!isGuru);
    let html = `<div class="col-12"><div class="fm-foto"><img id="fmPratinjau" src="${bdEsc(fotoSiswaSrc(currentSiswaData))}" alt="Foto sekarang"><div><label for="fotoInput" class="fw-bold small">Foto profil</label><input type="file" id="fotoInput" class="form-control form-control-sm" accept="image/*"></div></div></div>`;
    Object.entries(fieldMap).forEach(([grup, fields], i) => {
        html += `<div class="col-12"><details class="fm-grup" ${i < 2 ? 'open' : ''}><summary>${bdEsc(bdJudul(grup))}<span class="fm-n"></span></summary><div class="row g-2">`;
        for (const [label, key] of Object.entries(fields)) {
            let v = currentSiswaData[key] || '';
            if (key.includes('Tanggal') && v) { const d = new Date(v); if (!isNaN(d)) v = d.toISOString().split('T')[0]; }
            const kunci = !isGuru && FIELD_TERKUNCI_SISWA.includes(key);
            const atr = `name="${key}" id="fm_${key}" ${kunci ? 'disabled title="Hanya dapat diubah oleh Guru BK"' : ''}`;
            let input;
            if (DROPDOWN_OPTIONS[key]) {
                input = `<select class="form-select form-select-sm" ${atr}><option value="">- Pilih -</option>${DROPDOWN_OPTIONS[key].map(o => `<option value="${bdEsc(o)}" ${v == o ? 'selected' : ''}>${bdEsc(o)}</option>`).join('')}</select>`;
            } else {
                const tipe = label.toLowerCase().includes('tanggal') ? 'date' : (key === 'Jarak_Rumah' ? 'number' : 'text');
                input = `<input type="${tipe}" ${tipe === 'number' ? 'step="0.1" min="0" inputmode="decimal" placeholder="mis. 3.5"' : ''} class="form-control form-control-sm" value="${bdEsc(v)}" ${atr}>`;
            }
            html += `<div class="col-md-6 fm-isian"><label class="form-label small mb-1" for="fm_${key}">${bdEsc(label)}${kunci ? ' <i class="fas fa-lock"></i>' : ''}</label>${input}</div>`;
        }
        html += '</div></details></div>';
    });
    box.innerHTML = html;
    box.querySelectorAll('[name]').forEach(el => el.dataset.awal = el.value);
    box.oninput = box.onchange = () => {
        box.querySelectorAll('[name]').forEach(el => el.closest('.fm-isian').classList.toggle('ubah', el.value !== el.dataset.awal));
        box.querySelectorAll('.fm-grup').forEach(g => { const n = g.querySelectorAll('.ubah').length; g.querySelector('.fm-n').textContent = n ? n + ' diubah' : ''; });
        const f = document.getElementById('fotoInput').files[0];
        if (f) document.getElementById('fmPratinjau').src = URL.createObjectURL(f);
    };
    bootstrap.Modal.getOrCreateInstance(document.getElementById('editModal')).show();
}

async function submitEdit() {
    const data = {};
    document.querySelectorAll('#formEditContainer [name]').forEach(el => { if (el.value !== el.dataset.awal) data[el.name] = el.value; });
    const file = document.getElementById('fotoInput').files[0];
    if (file && !file.type.startsWith('image/')) return Swal.fire('Format salah', 'File yang dipilih bukan gambar.', 'warning');
    if (!file && !Object.keys(data).length) return Swal.fire('Belum ada perubahan', 'Ubah minimal satu isian.', 'info');
    if (file) {
        try {
            showLoading(true);
            const { dataUrl } = await compressImage(file, 50);
            const nisn = currentSiswaData.NISN;
            const up = await postData('upload_foto', { data: dataUrl, nisn }, true);
            showLoading(false);
            if (!up || up.status !== 'success') return Swal.fire('Gagal upload', bdEsc((up && up.message) || 'Foto belum terunggah.'), 'error');
            data.Foto_URL = convertToLH3(up.url);
        } catch (e) { showLoading(false); return Swal.fire('Gagal memproses foto', bdEsc(e.message || e), 'error'); }
    }
    const res = await postData('submit_update_request', { data, nisn_lama: currentSiswaData.NISN });
    if (!res || res.status !== 'success') return Swal.fire('Belum tersimpan', bdEsc((res && res.message) || 'Coba lagi.'), 'warning');
    bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
    Swal.fire('Berhasil', bdEsc(res.message), 'success');
    if (valSiswa()) cekTiketSaya(); else { loadAllStudents(); loadRequests(); }
}

// Daftar Guru BK di beranda (di atas Kabar Terbaru): foto, nama, pendidikan; klik untuk deskripsi.
(function () {
  var kabar = document.getElementById("beranda-berita");
  if (!kabar) return;
  var css = document.createElement("style");
  css.textContent = `
.gb h3{margin:0;font-size:18px;line-height:1.3;font-weight:800;color:#0f1b3d;text-align:center}.gb-sekolah{display:block;margin:4px 0 14px;font-size:13px;color:#46526f;text-align:center}
.gb-grid{display:flex;flex-wrap:wrap;justify-content:center;gap:14px 8px}
.gb-baris{flex:0 0 calc((100% - 16px)/3);min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:4px 0;text-align:center;font:inherit;background:none;border:0;border-radius:16px;cursor:pointer}
.gb-baris:hover b{color:#1d3fae;text-decoration:underline}.gb-baris:focus-visible,.gb-pop button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
.gb-foto{flex:none;box-sizing:border-box;border-radius:50%;object-fit:cover;display:flex;align-items:center;justify-content:center;background:#e3eafb;color:#1d3fae;font-weight:800}
.gb-baris .gb-foto{width:100%;max-width:112px;height:auto;aspect-ratio:1;font-size:32px;border:3px solid #fff;box-shadow:0 0 0 2px #1d3fae}
.gb-teks{width:100%;overflow-wrap:anywhere}.gb-teks b{display:block;font-size:12.5px;line-height:1.35;color:#0f1b3d}.gb-teks small{display:block;margin-top:2px;font-size:11.5px;line-height:1.35;color:#46526f}
.ab-card.gb{background:linear-gradient(160deg,#0b1440,#14225c 55%,#2a3f8f);border:1.5px solid #d4af37;outline:1px solid #d4af3766;outline-offset:-8px;padding:24px 16px;box-shadow:0 22px 40px -24px #0b1440}
.ab-card.gb h3{font-family:'Playfair Display',Georgia,serif;font-size:20px;color:#f6e3a1;text-wrap:balance}.ab-card.gb .gb-sekolah{color:#dbe4ff}
.ab-card.gb .gb-baris .gb-foto{border-color:#14225c;box-shadow:0 0 0 2px #d4af37}
.ab-card.gb .gb-teks b{color:#fff}.ab-card.gb .gb-teks small{color:#f6e3a1}.ab-card.gb .gb-baris:hover b{color:#f6e3a1}
.gb-pop{margin:auto;width:min(380px,calc(100% - 32px));max-height:85vh;padding:0;border:0;border-radius:24px;overflow:auto;color:#0f1b3d;background:#fff}
.gb-pop::backdrop{background:rgba(15,27,61,.6)}
.gb-atas{height:84px;background:#0f1b3d;border-bottom:4px solid #f59e0b}
.gb-isi{padding:0 24px 24px;text-align:center}.gb-isi .gb-foto{width:128px;height:128px;margin:-60px auto 12px;font-size:44px;border:4px solid #fff;position:relative}
.gb-isi h4{margin:0;font-size:20px;font-weight:800}.gb-isi .gb-didik{margin:4px 0 0;font-size:14px;font-weight:700;color:#1d3fae}
.gb-isi .gb-desk{margin:16px 0 0;text-align:center;font-size:14px;line-height:1.65;color:#46526f;white-space:pre-line;overflow-wrap:anywhere}
.gb-isi button{width:100%;margin-top:20px;padding:12px;border:0;border-radius:14px;background:#1d3fae;color:#fff;font:inherit;font-weight:800;cursor:pointer}`;
  document.head.appendChild(css);

  function el(tag, kelas, teks) { var x = document.createElement(tag); if (kelas) x.className = kelas; if (teks) x.textContent = teks; return x; }
  function foto(g) {
    var inisial = el("span", "gb-foto", String(g.nama_lengkap || "?").trim().charAt(0).toUpperCase());
    if (!g.url_foto_profil) return inisial;
    var img = el("img", "gb-foto");
    img.alt = ""; img.src = fixDriveUrl(g.url_foto_profil);
    img.onerror = function () { img.replaceWith(inisial); };
    return img;
  }
  function buka(g) {
    var d = el("dialog", "gb-pop"), isi = el("div", "gb-isi"), tutup = el("button", "", "Tutup");
    d.setAttribute("aria-label", "Profil " + g.nama_lengkap);
    isi.append(foto(g), el("h4", "", g.nama_lengkap));
    if (g.pendidikan_terakhir) isi.append(el("p", "gb-didik", g.pendidikan_terakhir));
    if (g.deskripsi) isi.append(el("p", "gb-desk", g.deskripsi));
    tutup.type = "button"; tutup.onclick = function () { d.close(); };
    isi.append(tutup); d.append(el("div", "gb-atas"), isi);
    d.onclick = function (e) { if (e.target === d) d.close(); };
    d.onclose = function () { d.remove(); };
    document.body.append(d); d.showModal();
  }

  fetch(GAS_API_URL, { method: "POST", body: JSON.stringify({ action: "read", sheet: "Guru" }) })
    .then(function (r) { return r.json(); })
    .then(function (r) {
      if (r.status !== "success" || !r.data.length) return;
      var kartu = el("div", "ab-card ab-rail-card gb"), sekolah = el("span", "gb-sekolah", "SMP Negeri 16 Makassar");
      var hero = document.querySelector(".ab-sekolah-hero");
      if (hero) sekolah.textContent = hero.textContent;
      sekolah.setAttribute("data-identitas", "nama");
      var grid = el("div", "gb-grid");
      kartu.append(el("h3", "", "Guru Bimbingan dan Konseling Kami"), sekolah, grid);
      r.data.filter(function (g) { return !g.status_akun || g.status_akun === "Aktif"; }).forEach(function (g) {
        var b = el("button", "gb-baris"), t = el("span", "gb-teks");
        b.type = "button";
        t.append(el("b", "", g.nama_lengkap), el("small", "", g.pendidikan_terakhir));
        b.append(foto(g), t); b.onclick = function () { buka(g); };
        grid.append(b);
      });
      kabar.closest(".ab-rail-card").before(kartu);
    })
    .catch(function (e) { console.error("Daftar Guru BK", e); });
})();

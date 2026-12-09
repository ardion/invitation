# Panduan membuat template baru

Pakai panduan ini setiap kali membuat template baru. Aturan desainnya ada di `CLAUDE.md`. Teknik hiasan bergerak ada di
`ANIMASI.md`. Panduan ini berisi urutan kerja, kerangka kode, dan daftar periksa, diambil dari tiga template terbaru.

## Tiga template acuan

| Template | File | Prefix | Contoh untuk |
|---|---|---|---|
| Pawiwahan Prada | `layouts/prada.js` | `pp-` | Aset dari Stitch milik pengguna, wayang dengan lengan bergerak dari sendi, tanda kasih dengan tombol buka dan geser |
| Taman Istana | `layouts/istana.js` | `ti-` | Momen pembuka (pintu Prancis 3D terbuka), hiasan bergoyang dari pangkal, gerak foto khas per bagian |
| Galeri Cermin | `layouts/galeri.js` | `gc-` | Tata letak paling berani: kamera layar penuh menyusuri ruangan, kawanan kupu-kupu di lapisan tetap |

Bila ragu, buka salah satu file itu dan tiru polanya, bukan gambarnya.

## Urutan kerja

1. **Tentukan identitas.** Tulis di komentar kepala file: tema, palet (4 sampai 6 warna hex), huruf, momen pembuka, dan
   gerak yang hidup (hiasan bergerak, atau motion foto dan teks). Bandingkan dengan template lain. Palet, huruf, dan momen pembukanya harus berbeda.
2. **Cari aset.** Hanya lukisan, ukiran, atau ilustrasi lama (domain publik atau CC0), atau ilustrasi Stitch milik
   pengguna. Minta izin sebelum mengunduh: sebut nama berkas, sumber, dan perkiraan ukuran.
3. **Olah aset.**
   - Latar disimpan sebagai JPG.
   - Potongan transparan disimpan sebagai PNG dengan tepi memudar, tanpa tepi lurus.
   - Pecah aset per bagian yang akan bergerak, misalnya sayap dan badan.
   - Simpan di `assets/img/<nama>/`.
   - Catat sumber dan lisensi di `assets/img/CREDITS.md`.
   - Total aset satu template usahakan di bawah 3 MB.
4. **Buat dua file layout:** `assets/js/layouts/<nama>.js` dan `assets/css/layouts/<nama>.css`. Kerangkanya ada di bawah.
5. **Daftarkan di `assets/js/data.js`:**
   - Tema di `UK.themes`: `layout`, `thumb`, warna `bg`, `paper`, `ink`, `accent`, `deep`, `sky`, lalu `greet: SALAM`.
     Warna `bg`, `paper`, dan `accent` juga dipakai layar muat, jadi pilih yang benar-benar mewakili template.
   - Template di `UK.templates`: `id` (dipakai di kolom `template` di sheet), `name`, `sec`, `cat`, `events`, `price`,
     `theme`, `quote`, dan `badge: 'Baru'` bila perlu. Tambahkan `ready: 1` setelah pengguna menyetujui hasilnya;
     tanpa itu template tidak tampil di katalog dan beranda, tapi tetap bisa dibuka lewat `demo.html#<id>`.
     Setelah `ready: 1`, tambahkan id-nya ke dropdown kolom `template` di sheet (Data > Validasi data, kolom B).
6. **Uji mode demo** di `demo.html#<id>` pada ukuran 375x812, dari sampul sampai penutup.
7. **Uji mode pasangan** lewat `/<slug>` dengan baris sheet yang `template`-nya diisi id baru. Daftar periksanya ada di bawah.
8. **Buat sampul katalog.**
   - Ambil tangkapan layar sampul di ukuran 375x812.
   - Simpan sebagai JPG di `assets/img/sampul/<id>.jpg`.
   - Beri `shot: 1` pada entri template.
   - Buat gambar pratinjau link `assets/img/og/<id>.jpg` (1200x630, dari ilustrasi tema, tanpa teks atau nama),
     lalu tambahkan id-nya ke daftar `OG` di `middleware.js`. Tanpa itu link WhatsApp memakai `assets/img/og.jpg`.
9. **Naikkan versi:** `UK.version` di `data.js`, dan `?v=` di `demo.html`, `index.html`, `katalog.html`,
   `buat-link-tamu.html`.
10. **Minta review pengguna** sebelum lanjut ke template berikutnya.

Saat membuat template baru, jangan menyentuh file template lain. Bila ternyata perlu, kembalikan.

## Kerangka file JS

```js
/* =========================================================
   NAMA TEMPLATE: satu kalimat suasana dan palet.
   Aset: sumber singkat (lihat assets/img/CREDITS.md).
   Momen utama: apa yang terjadi saat tombol buka ditekan.
   Hiasan hidup: apa saja yang terus bergerak.
   ========================================================= */
(function (UK) {
  var S = UK.sg, run = S.run, motion = S.motion, instant = S.instant, splitIn = S.splitIn;
  var L = S.common();
  L.fonts = 'Nama+Huruf:wght@400;700&family=Huruf+Kedua';   /* dimuat otomatis dari Google Fonts */
  var A = 'assets/img/<nama>/', P = 'assets/img/delima/';    /* P = foto contoh, ditukar foto pelanggan */

  L.html = function (c) {
    var e = c.e;
    return '' +
      '<div class="sg-cover xx-cover" id="cover">' +
        /* nama pasangan, tanggal */
        '<div class="xx-to"><div class="sg-to">Kepada Yth.</div><div class="sg-guest" id="guest-name">' + c.guest + '</div></div>' +
        '<button class="xx-btn" id="open-btn" type="button">' + UK.icon('mail', 18) + 'Buka undangan</button>' +
      '</div>' +
      '<main class="sg xx" id="inv">' +
        /* ayat (c.q), salam (c.t.greet), mempelai, acara + c.parts.countdown */
        (e.story ? '<section class="xx-sec xx-story"><h2 class="xx-h" data-rv>' + S.TITLES.story + '</h2>' +
          S.story(c, 'xx') + '</section>' : '') +
        '<section class="xx-sec xx-gal"><h2 class="xx-h" data-rv>' + S.TITLES.moments + '</h2>' + /* foto P + 'momen-1.jpg' dst. */ '</section>' +
        '<section class="xx-sec"><h2 class="xx-h" data-rv>Ucapan &amp; doa</h2><div data-rv>' + c.parts.rsvp + '</div></section>' +
        '<section class="xx-sec xx-gift"><h2 class="xx-h" data-rv>Tanda kasih</h2>' + c.parts.gift + '</section>' +
        '<footer class="xx-end">' + /* penutup */ '</footer>' +
      '</main>';
  };

  L.intro = function () { if (!motion()) return; run(function () { /* gerak diam di sampul */ }); };
  L.open = function (done) {
    if (!motion()) return instant(done);
    run(function () { gsap.timeline({ onComplete: done }) /* momen pembuka */ .set('#cover', { autoAlpha: 0 }); });
  };
  L.watch = function () {
    if (!motion()) return;
    run(function () { /* hiasan bergerak per bagian */ L.watchCommon(); });
  };
  UK.layouts.<nama> = L;
})(window.UK);
```

`S.common()` sudah menyediakan `kill` dan `watchCommon` (elemen `[data-rv]` muncul saat digulir). Semua animasi wajib
masuk lewat `run(...)` supaya bisa dibersihkan saat template berganti.

## Kontrak HTML

Elemen ini wajib ada, karena `invitation.js` mencarinya:

| Elemen | Fungsi |
|---|---|
| `#cover` | Sampul. Disembunyikan setelah dibuka. |
| `#open-btn` | Tombol (atau gestur) buka undangan. Minimal 44 px. |
| `#guest-name` | Nama tamu dari `?to=`: `<div class="sg-guest" id="guest-name">' + c.guest + '</div>`. |
| `#inv` | Isi undangan, kelas `sg <prefix>`. |
| `c.parts.countdown` | Hitung mundur (`#cd`). |
| `c.parts.rsvp` | Form ucapan dan konfirmasi hadir (`#rsvp`, `#wishes`). Tersambung ke sheet di mode pasangan. Taruh di `<section>` sendiri: `sembunyikan: ucapan` menghapus section itu. |
| `c.parts.gift` | Kartu rekening (`.rek > .rek-no + .copy`). Boleh digambar sendiri seperti Prada dan Istana, asal tetap memakai `.rek-no` dan `.copy`. |

Aturan bagian:

- Judul "Kisah Kami" dan "Momen Kami" wajib memakai `S.TITLES.story` dan `S.TITLES.moments`.
- Bagian Kisah Kami dibungkus `e.story ? ... : ''`. Pasangan yang tidak mengisi kisah, atau menyembunyikannya, tidak
  mendapat bagian kosong.
- Tanda kasih harus berada di dalam satu `<section>` sendiri. Kolom `sembunyikan: amplop` membuang section terdekat dari
  `.rek-no`, jadi jangan gabungkan tanda kasih dengan bagian lain.
- Salam pembuka memakai `c.t.greet`, jangan ditulis mati. Kolom `salam` di sheet menggantinya.
- Tombol musik ditambahkan otomatis oleh `invitation.js`. Jangan membuat tombol musik sendiri.

## Data yang tersedia di `c`

| Kunci | Isi |
|---|---|
| `c.e.names` | Nama panggilan `[pria, wanita]` |
| `c.e.people` | `[{n, d}]`: nama lengkap dan keterangan orang tua |
| `c.e.date`, `c.e.long`, `c.e.target` | Tanggal pendek, tanggal panjang, waktu ISO untuk hitung mundur |
| `c.e.events` | `[{n, t}]`: Akad Nikah dan Resepsi beserta jamnya |
| `c.e.place`, `c.mapUrl` | Tempat acara dan link Google Maps |
| `c.e.story` | `[{y, t, d}]` atau `undefined` |
| `c.e.banks` | `[{name, logo, no, owner}]` |
| `c.e.real` | `true` di mode pasangan. Di demo, nomor rekening diberi "(contoh)". |
| `c.t` | Tema: warna dan `greet` |
| `c.q` | Ayat atau kutipan: `{text, src}` |
| `c.guest` | Nama tamu, sudah di-escape |

Semua teks dari sheet yang ditampilkan di luar `S.blocks` harus lewat `UK.esc(...)`.

## Foto pelanggan

Foto contoh selalu memakai path `assets/img/delima/<slot>.jpg`, dengan slot `pria`, `wanita`, `berdua`, `berdua-2`,
`kisah-1` sampai `kisah-3`, dan `momen-1` sampai `momen-6`. Di mode pasangan, `UK.couple.swapPhotos` menukar path itu
dengan link foto dari sheet, baik di `src` maupun di `style="background-image:url(...)"`.

Jadi tulis foto selalu dengan `P + 'pria.jpg'` dan seterusnya. Jangan pakai path lain, dan jangan menyusun URL foto
lewat CSS. Foto yang ditulis di file CSS tidak ikut ditukar.

## CSS

- Semua kelas memakai prefix template (`xx-`). Kelas umum seperti `.cover`, `.hero`, `.arch`, dan `.end` bentrok dengan
  `invitation.css`.
- Padding bagian ditulis `.xx .xx-sec { ... }`, karena `signature.css` punya `.sg section { padding: 72px 26px }`.
- Jangan pakai CSS `transition` atau `transform` pada elemen yang digerakkan GSAP. Pisahkan ke elemen pembungkus.
- Jangan menganimasikan properti yang sama pada satu elemen dengan dua tween. Pisahkan ke pembungkus.
- Semua gerak lewat GSAP di dalam `run(...)`, tanpa `@keyframes` di CSS. Saat "kurangi gerakan" aktif, `motion()` bernilai
  false dan tidak ada yang bergerak. Karena itu, keadaan awal di CSS harus sudah keadaan akhir: isi tampil, hiasan di
  tempatnya. Posisi awal animasi diatur dari JS (`gsap.from` atau `gsap.set`), bukan dari CSS.
- Gambar di luar layar pertama diberi `loading="lazy"`. Gambar sampul boleh dimuat lebih awal dengan
  `new Image().src = ...` seperti Taman Istana.

## Daftar periksa sebelum diserahkan

Desain:
- [ ] Palet, huruf, tata letak, dan momen pembuka berbeda dari template lain.
- [ ] Ada satu momen pembuka yang berkesan.
- [ ] Ada gerak yang hidup di setiap bagian: hiasan yang digerakkan dari sendinya, atau motion foto dan teks.
- [ ] Tidak ada potongan gambar bertepi lurus.
- [ ] Latar gelap dan terang berselang-seling. Bagian tidak berulang dengan pola yang sama.
- [ ] Tidak ada bendera, logo, teks, tanda tangan, atau cap di aset.
- [ ] Hiasan tidak menutupi tombol atau teks. Foto dan hiasan berjarak minimal 12 px. Kontras teks minimal 4.5:1.

Teknis:
- [ ] Mode demo lengkap di 375x812, konsol bersih.
- [ ] Dengan "kurangi gerakan" aktif, semua isi tampil dan sampul bisa dibuka.
- [ ] Mode pasangan:
  - [ ] Nama, tanggal, acara, dan tempat dari sheet tampil benar.
  - [ ] Foto pelanggan menggantikan foto contoh.
  - [ ] Tanpa kisah: bagian Kisah Kami tidak tampil.
  - [ ] Tanpa rekening, atau `sembunyikan: amplop`: bagian Tanda kasih hilang dan tidak ada jarak kosong.
  - [ ] Kolom `salam` tampil.
  - [ ] Ucapan terkirim ke sheet dan muncul di daftar.
  - [ ] Kolom `musik` berputar saat undangan dibuka.
- [ ] Aset tercatat di `CREDITS.md`. Ukuran total di bawah sekitar 3 MB.
- [ ] Sampul katalog di `assets/img/sampul/<id>.jpg` dengan `shot: 1`.
- [ ] Pratinjau link di `assets/img/og/<id>.jpg` dan id masuk daftar `OG` di `middleware.js`.
- [ ] `ready: 1` di entri template, setelah disetujui pengguna.
- [ ] `UK.version` dan `?v=` sudah dinaikkan.
- [ ] Tidak ada file template lain yang berubah (`git status`).

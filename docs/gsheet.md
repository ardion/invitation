# Undangan per pasangan lewat Google Sheets

Setiap pelanggan punya satu alamat: `domainanda.com/diky-yuni`. Nama tamu ditambahkan dengan `?to=`:
`domainanda.com/diky-yuni?to=Pak Budi`.

Ada dua sheet yang berbeda fungsi:

| Sheet | Isi | Dibaca situs? | Publik? |
|---|---|---|---|
| **Pasangan** (satu untuk semua pelanggan) | Satu baris per pelanggan: nama, tanggal, acara, rekening | Ya, per slug lewat Apps Script | Tidak |
| **Tamu** (satu per pelanggan) | Nama tamu dan nomor WhatsApp | Tidak | Tidak |

> Undangan `/<slug>` meminta datanya ke Apps Script (`?a=pasangan&slug=`), dan yang dikirim hanya baris
> slug itu. Pengunjung tidak bisa mengunduh baris pelanggan lain. Tab Pasangan **jangan diterbitkan ke web**.
> Tetap saja, isi baris satu pelanggan terbaca oleh siapa pun yang memegang link undangannya, jadi jangan
> menaruh data yang lebih sensitif (nomor HP, alamat rumah, NIK) di tab ini.

## 1. Sheet Pasangan

Baris pertama adalah nama kolom (persis seperti di bawah). Contoh lengkap: `docs/contoh-pasangan.csv`.

**Wajib:** `slug`, `pria`, `wanita`, `tanggal`. Kolom lain boleh kosong.

| Kolom | Isi | Contoh |
|---|---|---|
| `slug` | Alamat undangan. Huruf kecil, angka, tanda minus. Harus unik. | `diky-yuni` |
| `template` | Id template, pilih dari dropdown di sel. Kosong = `pawiwahan-prada`. | `pawiwahan-prada` |
| `pria`, `wanita` | Nama lengkap dengan gelar | `Diky Pratama, S.T.` |
| `panggilan_pria`, `panggilan_wanita` | Nama di sampul. Kosong = kata pertama nama. | `Diky` |
| `ortu_pria`, `ortu_wanita` | Keterangan di bawah nama | `Putra Bapak Slamet & Ibu Sri Wahyuni` |
| `tanggal` | Format `2027-01-23` | `2027-01-23` |
| `akad`, `resepsi` | Jam. Kosong = acara itu tidak tampil. | `08.00 WIB` |
| `tempat` | Lokasi. Dipakai juga untuk tombol Google Maps. | `Gedung Kenanga, Yogyakarta` |
| `tempat_akad`, `tempat_resepsi` | Opsional, bila Akad dan Resepsi beda tempat. Tiap acara lalu tampil dengan tempat dan tombol peta sendiri. Kosong = pakai `tempat`. | `Masjid Agung Al-Azhar, Jakarta` |
| `rekening` | Semua rekening dan dompet digital dalam satu sel: `Bank \| nomor \| nama`, antar rekening dipisah `;`. Jumlah bebas. Kosong = bagian Tanda kasih tidak tampil. | `BNI \| 0947 5362 3893 \| Diky Pratama; DANA \| 0812 3456 7890 \| Diky Pratama`<br>Dompet digital: `DANA \| 0812 3456 7890 \| Diky Pratama; OVO \| 0813 2222 3333 \| Sri P; GoPay \| 0857 4444 5555 \| Sri P`. Isi nomor HP yang terdaftar. |
| `kisah1_tahun`, `kisah1_judul`, `kisah1_isi` | Babak Kisah Kami (sampai `kisah3_`, sama dengan jumlah foto kisah). Kosong = bagian Kisah Kami tidak tampil. | `2019`, `Pertama bertemu`, `...` |

| `foto_pria`, `foto_wanita` | Foto tiap mempelai | link Google Drive |
| `foto_berdua`, `foto_berdua2` | Foto berdua (sampul dan bagian tengah) | link Google Drive |
| `foto_kisah1` … `foto_kisah3` | Foto tiap babak Kisah Kami | link Google Drive |
| `foto_momen1` … `foto_momen6` | Foto galeri Momen Kami | link Google Drive |
| `sembunyikan` | Bagian yang tidak mau ditampilkan, pisah koma: `kisah`, `foto-kisah`, `amplop`, `ucapan`. Kosong = semua tampil. | `kisah, amplop` |
| `salam` | Ganti salam pembuka bawaan template. Galeri Cermin tidak memakai salam. | `Om Swastyastu` |
| `musik` | Lagu latar. Link berbagi Google Drive file MP3, atau URL `https://` ke file audio. Kosong = denting bawaan. | link Google Drive |

**Foto.** Isi dengan link berbagi Google Drive (`https://drive.google.com/file/d/.../view?usp=sharing`) atau URL
`https://` langsung ke gambar. File di Drive harus dibagikan **Siapa saja yang memiliki link: Pelihat**.
Kecilkan foto dulu (sisi panjang sekitar 1600 px) supaya undangan cepat dibuka. Slot yang kosong diisi
bergiliran dari foto yang ada, jadi satu foto pun sudah cukup. Bila semua kolom foto kosong, foto contoh tetap tampil.
Foto pelanggan baru dipakai di template yang sudah memakai foto: Pawiwahan Prada, Lukis Delima, Taman Istana,
Galeri Cermin. Template lain masih berupa bingkai foto kosong.

Logo dipilih otomatis dari nama bank: BCA, Mandiri, BNI, BRI, DANA, OVO, GoPay (misalnya `BNI` atau `Bank Mandiri`). Bank atau dompet digital lain (BSI, ShopeePay, ...) ditulis sebagai teks.

**Kolom pilihan (`sembunyikan`, `salam`, `musik`).** Semuanya boleh kosong. Isi hanya bila pelanggan meminta.

- `sembunyikan`: pilih dari dropdown di sel (boleh lebih dari satu). Bila diketik manual, pisahkan dengan koma.
  - `kisah`: bagian Kisah Kami tidak tampil.
  - `foto-kisah`: Kisah Kami tetap tampil, tetapi teks saja tanpa foto.
  - `amplop`: bagian Tanda kasih (nomor rekening) tidak tampil.
  - `ucapan`: form Ucapan & doa (konfirmasi hadir) dan daftar ucapan tamu tidak tampil.
  - Contoh: `kisah, ucapan`. Kata lain diabaikan.
  - Bila nanti ada pilihan baru, tambahkan juga di Data > Validasi data untuk kolom AQ.
- `template`: dropdown di B2:B200 berisi template siap jual. Saat template baru diberi `ready: 1`,
  tambahkan id-nya di Data > Validasi data untuk kolom B.
  - Tanda kasih juga otomatis tidak tampil bila semua kolom rekening kosong.
- `salam`: kalimat pembuka bebas, ditulis persis seperti yang mau tampil. Kosong berarti salam bawaan template
  (`Assalamualaikum Warahmatullahi Wabarakatuh`). Contoh sesuai agama atau adat:
  - Islam: `Assalamualaikum Warahmatullahi Wabarakatuh` atau `Bismillahirrahmanirrahim`
  - Kristen dan Katolik: `Salam sejahtera dalam kasih Tuhan` atau `Shalom`
  - Hindu: `Om Swastyastu`
  - Buddha: `Namo Buddhaya`
  - Konghucu: `Wei De Dong Tian`
  - Umum: `Salam bahagia`
  - Galeri Cermin tidak menampilkan salam, jadi kolom ini tidak berpengaruh di template itu.
- `musik`: link lagu. Pakai file **MP3** (berkas lain belum tentu bisa diputar di iPhone).
  - Google Drive: unggah MP3, Bagikan > "Siapa saja yang memiliki link", salin linknya.
  - Atau URL `https://` langsung ke file MP3.
  - Kosong berarti denting bawaan. Ukuran ideal 3–6 MB.
  - Contoh di sheet (baris diky-yuni): Chopin, Nocturne Op. 9 No. 2, domain publik dari Wikimedia Commons.

**Tips:**
- Beri kolom `tanggal` format **Teks biasa** (Format > Angka > Teks biasa), kalau tidak Sheets mengubahnya menjadi tanggal lokal.
- Tanda `<` dan `>` otomatis dibuang dari semua isi, dan `"` diganti `”`.

## 2. Cara situs membaca sheet Pasangan

Situs membaca tab Pasangan lewat web app Apps Script yang sama dengan daftar tamu (`UK.config.guestApi`,
bagian 3). Tidak ada yang perlu diterbitkan ke web, dan `UK.config.sheetUrl` dibiarkan kosong.

- Perubahan di sheet langsung terlihat setelah halaman dimuat ulang. Baris yang diedit lewat sheet langsung
  dibuang dari cache; perubahan lain (misalnya lewat skrip) paling lambat 1 menit.
- Untuk uji di komputer tanpa internet, isi sementara `sheetUrl: 'docs/contoh-pasangan.csv'` dan
  kosongkan `guestApi`. Jangan di-commit.

## 3. Sheet Tamu (milik tiap pelanggan)

Contoh: `docs/contoh-tamu.csv`. Isi nama dan nomor WhatsApp (format `62812...`, tanpa `+`), lalu rumus
membuat link dan tombol kirim:

| Kolom | Isi |
|---|---|
| A `nama_tamu` | `Pak Budi` |
| B `whatsapp` | `62812000000001` |
| C `link_tamu` | `="https://domainanda.com/diky-yuni?to="&ENCODEURL(A2)` |
| D `kirim_whatsapp` | `="https://wa.me/"&B2&"?text="&ENCODEURL("Kepada Yth. "&A2&CHAR(10)&"Kami mengundang Anda ke pernikahan kami: "&C2)` |

Seret rumus ke bawah untuk semua tamu. Menekan link di kolom D membuka WhatsApp dengan pesan yang sudah terisi.
Ganti `domainanda.com` dan `diky-yuni` sesuai milik pelanggan.

### Daftar tamu tersimpan di sheet (tab Klien dan Tamu)

Skrip `docs/apps-script/tamu.gs` terpasang di sheet ini (Ekstensi > Apps Script) dan di-deploy sebagai
aplikasi web. URL `/exec`-nya ada di `UK.config.guestApi`.

- Tab **Klien**: satu baris per pelanggan berisi `kunci` rahasia dan `link_klien`. Baris dibuat otomatis
  saat slug baru diisi di tab Pasangan, atau lewat menu **Undangan Kita > Siapkan link klien**.
  Kirim `link_klien` ke pelanggan.
- Tab **Tamu**: daftar tamu semua pelanggan, ditulis oleh halaman link tamu.
- Tab **Ucapan**: ucapan dan konfirmasi hadir dari form di undangan pelanggan (`?a=ucapan`, tanpa kunci; slug
  harus ada di tab Klien). Isi kolom `sembunyikan` dengan `ya` untuk menyembunyikan satu ucapan.
- Tidak ada tab yang perlu diterbitkan ke web, termasuk tab Pasangan.
- Ganti domain: ubah `SITE` di skrip, simpan, lalu jalankan menu **Undangan Kita > Perbarui link klien**.
  Kunci tidak berubah, jadi link lama yang domainnya sama tetap jalan.
- Mengubah `doGet`/`doPost` perlu **Deploy > Kelola deployment > Edit > Versi baru** supaya URL `/exec`
  tetap sama. Mengubah `SITE` atau fungsi menu tidak perlu deploy ulang.

### Lebih mudah: halaman Buat link tamu

Kirim ke pelanggan `domainanda.com/buat-link-tamu.html?u=https://domainanda.com/diky-yuni`. Pelanggan cukup
menempel daftar nama (boleh dengan nomor WhatsApp setelah koma), lalu menekan **Kirim** per tamu. Tanpa `&k=`
daftar tamu hanya tersimpan di perangkat pelanggan (localStorage). Dengan `link_klien` dari tab Klien
(berisi `&k=<kunci>`) daftar juga tersimpan ke tab Tamu. Panduan lengkap: `docs/panduan-pemilik.md`.

## 4. Alamat di Vercel

`vercel.json` mengalihkan `/<slug>` ke `demo.html`. Tidak perlu membuat folder per pelanggan. Untuk
subdomain per pelanggan (`diky-yuni.domainanda.com`) dibutuhkan domain sendiri dengan wildcard DNS;
itu bisa menyusul tanpa mengubah isi sheet.

## Yang belum per pasangan

- **Foto di template lain.** Selain Pawiwahan Prada, Lukis Delima, Taman Istana, dan Galeri Cermin, template masih berupa bingkai foto kosong.
- **Template selain Pawiwahan Prada.** Kolom `template` sudah dibaca, tapi belum diuji di template lain.
- **Jenis acara.** Baru pernikahan (dua mempelai). Khitanan dan aqiqah menyusul.

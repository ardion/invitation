# Panduan pemilik: melayani satu pelanggan dari pesan sampai hari H

Panduan ini untuk kamu sebagai pemilik Undangan Kita. Kamu tidak perlu menyentuh kode. Semua pekerjaan harian
ada di satu Google Sheet.

## Alamat yang perlu kamu tahu

| Apa | Alamat |
|---|---|
| Situs (katalog) | https://invitation-tawny-beta.vercel.app |
| Sheet data | **Undangan Kita - Data** di Google Drive akun Undangan Kita |
| Undangan pelanggan | `https://invitation-tawny-beta.vercel.app/<slug>` |
| Undangan untuk satu tamu | `https://invitation-tawny-beta.vercel.app/<slug>?to=<Nama Tamu>` |
| Halaman daftar tamu (khusus pelanggan) | link di kolom `link_klien`, tab **Klien** |

## Isi sheet "Undangan Kita - Data"

| Tab | Siapa yang mengisi | Isinya | Boleh dibagikan? |
|---|---|---|---|
| **Pasangan** | Kamu | Satu baris per pelanggan: nama, tanggal, acara, rekening, foto | **Tidak.** Situs membaca satu baris per undangan lewat Apps Script |
| **Klien** | Otomatis | Satu baris per pelanggan: `slug`, `kunci`, `link_klien`, `pesan` | **Tidak.** Jangan diterbitkan |
| **Tamu** | Otomatis, dari halaman daftar tamu | Satu baris per tamu: `slug`, `nama`, `whatsapp`, `terkirim`, `diubah` | **Tidak.** Jangan diterbitkan |

Kamu hanya mengetik di tab **Pasangan**. Tab Klien cukup dibuka untuk menyalin link. Tab Tamu cukup dibaca.

---

## Alur lengkap satu pelanggan

### Langkah 1. Kumpulkan data dari pelanggan

Minta lewat WhatsApp atau formulir:

- Pilihan template (lihat katalog di situs).
- Nama lengkap mempelai beserta gelar, dan nama panggilan.
- Nama orang tua: "Putra Bapak ... & Ibu ...", "Putri Bapak ... & Ibu ...".
- Tanggal acara, jam akad, jam resepsi, dan alamat tempat.
- Rekening untuk amplop digital (bank, nomor, atas nama). Boleh tidak ada.
- Kisah singkat, sampai 3 babak: tahun, judul, dan 1–2 kalimat. Boleh tidak ada.
- Foto: 1 foto pria, 1 foto wanita, 2 foto berdua, dan sampai 6 foto lain untuk galeri. Satu foto pun sudah cukup.

### Langkah 2. Taruh foto di Google Drive

1. Buat satu folder per pelanggan di Drive, misalnya `Klien / rizki-ana`.
2. Upload fotonya. Sebaiknya kecilkan dulu (sisi panjang sekitar 1600 px) supaya undangan cepat dibuka.
3. Klik kanan folder, pilih **Bagikan**. Di "Akses umum", pilih **Siapa saja yang memiliki link**, dengan peran **Pelihat**.
4. Untuk tiap foto: klik kanan, pilih **Bagikan > Salin link**. Link ini yang ditempel ke sheet.

### Langkah 3. Isi satu baris di tab Pasangan

Tambahkan baris baru di bawah baris terakhir. Kolom wajib: `slug`, `pria`, `wanita`, `tanggal`.

| Kolom | Isi | Contoh |
|---|---|---|
| `slug` | Alamat undangan. Huruf kecil, angka, dan tanda minus saja. Tidak boleh sama dengan pelanggan lain. **Isi kolom ini terakhir** (lihat Langkah 4). | `rizki-ana` |
| `template` | Id template, pilih dari dropdown di sel. Kosong berarti `pawiwahan-prada`. | `galeri-cermin` |
| `pria`, `wanita` | Nama lengkap dengan gelar | `Rizki Ramadhan, S.Kom.` |
| `panggilan_pria`, `panggilan_wanita` | Nama di sampul. Kosong berarti kata pertama nama lengkap. | `Rizki` |
| `ortu_pria`, `ortu_wanita` | Keterangan orang tua | `Putra Bapak Slamet & Ibu Sri` |
| `tanggal` | Format `TTTT-BB-HH` | `2027-05-09` |
| `akad`, `resepsi` | Jam. Kosong berarti acara itu tidak ditampilkan. | `08.00 WIB` |
| `tempat` | Alamat. Dipakai juga untuk tombol Google Maps. | `Gedung Kenanga, Yogyakarta` |
| `rekening` | Semua rekening dan dompet digital dalam satu sel: `Bank \| nomor \| nama`, antar rekening dipisah `;`. Jumlah bebas. Kosong = bagian Tanda kasih tidak tampil. | `BNI \| 0947 5362 3893 \| Rizki R; DANA \| 0812 3456 7890 \| Rizki R`<br>Dompet digital: `DANA \| 0812 3456 7890 \| Rizki R; OVO \| 0813 2222 3333 \| Sri P; GoPay \| 0857 4444 5555 \| Sri P`. Isi nomor HP yang terdaftar. |
| `kisah1_tahun`, `kisah1_judul`, `kisah1_isi` | Babak Kisah Kami, sampai `kisah3_`. Semua kosong berarti bagian Kisah Kami tidak tampil. | `2020`, `Pertama bertemu`, `...` |
| `foto_pria`, `foto_wanita` | Link Drive foto tiap mempelai | `https://drive.google.com/file/d/.../view` |
| `foto_berdua`, `foto_berdua2` | Foto berdua (sampul dan bagian tengah) | link Drive |
| `foto_kisah1` … `foto_kisah3` | Foto tiap babak kisah | link Drive |
| `foto_momen1` … `foto_momen6` | Galeri Momen Kami | link Drive |
| `sembunyikan` | Bagian yang tidak mau tampil, pisah koma: `kisah`, `foto-kisah` (Kisah Kami teks saja), `amplop`, `ucapan`. Kosong berarti semua tampil. | `amplop` |
| `salam` | Salam pembuka sesuai agama atau adat. Kosong berarti salam bawaan template. | `Om Swastyastu` |
| `musik` | Lagu latar: link Drive file MP3 (dibagikan "Siapa saja yang memiliki link"). Kosong berarti denting bawaan. | link Drive |

Logo dipilih otomatis dari nama bank: BCA, Mandiri, BNI, BRI, DANA, OVO, GoPay (misalnya `BNI` atau `Bank Mandiri`). Bank atau dompet digital lain (BSI, ShopeePay, ...) ditulis sebagai teks.

**Kolom pilihan (`sembunyikan`, `salam`, `musik`).** Semuanya boleh kosong. Isi hanya bila pelanggan meminta.

- `sembunyikan`: pilih dari dropdown di sel (boleh lebih dari satu). Bila diketik manual, pisahkan dengan koma.
  - `kisah`: bagian Kisah Kami tidak tampil.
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

Kolom foto yang kosong diisi bergiliran dari foto lain yang ada. Kalau semua kolom foto kosong, undangan
menampilkan foto contoh, jadi pastikan minimal satu terisi.

**Template yang sudah memakai foto pelanggan:** `pawiwahan-prada`, `lukis-delima`, `taman-istana`,
`galeri-cermin`. Template lain di katalog belum siap untuk pelanggan sungguhan.

### Langkah 4. Link klien muncul sendiri di tab Klien

Begitu kolom `slug` terisi, skrip otomatis menambah satu baris di tab **Klien**:

| slug | kunci | link_klien | pesan |
|---|---|---|---|
| `rizki-ana` | `k3x9...` (acak, 12 huruf) | `https://invitation-tawny-beta.vercel.app/buat-link-tamu.html?u=...rizki-ana&k=k3x9...` | (kosong sampai pelanggan mengubah pesan) |

Inilah **link daftar tamu** untuk pelanggan. Kamu tidak perlu membuatnya sendiri.

Kalau barisnya tidak muncul (misalnya karena kamu menempel banyak baris sekaligus), buka menu
**Undangan Kita > Siapkan link klien** di bagian atas sheet. Menu ini membuat baris untuk setiap slug yang belum punya link.

> Isi `slug` paling akhir. Kalau slug diketik dulu lalu diganti, baris lama di tab Klien tetap ada dan
> slug baru mendapat baris dan kunci baru. Baris lama boleh dihapus manual.

### Langkah 5. Cek undangan

1. Buka `https://invitation-tawny-beta.vercel.app/rizki-ana?to=Tes` di HP.
2. Periksa dari sampul sampai penutup: nama, tanggal, jam, tempat, rekening, dan foto.
3. Salah? Perbaiki di tab Pasangan, lalu muat ulang halaman.

### Langkah 6. Kirim dua link ke pelanggan

Contoh pesan:

> Undangan Rizki & Ana sudah jadi:
> https://invitation-tawny-beta.vercel.app/rizki-ana
>
> Untuk membuat link per tamu dan mengirimnya lewat WhatsApp, buka halaman ini (khusus untuk Kakak,
> mohon tidak dibagikan ke tamu):
> *(tempel isi kolom link_klien)*

### Langkah 7. Pelanggan mengisi daftar tamu

Yang dilakukan pelanggan di halaman `link_klien`:

1. Alamat undangan sudah terisi dan terkunci.
2. Di **Daftar tamu**, tulis satu tamu per baris. Nomor WhatsApp boleh ditambah setelah koma:
   `Pak Budi, 081234567890`.
3. Di **Pesan WhatsApp**, ubah teks bila mau. `{nama}` diganti nama tamu, `{link}` diganti link undangannya.
4. Setiap tamu mendapat tombol **Salin** dan **Kirim**. **Kirim** membuka WhatsApp dengan pesan yang sudah terisi.
   Baris tamu yang sudah dikirimi berubah warna, jadi pelanggan tahu siapa yang belum.
5. Daftar tersimpan sendiri sekitar 1 detik setelah berhenti mengetik (muncul tulisan "Tersimpan"). Daftar ini bisa dibuka lagi
   dari HP atau laptop lain lewat link yang sama.

Setiap tamu menerima link berbentuk `.../rizki-ana?to=Pak%20Budi`. Namanya tampil di sampul undangan.

### Langkah 8. Pantau dari tab Tamu (opsional)

Tab **Tamu** berisi daftar tamu semua pelanggan. Untuk melihat satu pelanggan, pakai **Data > Buat filter**
lalu saring kolom `slug`.

Jangan mengedit tab Tamu langsung. Setiap kali pelanggan menyimpan, baris pelanggan itu ditulis ulang
dari halaman daftar tamu, jadi perubahanmu di sheet akan tertimpa. Kalau pelanggan minta bantuan,
buka `link_klien` miliknya dan ubah dari sana.

---

## Ucapan dan konfirmasi hadir (tab Ucapan)

Setiap kali tamu menekan **Kirim ucapan** di undangan, satu baris masuk ke tab **Ucapan**:
`slug | nama | kehadiran | ucapan | waktu | sembunyikan`.

- **Rekap kehadiran.** Saring kolom `slug`, lalu lihat kolom `kehadiran`: Hadir, Berhalangan hadir, atau Masih ragu.
- **Ucapan yang tampil.** Hanya baris yang kolom `ucapan`-nya berisi yang tampil di undangan, terbaru di atas,
  paling banyak 200. Tamu yang hanya mengisi kehadiran tidak muncul di daftar ucapan.
- **Menyembunyikan ucapan.** Isi kolom `sembunyikan` dengan `ya`. Ucapan itu hilang dari undangan paling lambat 1 menit kemudian.
  Jangan menghapus atau mengubah baris lain.
- Kiriman yang sama persis dari tamu yang sama dalam 10 menit dicatat sekali saja.
- Undangan demo di katalog tetap memakai ucapan contoh dan tidak mengirim apa pun.

## Keamanan

- **Kunci adalah password daftar tamu satu pelanggan.** Tanpa kunci yang cocok, halaman daftar tamu tidak
  bisa membaca atau mengubah apa pun. Slug itu publik, kunci tidak.
- **`link_klien` hanya untuk pelanggan.** Tamu cukup menerima link undangan biasa.
- **Link klien bocor?** Ganti isi kolom `kunci` pelanggan itu di tab Klien dengan 12 huruf/angka acak baru,
  lalu jalankan **Undangan Kita > Perbarui link klien**. Link lama langsung tidak berlaku. Kirim link baru ke pelanggan.
- **Data satu pelanggan terbaca oleh siapa pun yang memegang link undangannya**, termasuk nomor rekening.
  Data pelanggan lain tidak ikut terkirim. Jangan menaruh data yang lebih sensitif (nomor HP, alamat rumah, NIK)
  di tab Pasangan.
- **Jangan terbitkan tab apa pun ke web.** Cek di **File > Bagikan > Publikasikan ke web**: tidak boleh ada yang
  sedang diterbitkan.

## Pertanyaan yang sering muncul

**Pelanggan minta bagian dihapus, salam diganti, atau lagu sendiri.** Isi kolom `sembunyikan`, `salam`, atau
`musik` di baris mereka. Klien lain yang memakai template yang sama tidak ikut berubah. Pastikan lagu yang
dipakai milik pelanggan atau berlisensi. Kecilkan file lagu (sekitar 3–5 MB) supaya cepat diputar.

**Undangan masih menampilkan data lama.** Muat ulang halaman. Kalau masih lama, tunggu 1 menit lalu muat ulang.

**Foto tidak muncul atau muncul foto contoh.** Pastikan file di Drive dibagikan "Siapa saja yang memiliki link",
dan linknya berbentuk `drive.google.com/file/d/...`. Link folder tidak bisa dipakai.

**Halaman daftar tamu menulis "Link ini tidak dikenali".** Pastikan slug di tab Klien sama persis dengan
di tab Pasangan, dan pelanggan memakai link terbaru dari kolom `link_klien`.

**Ganti domain (misalnya pindah ke domain sendiri).** Ini perlu mengubah skrip satu kali. Lihat bagian
"Daftar tamu tersimpan di sheet" di `docs/gsheet.md`, lalu jalankan **Undangan Kita > Perbarui link klien**.
Semua `link_klien` berubah, jadi kirim ulang ke pelanggan yang masih aktif.

## Yang belum ada

- **Acara selain pernikahan** (khitanan, aqiqah, ulang tahun) belum bisa dibuat dari sheet.
- **Template lain** selain empat yang disebut di Langkah 3 belum menampilkan foto pelanggan.

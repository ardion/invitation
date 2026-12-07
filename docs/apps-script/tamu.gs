/** @OnlyCurrentDoc  izin Google hanya untuk sheet tempat skrip ini terpasang, bukan semua sheet */
/* =========================================================
   Undangan Kita: penyimpanan daftar tamu (Apps Script, terikat ke sheet "Undangan Kita - Data")

   Tab yang dipakai (dibuat otomatis, JANGAN diterbitkan ke web):
     Klien : slug | kunci | link_klien      satu baris per pelanggan, kunci = kode rahasia link klien
     Tamu  : slug | nama | whatsapp | terkirim | diubah    satu baris per tamu
     (pesan WhatsApp tiap klien disimpan di kolom D tab Klien)
     Ucapan: slug | nama | kehadiran | ucapan | waktu | sembunyikan    satu baris per kiriman form
             tamu di undangan. Isi kolom sembunyikan dengan "ya" untuk menyembunyikan ucapan itu.

   Halaman buat-link-tamu.html?u=<link undangan>&k=<kunci> membaca (GET) dan menyimpan (POST)
   lewat web app ini. Tanpa kunci yang cocok, tidak ada data yang dibaca atau diubah.
   Undangan /<slug> membaca datanya lewat ?a=pasangan&slug= (satu baris tab Pasangan, tanpa kunci).
   Tab Pasangan tidak perlu dan jangan diterbitkan ke web.
   Form ucapan & kehadiran di undangan memakai ?a=ucapan (GET daftar ucapan, POST kiriman baru)
   tanpa kunci, karena tamu tidak punya kunci; slug harus terdaftar di tab Klien.

   Pasang: Ekstensi > Apps Script, tempel file ini, simpan, lalu Terapkan > Deployment baru >
   Aplikasi web, Jalankan sebagai: Saya, Yang memiliki akses: Siapa saja. Salin URL /exec ke
   UK.config.guestApi di assets/js/data.js. Panduan: docs/gsheet.md.
   ========================================================= */

var SITE = 'https://invitation-tawny-beta.vercel.app';   // alamat situs, tanpa garis miring di akhir
var MAX_GUESTS = 3000;
var MAX_WISHES = 5000;          // per undangan
var HADIR = ['Hadir', 'Berhalangan hadir', 'Masih ragu'];

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Undangan Kita')
    .addItem('Siapkan link klien', 'siapkanKlien')
    .addItem('Perbarui link klien (setelah ganti domain)', 'perbaruiLink')
    .addToUi();
}

/* slug baru di tab Pasangan otomatis mendapat baris di tab Klien */
function onEdit(e) {
  if (!e || e.range.getSheet().getName() !== 'Pasangan') return;
  /* perubahan langsung tampil di undangan: buang cache baris yang diedit */
  try {
    var sh = e.range.getSheet(), r = e.range.getRow();
    var slugs = sh.getRange(r, 1, e.range.getNumRows(), 1).getDisplayValues().map(function (x) { return 'p:' + String(x[0]).trim().toLowerCase(); });
    CacheService.getScriptCache().removeAll(slugs);
  } catch (x) {}
  siapkanKlien();
}

function tab_(name, head) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name); sh.appendRow(head); sh.setFrozenRows(1);
    sh.getRange('A:D').setNumberFormat('@');   // teks biasa: nomor WhatsApp tidak berubah jadi angka
  }
  return sh;
}
function klien_() { return tab_('Klien', ['slug', 'kunci', 'link_klien', 'pesan']); }
function tamu_() { return tab_('Tamu', ['slug', 'nama', 'whatsapp', 'terkirim', 'diubah']); }
function ucapan_() { return tab_('Ucapan', ['slug', 'nama', 'kehadiran', 'ucapan', 'waktu', 'sembunyikan']); }

function kunciBaru_() {
  var abc = 'abcdefghjkmnpqrstuvwxyz23456789', s = '';
  for (var i = 0; i < 12; i++) s += abc.charAt(Math.floor(Math.random() * abc.length));
  return s;
}

/* setiap slug di Pasangan yang belum ada di Klien diberi kunci dan link klien */
function linkKlien_(slug, key) {
  return SITE + '/buat-link-tamu.html?u=' + encodeURIComponent(SITE + '/' + slug) + '&k=' + key;
}

function siapkanKlien() {
  if (SITE.indexOf('GANTI') > -1) return;   // isi SITE dulu
  var lock = LockService.getDocumentLock(); lock.waitLock(10000);
  try {
    var ps = SpreadsheetApp.getActive().getSheetByName('Pasangan');
    if (!ps || ps.getLastRow() < 2) return;
    var slugs = ps.getRange(2, 1, ps.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); });
    var k = klien_(), have = {};
    if (k.getLastRow() > 1) k.getRange(2, 1, k.getLastRow() - 1, 1).getValues().forEach(function (r) { have[String(r[0])] = 1; });
    slugs.forEach(function (s) {
      if (!/^[a-z0-9][a-z0-9-]*$/.test(s) || have[s]) return;
      var key = kunciBaru_();
      k.appendRow([s, key, linkKlien_(s, key), '']);
      have[s] = 1;
    });
  } finally { lock.releaseLock(); }
}

/* tulis ulang kolom link_klien dari SITE; kunci tidak berubah */
function perbaruiLink() {
  var k = klien_();
  if (k.getLastRow() < 2) return;
  var v = k.getRange(2, 1, k.getLastRow() - 1, 2).getValues();
  k.getRange(2, 3, v.length, 1).setValues(v.map(function (r) { return [linkKlien_(String(r[0]), String(r[1]))]; }));
}

/* baris Klien untuk slug + kunci, atau null bila tidak cocok */
function cari_(slug, key) {
  var k = klien_();
  if (!slug || !key || k.getLastRow() < 2) return null;
  var v = k.getRange(2, 1, k.getLastRow() - 1, 4).getValues();
  for (var i = 0; i < v.length; i++) {
    if (String(v[i][0]) === slug && String(v[i][1]) === key) return { row: i + 2, msg: String(v[i][3] || '') };
  }
  return null;
}

/* slug terdaftar di tab Klien? (form ucapan tidak memakai kunci) */
function slugAda_(slug) {
  var k = klien_();
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug || '') || k.getLastRow() < 2) return false;
  return k.getRange(2, 1, k.getLastRow() - 1, 1).getValues().some(function (r) { return String(r[0]) === slug; });
}

/* daftar ucapan yang tampil, terbaru dulu; disimpan di cache 60 detik supaya banyak tamu sekaligus tetap ringan */
function daftarUcapan_(slug) {
  var cache = CacheService.getScriptCache(), hit = cache.get('w:' + slug);
  if (hit) return JSON.parse(hit);
  var u = ucapan_(), list = [];
  if (u.getLastRow() > 1) {
    u.getRange(2, 1, u.getLastRow() - 1, 6).getValues().forEach(function (r) {
      if (String(r[0]) !== slug || !String(r[3]).trim() || /^ya$/i.test(String(r[5]).trim())) return;
      list.push({ n: String(r[1]).replace(/^'/, ''), h: String(r[2]), u: String(r[3]).replace(/^'/, '') });
    });
  }
  list = list.reverse().slice(0, 200);
  try { cache.put('w:' + slug, JSON.stringify(list), 60); } catch (x) {}
  return list;
}

function kirimUcapan_(d) {
  var slug = String(d.slug || ''), n = teks_(d.n, 60), u = teks_(d.u, 500, true);
  var h = HADIR.indexOf(d.h) > -1 ? d.h : HADIR[0];
  if (!n) return json_({ ok: false, error: 'nama' });
  if (!slugAda_(slug)) return json_({ ok: false, error: 'slug' });
  /* kiriman ganda (tombol ditekan dua kali, kirim ulang) diabaikan selama 10 menit */
  var cache = CacheService.getScriptCache(), dup = 'd:' + slug + ':' + Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, n + '|' + h + '|' + u, Utilities.Charset.UTF_8));
  if (cache.get(dup)) return json_({ ok: true, dup: true });
  var lock = LockService.getDocumentLock(); lock.waitLock(20000);
  try {
    var sh = ucapan_();
    if (sh.getLastRow() > 1) {
      var count = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().filter(function (r) { return String(r[0]) === slug; }).length;
      if (count >= MAX_WISHES) return json_({ ok: false, error: 'penuh' });
    }
    sh.appendRow([slug, n, h, u, new Date(), '']);
  } finally { lock.releaseLock(); }
  cache.put(dup, '1', 600);
  cache.remove('w:' + slug);
  return json_({ ok: true });
}

/* satu baris tab Pasangan untuk undangan /<slug>, sebagai {kolom: isi}. Menggantikan CSV terbit ke web,
   supaya pengunjung hanya bisa mengambil data undangan yang link-nya mereka pegang. Cache 60 detik. */
function pasangan_(slug) {
  slug = String(slug || '').toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) return null;
  var cache = CacheService.getScriptCache(), hit = cache.get('p:' + slug);
  if (hit) return JSON.parse(hit);
  var sh = SpreadsheetApp.getActive().getSheetByName('Pasangan');
  if (!sh || sh.getLastRow() < 2) return null;
  /* getDisplayValues: tanggal dan angka dikirim persis seperti tampil di sheet, sama seperti CSV dulu */
  var v = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getDisplayValues();
  var head = v[0].map(function (h) { return String(h).trim().toLowerCase().replace(/\s+/g, '_'); });
  var col = head.indexOf('slug'), row = null;
  if (col < 0) return null;
  for (var i = 1; i < v.length; i++) {
    if (String(v[i][col]).trim().toLowerCase() !== slug) continue;
    row = {};
    head.forEach(function (h, j) { if (h) row[h] = v[i][j]; });
    break;
  }
  if (row) try { cache.put('p:' + slug, JSON.stringify(row), 60); } catch (x) {}
  return row;
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* isi dari klien tidak dipercaya: jangan sampai dibaca Sheets sebagai rumus */
function teks_(v, max, lines) {
  v = String(v == null ? '' : v);
  v = (lines ? v.replace(/\r/g, '') : v.replace(/[\r\n\t]+/g, ' ')).trim().slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function doGet(e) {
  var p = e.parameter;
  if (p.a === 'pasangan') { var row = pasangan_(p.slug); return json_(row ? { ok: true, row: row } : { ok: false, error: 'slug' }); }
  if (p.a === 'ucapan') return slugAda_(p.slug) ? json_({ ok: true, wishes: daftarUcapan_(p.slug) }) : json_({ ok: false, error: 'slug' });
  var c = cari_(p.slug, p.k);
  if (!c) return json_({ ok: false, error: 'kunci' });
  var t = tamu_(), guests = [];
  if (t.getLastRow() > 1) {
    t.getRange(2, 1, t.getLastRow() - 1, 4).getValues().forEach(function (r) {
      if (String(r[0]) === p.slug) guests.push({ n: String(r[1]), p: String(r[2]), s: r[3] === true || r[3] === 'ya' });
    });
  }
  return json_({ ok: true, msg: c.msg, guests: guests });
}

/* body (text/plain, supaya tanpa preflight CORS): {slug, k, msg, guests:[{n, p, s}]} */
function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, error: 'format' }); }
  if (d.a === 'ucapan') return kirimUcapan_(d);
  var lock = LockService.getDocumentLock(); lock.waitLock(20000);
  try {
    var c = cari_(d.slug, d.k);
    if (!c) return json_({ ok: false, error: 'kunci' });
    var guests = (d.guests || []).slice(0, MAX_GUESTS);
    klien_().getRange(c.row, 4).setValue(teks_(d.msg, 2000, true));

    /* tulis ulang tab Tamu: baris klien lain tetap, baris slug ini diganti daftar baru */
    var t = tamu_(), last = t.getLastRow();
    /* nilai yang dibaca ulang kehilangan tanda ' pelindung rumus, jadi dilindungi lagi sebelum ditulis */
    var keep = last > 1 ? t.getRange(2, 1, last - 1, 5).getValues()
      .filter(function (r) { return String(r[0]) !== d.slug; })
      .map(function (r) { return [r[0], teks_(r[1], 120), teks_(r[2], 20), r[3], r[4]]; }) : [];
    var now = new Date();
    var rows = guests.map(function (g) {
      return [d.slug, teks_(g.n, 120), teks_(g.p, 20), g.s ? 'ya' : '', now];
    }).filter(function (r) { return r[1]; });
    var all = keep.concat(rows);
    if (last > 1) t.getRange(2, 1, last - 1, 5).clearContent();
    if (all.length) t.getRange(2, 1, all.length, 5).setValues(all);
    return json_({ ok: true, saved: rows.length });
  } finally { lock.releaseLock(); }
}

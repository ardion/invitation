/** @OnlyCurrentDoc  izin Google hanya untuk sheet tempat skrip ini terpasang, bukan semua sheet */
/* =========================================================
   Undangan Kita: penyimpanan daftar tamu (Apps Script, terikat ke sheet "Undangan Kita - Data")

   Tab yang dipakai (dibuat otomatis, JANGAN diterbitkan ke web):
     Klien : slug | kunci | link_klien      satu baris per pelanggan, kunci = kode rahasia link klien
     Tamu  : slug | nama | whatsapp | terkirim | diubah    satu baris per tamu
     (pesan WhatsApp tiap klien disimpan di kolom D tab Klien)

   Halaman buat-link-tamu.html?u=<link undangan>&k=<kunci> membaca (GET) dan menyimpan (POST)
   lewat web app ini. Tanpa kunci yang cocok, tidak ada data yang dibaca atau diubah.

   Pasang: Ekstensi > Apps Script, tempel file ini, simpan, lalu Terapkan > Deployment baru >
   Aplikasi web, Jalankan sebagai: Saya, Yang memiliki akses: Siapa saja. Salin URL /exec ke
   UK.config.guestApi di assets/js/data.js. Panduan: docs/gsheet.md.
   ========================================================= */

var SITE = 'https://invitation-tawny-beta.vercel.app';   // alamat situs, tanpa garis miring di akhir
var MAX_GUESTS = 3000;

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Undangan Kita')
    .addItem('Siapkan link klien', 'siapkanKlien')
    .addItem('Perbarui link klien (setelah ganti domain)', 'perbaruiLink')
    .addToUi();
}

/* slug baru di tab Pasangan otomatis mendapat baris di tab Klien */
function onEdit(e) {
  if (e && e.range.getSheet().getName() === 'Pasangan') siapkanKlien();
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

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* isi dari klien tidak dipercaya: jangan sampai dibaca Sheets sebagai rumus */
function teks_(v, max, lines) {
  v = String(v == null ? '' : v);
  v = (lines ? v.replace(/\r/g, '') : v.replace(/[\r\n\t]+/g, ' ')).trim().slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function doGet(e) {
  var p = e.parameter, c = cari_(p.slug, p.k);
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

/* =========================================================
   UNDANGAN PER PASANGAN
   demo.html dibuka lewat /<slug> (mis. /diky-yuni). Data pasangan dibaca dari satu
   Google Sheets (tab Pasangan, dibaca per slug lewat Apps Script di UK.config.guestApi),
   satu baris per pelanggan. Nama tamu tetap dari ?to=. Panduan kolom: docs/gsheet.md.

   UK.couple.slug()      -> slug dari alamat, atau '' (mode demo biasa)
   UK.couple.load(slug, cb) -> cb(null, {tpl, e}) atau cb({kind, miss}) bila gagal
   UK.couple.fail(app, err) -> tampilkan pesan ramah untuk pengunjung
   UK.couple.swapPhotos(root, e.photos) -> ganti foto contoh dengan foto pelanggan
   ========================================================= */
(function (UK) {
  var DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var DEFAULT_TEMPLATE = 'pawiwahan-prada';
  var BANK_LOGOS = ['bca', 'mandiri', 'bni', 'bri', 'dana', 'ovo', 'gopay']; /* = berkas di assets/img/bank/<kode>.svg */

  function slug() {
    var p = location.pathname.replace(/^\/+|\/+$/g, '');
    return /^[a-z0-9][a-z0-9-]*$/i.test(p) ? p.toLowerCase() : '';
  }

  /* CSV (RFC 4180): kutip ganda, koma dan baris baru di dalam kutip, CRLF */
  function parseCSV(s) {
    var rows = [], row = [], f = '', q = false, i, c;
    s = s.replace(/^﻿/, '');
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      if (q) {
        if (c === '"') { if (s.charAt(i + 1) === '"') { f += '"'; i++; } else q = false; } else f += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && s.charAt(i + 1) === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows;
  }

  /* Isi sheet berasal dari pelanggan, jadi tidak dipercaya: buang < > supaya tidak bisa
     membentuk tag, dan ganti " supaya tidak memutus atribut HTML. */
  function clean(v) { return String(v == null ? '' : v).replace(/[<>]/g, '').replace(/"/g, '”').replace(/\s+/g, ' ').trim(); }

  function parseDate(s) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s) || (function (x) { return x && [x[0], x[3], x[2], x[1]]; })(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(s));
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3], dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return { y: y, mo: mo, d: d, wd: dt.getUTCDay() };
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function firstTime(s) { var m = /(\d{1,2})[.:](\d{2})/.exec(s || ''); return m ? two(+m[1]) + ':' + m[2] : '08:00'; }

  function build(r) {
    var c = function (k) { return clean(r[k]); };
    var miss = ['slug', 'pria', 'wanita', 'tanggal'].filter(function (k) { return !c(k); });
    var d = c('tanggal') && parseDate(c('tanggal'));
    if (c('tanggal') && !d) miss.push('tanggal (tulis 2027-01-23)');
    if (miss.length) return { kind: 'incomplete', miss: miss };

    var tpl = UK.templates.filter(function (t) { return t.id === c('template') && t.events.indexOf('Pernikahan') > -1; })[0] ||
              UK.templates.filter(function (t) { return t.id === DEFAULT_TEMPLATE; })[0];
    var call = function (full, k) { return c(k) || full.split(',')[0].split(' ')[0]; };
    var pp = call(c('pria'), 'panggilan_pria'), pw = call(c('wanita'), 'panggilan_wanita');

    var events = [];
    /* tempat_akad / tempat_resepsi opsional; kosong = pakai kolom tempat */
    if (c('akad')) events.push({ n: 'Akad Nikah', t: c('akad'), p: c('tempat_akad') });
    if (c('resepsi')) events.push({ n: 'Resepsi', t: c('resepsi'), p: c('tempat_resepsi') });
    if (!events.length) events.push({ n: 'Acara', t: '08.00 WIB' });

    /* kolom rekening: "BNI | 0947 5362 3893 | Danu Pras; DANA | 0894 ... | Sri P" (pisah ; atau baris baru), jumlah bebas.
       Logo dipilih dari nama bank bila ada di assets/img/bank/; selain itu nama bank ditulis sebagai teks. */
    var banks = c('rekening').split(/[;\n]/).map(function (r) {
      var f = r.split('|').map(function (x) { return x.trim(); });
      if (f.length < 3 || !f[1] || !f[2]) return null;
      var words = f[0].toLowerCase().split(/[^a-z0-9]+/);
      return { name: f[0] || 'Rekening', logo: BANK_LOGOS.filter(function (k) { return words.indexOf(k) > -1; })[0] || '', no: f[1], owner: f[2] };
    }).filter(Boolean);
    var story = [];
    for (var k = 1; k <= 3; k++) {
      if (c('kisah' + k + '_judul') || c('kisah' + k + '_isi')) story.push({ y: c('kisah' + k + '_tahun'), t: c('kisah' + k + '_judul'), d: c('kisah' + k + '_isi') });
    }

    /* sembunyikan: "kisah, foto-kisah, amplop, ucapan" (pisah koma) untuk klien yang tidak mau bagian itu tampil */
    var hide = c('sembunyikan').toLowerCase().split(/[,;]/).map(function (x) { return x.trim(); });
    if (hide.indexOf('kisah') > -1) story = [];

    var e = {
      real: true,
      pre: 'The Wedding of', names: [pp, pw], hash: '#' + pp + pw,
      date: two(d.d) + ' · ' + two(d.mo) + ' · ' + d.y,
      long: DAYS[d.wd] + ', ' + d.d + ' ' + MONTHS[d.mo - 1] + ' ' + d.y,
      target: d.y + '-' + two(d.mo) + '-' + two(d.d) + 'T' + firstTime(c('akad') || c('resepsi')) + ':00+07:00',
      intro: 'untuk menghadiri acara pernikahan putra-putri kami:',
      people: [{ n: c('pria'), d: c('ortu_pria') }, { n: c('wanita'), d: c('ortu_wanita') }],
      events: events, place: c('tempat') || (events[0] && events[0].p) || '', banks: banks, bank: banks[0] || null, story: story.length ? story : undefined,
      storyNoPhoto: hide.indexOf('foto-kisah') > -1,
      noGift: hide.indexOf('amplop') > -1 || !banks.length, noWishes: hide.indexOf('ucapan') > -1,
      salam: c('salam'), musik: audioUrl(c('musik'))
    };
    e.photos = photos(c);
    return { tpl: tpl, e: e };
  }

  /* Foto pelanggan. Kolom foto_<nama> menggantikan assets/img/delima/<nama>.jpg (foto contoh).
     Isi: link berbagi Google Drive (siapa saja yang punya link boleh melihat) atau URL https gambar.
     Slot yang kosong diisi bergiliran dari foto yang ada, supaya foto contoh tidak tercampur. */
  var SLOTS = ['pria', 'wanita', 'berdua', 'berdua-2', 'kisah-1', 'kisah-2', 'kisah-3',
               'momen-1', 'momen-2', 'momen-3', 'momen-4', 'momen-5', 'momen-6'];
  function photoUrl(v) {
    var m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/.exec(v);
    if (m) return 'https://lh3.googleusercontent.com/d/' + m[1] + '=w1600';
    /* masuk ke url(...) tanpa kutip, jadi tolak spasi, kutip, kurung, dan garis miring terbalik */
    return /^https:\/\/[^\s'"”()<>\\]+$/.test(v) ? v : '';
  }
  /* Lagu latar: link berbagi Google Drive (siapa saja yang punya link boleh melihat) atau URL https file audio */
  function audioUrl(v) {
    var m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/.exec(v);
    /* Drive menolak <audio> dari situs lain, jadi diputar lewat proksi api/lagu.js */
    if (m) return '/api/lagu?id=' + m[1];
    return /^https:\/\/\S+$/.test(v) ? v : '';
  }
  function photos(c) {
    var got = {}, list = [];
    SLOTS.forEach(function (k) {
      var u = photoUrl(c('foto_' + k.replace('-', '')));
      if (u) { got[k] = u; list.push(u); }
    });
    if (!list.length) return null;
    SLOTS.forEach(function (k, i) { if (!got[k]) got[k] = list[i % list.length]; });
    return got;
  }
  /* ganti foto contoh di undangan yang sudah dirender */
  function swapPhotos(root, map) {
    var re = /assets\/img\/delima\/(?:jawa\/)?([a-z0-9-]+)\.jpg/g;
    var to = function (all, k) { return map[k] || all; };
    [].forEach.call(root.querySelectorAll('[src*="img/delima/"]'), function (el) { el.setAttribute('src', el.getAttribute('src').replace(re, to)); });
    [].forEach.call(root.querySelectorAll('[style*="img/delima/"]'), function (el) { el.setAttribute('style', el.getAttribute('style').replace(re, to)); });
  }

  function done_(hit, cb) {
    if (!hit) return cb({ kind: 'notfound' });
    var res = build(hit);
    if (res.kind) return cb(res);
    cb(null, res);
  }

  /* Data diminta per slug lewat Apps Script (UK.config.guestApi, ?a=pasangan), jadi pengunjung hanya
     menerima satu baris. UK.config.sheetUrl (CSV) hanya cadangan untuk uji lokal, misalnya
     'docs/contoh-pasangan.csv'; jangan isi dengan CSV tab Pasangan yang terbit ke web. */
  function load(s, cb) {
    var api = UK.config.guestApi;
    if (!window.fetch) return cb({ kind: 'offline' });
    if (!api) return loadCSV(s, cb);
    fetch(api + '?a=pasangan&slug=' + encodeURIComponent(s)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      if (d && d.ok && d.row) return done_(d.row, cb);
      if (d && d.error === 'slug') return cb({ kind: 'notfound' });
      throw 0;
    }).catch(function () { UK.config.sheetUrl ? loadCSV(s, cb) : cb({ kind: 'offline' }); });
  }

  function loadCSV(s, cb) {
    var url = UK.config.sheetUrl;
    if (!url) return cb({ kind: 'offline' });
    fetch(url).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (txt) {
      var rows = parseCSV(txt).filter(function (r) { return r.some(function (x) { return x.trim(); }); });
      if (!rows.length) return cb({ kind: 'notfound' });
      var head = rows[0].map(function (h) { return h.trim().toLowerCase().replace(/\s+/g, '_'); }), hit = null;
      rows.slice(1).some(function (r) {
        var o = {}; head.forEach(function (h, i) { o[h] = r[i]; });
        if (clean(o.slug).toLowerCase() === s) { hit = o; return true; }
      });
      done_(hit, cb);
    }).catch(function () { cb({ kind: 'offline' }); });
  }

  /* pesan untuk pengunjung (tanpa istilah teknis); kolom yang kurang hanya untuk pemilik */
  function fail(app, err) {
    var msg = {
      notfound: ['Undangan tidak ditemukan', 'Periksa kembali link yang Anda terima, atau hubungi pengirim undangan.'],
      offline: ['Undangan belum bisa dimuat', 'Periksa koneksi internet Anda, lalu muat ulang halaman ini.'],
      incomplete: ['Data undangan belum lengkap', 'Pemilik undangan perlu melengkapi: ' + (err.miss || []).join(', ') + '.']
    }[err.kind] || ['Undangan belum bisa dimuat', 'Coba lagi beberapa saat lagi.'];
    done();
    document.body.classList.remove('locked');
    app.innerHTML = '<div style="min-height:100svh;display:flex;align-items:center;justify-content:center;padding:32px;text-align:center;background:#2b1810;color:#fff8f6;font:16px/1.6 Raleway,system-ui,sans-serif">' +
      '<div style="max-width:320px"><h1 style="font:600 26px/1.25 \'Playfair Display\',Georgia,serif;margin-bottom:12px">' + UK.esc(msg[0]) + '</h1><p style="color:#e9dcd5">' + UK.esc(msg[1]) + '</p></div></div>';
  }
  /* Layar muat: latar netral + garis dulu. Begitu template diketahui (tint), latar berganti ke warna
     tema dan monogram dari slug ("danu-dewi" -> D & D, Danu & Dewi) muncul. Lapisan tetap di atas #app
     supaya bisa memudar ke sampul. Slug yang bukan dua nama: hanya garis. */
  var veil = null, veilAt = 0;
  function loading() {
    if (veil) return;
    var parts = slug().split('-'), names = parts.length === 2 && /^[a-z]{2,}$/.test(parts[0]) && /^[a-z]{2,}$/.test(parts[1]);
    var cap = function (w) { return w.charAt(0).toUpperCase() + w.slice(1); };
    var serif = "font-family:'Cormorant Infant',Georgia,serif;opacity:0";
    veil = document.createElement('div');
    veil.className = 'uk-ld';
    veil.setAttribute('role', 'status');
    veil.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#1d1b19;color:#d8cdb8;transition:opacity .7s ease,background-color .6s ease,color .6s ease';
    veil.innerHTML = '<style>@keyframes ukLd{0%,100%{transform:scaleX(.25);opacity:.35}50%{transform:scaleX(1);opacity:1}}' +
      '@keyframes ukUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
      '.uk-ld.on .uk-mg{animation:ukUp 1.2s ease-out both}.uk-ld.on .uk-mg+.uk-mg{animation-delay:.25s}' +
      '@media (prefers-reduced-motion:reduce){.uk-ld *{animation:none!important}.uk-ld.on .uk-mg{opacity:1!important}.uk-ld{transition:none!important}}</style>' +
      (names ? '<div class="uk-mg" aria-hidden="true" style="' + serif + ';font-size:60px;line-height:1;font-style:italic">' + parts[0].charAt(0).toUpperCase() +
        ' <span style="font-size:34px;opacity:.75">&amp;</span> ' + parts[1].charAt(0).toUpperCase() + '</div>' +
        '<div class="uk-mg" aria-hidden="true" style="' + serif + ';font-size:21px;letter-spacing:.06em">' + cap(parts[0]) + ' &amp; ' + cap(parts[1]) + '</div>' : '') +
      '<i style="display:block;width:56px;height:1px;background:currentColor;animation:ukLd 1.6s ease-in-out infinite"></i>' +
      '<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Memuat undangan</span>';
    document.body.appendChild(veil);
    veilAt = Date.now();
  }
  /* Kontras WCAG dua warna #rrggbb */
  function contrast(a, b) {
    var L = function (h) {
      var c = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    var x = L(a), y = L(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  /* Warnai layar muat dengan tema: latar = bg, nama = paper, inisial dan garis = accent
     (inisial 60px termasuk teks besar, cukup kontras 3:1; kalau kurang, ikut paper). */
  function tint(t) {
    if (!veil || veil.classList.contains('on')) return;
    var hex = /^#[0-9a-f]{6}$/i;
    if (t && hex.test(t.bg) && hex.test(t.paper)) {
      var gold = hex.test(t.accent) && contrast(t.accent, t.bg) >= 3 ? t.accent : t.paper;
      veil.style.backgroundColor = t.bg;
      veil.style.color = t.paper;
      [].forEach.call(veil.querySelectorAll('.uk-mg:first-of-type, i'), function (el) { el.style.color = gold; el.style.background = el.tagName === 'I' ? gold : ''; });
    }
    veil.classList.add('on');
    veilAt = Date.now();
  }
  /* Pudarkan layar muat. Tahan minimal 0,9 detik supaya monogram sempat terbaca. */
  function done() {
    var v = veil; if (!v) return; veil = null;
    document.documentElement.classList.remove('uk-wait');
    if (!v.classList.contains('on')) veilAt = 0;
    setTimeout(function () {
      v.style.opacity = '0';
      setTimeout(function () { v.remove(); }, 750);
    }, Math.max(0, 900 - (Date.now() - veilAt)));
  }

  UK.couple = { slug: slug, load: load, fail: fail, loading: loading, tint: tint, done: done, parseCSV: parseCSV, photoUrl: photoUrl, swapPhotos: swapPhotos };
})(window.UK);

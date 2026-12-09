/* =========================================================
   TIRAI KERATON: panggung pendopo keraton Jawa, marun beludru, emas, dan janur.
   Desain dasar dari proyek Stitch milik pengguna ("Royal Java Vintage — Animasi Pembuka").
   Aset: ilustrasi buatan pengguna lewat Stitch (lihat assets/img/CREDITS.md).

   Palet: marun #41030F / #5E1922, emas #CBA65E, janur #D9D289, gading #FEF9F0 / #F8F3EA,
          hijau keraton #003A2D, tinta #1D1C16
   Huruf: Cinzel (nama & judul, huruf kapital Romawi yang megah) + Alegreya Sans (teks)

   Momen utama: tombol ditekan -> tirai beludru marun tersibak ke kiri-kanan seperti kain
   (dipotong 72 irisan yang bergelombang), kamera mundur dari pendopo, janur turun,
   bunga masuk dari pojok, wayang Arjuna & Srikandi masuk dari sisi, gunungan naik, lalu nama.
   Hiasan hidup: janur berayun dari gantungannya, bunga & daun bergoyang dari pangkal,
   wayang bergoyang dari tangkai, gunungan berputar pelan seperti dimainkan dalang,
   kelopak melati berguguran di bagian gelap.
   ========================================================= */
(function (UK) {
  var S = UK.sg, run = S.run, motion = S.motion, instant = S.instant, splitIn = S.splitIn, namesOf = S.namesOf;
  var L = S.common();
  L.fonts = 'Cinzel:wght@500;600;700&family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400';
  var A = 'assets/img/keraton/', P = 'assets/img/delima/';

  /* tirai sampul diunduh begitu skrip dimuat, supaya sampul tidak tampil polos */
  var CURTAIN = new Image();
  CURTAIN.src = A + 'tirai.jpg';
  new Image().src = A + 'pendopo.jpg';

  function img(f, cls, eager) { return '<img class="' + (cls || '') + '" src="' + A + f + '" alt=""' + (eager ? '' : ' loading="lazy"') + '>'; }
  /* hiasan berlapis supaya tiap gerak punya elemen sendiri:
     .kr-d = posisi + paralaks gulir, .kr-m = gerak masuk, .kr-sw = goyang terus, img = cermin (CSS) */
  function deco(f, cls, flip, eager) {
    return '<div class="kr-d ' + cls + '" aria-hidden="true"><div class="kr-m"><div class="kr-sw">' + img(f, flip ? 'flip' : '', eager) + '</div></div></div>';
  }
  function petals(n) {
    var s = '<div class="kr-petals" aria-hidden="true">';
    for (var i = 0; i < n; i++) s += '<i style="left:' + ((i * 37 + 9) % 92) + '%"></i>';
    return s + '</div>';
  }
  function calUrl(e) {
    var t = new Date(e.target), z = function (d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ''); };
    if (isNaN(t)) return '#';
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Pernikahan ' + e.names.join(' & ')) +
      '&dates=' + z(t) + '/' + z(new Date(t.getTime() + 3 * 3600e3)) + '&location=' + encodeURIComponent(e.place || '');
  }
  function dateParts(e) {
    var t = new Date(e.target);
    if (isNaN(t)) return '';
    return '<span>' + t.getDate() + '</span><b>' + t.toLocaleDateString('id-ID', { month: 'short' }).replace('.', '').toUpperCase() + '</b><span>' + t.getFullYear() + '</span>';
  }

  /* tanda kasih: tersembunyi dulu, kartu rekening digeser satu per satu.
     Kelas rek / rek-no / copy dipakai tombol salin bersama di invitation.js. */
  function gift(c) {
    var banks = (c.e.banks || [c.e.bank]).filter(Boolean);
    var cards = banks.map(function (b) {
      var head = b.logo ? '<img class="kr-rek-logo" src="assets/img/bank/' + b.logo + '.svg" alt="' + UK.esc(b.name) + '">' : '<p class="kr-rek-bank">' + UK.esc(b.name) + '</p>';
      return '<div class="rek kr-rek">' + head + '<b class="rek-no">' + b.no + '</b>' +
        '<p class="kr-rek-own">a.n. ' + UK.esc(b.owner) + (c.e.real ? '' : ' (contoh)') + '</p>' +
        '<button class="kr-btn sm copy" type="button">' + UK.icon('copy', 16) + '<span>Salin nomor</span></button></div>';
    }).join('');
    var dots = banks.length > 1 ? '<div class="kr-dots" role="group" aria-label="Pilih rekening">' + banks.map(function (b, i) {
      return '<button type="button" data-i="' + i + '" aria-label="Rekening ' + UK.esc(b.owner) + '"' + (i ? '' : ' aria-current="true"') + '><i></i></button>';
    }).join('') + '</div>' : '';
    return '<div class="kr-gift-wrap" data-rv><button class="kr-btn gold" id="kr-gift-btn" type="button" aria-expanded="false" aria-controls="kr-gift-box">' +
      UK.icon('gift', 18) + 'Kirim tanda kasih</button>' +
      '<div class="kr-gift-box" id="kr-gift-box" hidden><div class="kr-track">' + cards + '</div>' + dots + '</div></div>';
  }
  function giftSwitch() {
    var btn = document.getElementById('kr-gift-btn'), box = document.getElementById('kr-gift-box');
    if (!btn || !box) return;
    var track = box.querySelector('.kr-track'), dots = box.querySelectorAll('.kr-dots button');
    btn.addEventListener('click', function () {
      var open = box.hidden;
      box.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && motion()) gsap.fromTo(box, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' });
    });
    var mark = function () {
      var i = Math.round(track.scrollLeft / (track.clientWidth + 16));
      Array.prototype.forEach.call(dots, function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    };
    track.addEventListener('scroll', function () { window.requestAnimationFrame(mark); });
    Array.prototype.forEach.call(dots, function (d) {
      d.addEventListener('click', function () { track.scrollTo({ left: (track.clientWidth + 16) * +d.getAttribute('data-i'), behavior: 'smooth' }); });
    });
  }
  /* kartu bersegel: segel & tombol membuka rincian (salam, ayat, jam acara) */
  function sealSwitch() {
    var box = document.getElementById('kr-details'), seal = document.getElementById('kr-seal'), btn = document.getElementById('kr-detail-btn');
    if (!box || !seal || !btn) return;
    var toggle = function () {
      var open = box.hidden;
      box.hidden = !open;
      seal.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.querySelector('span').textContent = open ? 'Tutup rincian' : 'Buka rincian acara';
      if (open && motion()) gsap.fromTo(box, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' });
    };
    seal.addEventListener('click', toggle);
    btn.addEventListener('click', toggle);
  }

  L.html = function (c) {
    var e = c.e, pair = e.people.length > 1;
    var people = e.people.map(function (p, i) {
      return '<figure class="kr-person ' + (i ? 'r' : 'l') + '"><div class="kr-oval"><div class="kr-oval-in" role="img" aria-label="' +
        (pair ? (i ? 'Foto mempelai wanita' : 'Foto mempelai pria') : 'Foto') + '" style="background-image:url(' + P + (i ? 'wanita.jpg' : 'pria.jpg') + ')"></div></div>' +
        '<figcaption data-rv><h3>' + UK.esc(p.n) + '</h3><p>' + UK.esc(p.d) + '</p></figcaption></figure>';
    }).join(pair ? '<div class="kr-amp" data-rv aria-hidden="true"><i></i><span>&amp;</span><i></i></div>' : '');
    var evs = e.events.map(function (v, i) {
      return (i ? '<div class="kr-divider" aria-hidden="true">' + deco('sirih.png', 'sir l') + deco('sirih.png', 'sir r', 1) + '</div>' : '') +
        '<article class="kr-ev ' + (i % 2 ? 'r' : 'l') + '"><h3>' + v.n + '</h3><p class="kr-ev-t">' + e.long + ' &middot; ' + v.t + '</p>' +
        '<p class="kr-ev-p">' + UK.esc(e.place) + '</p><a class="kr-btn sm" href="' + c.mapUrl + '" target="_blank" rel="noopener">' + UK.icon('map', 16) + 'Google Maps</a></article>';
    }).join('');
    var times = e.events.map(function (v) { return v.n + ': ' + v.t; }).join(' &middot; ');
    var gal = '';
    for (var i = 2; i <= 6; i++) gal += '<figure class="kr-g g' + i + '" style="background-image:url(' + P + 'momen-' + i + '.jpg)"></figure>';
    var hasGift = (e.banks || [e.bank]).filter(Boolean).length;

    return '' +
      /* sampul: tirai beludru tertutup (digambar di kanvas), nama & tamu di tengah */
      '<div class="sg-cover kr-cover" id="cover"><canvas class="kr-curtain" aria-hidden="true"></canvas><div class="kr-glow" aria-hidden="true"></div>' +
        '<div class="kr-cover-in">' +
          '<p class="kr-pill">Undangan Pernikahan</p>' +
          '<h1 class="kr-cnames">' + namesOf(e, '<span>&amp;</span>') + '</h1>' +
          '<p class="kr-cdate">' + e.date + '</p>' +
          '<div class="kr-to"><div class="sg-to">Kepada Yth.</div><div class="sg-guest" id="guest-name">' + c.guest + '</div></div>' +
          '<button class="kr-btn light" id="open-btn" type="button">' + UK.icon('mail', 18) + 'Buka undangan</button>' +
        '</div></div>' +

      '<main class="sg kr" id="inv">' +
        /* 1. panggung pembuka */
        '<section class="kr-stage" id="kr-stage">' +
          '<div class="kr-world">' +
            '<div class="kr-d kr-pendopo" aria-hidden="true"><div class="kr-cam"><img src="' + A + 'pendopo.jpg" alt=""></div></div>' +
            deco('janur.png', 'janur', 0, 1) +
            deco('anthurium.png', 'an l', 0, 1) + deco('anthurium.png', 'an r', 1, 1) +
            deco('arjuna.png', 'wy l', 0, 1) + deco('srikandi.png', 'wy r', 0, 1) +
            deco('sirih.png', 'sb l', 0, 1) + deco('sirih.png', 'sb r', 1, 1) +
            deco('bunga.png', 'fcn l', 0, 1) + deco('bunga.png', 'fcn r', 1, 1) +
            deco('gunungan.png', 'gun', 0, 1) +
          '</div>' +
          '<div class="kr-veil" aria-hidden="true"></div><div class="kr-title"><p class="kr-pill">The Wedding of</p><h2 class="kr-names">' + namesOf(e, '<span>&amp;</span>') + '</h2>' +
            '<p class="kr-date">' + e.date + '</p>' +
            '<button class="kr-replay" id="kr-replay" type="button">' + UK.icon('refresh', 16) + '<span>Putar ulang</span></button></div>' +
          '<a class="kr-chev" href="#kr-card" aria-label="Gulir ke bawah">' + '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 7 6 6 6-6M6 13l6 6 6-6"/></svg>' + '</a>' +
        '</section>' +

        /* 2. kartu bersegel marun */
        '<section class="kr-sec kr-ivory kr-cardsec" id="kr-card">' +
          '<article class="kr-card" data-rv>' +
            '<button class="kr-seal" id="kr-seal" type="button" aria-expanded="false" aria-controls="kr-details" aria-label="Buka segel untuk melihat rincian">' + img('gunungan.png', '', 1) + '</button>' +
            '<p class="kr-kick">' + e.long + '</p><h2 class="kr-card-names">' + namesOf(e, ' &amp; ') + '</h2><p class="kr-card-place">' + UK.esc(e.place) + '</p>' +
            '<div class="kr-details" id="kr-details" hidden><p class="kr-greet">' + c.t.greet + '</p>' +
              '<p class="kr-verse">' + c.q.text + '</p>' + (c.q.src ? '<p class="kr-src">' + c.q.src + '</p>' : '') +
              '<p class="kr-times">' + times + '</p></div>' +
            '<button class="kr-btn light sm" id="kr-detail-btn" type="button" aria-expanded="false" aria-controls="kr-details"><span>Buka rincian acara</span></button>' +
          '</article></section>' +

        /* 3. mempelai: bingkai oval emas, masuk dari kiri & kanan */
        '<section class="kr-sec kr-soft kr-couple">' + deco('anthurium.png', 'cp l') + deco('anthurium.png', 'cp r', 1) +
          '<p class="kr-kick" data-rv>Mempelai</p><h2 class="kr-h" data-rv>' + (pair ? 'Bride &amp; Groom' : 'Yang Berbahagia') + '</h2>' +
          '<p class="kr-lead" data-rv>Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i ' + e.intro + '</p>' + people + '</section>' +

        /* 4. hitung mundur di marun, pendopo jadi pemisah */
        '<section class="kr-maroon kr-cdsec">' + petals(8) + deco('bunga.png', 'cdf l') + deco('bunga.png', 'cdf r', 1) +
          '<div class="kr-cd-in"><p class="kr-kick light" data-rv>Menuju Hari Bahagia</p><h2 class="kr-h light" data-rv>Almost Time For<br>Our Celebration</h2>' +
          '<div class="kr-cd" data-rv>' + c.parts.countdown + '</div>' +
          '<a class="kr-btn light" data-rv href="' + calUrl(e) + '" target="_blank" rel="noopener">' + UK.icon('calendar', 18) + 'Simpan tanggal</a></div>' +
          '<div class="kr-scene" aria-hidden="true"><div class="kr-scene-in" style="background-image:url(' + A + 'pendopo.jpg)"></div></div>' +
        '</section>' +

        /* 5. acara: foto berdua miring diapit bunga */
        '<section class="kr-sec kr-ivory kr-events">' +
          '<div class="kr-tilt">' + deco('anthurium.png', 'tl') + deco('bunga.png', 'tr', 1) +
            '<div class="kr-tilt-fr"><div class="kr-tilt-ph" role="img" aria-label="Foto berdua" style="background-image:url(' + P + 'berdua.jpg)"></div></div></div>' +
          '<h2 class="kr-h" data-rv>The Beginning Of<br>Forever</h2><p class="kr-dparts" data-rv>' + dateParts(e) + '</p>' + evs + '</section>' +

        /* 6. kisah kami: garis waktu emas di marun */
        (e.story ? '<section class="kr-maroon kr-story">' + petals(6) + deco('janur.png', 'stj') +
          '<p class="kr-kick light" data-rv>Perjalanan</p><h2 class="kr-h light" data-rv>' + S.TITLES.story + '</h2>' +
          S.story(c, 'kr', function (x, i) { return '<div class="kr-st-ph" style="background-image:url(' + P + 'kisah-' + (i + 1) + '.jpg)"></div>'; }) + '</section>' : '') +

        /* 7. momen kami */
        '<section class="kr-sec kr-soft kr-gal-sec">' + deco('sirih.png', 'gs l') + deco('sirih.png', 'gs r', 1) +
          '<p class="kr-kick" data-rv>Galeri</p><h2 class="kr-h" data-rv>' + S.TITLES.moments + '</h2>' +
          '<figure class="kr-g g1" style="background-image:url(' + P + 'momen-1.jpg)"></figure><div class="kr-gal">' + gal + '</div></section>' +

        /* 8. tanda kasih di hijau keraton (tanpa rekening di sheet, bagian ini dilewati) */
        (hasGift ? '<section class="kr-green kr-gift">' + deco('bunga.png', 'gf l') + deco('bunga.png', 'gf r', 1) +
          '<h2 class="kr-h light" data-rv>Tanda Kasih</h2>' +
          '<p class="kr-lead light" data-rv>Doa restu Anda adalah hadiah terbaik. Bila ingin berbagi tanda kasih, dapat melalui:</p>' + gift(c) + '</section>' : '') +

        /* 9. ucapan: kartu marun seperti di desain */
        '<section class="kr-sec kr-ivory kr-rsvp"><div class="kr-rsvp-card" data-rv><p class="kr-kick light">Konfirmasi Kehadiran</p>' +
          '<h2 class="kr-h light sm">Ucapan &amp; Doa</h2>' + c.parts.rsvp + '</div></section>' +

        /* penutup */
        '<footer class="kr-end">' + petals(8) + deco('anthurium.png', 'en l') + deco('anthurium.png', 'en r', 1) +
          '<div class="kr-end-in">' + deco('gunungan.png', 'egun') +
          '<p class="kr-lead light" data-rv>Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.</p>' +
          '<p class="kr-kick light" data-rv>Kami yang berbahagia</p><h2 class="kr-names light" data-rv>' + namesOf(e, '<span>&amp;</span>') + '</h2>' +
          '<p class="kr-date light" data-rv>' + e.date + '</p></div>' +
          '<small class="sg-credit">Dibuat dengan ' + UK.config.brand + '</small></footer>' +
      '</main>';
  };

  /* ---------- tirai: kain beludru dipotong 72 irisan, tiap irisan menyibak dengan gelombang sendiri ---------- */
  var cv = null, prog = { p: 0 };
  function drawCurtain() {
    if (!cv) return;
    var W = cv.clientWidth || window.innerWidth, H = cv.clientHeight || window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    var g = cv.getContext('2d');
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    var p = prog.p;
    if (p >= 1) return;
    g.globalAlpha = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1;
    var ready = CURTAIN.complete && CURTAIN.naturalWidth > 0, iw = ready ? CURTAIN.naturalWidth : 230, ih = ready ? CURTAIN.naturalHeight : 512;
    var N = 72, sh = H / N + 1.2;
    for (var side = 0; side < 2; side++) {
      g.save();
      if (side) { g.translate(W, 0); g.scale(-1, 1); }
      for (var i = 0; i < N; i++) {
        var t = i / (N - 1), y = i * (H / N);
        var rp = Math.max(0, Math.min(1, (p - t * 0.15) / 0.85));
        var ease = rp < 0.5 ? 4 * rp * rp * rp : 1 - Math.pow(-2 * rp + 2, 3) / 2;
        var wave = Math.sin(t * 7.2 - p * 10.5 + side * 0.5) * Math.sin(p * Math.PI) * 15 * (0.25 + 0.75 * t);
        var w = Math.max(0, W * 0.505 * (1 - ease) + wave);
        if (w <= 1) continue;
        if (ready) g.drawImage(CURTAIN, 0, i / N * ih, iw, Math.max(1, Math.min(ih / N + 1, ih - i / N * ih)), 0, y, w, sh);
        else { g.fillStyle = '#4A0E17'; g.fillRect(0, y, w, sh); }
        /* bayangan lipatan di tepi dalam kain */
        var gr = g.createLinearGradient(Math.max(0, w - 22), 0, w, 0);
        gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.7, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,.42)');
        g.fillStyle = gr; g.fillRect(Math.max(0, w - 22), y, Math.min(22, w), sh);
      }
      g.restore();
    }
    g.globalAlpha = 1;
  }

  /* ---------- gerak ---------- */
  /* animasi tanpa akhir dicatat per bagian, lalu dijeda saat bagian itu di luar layar (hemat GPU di HP) */
  var loops = [];
  function keep(tw, el) { loops.push({ tw: tw, sec: el.closest('section, footer') || el }); return tw; }
  function pauseOffscreen() {
    var by = [];
    loops.forEach(function (l) {
      var g = by.filter(function (x) { return x.sec === l.sec; })[0];
      if (!g) by.push(g = { sec: l.sec, tws: [] });
      g.tws.push(l.tw);
    });
    loops = [];
    by.forEach(function (g) {
      var set = function (on) { g.tws.forEach(function (t) { on ? t.resume() : t.pause(); }); };
      var st = ScrollTrigger.create({ trigger: g.sec, start: 'top bottom', end: 'bottom top', onToggle: function (self) { set(self.isActive); } });
      set(st.isActive);
    });
  }
  function sway(sel, deg, dur) {
    gsap.utils.toArray(sel).forEach(function (f, i) {
      keep(gsap.fromTo(f, { rotation: i % 2 ? deg : -deg }, { rotation: i % 2 ? -deg : deg, duration: (dur || 3.4) + (i % 3) * 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1 }), f);
    });
  }
  /* gunungan diputar pelan bolak-balik seperti dimainkan dalang */
  function twirl(sel) {
    gsap.utils.toArray(sel).forEach(function (f) {
      keep(gsap.fromTo(f, { rotationY: -16, rotation: -1.5, transformPerspective: 500 }, { rotationY: 16, rotation: 1.5, duration: 4.2, ease: 'sine.inOut', yoyo: true, repeat: -1 }), f);
    });
  }
  function fall(scope) {
    gsap.utils.toArray(scope + ' .kr-petals i').forEach(function (pt) {
      var box = pt.parentNode, d = gsap.utils.random(9, 14);
      keep(gsap.timeline({ repeat: -1, delay: -gsap.utils.random(0, d), repeatRefresh: true })
        .fromTo(pt, { y: -20, x: 0, rotation: 'random(0, 360)', rotationX: 0, autoAlpha: 0 },
          { y: function () { return box.offsetHeight + 20; }, x: 'random(-40, 40)', rotation: '+=random(120, 300)', rotationX: 'random(360, 720)', duration: d, ease: 'none' }, 0)
        .to(pt, { autoAlpha: 0.95, duration: 1 }, 0)
        .to(pt, { autoAlpha: 0, duration: 1 }, d - 1), pt);
    });
  }

  /* Kamera mundur sungguhan: tiap lapisan punya jarak z dari kamera akhir (pendopo z = 1).
     Kamera berada di jarak c di depan posisi akhirnya; skala lapisan = z / (z - c), berpusat di pintu pendopo (60% tinggi panggung).
     Lapisan yang lebih dekat (z kecil) mula-mula ada di belakang kamera, lalu "terlewati": masuk sangat besar dari tepi
     dan mengecil ke tempatnya. Satu nilai c menggerakkan semuanya, jadi tidak ada dua tween pada elemen yang sama. */
  var C0 = 1 - 1 / 3, cam = { p: 0, s: 0 }, layers = [], world = null;
  var DEPTH = [['.kr-cam', 1], ['.janur .kr-m', 0.78], ['.an .kr-m', 0.62], ['.gun .kr-m', 0.5], ['.sb .kr-m', 0.46], ['.fcn .kr-m', 0.4]];
  function measure() {
    world = document.querySelector('#kr-stage .kr-world');
    if (!world) return;
    var fx = world.offsetWidth * 0.5, fy = world.offsetHeight * 0.6;
    layers = [];
    DEPTH.forEach(function (d) {
      gsap.utils.toArray('#kr-stage ' + d[0]).forEach(function (el) {
        var x = 0, y = 0, n = el;
        while (n && n !== world) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
        layers.push({ el: el, z: d[1], o: (fx - x) + 'px ' + (fy - y) + 'px' });
      });
    });
  }
  function shoot() {
    var c = C0 * (1 - cam.p) + 0.3 * cam.s;
    layers.forEach(function (l) {
      var k = l.z - c, sc = k > 0 ? l.z / k : 99;
      /* masih di belakang kamera atau terlalu dekat: belum tampak, lalu muncul pelan saat skala turun dari 5 ke 2.5 */
      var a = l.z === 1 ? 1 : gsap.utils.clamp(0, 1, (5 - sc) / 2.5);
      gsap.set(l.el, { scale: Math.min(sc, 8), autoAlpha: a, transformOrigin: l.o, force3D: true });
    });
  }
  function stageTl() {
    var st = '#kr-stage ';
    return gsap.timeline({ defaults: { ease: 'power2.out' } })
      .fromTo(cam, { p: 0 }, { p: 1, duration: 5.4, ease: 'power2.inOut', onUpdate: shoot }, 0)
      /* wayang tidak ikut kamera: masuk dari kiri dan kanan seperti dalang memasukkan wayang ke kelir */
      .fromTo(st + '.kr-d.wy.l', { xPercent: -120, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 1.8, ease: 'power3.out' }, 3.3)
      .fromTo(st + '.kr-d.wy.r', { xPercent: 120, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 1.8, ease: 'power3.out' }, 3.5)
      .fromTo(st + '.kr-veil', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 4.3)
      .fromTo(st + '.kr-title > *', { y: 18, scale: 0.96, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 1.1, stagger: 0.15, ease: 'power3.out' }, 4.8)
      .fromTo(st + '.kr-chev', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 5.6);
  }
  var heroDone = false, heroTl = null;
  function heroIn() {
    if (heroDone) return;
    heroDone = true;
    measure(); shoot();
    window.addEventListener('resize', function () { measure(); shoot(); });
    heroTl = stageTl();
    /* hidup terus setelah masuk: tiap goyang di elemen .kr-sw sendiri, tidak bentrok dengan kamera di .kr-m */
    sway('#kr-stage .janur .kr-sw', 1.6, 4.4);
    sway('#kr-stage .an .kr-sw, #kr-stage .sb .kr-sw, #kr-stage .fcn .kr-sw', 3, 3.4);
    sway('#kr-stage .wy .kr-sw', 1.4, 3.8);
    twirl('#kr-stage .gun .kr-sw');
    keep(gsap.to('#kr-stage .kr-chev svg', { y: 6, duration: 1, ease: 'sine.inOut', yoyo: true, repeat: -1 }), document.getElementById('kr-stage'));
    /* digulir keluar panggung: kamera maju lagi ke arah pendopo, hiasan terdekat melintas keluar layar */
    ScrollTrigger.create({ trigger: '#kr-stage', start: 'top top', end: 'bottom top', scrub: 0.6,
      onUpdate: function (self) { cam.s = self.progress; shoot(); } });
    /* digulir: wayang bergeser keluar ke samping (di .kr-m, terpisah dari gerak masuk di .kr-d) */
    var sc = { trigger: '#kr-stage', start: 'top top', end: 'bottom top', scrub: 0.6 };
    gsap.to('#kr-stage .wy.l .kr-m', { xPercent: -60, ease: 'none', scrollTrigger: sc });
    gsap.to('#kr-stage .wy.r .kr-m', { xPercent: 60, ease: 'none', scrollTrigger: sc });
  }

  L.intro = function () {
    heroDone = false; heroTl = null; prog.p = 0;
    cv = document.querySelector('.kr-curtain');
    drawCurtain();
    if (!CURTAIN.complete) CURTAIN.onload = drawCurtain;
    window.addEventListener('resize', drawCurtain);
    giftSwitch(); sealSwitch();
    /* olah gambar panggung selagi sampul tampil, supaya tidak tersendat saat tirai dibuka */
    gsap.utils.toArray('#kr-stage img').forEach(function (im) { if (im.decode) im.decode().catch(function () {}); });
    var rp = document.getElementById('kr-replay');
    if (rp) {
      if (!motion()) rp.hidden = true;
      else rp.addEventListener('click', function () { if (heroTl) heroTl.restart(); });
    }
    if (!motion()) return;
    /* sampul diam, hanya kilau emas pelan di belakang tulisan */
    run(function () { gsap.to('.kr-glow', { autoAlpha: 0.75, scale: 1.08, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }); });
  };

  L.open = function (done) {
    if (!motion()) return instant(done);
    run(function () {
      gsap.killTweensOf('.kr-glow'); /* kilau sampul berhenti, tidak berebut opacity dengan gerak keluar */
      gsap.set('#kr-stage .kr-title > *, #kr-stage .kr-veil, #kr-stage .kr-chev', { autoAlpha: 0 });
      gsap.timeline({ onComplete: function () { window.removeEventListener('resize', drawCurtain); done(); } })
        .to('.kr-cover-in', { autoAlpha: 0, y: -10, duration: 0.5 }, 0)
        .to('.kr-glow', { autoAlpha: 0, duration: 0.4 }, 0)
        .set('#cover', { backgroundColor: 'transparent' }, 0.45)
        .add(heroIn, 0.5)
        .to(prog, { p: 1, duration: 2.7, ease: 'none', onUpdate: drawCurtain }, 0.6)
        .set('#cover', { autoAlpha: 0 }, 3.4);
    });
  };

  L.watch = function () {
    if (!motion()) return;
    run(function () {
      heroIn();
      sway('.kr-couple .kr-sw', 2.6); sway('.kr-cdsec .kr-sw', 3); sway('.kr-events .kr-sw', 3);
      sway('.kr-story .kr-sw', 1.6, 4.4); sway('.kr-gal-sec .kr-sw', 2.6); sway('.kr-gift .kr-sw', 3); sway('.kr-end > .kr-d .kr-sw', 2.6);
      twirl('.kr-end .egun .kr-sw'); twirl('.kr-seal img');
      fall('.kr-cdsec'); fall('.kr-story'); fall('.kr-end');
      splitIn(document.querySelector('.kr-cardsec .kr-card-names'), 'chars', { stagger: 0.04 }, '.kr-card');
      /* mempelai: bingkai oval masuk dari sisi berlawanan, foto di dalamnya bergeser pelan */
      gsap.utils.toArray('.kr-person').forEach(function (f, i) {
        gsap.from(f.querySelector('.kr-oval'), { x: i % 2 ? 44 : -44, rotation: i % 2 ? 2 : -2, autoAlpha: 0, duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: f, start: 'top 82%', once: true } });
        gsap.fromTo(f.querySelector('.kr-oval-in'), { backgroundPosition: '50% 10%' }, { backgroundPosition: '50% 34%', ease: 'none',
          scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      });
      /* pendopo pemisah: tampak mendekat saat digulir */
      gsap.fromTo('.kr-scene-in', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.kr-scene', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      /* foto berdua: jatuh miring ke bingkainya */
      gsap.from('.kr-tilt-fr', { rotation: 9, y: 40, autoAlpha: 0, duration: 1.3, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.kr-tilt', start: 'top 80%', once: true } });
      /* kartu acara masuk bergantian kiri-kanan */
      gsap.utils.toArray('.kr-ev').forEach(function (a) {
        gsap.from(a, { x: a.classList.contains('r') ? 44 : -44, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: a, start: 'top 86%', once: true } });
      });
      /* garis waktu kisah tergambar dari atas ke bawah */
      gsap.utils.toArray('.kr-stories').forEach(function (o) {
        gsap.fromTo(o, { '--kr-line': 0 }, { '--kr-line': 1, ease: 'none', scrollTrigger: { trigger: o, start: 'top 75%', end: 'bottom 60%', scrub: 0.6 } });
      });
      /* momen kami: foto utama terbuka dari tengah, sisanya menyusul seperti kartu dibagikan */
      gsap.fromTo('.kr-g.g1', { clipPath: 'inset(50% 50% 50% 50% round 200px 200px 16px 16px)' }, { clipPath: 'inset(0% 0% 0% 0% round 200px 200px 16px 16px)', duration: 1.4, ease: 'expo.out', clearProps: 'clipPath',
        scrollTrigger: { trigger: '.kr-g.g1', start: 'top 85%', once: true } });
      gsap.utils.toArray('.kr-gal .kr-g').forEach(function (g, i) {
        gsap.from(g, { y: 50, rotation: i % 2 ? 4 : -4, autoAlpha: 0, duration: 0.9, delay: (i % 2) * 0.12, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 92%', once: true } });
      });
      pauseOffscreen();
      L.watchCommon();
    });
  };
  UK.layouts.keraton = L;
})(window.UK);

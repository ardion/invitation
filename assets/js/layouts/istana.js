/* =========================================================
   TAMAN ISTANA: taman istana Eropa cat air, merah anggur dan emas sampanye.
   Desain dasar dari proyek Stitch milik pengguna ("Romantic Garden Estate",
   Undangan Pernikahan Habib & Adiba). Aset: ilustrasi cat air buatan pengguna lewat
   Stitch, diperbesar dengan Real-ESRGAN (lihat assets/img/CREDITS.md).

   Momen utama: tombol ditekan -> sampul memudar, tampak dua daun pintu Prancis
   tertutup; pintu berayun terbuka (3D) memperlihatkan taman istana: dedaunan
   bergoyang, air mancur berkilau, kelopak jatuh, kupu-kupu terbang, lalu nama muncul.
   Hiasan hidup: dedaunan & bunga bergoyang dari pangkal, kupu-kupu (sayap kiri-kanan
   melipat 3D), kelopak & daun berguguran, kilau air mancur.
   ========================================================= */
(function (UK) {
  var S = UK.sg, run = S.run, motion = S.motion, instant = S.instant, splitIn = S.splitIn, namesOf = S.namesOf;
  var L = S.common();
  L.fonts = 'Great+Vibes&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=PT+Sans:wght@400;700';
  var A = 'assets/img/istana/', P = 'assets/img/delima/';

  /* bunga sampul diunduh begitu skrip ini dimuat, sebelum HTML undangan dibuat, supaya tidak muncul telat */
  new Image().src = A + 'bunga.png';
  function img(f, cls) { return '<img class="' + (cls || '') + '" src="' + A + f + '" alt="" loading="lazy">'; }
  /* hiasan bergoyang dari pangkalnya; flip = dicerminkan lewat gambar dalam, bukan pembungkus (GSAP) */
  function deco(f, cls, flip) { return '<div class="ti-d ' + cls + '" aria-hidden="true">' + img(f, flip ? 'flip' : '') + '</div>'; }
  function bflies(n) {
    var s = '';
    for (var i = 0; i < n; i++) {
      s += '<div class="ti-bf" aria-hidden="true" style="width:' + (30 + (i * 7) % 14) + 'px"><div class="ti-bf-bob"><div class="ti-bf-in">' +
        img('kupu.png', 'w l') + img('kupu.png', 'w r') + '</div></div></div>';
    }
    return s;
  }
  function petals(n) {
    var s = '<div class="ti-petals" aria-hidden="true">';
    for (var i = 0; i < n; i++) s += '<i class="' + (i % 3 ? 'p' : 'l') + '" style="left:' + ((i * 37 + 9) % 92) + '%"></i>';
    return s + '</div>';
  }
  function photo(src, label, cls) {
    return '<div class="ti-ph ' + (cls || '') + '"><div class="ti-ph-in" style="background-image:url(' + src + ')" role="img" aria-label="' + label + '"></div></div>';
  }
  /* tombol Save the date: buka Google Calendar dengan acara 3 jam mulai dari e.target */
  function calUrl(e) {
    var t = new Date(e.target), z = function (d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ''); };
    if (isNaN(t)) return '#';
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Pernikahan ' + e.names.join(' & ')) +
      '&dates=' + z(t) + '/' + z(new Date(t.getTime() + 3 * 3600e3)) + '&location=' + encodeURIComponent(e.place || '');
  }
  /* bingkai mempelai: lengkung bergelombang atas-bawah (koordinat 0..1, ikut ukuran bingkai),
     garis emas di atas foto, mawar di sisi bawah dan dedaunan samar di belakang */
  var FRAME = 'M0,.14C.12,.14 .14,.07 .26,.07C.36,.07 .4,0 .5,0C.6,0 .64,.07 .74,.07C.86,.07 .88,.14 1,.14' +
              'L1,.86C.88,.86 .86,.93 .74,.93C.64,.93 .6,1 .5,1C.4,1 .36,.93 .26,.93C.14,.93 .12,.86 0,.86Z';
  function framed(src, label) {
    return '<div class="ti-fr">' + deco('dedaunan.png', 'fol pf l') + deco('dedaunan.png', 'fol pf r', 1) +
      '<div class="ti-fr-ph" role="img" aria-label="' + label + '" style="background-image:url(' + src + ')"></div>' +
      '<svg class="ti-fr-line" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d="' + FRAME + '"/></svg>' +
      deco('bunga.png', 'flw pb l') + deco('bunga.png', 'flw pb r', 1) + '</div>';
  }
  /* pintu Prancis dari desain Stitch pengguna: daun pintu berpanel dengan lis emas */
  function door(side) {
    var r = side === 'r', g = 'tiGold' + side;
    return '<div class="ti-door ' + side + '"><svg viewBox="0 0 184 666" preserveAspectRatio="none" aria-hidden="true"><defs>' +
      '<linearGradient id="tiWood' + side + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="' + (r ? '#EAE0D1' : '#F7F2EA') + '"/><stop offset="' + (r ? '15%' : '85%') + '" stop-color="#FCF9F4"/><stop offset="100%" stop-color="' + (r ? '#F7F2EA' : '#EAE0D1') + '"/></linearGradient>' +
      '<linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#E4C992"/><stop offset="50%" stop-color="#C09A58"/><stop offset="100%" stop-color="#967439"/></linearGradient></defs>' +
      '<path d="M0 0H184V666H0Z M22 142H162V248H22Z M22 260H162V366H22Z M22 378H162V484H22Z" fill="url(#tiWood' + side + ')" fill-rule="evenodd"/>' +
      '<rect x="22" y="142" width="140" height="106" fill="rgba(255,253,249,.28)" stroke="#DFD5C5" stroke-width="2"/>' +
      '<rect x="22" y="260" width="140" height="106" fill="rgba(255,253,249,.28)" stroke="#DFD5C5" stroke-width="2"/>' +
      '<rect x="22" y="378" width="140" height="106" fill="rgba(255,253,249,.28)" stroke="#DFD5C5" stroke-width="2"/>' +
      '<line x1="92" y1="142" x2="92" y2="484" stroke="#E8DFD0" stroke-width="4"/>' +
      '<rect x="22" y="508" width="140" height="122" fill="#F4EDE2" stroke="#D8CCB9" stroke-width="2"/>' +
      '<rect x="34" y="520" width="116" height="98" fill="#FBF8F2" stroke="#E2D8C7" stroke-width="1.5"/>' +
      (r ? '<path d="M172 660V110Q172 24 0 20" fill="none" stroke="url(#' + g + ')" stroke-width="2.2"/><rect x="10" y="340" width="8" height="38" rx="4" fill="url(#' + g + ')"/>'
         : '<path d="M12 660V110Q12 24 184 20" fill="none" stroke="url(#' + g + ')" stroke-width="2.2"/><rect x="166" y="340" width="8" height="38" rx="4" fill="url(#' + g + ')"/>') +
      '</svg></div>';
  }
  /* taman istana: dipakai di bagian pembuka dan (lebih ringkas) di penutup */
  function garden(full) {
    return '<div class="ti-world" aria-hidden="true"><div class="ti-sky"></div><div class="ti-lawn"></div><div class="ti-path"></div>' +
      '<div class="ti-palace">' + img('istana.png') + '</div>' +
      (full ? deco('dedaunan.png', 'fol tl') + deco('dedaunan.png', 'fol tr', 1) + deco('dedaunan.png', 'fol ml') + deco('dedaunan.png', 'fol mr', 1) : '') +
      deco('semak.png', 'bush bl') + deco('semak.png', 'bush br', 1) +
      '<div class="ti-fountain">' + img('airmancur.png') + '<i class="ti-shimmer"></i></div>' +
      /* dua rumpun mawar besar bertemu di tengah, menutup seluruh lebar bawah (seperti desain Stitch) */
      /* rumpun pengisi di belakang, menutup pojok kiri & kanan bawah supaya tidak ada rumput yang mengintip */
      deco('bunga.png', 'flw ck l') + deco('bunga.png', 'flw ck r', 1) +
      deco('bunga.png', 'flw fl') + deco('bunga.png', 'flw fr', 1) +
      /* rumpun depan di tengah menutup batang kedua rumpun besar supaya menyatu, tidak tampak mengambang */
      deco('bunga.png', 'flw cf') + '</div>';
  }

  /* tanda kasih: tersembunyi dulu, muncul setelah tombol ditekan. Kartu rekening digeser kiri-kanan,
     satu kartu penuh per layar (tanpa potongan kartu sebelah), titik di bawah menunjukkan posisi.
     Kelas rek / rek-no / copy dipakai tombol salin bersama di invitation.js. */
  function gift(c) {
    var banks = (c.e.banks || [c.e.bank]).filter(Boolean);
    var cards = banks.map(function (b) {
      /* b.logo = kode bank (mis. 'bca') -> assets/img/bank/<kode>.svg; tanpa logo, nama bank ditulis */
      var head = b.logo ? '<img class="ti-rek-logo" src="assets/img/bank/' + b.logo + '.svg" alt="' + UK.esc(b.name) + '">' : '<p class="ti-rek-bank">' + UK.esc(b.name) + '</p>';
      return '<div class="rek ti-rek">' + head + '<b class="rek-no">' + b.no + '</b>' +
        '<p class="ti-rek-own">a.n. ' + UK.esc(b.owner) + (c.e.real ? '' : ' (contoh)') + '</p>' +
        '<button class="ti-btn sm copy" type="button">' + UK.icon('copy', 16) + '<span>Salin nomor</span></button></div>';
    }).join('');
    var dots = banks.length > 1 ? '<div class="ti-dots" role="group" aria-label="Pilih rekening">' + banks.map(function (b, i) {
      return '<button type="button" data-i="' + i + '" aria-label="Rekening ' + UK.esc(b.owner) + '"' + (i ? '' : ' aria-current="true"') + '><i></i></button>';
    }).join('') + '</div>' : '';
    return '<div class="ti-gift-wrap" data-rv><button class="ti-btn" id="ti-gift-btn" type="button" aria-expanded="false" aria-controls="ti-gift-box">' +
      UK.icon('gift', 18) + 'Kirim tanda kasih</button>' +
      '<div class="ti-gift-box" id="ti-gift-box" hidden><div class="ti-track">' + cards + '</div>' + dots + '</div></div>';
  }
  function giftSwitch() {
    var btn = document.getElementById('ti-gift-btn'), box = document.getElementById('ti-gift-box');
    if (!btn || !box) return;
    var track = box.querySelector('.ti-track'), dots = box.querySelectorAll('.ti-dots button');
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

  L.html = function (c) {
    var e = c.e, pair = e.people.length > 1;
    var people = e.people.map(function (p, i) {
      return '<figure class="ti-person">' + framed(P + (i ? 'wanita.jpg' : 'pria.jpg'), pair ? (i ? 'Foto mempelai wanita' : 'Foto mempelai pria') : 'Foto') +
        '<figcaption data-rv><h3>' + UK.esc(p.n) + '</h3><p>' + UK.esc(p.d) + '</p></figcaption></figure>';
    }).join(pair ? '<p class="ti-amp" aria-hidden="true">&amp;</p>' : '');
    var evs = e.events.map(function (v) {
      return '<article class="ti-ev" data-rv><h3>' + v.n + '</h3><p class="ti-ev-d">' + e.long + '</p><p class="ti-ev-t">Pukul ' + v.t + '</p>' +
        '<p class="ti-ev-p">' + UK.esc(e.place) + '</p><a class="ti-btn sm" href="' + c.mapUrl + '" target="_blank" rel="noopener">' + UK.icon('map', 16) + 'Lihat lokasi</a></article>';
    }).join('');
    var gal = '';
    for (var i = 1; i <= 5; i++) gal += '<figure class="ti-g g' + i + '" style="background-image:url(' + P + 'momen-' + i + '.jpg)"></figure>';

    return '' +
      /* sampul sesuai desain Stitch: foto selebar layar memudar ke gading, nama satu baris, Dear + tamu, rangkaian bunga di bawah */
      '<div class="sg-cover ti-cover" id="cover"><div class="ti-cover-bg"></div>' +
        '<div class="ti-cover-ph"><div class="ti-cover-ph-in" role="img" aria-label="Foto berdua" style="background-image:url(' + P + 'berdua.jpg)"></div></div>' +
        '<div class="ti-cover-in">' +
          '<p class="ti-pre">The Wedding of</p>' +
          '<h1 class="ti-cnames">' + namesOf(e, ' <span>&amp;</span> ') + '</h1>' +
          '<div class="ti-to"><div class="sg-to">Dear</div><div class="sg-guest" id="guest-name">' + c.guest + '</div></div>' +
          '<button class="ti-btn" id="open-btn" type="button">' + UK.icon('mail', 18) + 'Buka Undangan</button>' +
        '</div>' +
        /* rumpun mawar diam di kaki sampul (tanpa gerak), susunan sama dengan taman */
        ('<div class="ti-cover-fl" aria-hidden="true">' + deco('bunga.png', 'flw ck l') + deco('bunga.png', 'flw ck r', 1) +
          deco('bunga.png', 'flw fl') + deco('bunga.png', 'flw fr', 1) + deco('bunga.png', 'flw cf') + '</div>')
          .replace(/ loading="lazy"/g, ' fetchpriority="high"') +
        /* pintu Prancis: tampil saat tombol ditekan, lalu berayun terbuka */
        '<div class="ti-doors" aria-hidden="true">' + door('l') + door('r') + '</div>' +
      '</div>' +

      '<main class="sg ti" id="inv"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="tiFrame" clipPathUnits="objectBoundingBox"><path d="' + FRAME + '"/></clipPath></svg>' +
        /* 1. pembuka: taman istana + nama */
        '<section class="ti-hero">' + garden(true) + petals(10) + bflies(3) +
          /* kabut gading di belakang nama: pekat di tengah, memudar ke luar, latar di baliknya diburamkan;
             muncul setelah taman bergerak beberapa detik */
          '<div class="ti-veil" aria-hidden="true"></div>' +
            '<div class="ti-names-card"><p class="ti-pre">The Wedding of</p><h2 class="ti-names">' + namesOf(e, ' <span>&amp;</span> ') + '</h2>' +
            '<p class="ti-date">' + e.date + '</p>' +
            '<a class="ti-btn sm ti-save" href="' + calUrl(e) + '" target="_blank" rel="noopener">' + UK.icon('calendar', 16) + 'Save the date</a></div>' +
        '</section>' +
        /* 2. ayat: merah anggur, kartu lengkung */
        '<section class="ti-dark ti-quote">' + deco('dedaunan.png', 'fol qtl') + deco('dedaunan.png', 'fol qbr', 1) +
          '<div class="ti-arch-card" data-rv><p class="ti-verse">' + c.q.text + '</p>' + (c.q.src ? '<p class="ti-src">' + c.q.src + '</p>' : '') + '</div></section>' +
        /* 3. mempelai */
        '<section class="ti-sec ti-couple">' + bflies(2) + '<h2 class="ti-h" data-rv>' + (pair ? 'Mempelai' : 'Yang berbahagia') + '</h2>' +
          '<p class="ti-lead" data-rv>' + c.t.greet + '. Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i ' + e.intro + '</p>' + people + '</section>' +
        /* 4. hitung mundur */
        '<section class="ti-dark ti-cdsec">' + petals(8) + '<h2 class="ti-h light" data-rv>Save the date</h2><p class="ti-cd-date" data-rv>' + e.long + '</p>' +
          '<div class="ti-cd" data-rv>' + c.parts.countdown + '</div></section>' +
        /* 5. acara */
        '<section class="ti-sec ti-events">' + deco('dedaunan.png', 'fol etr', 1) + deco('dedaunan.png', 'fol ebl') +
          '<h2 class="ti-h" data-rv>Waktu &amp; tempat</h2>' + evs + '</section>' +
        /* 6. kisah kami */
        (e.story ? '<section class="ti-sec alt ti-story">' + deco('dedaunan.png', 'fol stl') + '<h2 class="ti-h" data-rv>' + S.TITLES.story + '</h2>' +
          S.story(c, 'ti', function (x, i) { return '<div class="ti-st-ph" style="background-image:url(' + P + 'kisah-' + (i + 1) + '.jpg)"></div>'; }) + '</section>' : '') +
        /* 7. momen kami */
        '<section class="ti-dark ti-gal-sec">' + bflies(2) + '<h2 class="ti-h light" data-rv>' + S.TITLES.moments + '</h2><div class="ti-gal">' + gal + '</div></section>' +
        /* 8. tanda kasih (tanpa rekening di sheet, bagian ini dilewati) */
        ((e.banks || [e.bank]).filter(Boolean).length ? '<section class="ti-sec ti-gift"><h2 class="ti-h" data-rv>Tanda kasih</h2>' +
          '<p class="ti-lead" data-rv>Doa restu Anda adalah hadiah terbaik. Bila ingin berbagi tanda kasih, dapat melalui:</p>' + gift(c) + '</section>' : '') +
        '<section class="ti-sec alt"><h2 class="ti-h" data-rv>Ucapan &amp; doa</h2><div data-rv>' + c.parts.rsvp + '</div></section>' +
        /* penutup: taman istana lagi, lebih tenang */
        '<footer class="ti-end">' + garden(false) + petals(8) + bflies(2) +
          '<div class="ti-end-in"><p class="ti-lead" data-rv>Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.</p>' +
          '<p class="ti-pre" data-rv>Kami yang berbahagia,</p><h2 class="ti-names sm" data-rv>' + namesOf(e, ' <span>&amp;</span> ') + '</h2></div>' +
          '<small class="sg-credit">Dibuat dengan ' + UK.config.brand + '</small></footer>' +
      '</main>';
  };

  /* ---------- gerak ---------- */
  var R = function (a, b) { return gsap.utils.random(a, b); };

  /* kupu-kupu: kepak di sayap (.w), naik-turun di .ti-bf-bob, jalur di pembungkus .ti-bf.
     zones: area kosong [x0, x1, y0, y1] (pecahan ukuran bagian) supaya tidak melintas di atas teks */
  function flutter(scope, zones) {
    gsap.utils.toArray(scope + ' > .ti-bf').forEach(function (bf, k) {
      var z = zones[k % zones.length], box = bf.parentNode, W = box.offsetWidth, H = box.offsetHeight;
      var o = { duration: 0.14 + (k % 3) * 0.03, ease: 'sine.inOut', yoyo: true, repeat: -1 };
      gsap.fromTo(bf.querySelector('.w.l'), { rotationY: 0 }, Object.assign({ rotationY: 72 }, o));
      gsap.fromTo(bf.querySelector('.w.r'), { rotationY: 0 }, Object.assign({ rotationY: -72 }, o));
      gsap.to(bf.querySelector('.ti-bf-bob'), { y: 9, duration: 0.9 + k * 0.15, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      var pts = [];
      for (var i = 0; i < 6; i++) pts.push([R(z[0], z[1]) * W, R(z[2], z[3]) * H]);
      pts.push(pts[0]);
      var tl = gsap.timeline({ repeat: -1, delay: k * 0.7 });
      gsap.set(bf, { x: pts[0][0], y: pts[0][1] });
      for (var j = 1; j < pts.length; j++) {
        var a = pts[j - 1], b = pts[j], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 90;
        tl.to(bf, { rotation: ang, duration: 0.45, ease: 'sine.inOut' }).to(bf, { x: b[0], y: b[1], duration: R(1.8, 3), ease: 'sine.inOut' }, '<');
      }
    });
  }
  /* dedaunan, semak, bunga: bergoyang dari pangkal; durasi berbeda supaya tidak serempak */
  function sway(sel, deg) {
    gsap.utils.toArray(sel).forEach(function (f, i) {
      gsap.to(f, { rotation: (i % 2 ? deg : -deg), duration: 3 + (i % 4) * 0.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });
  }
  function fall(scope) {
    gsap.utils.toArray(scope + ' .ti-petals i').forEach(function (pt) {
      var box = pt.parentNode, d = R(8, 13);
      gsap.timeline({ repeat: -1, delay: -R(0, d), repeatRefresh: true })
        .fromTo(pt, { y: -20, x: 0, rotation: 'random(0, 360)', rotationX: 0, autoAlpha: 0 },
          { y: function () { return box.offsetHeight + 20; }, x: 'random(-50, 50)', rotation: '+=random(120, 300)', rotationX: 'random(360, 720)', duration: d, ease: 'none' }, 0)
        .to(pt, { autoAlpha: 0.9, duration: 1 }, 0)
        .to(pt, { autoAlpha: 0, duration: 1 }, d - 1);
    });
  }
  /* taman bergerak terus: dedaunan, semak, bunga, kilau air */
  function gardenLife(scope) {
    sway(scope + ' .ti-d.fol', 4); sway(scope + ' .ti-d.bush', 2.2); sway(scope + ' .ti-d.flw', 3);
    gsap.to(scope + ' .ti-shimmer', { autoAlpha: 0.75, y: -4, scaleY: 1.06, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  /* taman pembuka hidup satu kali, mulai saat pintu terbuka (bukan setelah sampul hilang) */
  var heroDone = false;
  /* split tanpa mask: mask SplitText memotong lengkung & ekor huruf Great Vibes */
  function namesIn() {
    var el = document.querySelector('.ti-names');
    if (!el || !window.SplitText) return gsap.timeline();
    var sp = SplitText.create(el, { type: 'chars' });
    return gsap.from(sp.chars, { y: 18, autoAlpha: 0, filter: 'blur(6px)', duration: 0.9, stagger: 0.05, ease: 'power3.out', clearProps: 'filter' });
  }
  function heroIn() {
    if (heroDone) return;
    heroDone = true;
    gardenLife('.ti-hero'); fall('.ti-hero');
    /* kupu-kupu berkeliaran di atas rumpun mawar kiri & kanan */
    flutter('.ti-hero', [[0.04, 0.46, 0.8, 0.93], [0.54, 0.96, 0.8, 0.93], [0.2, 0.8, 0.83, 0.94]]);
    /* taman bergerak dulu tanpa nama; setelah ~3 detik kabut gading muncul, lalu nama di atasnya */
    gsap.set('.ti-veil, .ti-names-card', { autoAlpha: 0 });
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .fromTo('.ti-hero .ti-world', { scale: 1 }, { scale: 1.05, y: -6, duration: 3.2, ease: 'power2.inOut' }, 0)
      .to('.ti-veil', { autoAlpha: 1, duration: 1.4, ease: 'sine.inOut' }, 3)
      .set('.ti-names-card', { autoAlpha: 1 }, 3.7)
      .from('.ti-names-card .ti-pre', { y: 12, autoAlpha: 0, duration: 0.8 }, 3.7)
      .add(namesIn(), 3.9)
      .from('.ti-names-card .ti-date, .ti-save', { y: 12, autoAlpha: 0, duration: 0.8, stagger: 0.15 }, 4.5);
  }

  /* sampul sengaja diam (sesuai desain Stitch): gerak baru mulai saat pintu dibuka */
  L.intro = function () {
    heroDone = false;
    giftSwitch();
  };

  L.open = function (done) {
    if (!motion()) return instant(done);
    run(function () {
      /* nama & kabut disembunyikan sejak awal: kalau tidak, nama sempat terlihat lewat kaca pintu saat latar sampul memudar */
      gsap.set('.ti-veil, .ti-names-card', { autoAlpha: 0 });
      gsap.set('.ti-doors', { visibility: 'visible' });
      gsap.timeline({ onComplete: done })
        /* pintu tertutup muncul di atas sampul, lalu latar sampul memudar: taman tampak di balik pintu */
        .fromTo('.ti-doors', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0)
        .to('.ti-cover-in, .ti-cover-ph, .ti-cover-fl', { autoAlpha: 0, duration: 0.5 }, 0.2)
        .to('.ti-cover-bg', { autoAlpha: 0, duration: 0.4 }, 0.7)
        .add(heroIn, 0.9)
        .to('.ti-door.l', { rotationY: -104, duration: 2, ease: 'power3.inOut' }, 1)
        .to('.ti-door.r', { rotationY: 104, duration: 2, ease: 'power3.inOut' }, 1)
        .to('.ti-doors', { autoAlpha: 0, duration: 0.6 }, 2.7)
        .set('#cover', { autoAlpha: 0 }, 3.3);
    });
  };

  L.watch = function () {
    if (!motion()) return;
    run(function () {
      heroIn();
      sway('.ti-quote .ti-d.fol', 3.5); sway('.ti-story .ti-d.fol', 3.5); sway('.ti-events .ti-d.fol', 3.5);
      gardenLife('.ti-end'); fall('.ti-cdsec'); fall('.ti-end');
      flutter('.ti-couple', [[0.04, 0.22, 0.02, 0.1], [0.78, 0.96, 0.02, 0.1]]);
      flutter('.ti-gal-sec', [[0.04, 0.22, 0.01, 0.07], [0.78, 0.96, 0.01, 0.07]]);
      flutter('.ti-end', [[0.04, 0.46, 0.8, 0.92], [0.54, 0.96, 0.8, 0.92]]);
      splitIn(document.querySelector('.ti-verse'), 'lines', { duration: 1, stagger: 0.12 }, '.ti-verse');
      /* gerak foto khas template ini (bukan tirai naik seperti template lain) */
      /* mempelai: garis emas tergambar mengelilingi bingkai, foto muncul pelan, lalu bunga mekar dari balik bingkai */
      gsap.utils.toArray('.ti-fr').forEach(function (f) {
        var tl = gsap.timeline({ scrollTrigger: { trigger: f, start: 'top 80%', once: true } });
        if (window.DrawSVGPlugin) tl.fromTo(f.querySelector('.ti-fr-line path'), { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 1.4, ease: 'power2.inOut' }, 0);
        tl.from(f.querySelector('.ti-fr-ph'), { autoAlpha: 0, scale: 1.06, duration: 1.4, ease: 'power2.out' }, 0.3)
          .from(f.querySelectorAll('.ti-d.fol'), { autoAlpha: 0, scale: 0.7, duration: 1.2, ease: 'power2.out' }, 0.5)
          .from(f.querySelectorAll('.ti-d.flw'), { autoAlpha: 0, scale: 0.4, duration: 1.1, ease: 'back.out(1.6)', stagger: 0.15 }, 0.8);
      });
      sway('.ti-fr .ti-d.flw', 3); sway('.ti-fr .ti-d.fol', 2.5);
      /* kisah kami: foto membalik seperti halaman album, bergantian dari kiri dan kanan */
      gsap.utils.toArray('.ti-st-ph').forEach(function (a, i) {
        gsap.from(a, { rotationY: i % 2 ? -75 : 75, transformOrigin: i % 2 ? '100% 50%' : '0% 50%', autoAlpha: 0, duration: 1.4, delay: 0.2, ease: 'power3.out',
          /* mulai sedikit setelah kartunya muncul (kartu tampil di 'top 90%') */
          scrollTrigger: { trigger: a, start: 'top 72%', once: true } });
      });
      /* momen kami: tiap foto terbuka dari titik tengahnya, lalu bergeser sangat pelan saat digulir */
      gsap.utils.toArray('.ti-g').forEach(function (g, i) {
        gsap.fromTo(g, { clipPath: 'inset(50% 50% 50% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.out', delay: (i % 2) * 0.15, clearProps: 'clipPath',
          scrollTrigger: { trigger: g, start: 'top 90%', once: true } });
        gsap.fromTo(g, { backgroundPosition: '50% 18%' }, { backgroundPosition: '50% 42%', ease: 'none',
          scrollTrigger: { trigger: g, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      L.watchCommon();
    });
  };
  UK.layouts.istana = L;
})(window.UK);

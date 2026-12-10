/* =========================================================
   GALERI CERMIN: kamera menyusuri ruang istana Prancis abad ke-18.
   Aset (domain publik, lihat assets/img/CREDITS.md): ukiran dinding berpanel & dinding sofa
   dari Desseins de Lambris (Cooper Hewitt) diwarnai tinta emas, bingkai Premier Livre de Cadres,
   lampu gantung Cooper Hewitt, mawar Redouté.

   Konsep: satu ruang diam, kameranya yang bergerak. Tiap geseran = satu pemberhentian:
   cermin (nama) -> foto di panel kiri -> foto di panel kanan -> doa di cermin ->
   kamera menembus cermin ke foto berdua -> wajah mempelai wanita -> mempelai pria ->
   dinding sofa (tanggal, tempat, hitung mundur).
   Momen pembuka: dua daun kain tirai lilac tersibak, ruang terang dari cermin.
   Hiasan hidup: lampu gantung berayun dengan nyala lilin berkedip,
   kelopak berguguran, mawar Redouté bergoyang di sudut bagian.
   ========================================================= */
(function (UK) {
  var S = UK.sg, run = S.run, motion = S.motion, instant = S.instant, namesOf = S.namesOf;
  var L = S.common();
  L.fonts = 'Pinyon+Script&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400';
  var A = 'assets/img/galeri/', P = 'assets/img/delima/';
  var WALL = 2000 / 1522, SOFA = 1281 / 1800;

  new Image().src = A + 'dinding.jpg';
  function plant(f, cls, flip) { return '<div class="gc-pl ' + cls + '" aria-hidden="true"><img class="' + (flip ? 'flip' : '') + '" src="' + A + f + '.png" alt="" loading="lazy"></div>'; }
  /* bagian gelap: rangkaian mawar & hortensia biru menjuntai dari dua sudut atas */
  function corners() {
    return plant('hortensia-biru', 'cr h l') + plant('mawar', 'cr m l') + plant('hortensia-biru', 'cr h r', 1) + plant('mawar', 'cr m r', 1);
  }
  function petals(n) {
    var s = '<div class="gc-petals" aria-hidden="true">';
    for (var i = 0; i < n; i++) s += '<i style="left:' + ((i * 37 + 11) % 92) + '%"></i>';
    return s + '</div>';
  }
  /* sampul: satu lampu gantung kristal (Cooper Hewitt) berayun pelan di tengah atas, lilinnya menyala saat dibuka */
  function hang() {
    return '<div class="gc-pl lampu"><i class="gc-halo"><b></b></i><img src="' + A + 'lampu.png" alt=""><i class="gc-glow"><b></b></i></div>';
  }
  function garden() {
    var s = '';
    /* baris belakang: hortensia & daun keladi, lalu guci emas, lalu baris depan keladi */
    s += plant('hortensia-biru', 'g hb1') + plant('hortensia-pink', 'g hp1', 1) + plant('hortensia-pink', 'g hp2') + plant('hortensia-biru', 'g hb2', 1);
    for (var i = 1; i <= 5; i++) s += plant('keladi', 'g k' + i, i % 2);
    s += '<div class="gc-urn l"><img src="' + A + 'guci.png" alt="" loading="lazy"></div><div class="gc-urn r"><img class="flip" src="' + A + 'guci.png" alt="" loading="lazy"></div>';
    s += plant('hortensia-pink', 'g hp3') + plant('hortensia-biru', 'g hb3', 1);
    for (var j = 6; j <= 9; j++) s += plant('keladi', 'g k' + j, j % 2);
    return s;
  }
  /* kupu-kupu terbang: gambar tampak atas dibelah kiri-kanan, sayap dilipat 3D dari garis badan.
     kupu-kupu hinggap: satu gambar, sayap membuka-menutup pelan */
  function bfly(n, cls) {
    var src = A + 'kupu-' + n + '.png';
    if (/fly/.test(cls)) return '<div class="gc-bf k-' + n + ' ' + cls + '"><div class="gc-bf-bob"><div class="gc-bf-in"><img class="w l" src="' + src + '" alt="" loading="lazy"><img class="w r" src="' + src + '" alt="" loading="lazy"></div></div></div>';
    return '<div class="gc-bf ' + cls + '"><img src="' + src + '" alt="" loading="lazy"></div>';
  }
  function framed(src, label) {
    return '<div class="gc-fr"><div class="gc-fr-ph" role="img" aria-label="' + label + '" style="background-image:url(' + src + ')"></div><img class="gc-fr-img" src="' + A + 'bingkai.png?v=2" alt="" loading="lazy"></div>';
  }

  /* pemberhentian kamera. layer: wall | photo | sofa. (fx, fy) titik gambar, z perbesaran, (sx, sy) letak titik itu di layar */
  var STOPS = [];

  L.html = function (c) {
    var e = c.e, pair = e.people.length > 1, nm = namesOf(e, ' <span>&amp;</span> ');
    var who = function (p, i) {
      return '<div class="gc-card gc-who"><p class="gc-k">' + (pair ? (i ? 'Mempelai wanita' : 'Mempelai pria') : 'Yang berbahagia') + '</p><h3>' + UK.esc(p.n) + '</h3><p class="gc-par">' + UK.esc(p.d) + '</p></div>';
    };
    STOPS = [
      { l: 'wall', fx: 0.168, fy: 0.5, z: 1.3, sx: 0.5, sy: 0.56, html: '<p class="gc-cap">Di setiap bingkai, satu cerita</p>' },
      { l: 'wall', fx: 0.841, fy: 0.42, z: 1.3, sx: 0.5, sy: 0.54, html: '<p class="gc-cap">dan setiap cerita membawa kami pulang</p>' },
      { l: 'wall', fx: 0.492, fy: 0.49, z: 1.55, sx: 0.5, sy: 0.5, html:
        '<div class="gc-verse-box"><p class="gc-verse">' + c.q.text + '</p>' + (c.q.src ? '<p class="gc-src">' + c.q.src + '</p>' : '') + '</div>' },
      { l: 'photo', fx: 0.45, fy: 0.5, z: 1, sx: 0.5, sy: 0.5, html:
        '<div class="gc-card gc-pair"><p class="gc-k">Dengan memohon rahmat Allah SWT, kami mengundang Bapak/Ibu/Saudara/i ' + e.intro + '</p></div>' }
    ];
    /* wajah mempelai di foto berdua.jpg: wanita di kanan, pria di kiri */
    if (pair) {
      STOPS.push({ l: 'photo', fx: 0.565, fy: 0.39, z: 1.7, sx: 0.5, sy: 0.32, html: who(e.people[1], 1) });
      STOPS.push({ l: 'photo', fx: 0.335, fy: 0.35, z: 1.7, sx: 0.5, sy: 0.32, html: who(e.people[0], 0) });
    } else {
      STOPS.push({ l: 'photo', fx: 0.45, fy: 0.37, z: 1.5, sx: 0.5, sy: 0.32, html: who(e.people[0], 0) });
    }
    STOPS.push({ l: 'sofa', fx: 0.5, fy: 0.5, z: 1, sx: 0.5, sy: 0.5, html:
      '<div class="gc-glass-txt"><p class="gc-k">Hari bahagia kami</p><p class="gc-long">' + e.long + '</p>' +
      '<div class="gc-cd">' + c.parts.countdown + '</div>' + (e.split ? '' : '<p class="gc-place">' + UK.esc(e.place) + '</p>' +
      '<a class="gc-btn sm" href="' + c.mapUrl + '" target="_blank" rel="noopener">' + UK.icon('map', 16) + 'Lihat lokasi</a>') + '</div>' });

    var stops = STOPS.map(function (s, i) { return '<div class="gc-stop s' + i + ' on-' + s.l + '">' + s.html + '</div>'; }).join('');
    var evs = e.events.map(function (v, i) {
      return '<article class="gc-ev" data-rv><span class="gc-ev-no">' + (i + 1) + '</span><div><h3>' + v.n + '</h3><p>' + e.long + ', pukul ' + v.t + '</p>' + UK.sg.where(e, v) + '</div></article>';
    }).join('');
    var gal = '';
    for (var i = 2; i <= 6; i++) gal += '<figure class="gc-g g' + i + '" style="background-image:url(' + P + 'momen-' + i + '.jpg)"></figure>';

    return '' +
      /* sampul berlapis (kesan 3D): dinding galeri di belakang, lampu gantung, kartu kaca di tengah,
         taman keladi + hortensia + guci emas di depan, kupu-kupu. Tiap lapis bergeser dengan kedalaman berbeda. */
      ('<div class="sg-cover gc-cover" id="cover"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="gcCloud" clipPathUnits="objectBoundingBox">' +
        '<path d="M.08,.05C.2,-.01 .36,.04 .5,.025C.64,.01 .8,-.01 .91,.05C1,.11 .975,.3 .985,.46C.995,.62 1.01,.8 .94,.91C.86,1 .66,.97 .5,.98C.34,.99 .15,1.005 .07,.93C0,.85 .03,.66 .02,.5C.01,.33 -.01,.12 .08,.05Z"/></clipPath></svg>' +
        '<div class="gc-dp gc-cv-wall" data-d="1" aria-hidden="true"><div class="gc-cv-world"><img src="' + A + 'dinding.jpg" alt="">' +
          '<div class="gc-slot a" style="background-image:url(' + P + 'momen-1.jpg)"></div><div class="gc-slot b" style="background-image:url(' + P + 'berdua-2.jpg)"></div></div></div>' +
        '<div class="gc-dp gc-cv-hang" data-d="3" aria-hidden="true">' + hang() + '</div>' +
        '<div class="gc-dp gc-cv-mid" data-d="2"><div class="gc-cloud">' +
          '<p class="gc-the">The</p><p class="gc-wed">Wedding</p><p class="gc-the">of</p>' +
          '<h2 class="gc-cnames">' + nm + '</h2>' +
          '<p class="gc-cdate">' + e.date + '</p>' +
          '<div class="gc-to"><div class="sg-to">Kepada Yth.</div><div class="sg-guest" id="guest-name">' + c.guest + '</div></div>' +
        '</div>' + plant('mawar', 'cv-rose') + '</div>' +
        '<div class="gc-dp gc-cv-garden" data-d="5" aria-hidden="true">' + garden() + '</div>' +
        '<div class="gc-cv-bf" aria-hidden="true">' + bfly('putih', 'rest l') + bfly('emas', 'rest r') + '</div>' +
        /* tidak ada tombol "buka" di kartu: menggeser layar (atau mengetuk petunjuk ini) membuka undangan */
        '<button class="gc-swipe" id="open-btn" type="button" aria-label="Buka undangan"><i aria-hidden="true"></i>Geser ke atas</button>' +
      '</div>').replace(/ loading="lazy"/g, ' fetchpriority="high"') +

      /* kawanan kupu-kupu: satu lapisan tetap di atas layar, ikut dari sampul sampai penutup */
      (motion() ? '<div class="gc-flock" aria-hidden="true">' + bfly('morpho', 'fly') + bfly('putih', 'fly s') + bfly('emas', 'fly') + '</div>' : '') +
      '<main class="sg gc' + (motion() ? '' : ' still') + '" id="inv">' +
        /* panggung kamera: dinding galeri -> foto berdua -> dinding sofa */
        '<section class="gc-stage" style="--n:' + STOPS.length + '"><div class="gc-pin">' +
          '<div class="gc-layer gc-wall"><div class="gc-world">' +
            '<img class="gc-bg" src="' + A + 'dinding.jpg" alt="Dinding berpanel bergaya istana Prancis dengan cermin di tengah" fetchpriority="high">' +
            '<div class="gc-slot a" role="img" aria-label="Foto momen" style="background-image:url(' + P + 'momen-1.jpg)"><i class="gc-glass" aria-hidden="true"><b></b></i></div>' +
            '<div class="gc-slot b" role="img" aria-label="Foto momen" style="background-image:url(' + P + 'berdua-2.jpg)"><i class="gc-glass" aria-hidden="true"><b></b></i></div>' +
            '<i class="gc-shine" aria-hidden="true"><b></b></i>' +
          '</div></div>' +
          '<div class="gc-layer gc-photo"><div class="gc-photo-in" role="img" aria-label="Foto berdua" style="background-image:url(' + P + 'berdua.jpg)"></div></div>' +
          '<div class="gc-layer gc-sofa"><div class="gc-world">' +
            '<img class="gc-bg" src="' + A + 'sofa.jpg" alt="Dinding berpanel dengan cermin tinggi dan sofa" loading="lazy"></div></div>' +
          petals(7) +
          '<div class="gc-stops">' + stops + '</div>' +
        '</div></section>' +
        /* kisah kami: biru tinta, garis waktu */
        (e.story ? '<section class="gc-sec dusk gc-story">' + corners() + petals(5) + '<h2 class="gc-h" data-rv>' + S.TITLES.story + '</h2>' +
          S.story(c, 'gc', function (x, i) { return '<div class="gc-st-ph" style="background-image:url(' + P + 'kisah-' + (i + 1) + '.jpg)"></div>'; }) + '</section>' : '') +
        /* acara: gading, daftar bernomor + mawar di sudut */
        '<section class="gc-sec ivory gc-events">' + plant('mawar', 'rose bl') + plant('mawar', 'rose br', 1) +
          '<h2 class="gc-h" data-rv>Waktu &amp; tempat</h2><div class="gc-evs">' + evs + '</div>' +
          (e.split ? '' : '<p class="gc-place2" data-rv>' + UK.esc(e.place) + '</p>' +
          '<a class="gc-btn" data-rv href="' + c.mapUrl + '" target="_blank" rel="noopener">' + UK.icon('map', 18) + 'Buka Google Maps</a>') + '</section>' +
        /* momen kami: satu foto besar berbingkai ukir, sisanya kisi */
        '<section class="gc-sec dusk gc-gal-sec">' + petals(6) + '<h2 class="gc-h" data-rv>' + S.TITLES.moments + '</h2>' +
          '<div class="gc-gal-main" data-rv>' + framed(P + 'momen-1.jpg', 'Momen utama') + '</div><div class="gc-gal">' + gal + '</div></section>' +
        ((e.banks || [e.bank]).filter(Boolean).length ? '<section class="gc-sec lilac gc-gift"><h2 class="gc-h" data-rv>Tanda kasih</h2>' +
          '<p class="gc-lead" data-rv>Doa restu Anda adalah hadiah terbaik. Bila ingin berbagi tanda kasih, dapat melalui:</p><div class="gc-rek" data-rv>' + c.parts.gift + '</div></section>' : '') +
        '<section class="gc-sec ivory gc-rsvp">' + plant('mawar', 'rose br sm', 1) + '<h2 class="gc-h" data-rv>Ucapan &amp; doa</h2><div data-rv>' + c.parts.rsvp + '</div></section>' +
        '<footer class="gc-end">' + corners() + petals(7) + plant('mawar', 'rose bl') + plant('mawar', 'rose br', 1) +
          '<div class="gc-end-in"><p class="gc-lead" data-rv>Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.</p>' +
          '<p class="gc-pre" data-rv>Kami yang berbahagia</p><h2 class="gc-names sm" data-rv>' + nm + '</h2></div>' +
          '<small class="sg-credit">Dibuat dengan ' + UK.config.brand + '</small></footer>' +
      '</main>';
  };

  /* ---------- gerak ---------- */
  var R = function (a, b) { return gsap.utils.random(a, b); };
  function pinBox() { var p = document.querySelector('.gc-pin'); return { W: p.clientWidth, H: p.clientHeight }; }

  /* posisi kamera di lapisan dinding / sofa: tinggi gambar = tinggi layar dikali z, tidak pernah memperlihatkan tepi */
  function camAt(s) {
    var b = pinBox(), ratio = s.l === 'sofa' ? SOFA : WALL;
    var ih = b.H, iw = ih * ratio;
    if (iw < b.W) { iw = b.W; ih = iw / ratio; }
    var x = s.sx * b.W - s.fx * iw * s.z, y = s.sy * b.H - s.fy * ih * s.z;
    return { x: gsap.utils.clamp(b.W - iw * s.z, 0, x), y: gsap.utils.clamp(b.H - ih * s.z, 0, y), scale: s.z };
  }
  /* foto berdua: zoom ke titik wajah; foto memenuhi layar (cover) lalu diperbesar dari titik itu */
  function photoAt(s) {
    var b = pinBox(), ratio = 799 / 1200, iw = Math.max(b.W, b.H * ratio), ih = iw / ratio;
    var x = s.sx * b.W - s.fx * iw * s.z, y = s.sy * b.H - s.fy * ih * s.z;
    return { width: iw, height: ih, x: gsap.utils.clamp(b.W - iw * s.z, 0, x), y: gsap.utils.clamp(b.H - ih * s.z, 0, y), scale: s.z };
  }
  function firstOf(layer) { for (var i = 0; i < STOPS.length; i++) if (STOPS[i].l === layer) return STOPS[i]; return null; }

  function sway(scope) {
    gsap.utils.toArray(scope + ' .gc-pl').forEach(function (p, i) {
      var top = p.parentNode.classList.contains('gc-wis');
      gsap.fromTo(p, { rotation: top ? (i % 2 ? 2.5 : -2) : (i % 2 ? -1.5 : 1.5) },
        { rotation: top ? (i % 2 ? -2.5 : 3) : (i % 2 ? 2 : -2), duration: 3 + (i % 3) * 0.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });
  }
  function fall(scope) {
    gsap.utils.toArray(scope + ' .gc-petals i').forEach(function (pt) {
      var box = pt.parentNode, d = R(9, 14);
      gsap.timeline({ repeat: -1, delay: -R(0, d), repeatRefresh: true })
        .fromTo(pt, { y: -20, x: 0, rotation: 'random(0, 360)', rotationX: 0, autoAlpha: 0 },
          { y: function () { return box.offsetHeight + 20; }, x: 'random(-60, 60)', rotation: '+=random(120, 280)', rotationX: 'random(360, 720)', duration: d, ease: 'none' }, 0)
        .to(pt, { autoAlpha: 0.9, duration: 1 }, 0)
        .to(pt, { autoAlpha: 0, duration: 1 }, d - 1);
    });
  }

  var ready = false;
  function stageIn() {
    if (ready) return;
    ready = true;
    gsap.set('.gc-wall .gc-world', Object.assign({ transformOrigin: '0 0' }, camAt(STOPS[0])));
    gsap.set('.gc-sofa .gc-world', Object.assign({ transformOrigin: '0 0' }, camAt(firstOf('sofa'))));
    gsap.set('.gc-photo-in', Object.assign({ transformOrigin: '0 0' }, photoAt(firstOf('photo'))));
    gsap.set('.gc-photo, .gc-sofa', { autoAlpha: 0 });
    gsap.set('.gc-stop', { autoAlpha: 0 });
    sway('.gc-stage'); fall('.gc-stage');
    /* kilau pelan menyapu kaca cermin */
    /* pita cahaya bergerak di dalam kaca (pembungkus tetap & memotong), keluar penuh di tepi kanan lalu jeda */
    gsap.fromTo('.gc-shine b', { xPercent: -110 }, { xPercent: 360, duration: 2.6, ease: 'sine.inOut', repeat: -1, repeatDelay: 3.5 });
    /* kilau kaca melintas di foto panel, bergantian dengan cermin */
    gsap.utils.toArray('.gc-stage .gc-glass b').forEach(function (b, i) {
      gsap.fromTo(b, { xPercent: -120 }, { xPercent: 320, duration: 1.8, ease: 'sine.inOut', repeat: -1, repeatDelay: 4.2, delay: 1.2 + i * 1.6 });
    });
  }

  /* kawanan kupu-kupu: selalu tampak dari sampul sampai penutup (permintaan pengguna, tidak dipudarkan).
     Titik tujuan dipilih yang tidak berada di atas foto/teks/tombol, dengan lompatan pendek, supaya jarang
     melintas di atas isi; lapisannya pointer-events: none sehingga isi tetap bisa diketuk. */
  var BLOCK = '.gc-cloud, .gc-swipe, .gc-slot, .gc-photo-in, .gc-card, .gc-glass-txt, .gc-verse-box, .gc-cap, .gc-g, .gc-fr-ph, .gc-st-ph, ' +
    '.gc-h, .gc-ev, .gc-lead, .gc-place2, .gc-btn, .rek, form, .wishes, .gc-names, .gc-pre, .gc-st-body, .cd, .sg-credit, #music';
  function busyAt(x, y) {
    var pts = [[0, 0], [-26, 0], [26, 0], [0, -18], [0, 18]];
    for (var i = 0; i < pts.length; i++) {
      var els = document.elementsFromPoint(x + pts[i][0], y + pts[i][1]);
      for (var j = 0; j < els.length; j++) if (els[j].closest && els[j].closest(BLOCK)) return true;
    }
    return false;
  }
  /* titik kosong berikutnya: utamakan yang dekat (lompatan pendek, jarang melintas di atas isi) */
  /* koordinat di dalam lapisan kawanan (selebar kolom undangan); busyAt memakai koordinat layar, jadi ditambah tepi kiri lapisan */
  function freePoint(from) {
    var box = document.querySelector('.gc-flock').getBoundingClientRect(), W = box.width, H = box.height, p;
    var cx = gsap.utils.clamp(0.08 * W, 0.92 * W), cy = gsap.utils.clamp(0.06 * H, 0.92 * H);
    for (var t = 0; t < 18; t++) {
      p = from && t < 12 ? [cx(from[0] + R(-170, 170)), cy(from[1] + R(-200, 200))] : [R(0.08, 0.92) * W, R(0.06, 0.92) * H];
      if (!busyAt(box.left + p[0], box.top + p[1])) return p;
    }
    return p;
  }
  function flock() {
    var birds = gsap.utils.toArray('.gc-flock .fly');
    birds.forEach(function (bf, k) {
      var o = { duration: 0.12 + k * 0.025, ease: 'sine.inOut', yoyo: true, repeat: -1 };
      gsap.fromTo(bf.querySelector('.w.l'), { rotationY: 0 }, Object.assign({ rotationY: 72 }, o));
      gsap.fromTo(bf.querySelector('.w.r'), { rotationY: 0 }, Object.assign({ rotationY: -72 }, o));
      gsap.to(bf.querySelector('.gc-bf-bob'), { y: 7, duration: 0.8 + k * 0.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      var p0 = freePoint(); gsap.set(bf, { x: p0[0], y: p0[1] });
      (function hop() {
        var a = [gsap.getProperty(bf, 'x'), gsap.getProperty(bf, 'y')], b = freePoint(a);
        var d = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 90;
        gsap.to(bf, { rotation: ang, duration: 0.45, ease: 'sine.inOut' });
        gsap.to(bf, { x: b[0], y: b[1], duration: gsap.utils.clamp(1.6, 4, d / 110), ease: 'sine.inOut', delay: 0.15, onComplete: hop });
      })();
    });
    return function () {};
  }
  /* kupu-kupu hinggap di taman sampul: sayap membuka-menutup pelan (dipipihkan dari garis badan) */
  function coverButterflies() {
    gsap.utils.toArray('.gc-cv-bf .rest img').forEach(function (im, k) {
      gsap.to(im, { scaleX: 0.55, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1, repeatDelay: R(0.8, 2.2), delay: k * 0.6 });
    });
  }
  /* kamera melayang pelan: lapis dekat bergeser lebih jauh dari lapis jauh (paralaks) */
  function drift() {
    gsap.utils.toArray('.gc-cover .gc-dp').forEach(function (l) {
      var d = +l.getAttribute('data-d');
      gsap.fromTo(l, { x: -d * 2.2, y: d * 0.8 }, { x: d * 2.2, y: -d * 0.8, duration: 5.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });
  }
  function swipeOpens() {
    var cv = document.getElementById('cover'), btn = document.getElementById('open-btn'), y0 = null, fired = false;
    if (!cv || !btn) return;
    var go = function () { if (!fired) { fired = true; btn.click(); } };
    cv.addEventListener('wheel', function (ev) { ev.preventDefault(); if (ev.deltaY > 6) go(); }, { passive: false });
    cv.addEventListener('touchstart', function (ev) { y0 = ev.touches[0].clientY; }, { passive: true });
    cv.addEventListener('touchmove', function (ev) { ev.preventDefault(); if (y0 !== null && y0 - ev.touches[0].clientY > 36) go(); }, { passive: false });
    /* hanya selama sampul Galeri Cermin ini masih ada; setelah ganti template listener melepas diri */
    window.addEventListener('keydown', function k(ev) {
      if (!document.body.contains(btn)) return window.removeEventListener('keydown', k);
      if (/^(ArrowDown|PageDown| )$/.test(ev.key)) { window.removeEventListener('keydown', k); go(); }
    });
  }
  L.intro = function () {
    ready = false;
    swipeOpens();
    if (!motion()) return;
    run(function () {
      lock(true);
      sway('.gc-cover'); drift(); coverButterflies();
      /* cahaya lilin berkedip pelan */
      gsap.fromTo('.gc-glow b, .gc-halo b', { opacity: 0.7 }, { opacity: 1, duration: 'random(0.25, 0.6)', ease: 'sine.inOut', yoyo: true, repeat: -1, repeatRefresh: true });
      var stopFlock = flock();
      gsap.fromTo('.gc-cloud', { '--sheen': '-40%' }, { '--sheen': '140%', duration: 3, ease: 'sine.inOut', repeat: -1, repeatDelay: 2.5 });
      /* masuk: taman naik dari bawah, lampu turun lalu menyala, kartu muncul */
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.gc-cv-world', { scale: 1.12, duration: 2.4, ease: 'power2.out' }, 0)
        .from('.gc-cv-garden .gc-pl, .gc-urn', { yPercent: 40, autoAlpha: 0, duration: 1.4, stagger: 0.05 }, 0.1)
        .from('.gc-cv-hang .gc-pl', { yPercent: -50, autoAlpha: 0, duration: 1.4, stagger: 0.08 }, 0.2)
        .from('.gc-glow, .gc-halo', { autoAlpha: 0, duration: 1.2, ease: 'sine.in' }, 1.3)
        .from('.gc-cloud', { scale: 0.9, autoAlpha: 0, duration: 1.1 }, 0.6)
        .from('.gc-cloud > *', { y: 14, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.9)
        .from('.cv-rose', { scale: 0.6, autoAlpha: 0, duration: 1, ease: 'back.out(1.6)' }, 1.2)
        .from('.gc-swipe', { y: 16, autoAlpha: 0, duration: 0.8 }, 1.6);
      /* petunjuk geser: garis kecil bergerak naik berulang */
      gsap.fromTo('.gc-swipe i', { y: 8, autoAlpha: 0 }, { y: -8, autoAlpha: 1, duration: 1.1, ease: 'sine.out', repeat: -1, repeatDelay: 0.4 });
      /* dilepas lagi bila template diganti saat sampul masih tampil */
      return function () { lock(false); stopFlock(); };
    });
  };

  L.open = function (done) {
    if (!motion()) return instant(done);
    run(function () {
      stageIn();
      var a = camAt(STOPS[0]), b = pinBox(), W = b.W, H = b.H;
      /* titik foto panel kiri di dinding sampul, digeser ke titik yang sama di panggung (bukan tengah jendela:
         di laptop panggung hanya kolom 480px dan kameranya bisa tertahan tepi dinding) */
      var pin = document.querySelector('.gc-pin').getBoundingClientRect(), ww = document.querySelector('.gc-wall .gc-world');
      var tx = pin.left + a.x + STOPS[0].fx * ww.offsetWidth * a.scale, ty = pin.top + a.y + STOPS[0].fy * ww.offsetHeight * a.scale;
      /* dinding sampul: hentikan zoom masuk yang mungkin masih jalan, pakai titik pusat kiri-atas (tidak ditween,
         supaya jalur kamera lurus), lalu hitung skala yang membuat dinding selalu menutup kolom sampai akhir */
      var cv = document.querySelector('.gc-cv-world'), col = document.getElementById('cover').getBoundingClientRect();
      gsap.killTweensOf(cv);
      gsap.set(cv, { scale: 1, x: 0, y: 0, transformOrigin: '0 0' });
      var r0 = cv.getBoundingClientRect();
      var S = Math.max(1.9, (tx - col.left) / (0.168 * r0.width) + 0.03, (ty - col.top) / (0.5 * r0.height) + 0.03);
      var cx = tx - r0.left - 0.168 * r0.width * S, cy = ty - r0.top - 0.5 * r0.height * S;
      gsap.timeline({ onComplete: done })
        .to('.gc-swipe', { autoAlpha: 0, y: -10, duration: 0.3 }, 0)
        .to('.gc-cloud, .cv-rose', { autoAlpha: 0, xPercent: 60, duration: 0.9, ease: 'power2.in' }, 0)
        .to('.gc-cv-bf .rest', { autoAlpha: 0, duration: 0.4 }, 0)
        /* geser kiri: lapis dekat bergeser paling jauh ke kanan (paralaks) */
        .to('.gc-cv-garden', { xPercent: 85, yPercent: 30, duration: 1.7, ease: 'power2.inOut' }, 0.1)
        .to('.gc-cv-hang', { xPercent: 70, yPercent: -25, duration: 1.7, ease: 'power2.inOut' }, 0.1)
        .to(cv, { x: cx, y: cy, scale: S, duration: 1.8, ease: 'power2.inOut' }, 0.1)
        /* panggung mengambil alih di posisi foto yang sama, kupu-kupu panggung melanjutkan dari titik temu */
        .fromTo('.gc-wall .gc-world', { scale: a.scale * 0.92, x: a.x + W * 0.04, y: a.y + H * 0.03 }, { scale: a.scale, x: a.x, y: a.y, duration: 1.2, ease: 'power2.out' }, 1.5)
        .to('#cover', { autoAlpha: 0, duration: 0.45 }, 1.6)
        .set('.gc-stop.s0', { autoAlpha: 1 }, 2.1)
        .from('.gc-stop.s0 > *', { y: 12, autoAlpha: 0, duration: 0.7, stagger: 0.15 }, 2.1);
    });
  };

  /* panggung layar penuh: satu gestur = satu pemberhentian.
     Gulir halaman dikunci selama di panggung; sisa inersia trackpad/jari diabaikan sampai gestur berhenti.
     Lewat pemberhentian terakhir: kunci dilepas, halaman turun ke bagian berikutnya.
     Menggulir kembali ke atas panggung: terkunci lagi di pemberhentian terakhir. */
  /* kunci gulir yang juga berlaku di iPhone: halaman dibekukan di posisi panggung (body fixed), bukan sekadar overflow hidden.
     Dipasang sejak sampul tampil, supaya geseran di sampul tidak pernah menggulir halaman di baliknya. */
  function stageTop() { var t = 0, el = document.querySelector('.gc-stage'); while (el) { t += el.offsetTop; el = el.offsetParent; } return t; }
  function lock(on) {
    var b = document.body.style, h = document.documentElement.style;
    if (on) { window.scrollTo(0, stageTop()); h.overflow = b.overflow = 'hidden'; b.position = 'fixed'; b.left = b.right = '0'; b.top = -stageTop() + 'px'; }
    else { h.overflow = b.overflow = b.position = b.left = b.right = b.top = ''; }
  }
  function stepper(tl, N) {
    var stage = document.querySelector('.gc-stage'), cur = 0, busy = false, quiet = 0, inside = true, y0 = null;
    var settle = function () { busy = false; quiet = Date.now() + 380; };
    var go = function (dir) {
      if (busy || Date.now() < quiet) { quiet = Math.max(quiet, Date.now() + 220); return; }
      var i = cur + dir;
      if (i < 0) return;
      busy = true;
      if (i > N - 1) {
        inside = false; lock(false); window.scrollTo(0, stageTop());
        window.scrollTo({ top: stageTop() + stage.offsetHeight, behavior: 'smooth' });
        return setTimeout(settle, 700);
      }
      cur = i;
      tl.tweenTo('s' + i, { duration: 1.15, ease: 'none', onComplete: settle });
    };
    lock(true);
    var wheel = function (ev) {
      if (!inside) return;
      ev.preventDefault();
      if (Math.abs(ev.deltaY) < 4) return;
      go(ev.deltaY > 0 ? 1 : -1);
    };
    var tstart = function (ev) { y0 = ev.touches[0].clientY; };
    var tmove = function (ev) { if (inside) ev.preventDefault(); };
    var tend = function (ev) {
      if (!inside || y0 === null) return;
      var dy = y0 - ev.changedTouches[0].clientY; y0 = null;
      if (Math.abs(dy) > 40) { quiet = 0; go(dy > 0 ? 1 : -1); }
    };
    var key = function (ev) {
      if (!inside || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      if (/^(ArrowDown|PageDown| )$/.test(ev.key)) { ev.preventDefault(); quiet = 0; go(1); }
      if (/^(ArrowUp|PageUp)$/.test(ev.key)) { ev.preventDefault(); quiet = 0; go(-1); }
    };
    /* kembali ke panggung dari bagian bawah */
    var scroll = function () {
      if (inside || busy) return;
      if (window.scrollY < stageTop() + stage.offsetHeight * 0.35) {
        inside = true; busy = true; cur = N - 1;
        window.scrollTo({ top: stageTop(), behavior: 'smooth' });
        setTimeout(function () { lock(true); settle(); }, 600);
      }
    };
    window.addEventListener('wheel', wheel, { passive: false });
    document.addEventListener('touchstart', tstart, { passive: true });
    document.addEventListener('touchmove', tmove, { passive: false });
    document.addEventListener('touchend', tend, { passive: true });
    window.addEventListener('keydown', key);
    window.addEventListener('scroll', scroll, { passive: true });
    /* dibersihkan saat ganti template (gsap.context revert) */
    return function () {
      lock(false);
      window.removeEventListener('wheel', wheel); document.removeEventListener('touchstart', tstart);
      document.removeEventListener('touchmove', tmove); document.removeEventListener('touchend', tend);
      window.removeEventListener('keydown', key); window.removeEventListener('scroll', scroll);
    };
  }

  L.watch = function () {
    if (!motion()) return;
    run(function () {
      stageIn();
      gsap.set('.gc-stop.s0', { autoAlpha: 1 });
      var N = STOPS.length;
      /* timeline kamera tidak terikat gulir: digerakkan per langkah oleh gestur (lihat stepper di bawah) */
      var tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
      tl.addLabel('s0', 0);
      STOPS.forEach(function (s, i) {
        if (!i) return;
        var t = i - 1, prev = STOPS[i - 1];
        tl.to('.gc-stop.s' + (i - 1), { autoAlpha: 0, y: -16, duration: 0.18, ease: 'power1.in' }, t + 0.02);
        if (s.l === prev.l) {
          if (s.l === 'photo') tl.to('.gc-photo-in', { x: function () { return photoAt(s).x; }, y: function () { return photoAt(s).y; }, scale: s.z, duration: 0.75 }, t + 0.12);
          else tl.to('.gc-' + s.l + ' .gc-world', { x: function () { return camAt(s).x; }, y: function () { return camAt(s).y; }, scale: s.z, duration: 0.75 }, t + 0.12);
        } else if (prev.l === 'wall' && s.l === 'photo') {
          /* menembus cermin: kamera terus mendekat ke kaca, foto berdua tumbuh dari kaca */
          var deep = { l: 'wall', fx: 0.492, fy: 0.49, z: 5, sx: 0.5, sy: 0.5 };
          tl.to('.gc-wall .gc-world', { x: function () { return camAt(deep).x; }, y: function () { return camAt(deep).y; }, scale: 5, duration: 0.7, ease: 'power2.in' }, t + 0.1)
            .fromTo('.gc-photo', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power2.out', immediateRender: false }, t + 0.42);
        } else {
          /* dari foto ke dinding sofa: foto memudar, kamera turun di dinding sofa */
          tl.to('.gc-photo', { autoAlpha: 0, duration: 0.4 }, t + 0.15)
            .fromTo('.gc-sofa', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, immediateRender: false }, t + 0.2)
            .fromTo('.gc-sofa .gc-world', { x: function () { return camAt(s).x; }, y: function () { return camAt(s).y - pinBox().H * 0.25; }, scale: s.z * 1.1 },
              { x: function () { return camAt(s).x; }, y: function () { return camAt(s).y; }, scale: s.z, duration: 0.7, immediateRender: false }, t + 0.2);
        }
        tl.fromTo('.gc-stop.s' + i, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: 'power1.out', immediateRender: false }, t + 0.78)
          .addLabel('s' + i, i);
      });
      var off = stepper(tl, N);

      sway('.gc-story'); sway('.gc-events'); sway('.gc-rsvp'); sway('.gc-end');
      fall('.gc-story'); fall('.gc-gal-sec'); fall('.gc-end');
      /* foto: terbuka dari tengah ke tepi seperti tirai disibak */
      gsap.utils.toArray('.gc-st-ph, .gc-g, .gc-fr-ph').forEach(function (g, i) {
        gsap.fromTo(g, { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.2, ease: 'power3.inOut', delay: (i % 2) * 0.12, clearProps: 'clipPath',
          scrollTrigger: { trigger: g, start: 'top 88%', once: true } });
      });
      L.watchCommon();
      return off;
    });
  };
  UK.layouts.galeri = L;
})(window.UK);

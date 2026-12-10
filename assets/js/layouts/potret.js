/* =========================================================
   POTRET (lini Lite): undangan satu halaman yang bertumpu pada foto pasangan,
   dari desain Stitch milik pengguna ("Modern Animated Online Invitation").
   Dua palet lewat tema: terang (krem + terakota) dan gelap (obsidian + champagne).
   Huruf: Playfair Display (nama & judul), Manrope (teks), DM Mono (angka & label kecil).
   Tanpa ilustrasi: satu tata letak untuk semua pelanggan, hanya isi & foto yang diganti.
   Sampul: amplop di atas kain satin (lipatan dihitung di canvas, bukan gambar), segel emas berisi inisial.
   Momen pembuka: segel diketuk dan lepas, tutup amplop terlipat ke belakang, seberkas cahaya emas
     menyapu kain dan amplop, layar menghangat keemasan, lalu sampul memudar kabur ke layar pertama.
   Gerak hidup: pita tanggal & nama berjalan terus, hitung mundur berdetak,
     foto muncul dari bawah saat digulir.
   ========================================================= */
(function (UK) {
  var S = UK.sg, run = S.run, motion = S.motion, instant = S.instant, splitIn = S.splitIn, namesOf = S.namesOf;
  var L = S.common();
  L.fonts = 'Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Manrope:wght@400;500;600;700&family=DM+Mono:wght@400;500&family=Monsieur+La+Doulaise';
  var P = 'assets/img/delima/';

  function calUrl(e) {
    var t = new Date(e.target), z = function (d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ''); };
    if (isNaN(t)) return '#';
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Pernikahan ' + e.names.join(' & ')) +
      '&dates=' + z(t) + '/' + z(new Date(t.getTime() + 3 * 3600e3)) + '&location=' + encodeURIComponent(e.place || '');
  }
  /* "23 · 01 · 2027" -> "23.01.27" untuk bilah atas */
  function shortDate(d) { var p = String(d).split(/\s*·\s*/); return p.length === 3 ? p[0] + '.' + p[1] + '.' + p[2].slice(-2) : d; }
  function ph(src, label, cls) {
    return '<div class="lt-ph' + (cls ? ' ' + cls : '') + '" role="img" aria-label="' + label + '" style="background-image:url(' + src + ')"></div>';
  }
  /* kain satin: tinggi permukaan = gelombang sinus diagonal yang dibengkokkan sinus lain,
     diterangi dari kiri atas (diffuse + kilap specular). Digambar kecil lalu diperbesar halus oleh CSS. */
  function satin() {
    var cv = document.getElementById('lt-satin');
    if (!cv) return;
    var W = 240, H = Math.round(W * (cv.clientHeight || innerHeight) / (cv.clientWidth || innerWidth));
    cv.width = W; cv.height = H;
    var cs = getComputedStyle(cv), dark = !!cv.closest('.dark');
    var hex = function (v) { v = cs.getPropertyValue(v).trim().slice(1); return [0, 2, 4].map(function (i) { return parseInt(v.substr(i, 2), 16); }); };
    var base = hex('--s-base'), spec = hex('--s-spec');
    var ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
    function h(x, y) {
      var u = x * .82 + y * .57, v = -x * .57 + y * .82;
      var w = v + 34 * Math.sin(u * .008 + 1.3) + 14 * Math.sin(u * .017 + v * .003);
      return Math.sin(w * .027) + .5 * Math.sin(w * .055 + u * .005 + 2) + .22 * Math.sin(w * .11 + Math.sin(u * .015) * 2);
    }
    var L = [-.45, -.6, .66], ln = Math.hypot(L[0], L[1], L[2]); L = L.map(function (c) { return c / ln; });
    var Hv = [L[0], L[1], L[2] + 1], hn = Math.hypot(Hv[0], Hv[1], Hv[2]); Hv = Hv.map(function (c) { return c / hn; });
    var Sc = 380 / W, k = 26, e = .8;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var X = x * Sc, Y = y * Sc;
      var dx = (h(X + e, Y) - h(X - e, Y)) / (2 * e) * k, dy = (h(X, Y + e) - h(X, Y - e)) / (2 * e) * k;
      var nn = Math.hypot(dx, dy, 1);
      var nd = (-dx * L[0] - dy * L[1] + L[2]) / nn, nh = (-dx * Hv[0] - dy * Hv[1] + Hv[2]) / nn;
      var sp = Math.pow(Math.max(0, nh), dark ? 40 : 28) * (dark ? .55 : .7);
      var sh = (dark ? .45 : .62) + (dark ? .75 : .45) * Math.max(0, nd), i = (y * W + x) * 4;
      for (var c = 0; c < 3; c++) d[i + c] = Math.min(255, base[c] * sh + spec[c] * sp);
      d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  /* tema gelap bila warna kertasnya gelap */
  function isDark(hexc) { var n = parseInt(String(hexc).slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) < 90; }
  function eyebrow(t) { return '<p class="lt-eye" data-rv>' + t + '</p>'; }
  function head(eye, title) { return eyebrow(eye) + '<h2 class="lt-h" data-rv>' + title + '</h2>'; }

  L.html = function (c) {
    var e = c.e, nm = UK.esc(namesOf(e, ' & ')), place = UK.esc(e.place || '');
    var city = place.split(',').pop().trim();
    var tape = e.long + ' · ' + nm + ' · ' + city + ' · ';
    var pair = e.people.length > 1;
    var people = e.people.map(function (x, i) {
      return '<div class="lt-card lt-person" data-rv><span class="lt-ini" aria-hidden="true">' + UK.esc(x.n).charAt(0) + '</span><div>' +
        '<p class="lt-eye sm">' + (pair ? (i ? 'Mempelai wanita' : 'Mempelai pria') : 'Yang berbahagia') + '</p>' +
        '<h3>' + UK.esc(x.n) + '</h3><p>' + UK.esc(x.d) + '</p></div></div>';
    }).join('');
    var events = e.events.map(function (v) {
      return '<div class="lt-card lt-ev" data-rv><p class="lt-eye sm">' + v.n + '</p><h3>' + e.long + '</h3>' +
        '<p class="lt-mono">' + v.t + '</p><p class="lt-place">' + UK.esc(v.p) + '</p>' +
        '<div class="lt-row"><a class="lt-btn solid sm" href="' + v.map + '" target="_blank" rel="noopener">' + UK.icon('map', 16) + 'Buka peta</a>' +
        '<a class="lt-btn sm" href="' + calUrl(e) + '" target="_blank" rel="noopener">' + UK.icon('calendar', 16) + 'Simpan</a></div></div>';
    }).join('');
    var bab = ['I', 'II', 'III', 'IV', 'V', 'VI'], k = 0;
    var story = S.story(c, 'lt', function (x, i) { return ph(P + 'kisah-' + (i + 1) + '.jpg', 'Foto kisah ' + (i + 1), 'st'); })
      .replace(/<span class="lt-st-y">([^<]*)<\/span>/g, function (m, y) { return '<span class="lt-st-y lt-mono">' + (y ? y + ' · ' : '') + 'Bab ' + bab[k++] + '</span>'; });
    var banks = (e.banks || [e.bank]).filter(Boolean).map(function (b) {
      var name = b.logo ? '<img class="lt-rek-logo" src="assets/img/bank/' + b.logo + '.svg" alt="' + UK.esc(b.name) + '">' : '<b class="lt-rek-bank">' + UK.esc(b.name) + '</b>';
      return '<div class="rek lt-card lt-rek" data-rv><div class="lt-rek-top">' + name + '<span>a.n. ' + UK.esc(b.owner) + (e.real ? '' : ' (contoh)') + '</span></div>' +
        '<b class="rek-no lt-mono">' + b.no + '</b>' +
        '<button class="lt-btn soft copy" type="button">' + UK.icon('copy', 16) + '<span>Salin nomor</span></button></div>';
    }).join('');

    return '' +
      '<div class="sg-cover lt-cover' + (isDark(c.t.paper) ? ' dark' : '') + '" id="cover">' +
        '<div class="lt-satin" aria-hidden="true"><canvas id="lt-satin"></canvas></div>' +
        '<div class="lt-inv"><h1 class="lt-inv-t">You are invited</h1><i class="lt-inv-line" aria-hidden="true"></i></div>' +
        '<div class="lt-to"><div class="sg-to">Kepada Yth.</div><div class="sg-guest" id="guest-name">' + c.guest + '</div></div>' +
        '<div class="lt-env" id="lt-env">' +
          '<div class="lt-env-back"></div>' +
          '<div class="lt-pocket"></div>' +
          '<div class="lt-env-date lt-mono">' + e.date + '</div>' +
          '<div class="lt-flap" id="lt-flap"><div class="lt-face"></div></div>' +
          '<button class="lt-seal" id="open-btn" type="button" aria-label="Buka undangan"><span>' + UK.esc(e.names.map(function (n) { return n.charAt(0); }).join('')) + '</span></button>' +
        '</div>' +
        '<p class="lt-hint">Ketuk segel untuk membuka</p>' +
        '<i class="lt-warm" aria-hidden="true"></i><i class="lt-sweep" aria-hidden="true"><b></b></i>' +
      '</div>' +
      '<main class="sg lt" id="inv">' +
        '<div class="lt-top"><span>' + nm + ' · ' + shortDate(e.date) + '</span></div>' +
        '<section class="lt-sec lt-hero">' +
          '<p class="lt-eye">The wedding celebration</p><h1 class="lt-names">' + nm + '</h1>' +
          '<p class="lt-sub">' + e.long + ' · ' + place + '</p>' +
          '<div class="lt-hero-ph">' + ph(P + 'berdua.jpg', 'Foto berdua', 'hero') +
            '<span class="lt-chip l lt-mono">' + e.date + '</span><span class="lt-chip r">' + city + '</span></div>' +
          '<div class="lt-cd">' + c.parts.countdown + '</div>' +
          '<div class="lt-row"><a class="lt-btn solid" href="#lt-rsvp">Konfirmasi RSVP</a><a class="lt-btn" href="#lt-acara">Detail acara</a></div>' +
        '</section>' +
        '<div class="lt-tape" aria-hidden="true"><div class="lt-tape-in"><span>' + tape + tape + '</span><span>' + tape + tape + '</span></div></div>' +
        '<section class="lt-sec lt-quote">' + (c.q.src ? eyebrow(c.q.src) : '') + '<p class="lt-q" data-rv>“' + c.q.text + '”</p></section>' +
        '<section class="lt-sec lt-people">' + head(c.t.greet, pair ? 'Pasangan Mempelai' : 'Yang Berbahagia') +
          '<p class="lt-lead" data-rv>Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i ' + e.intro + '</p>' + people + '</section>' +
        (e.story ? '<section class="lt-sec lt-story">' + head('Perjalanan cinta', S.TITLES.story) + story + '</section>' : '') +
        '<section class="lt-sec lt-gal">' + head('Potret kebersamaan', S.TITLES.moments) +
          '<div class="lt-grid">' + [1, 2, 3, 4].map(function (i) { return ph(P + 'momen-' + i + '.jpg', 'Momen ' + i, 'g'); }).join('') + '</div></section>' +
        '<section class="lt-sec lt-acara" id="lt-acara">' + head('Waktu & tempat', 'Rangkaian Acara') + events + '</section>' +
        '<section class="lt-sec lt-rsvp" id="lt-rsvp">' + head('Konfirmasi kehadiran', 'RSVP &amp; Doa Restu') + '<div class="lt-card" data-rv>' + c.parts.rsvp + '</div></section>' +
        '<section class="lt-sec lt-gift">' + head('Tanda kasih', 'Amplop Digital') +
          '<p class="lt-lead" data-rv>Doa restu Anda merupakan karunia terindah bagi kami. Namun jika memberi adalah ungkapan tanda kasih, dapat melalui rekening berikut:</p>' + banks + '</section>' +
        '<footer class="lt-end"><div class="lt-end-row"><span class="lt-end-nm">' + nm + '</span><a href="#inv" class="lt-up">Ke atas <span aria-hidden="true">↑</span></a></div>' +
          '<small class="sg-credit">Dibuat dengan ' + UK.config.brand + '</small></footer>' +
      '</main>';
  };

  /* sampul: kain satin digambar sekali; amplop bernapas pelan menunggu diketuk */
  L.intro = function () {
    satin();
    if (!motion()) return;
    run(function () {
      /* "You are invited": kaligrafi tertulis dari kiri ke kanan (tirai terbuka), lalu garis emas tergambar dari tengah */
      gsap.fromTo('.lt-inv-t', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power2.inOut', delay: 0.2 });
      gsap.fromTo('.lt-inv-line', { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power2.inOut', delay: 1.4 });
      gsap.from('.lt-to, .lt-env, .lt-hint', { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', delay: 1.5 });
      gsap.to('#lt-env', { y: -6, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.1 });
    });
  };
  /* momen pembuka: segel lepas, tutup terlipat, cahaya emas menyapu, sampul memudar kabur ke layar pertama */
  L.open = function (done) {
    if (!motion()) return instant(done);
    run(function () {
      var flap = document.getElementById('lt-flap');
      gsap.killTweensOf('#lt-env');
      gsap.timeline({ onComplete: done })
        .set('#lt-env', { y: 0 })
        .to('.lt-seal', { scale: 0.9, duration: 0.12, ease: 'power2.in' })
        .to('.lt-seal', { scale: 1.15, y: 30, rotation: 18, autoAlpha: 0, duration: 0.5, ease: 'power2.in' })
        .to('.lt-hint, .lt-to, .lt-inv', { autoAlpha: 0, y: -10, duration: 0.4, ease: 'power2.in' }, 0)
        .to('.lt-env-date', { autoAlpha: 0, duration: 0.3 }, 0.1)
        /* lewat 90 derajat tutup menampakkan lapisan dalamnya */
        .to(flap, { rotateX: 180, duration: 0.7, ease: 'power2.inOut' }, 0.45)
        .set(flap, { zIndex: -1, className: 'lt-flap open' }, 0.8)
        /* berkas cahaya emas menyapu miring; lapisan 'screen' hanya menerangkan, jadi tidak ada abu-abu */
        .set('.lt-sweep', { autoAlpha: 1 }, 0.95)
        .fromTo('.lt-sweep b', { xPercent: -40 }, { xPercent: 40, duration: 1.5, ease: 'power1.inOut' }, 0.95)
        .to('.lt-warm', { autoAlpha: 1, duration: 0.7, ease: 'power2.out' }, 1.35)
        /* sampul memudar sambil kabur; layar pertama datang dari kabur ke tajam */
        .to('#cover', { autoAlpha: 0, filter: 'blur(10px)', duration: 0.9, ease: 'power2.inOut' }, 1.9)
        .fromTo('#inv', { filter: 'blur(8px)' }, { filter: 'blur(0px)', duration: 1.1, ease: 'power2.out', clearProps: 'filter' }, 1.9);
      gsap.fromTo('.lt-ph.hero', { scale: 1.2 }, { scale: 1, duration: 2.2, ease: 'power3.out', delay: 1.9 });
      splitIn(document.querySelector('.lt-names'), 'chars', { delay: 2.1, stagger: 0.03 });
      gsap.from('.lt-hero .lt-eye, .lt-sub, .lt-cd, .lt-hero .lt-row', { y: 16, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', delay: 2.2 });
    });
  };
  L.watch = function () {
    if (!motion()) return;
    run(function () {
      L.watchCommon();
      /* foto kisah & momen terbuka dari bawah seperti tirai */
      gsap.utils.toArray('#inv .lt-ph.st, #inv .lt-ph.g').forEach(function (p, i) {
        gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 90%', once: true } })
          .fromTo(p, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power3.inOut', delay: (i % 2) * 0.12 });
      });
    });
  };
  UK.layouts.potret = L;
})(window.UK);

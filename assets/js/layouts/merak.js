/* =========================================================
   TAMAN MERAK (layout merak): mengikuti desain Stitch milik pengguna ("Design Replica",
   Undangan Pernikahan Dio Ahmad & Leviana) dan video acuan gerak dari pengguna.
   Aset: ilustrasi Stitch milik pengguna (lihat assets/img/CREDITS.md, bagian merak/).
   Palet: zamrud #122B23, zamrud tua #0D1F19, emas #E5C281, garis emas #8F733A, krem #F5F2EB, abu krem #D3CEC4.
   Huruf: Alex Brush (judul dan nama), Cormorant Garamond (subjudul), Lato (isi).
   Momen pembuka: sampul bunga bergeser naik, foto berdua selebar layar muncul dan menjauh pelan;
     sepasang merak naik di sudut bawah, salam muncul.
   Hiasan hidup: merak dipecah badan, ekor, dan kepala (ekor berayun dari pangkal, kepala mematuk dari leher),
     foto lengkung mendekat dan menjauh pelan, buket mawar bawah bernapas.
   Gerak isi: judul bagian tertulis dari kiri ke kanan, bagian masuk bertahap saat digulir, foto bulat membesar pelan, garis kisah tumbuh mengikuti gulir,
     foto Momen Kami membesar dari dalam bingkai, bilah navigasi bawah menandai bagian yang sedang dibaca.
   ========================================================= */
(function (UK) {
  var S = UK.sg, run = S.run, motion = S.motion, instant = S.instant;
  var L = S.common();
  L.fonts = 'Alex+Brush&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Lato:wght@400;700';
  var A = 'assets/img/merak/', P = 'assets/img/delima/';

  new Image().src = A + 'bingkai.jpg';

  function img(f, cls, eager) { return '<img class="' + (cls || '') + '" src="' + A + f + '" alt=""' + (eager ? '' : ' loading="lazy"') + '>'; }
  /* merak tiga lapis; arah dicerminkan lewat .mr-bird-in (tidak digerakkan GSAP) */
  function bird(side) {
    return '<div class="mr-bird ' + side + '" aria-hidden="true"><div class="mr-bird-in">' +
      img('merak-ekor.png', 'ekor', 1) + img('merak-badan.png', 'badan', 1) + img('merak-kepala.png', 'kepala', 1) + '</div></div>';
  }
  function calUrl(e) {
    var t = new Date(e.target), z = function (d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ''); };
    if (isNaN(t)) return '#';
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Pernikahan ' + e.names.join(' & ')) +
      '&dates=' + z(t) + '/' + z(new Date(t.getTime() + 3 * 3600e3)) + '&location=' + encodeURIComponent(e.place || '');
  }

  L.html = function (c) {
    var e = c.e, pair = e.people.length > 1;
    var names = pair ? UK.esc(e.names[0]) + ' &amp; ' + UK.esc(e.names[1]) : UK.esc(e.names[0]);

    var people = e.people.map(function (p, i) {
      return '<article class="mr-person" data-rv><div class="mr-round"><i style="background-image:url(' + P + (pair && i ? 'wanita.jpg' : 'pria.jpg') + ')" role="img" aria-label="Foto ' + UK.esc(p.n) + '"></i></div>' +
        '<h3 class="mr-script">' + UK.esc(e.names[i] || p.n) + '</h3>' +
        '<p class="mr-role">' + (pair ? (i ? 'Pengantin Wanita' : 'Pengantin Pria') : UK.esc(p.n)) + '</p>' +
        '<p class="mr-small">' + UK.esc(pair ? p.n : '') + (pair ? '<br>' : '') + UK.esc(p.d) + '</p></article>';
    }).join(pair ? '<p class="mr-and mr-script" aria-hidden="true">&amp;</p>' : '');

    var cal = calUrl(e);
    var events = e.events.map(function (v) {
      return '<article class="mr-card mr-ev" data-rv><h3>' + v.n + '</h3><p class="mr-small">' + e.long + ' &bull; ' + v.t + '</p>' +
        '<p class="mr-ev-p">' + UK.esc(v.p || e.place || '') + '</p>' +
        '<a class="mr-pill" href="' + (v.map || c.mapUrl) + '" target="_blank" rel="noopener">' + UK.icon('map', 16) + 'Buka Map</a>' +
        '<a class="mr-pill" href="' + cal + '" target="_blank" rel="noopener">' + UK.icon('calendar', 16) + 'Tambahkan ke Kalender</a></article>';
    }).join('');

    var gal = ['momen-1', 'momen-2', 'momen-3', 'momen-4', 'momen-5', 'momen-6'].map(function (k, i) {
      return '<div class="mr-g" role="img" aria-label="Momen ' + (i + 1) + '"><i style="background-image:url(' + P + k + '.jpg)"></i></div>';
    }).join('');

    var banks = (e.banks || [e.bank]).filter(Boolean);
    var gift = banks.map(function (b) {
      var head = b.logo ? '<img class="mr-rek-logo" src="assets/img/bank/' + b.logo + '.svg" alt="' + UK.esc(b.name) + '">' : '<b class="mr-rek-bank">' + UK.esc(b.name) + '</b>';
      return '<div class="rek mr-card mr-rek">' + head + '<span class="rek-no">' + b.no + '</span>' +
        '<span class="mr-small">a.n. ' + UK.esc(b.owner) + (e.real ? '' : ' (contoh)') + '</span>' +
        '<button class="mr-pill copy" type="button">' + UK.icon('copy', 16) + '<span>Salin nomor</span></button></div>';
    }).join('');

    var family = pair ? '<div class="mr-fam">' + e.people.map(function (p, i) {
      return '<div><p class="mr-fam-h">Keluarga Besar</p><p class="mr-fam-n">' + UK.esc(e.names[i] || p.n) + '</p><p class="mr-small">' + UK.esc(p.d) + '</p></div>';
    }).join('') + '</div>' : '';

    var nav = [['mr-salam', 'mail', 'Salam'], ['mr-mempelai', 'users', 'Mempelai'], ['mr-acara', 'calendar', 'Acara'],
      ['mr-momen', 'image', 'Momen'], ['mr-rsvp', 'message', 'Ucapan'], banks.length ? ['mr-hadiah', 'gift', 'Hadiah'] : null]
      .filter(Boolean).map(function (n) { return '<a href="#' + n[0] + '" aria-label="' + n[2] + '">' + UK.icon(n[1], 20) + '</a>'; }).join('');

    return '' +
      '<div class="sg-cover mr-cover" id="cover"><div class="mr-cover-bg" aria-hidden="true"><i></i></div>' +
        '<div class="mr-cover-in">' +
          '<p class="mr-label">Undangan Pernikahan</p>' +
          '<h1 class="mr-script mr-cnames">' + names + '</h1>' +
          '<div class="mr-glass">' +
            '<div class="mr-to"><div class="sg-to">Yth Bapak/Ibu/Saudara/i</div><div class="sg-guest" id="guest-name">' + c.guest + '</div></div>' +
            '<p class="mr-small">Anda diundang dengan hormat ke pernikahan kami</p>' +
            '<button class="mr-pill" id="open-btn" type="button">' + UK.icon('mail', 18) + 'Buka Undangan</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<main class="sg mr" id="inv">' +
        /* 1. salam berlatar foto berdua selebar layar */
        '<section class="mr-sec mr-salam" id="mr-salam"><div class="mr-arch">' +
          '<div class="mr-ph"><i style="background-image:url(' + P + 'berdua-2.jpg)" role="img" aria-label="Foto berdua"></i></div>' +
          '<div class="mr-greet"><h2 class="mr-h2">' + c.t.greet + '</h2>' +
            '<p>Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i ' + e.intro + '</p></div>' +
          bird('l') + bird('r') +
          '<div class="mr-bk" aria-hidden="true">' + img('buket.png', '', 1) + '</div>' +
        '</div></section>' +
        /* 2. mempelai */
        '<section class="mr-sec" id="mr-mempelai">' +
          '<h2 class="mr-script mr-h">' + (pair ? 'Mempelai' : 'Yang Berbahagia') + '</h2>' +
          '<p class="mr-lead" data-rv>Kami nantikan kehadiran para keluarga dan sahabat untuk menjadi saksi di hari yang bahagia.</p>' +
          '<div class="mr-wide" data-rv><i style="background-image:url(' + P + 'berdua.jpg)" role="img" aria-label="Foto berdua"></i></div>' +
          '<p class="mr-lead mr-verse" data-rv>' + c.q.text + (c.q.src ? '<br><b>' + c.q.src + '</b>' : '') + '</p>' +
          people + '</section>' +
        /* 3. hari pernikahan dan acara */
        '<section class="mr-sec" id="mr-acara">' +
          '<div class="mr-medal" data-rv><i style="background-image:url(' + A + 'lukisan.jpg)"></i></div>' +
          '<h2 class="mr-script mr-h">Hari Pernikahan</h2>' +
          '<p class="mr-lead" data-rv>Perjalanan Kita Bersama Dimulai di Sini</p>' +
          '<p class="mr-date" data-rv>' + e.long + '</p>' +
          '<div class="mr-cd" data-rv>' + c.parts.countdown + '</div>' + events + '</section>' +
        /* 4. kisah kami */
        (e.story ? '<section class="mr-sec mr-kisah"><h2 class="mr-script mr-h">' + S.TITLES.story + '</h2>' +
          '<div class="mr-line"><i class="mr-line-l" aria-hidden="true"></i>' +
          S.story(c, 'mr', function (x, i) { return '<div class="mr-st-ph"><i style="background-image:url(' + P + 'kisah-' + (i + 1) + '.jpg)" role="img" aria-label="Foto kisah ' + (i + 1) + '"></i></div>'; }) +
          '</div></section>' : '') +
        /* 5. momen kami */
        '<section class="mr-sec" id="mr-momen"><h2 class="mr-script mr-h">' + S.TITLES.moments + '</h2>' +
          '<div class="mr-gal">' + gal + '</div>' +
          '<blockquote class="mr-card mr-quote" data-rv><span aria-hidden="true">&ldquo;</span><p>' + c.q.text + '</p>' + (c.q.src ? '<cite>' + c.q.src + '</cite>' : '') + '</blockquote></section>' +
        /* 6. ucapan */
        '<section class="mr-sec" id="mr-rsvp"><div class="mr-card mr-rsvp">' +
          '<p class="mr-label" data-rv>Konfirmasi Kehadiran</p><h2 class="mr-script mr-h">Ucapan &amp; Doa</h2>' +
          '<p class="mr-lead" data-rv>Merupakan suatu kehormatan dan kebahagiaan bagi kami sekeluarga apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.</p>' +
          '<div data-rv>' + c.parts.rsvp + '</div></div></section>' +
        /* 7. kirim hadiah: kartu rekening tampil setelah tombol ditekan */
        (banks.length ? '<section class="mr-sec" id="mr-hadiah"><h2 class="mr-script mr-h">Kirim Hadiah</h2>' +
          '<p class="mr-lead" data-rv>Doa restu Anda adalah hadiah terbaik. Bila ingin berbagi tanda kasih, dapat melalui:</p>' +
          '<button class="mr-pill" id="mr-gift-btn" type="button" aria-expanded="false" aria-controls="mr-gift-box" data-rv>' + UK.icon('gift', 18) + 'Kirim Kado Spesial</button>' +
          '<div id="mr-gift-box" hidden>' + gift + '</div></section>' : '') +
        /* penutup: kartu ginkgo dan gunungan */
        '<footer class="mr-end"><div class="mr-card mr-end-card" data-rv><div class="mr-end-bg" aria-hidden="true"><i style="background-image:url(' + A + 'gunungan.jpg)"></i></div>' +
          '<div class="mr-end-in"><p class="mr-lead">Atas kehadiran dan doa restunya, kami ucapkan terima kasih. Kami yang berbahagia, keluarga besar kedua mempelai.</p>' +
          '<h2 class="mr-script mr-names">' + names + '</h2>' + family + '</div></div>' +
          '<small class="sg-credit">Dibuat dengan ' + UK.config.brand + '</small></footer>' +
        '<nav class="mr-nav" aria-label="Navigasi bagian">' + nav + '</nav>' +
      '</main>';
  };

  /* ---------- gerak ---------- */
  var R = function (a, b) { return gsap.utils.random(a, b); };
  function birdLife() {
    gsap.utils.toArray('.mr-bird').forEach(function (b, k) {
      gsap.to(b.querySelector('.ekor'), { rotation: 2, duration: 3 + k * 0.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to(b.querySelector('.badan'), { y: -2, duration: 2.1 + k * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.timeline({ repeat: -1, repeatDelay: R(1.8, 3.2), delay: 1.2 + k * 1.1, repeatRefresh: true })
        .to(b.querySelector('.kepala'), { rotation: 6, y: -2, duration: 0.35, ease: 'power2.out' })
        .to(b.querySelector('.kepala'), { rotation: -3, y: 0, duration: 0.5, ease: 'sine.inOut' })
        .to(b.querySelector('.kepala'), { rotation: 0, duration: 0.6, ease: 'sine.inOut' }, '+=0.8');
    });
    gsap.to('.mr-ph i', { scale: 1.06, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('.mr-bk img', { scale: 1.03, y: -3, transformOrigin: '50% 100%', duration: 4.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  /* sampul: label, nama, dan kartu tamu muncul bergantian; latar bunga mendekat pelan */
  L.intro = function () {
    if (!motion()) return;
    run(function () {
      gsap.fromTo('.mr-cover-bg i', { scale: 1.1 }, { scale: 1, duration: 6, ease: 'sine.out' });
      gsap.from('.mr-cover-in > *', { autoAlpha: 0, y: 18, duration: 0.9, stagger: 0.25, delay: 0.3, ease: 'power3.out' });
    });
  };

  /* momen pembuka: sampul naik, foto berdua muncul dan menjauh pelan, merak naik di sudut, salam muncul */
  L.open = function (done) {
    if (!motion()) return instant(done);
    run(function () {
      gsap.timeline({ onComplete: done })
        .to('#cover', { yPercent: -100, duration: 0.9, ease: 'power2.inOut' }, 0)
        .from('.mr-greet', { autoAlpha: 0, y: 14, duration: 0.9, ease: 'power2.out' }, 1.4)
        .from('.mr-ph', { autoAlpha: 0, duration: 1.4, ease: 'power2.out' }, 0.4)
        .from('.mr-ph i', { scale: 1.25, duration: 2.4, ease: 'power2.out' }, 0.5)
        .from('.mr-bird', { yPercent: 40, autoAlpha: 0, duration: 1.2, stagger: 0.15, ease: 'power3.out' }, 1.2)
        .from('.mr-bk', { yPercent: 30, autoAlpha: 0, duration: 1, ease: 'power3.out' }, 1.4)
        .from('.mr-nav', { yPercent: 100, duration: 0.6, ease: 'power2.out' }, 1.6)
        .set('#cover', { autoAlpha: 0 });
    });
  };

  function giftSwitch() {
    var btn = document.getElementById('mr-gift-btn'), box = document.getElementById('mr-gift-box');
    if (!btn || !box) return;
    btn.addEventListener('click', function () {
      var open = box.hidden;
      box.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && motion()) gsap.fromTo(box.children, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12, ease: 'power3.out' });
    });
  }
  /* bilah navigasi: gulir ke bagian tanpa mengubah #hash (demo.html memakai #hash sebagai id template), tandai bagian aktif */
  function navLinks() {
    var links = document.querySelectorAll('.mr-nav a');
    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener('click', function (ev) {
        var to = document.getElementById(a.getAttribute('href').slice(1));
        if (!to) return;
        ev.preventDefault();
        to.scrollIntoView({ behavior: motion() ? 'smooth' : 'auto', block: 'start' });
      });
    });
    var mark = function () {
      var cur = null;
      Array.prototype.forEach.call(links, function (a) {
        var s = document.getElementById(a.getAttribute('href').slice(1));
        if (s && s.getBoundingClientRect().top < window.innerHeight * 0.45) cur = a;
      });
      Array.prototype.forEach.call(links, function (a) { if (a === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    window.addEventListener('scroll', function () { window.requestAnimationFrame(mark); }, { passive: true });
    mark();
  }

  L.watch = function () {
    var rn = document.getElementById('rn'), ru = document.getElementById('ru');
    if (rn) rn.placeholder = 'Masukkan nama anda...';
    if (ru) ru.placeholder = 'Masukkan ucapan untuk mempelai...';
    giftSwitch(); navLinks();
    if (!motion()) return;
    run(function () {
      birdLife();
      L.watchCommon();
      var at = function (el, start) { return { trigger: el, start: start || 'top 85%', once: true }; };
      /* judul bagian tertulis dari kiri ke kanan seperti digoreskan pena, sambil naik sedikit */
      gsap.utils.toArray('.mr-h').forEach(function (h) {
        gsap.fromTo(h, { clipPath: 'inset(-30% 100% -30% -5%)', y: 14 },
          { clipPath: 'inset(-30% -5% -30% -5%)', y: 0, duration: 1.6, ease: 'power2.inOut', scrollTrigger: at(h, 'top 88%') });
      });
      /* foto bulat dan medali membesar pelan dari dalam bingkainya */
      gsap.utils.toArray('.mr-round i, .mr-medal i, .mr-wide i').forEach(function (p) {
        gsap.fromTo(p, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'power2.out', scrollTrigger: at(p.parentNode) });
      });
      /* kisah kami: garis tumbuh mengikuti gulir, foto terbuka dari atas */
      if (document.querySelector('.mr-line')) {
        gsap.from('.mr-line-l', { scaleY: 0, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: '.mr-line', start: 'top 75%', end: 'bottom 70%', scrub: 0.5 } });
        gsap.utils.toArray('.mr-st-ph').forEach(function (ph) {
          gsap.fromTo(ph, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power3.inOut', scrollTrigger: at(ph, 'top 88%') });
        });
      }
      /* momen kami: tiap foto muncul bergantian, isinya mengecil dari dekat */
      gsap.utils.toArray('.mr-g').forEach(function (g, i) {
        gsap.from(g, { autoAlpha: 0, y: 24, duration: 0.9, delay: (i % 2) * 0.12, ease: 'power3.out', scrollTrigger: at(g, 'top 92%') });
        gsap.fromTo(g.querySelector('i'), { scale: 1.2 }, { scale: 1, duration: 1.6, delay: (i % 2) * 0.12, ease: 'power2.out', scrollTrigger: at(g, 'top 92%') });
      });
      gsap.fromTo('.mr-end-bg i', { scale: 1 }, { scale: 1.06, duration: 10, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });
  };
  UK.layouts.merak = L;
})(window.UK);

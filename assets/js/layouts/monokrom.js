/* =========================================================
   BINGKAI ABU (layout monokrom): undangan foto minimalis, foto berwarna di bingkai kapsul abu, putih, dan hitam,
   mengikuti alur contoh vitee.id luxury-12 atas keputusan pengguna (lihat CLAUDE.md aturan 2 dan 5).
   Kode, teks, dan foto ditulis ulang; foto memakai foto contoh kita (assets/img/delima/).
   Palet: hitam #151515, abu batu #D2D0CC, putih #FFFFFF, tinta #2A2A2A, tombol #1D1D1D.
   Huruf: Italiana (nama & judul), Playfair Display (nama mempelai & tanggal), Pinyon Script (judul kisah),
     Tinos (teks), Poppins miring (isi kisah), Jost (label tipis).
   Tanpa hiasan: geraknya dari foto dan teks.
   Sampul: tiga foto berganti dengan zoom pelan di balik lapisan gelap.
   Momen pembuka: isi sampul memudar, sampul terangkat ke atas, foto hero mendekat dari jauh, nama muncul per huruf.
   Gerak hidup: foto hero dan penutup zoom pelan terus, deretan foto bergeser ke kiri tanpa henti,
     latar acara paralaks, foto mempelai dan kisah terbuka saat digulir.
   ========================================================= */
(function (UK) {
  var S = UK.sg, run = S.run, motion = S.motion, instant = S.instant, splitIn = S.splitIn, namesOf = S.namesOf;
  var L = S.common();
  L.fonts = 'Italiana&family=Playfair+Display:wght@300;400;500&family=Pinyon+Script&family=Tinos:ital,wght@0,400;0,700;1,400&family=Poppins:ital,wght@1,300&family=Jost:wght@200;300;400&family=Amiri';
  var P = 'assets/img/delima/';
  var AR_RUM = 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ';

  function bg(src, cls) { return '<div class="mk-bg' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><i style="background-image:url(' + src + ')"></i></div>'; }
  function ph(src, label, cls) { return '<div class="mk-ph' + (cls ? ' ' + cls : '') + '" role="img" aria-label="' + label + '" style="background-image:url(' + src + ')"></div>'; }
  /* "Sabtu, 23 Januari 2027" -> { day: 'Sabtu', d: '23', my: 'Januari 2027' } */
  function dateParts(long) {
    var m = /^([^,]+),\s*(\d+)\s+(.+)$/.exec(long || '');
    return m ? { day: m[1], d: m[2], my: m[3] } : { day: '', d: '', my: long || '' };
  }

  L.html = function (c) {
    var e = c.e, nm = UK.esc(namesOf(e, ' & ')), place = UK.esc(e.place || ''), dp = dateParts(e.long);
    var amp = ' <span class="mk-amp">&amp;</span> ';
    var names = e.names.length > 1 ? UK.esc(e.names[0]) + amp + UK.esc(e.names[1]) : UK.esc(e.names[0]);
    var pair = e.people.length > 1;
    /* seperti contoh: mempelai wanita lebih dulu */
    var order = pair ? [1, 0] : [0];
    var people = order.map(function (i, k) {
      var x = e.people[i];
      return (k ? '<div class="mk-and" data-rv>&amp;</div>' : '') +
        '<div class="mk-person">' + ph(P + (pair && i === 1 ? 'wanita.jpg' : 'pria.jpg'), pair ? (i ? 'Foto mempelai wanita' : 'Foto mempelai pria') : 'Foto', 'oval') +
        '<h3 data-rv>' + UK.esc(x.n) + '</h3><p data-rv>' + UK.esc(x.d) + '</p></div>';
    }).join('');
    var events = e.events.map(function (v) {
      return '<div class="mk-ev" data-rv><h3>' + v.n + '</h3>' +
        '<p class="mk-ev-day">' + dp.day + '</p><p class="mk-ev-d">' + dp.d + '</p><p class="mk-ev-my">' + dp.my + '</p>' +
        '<p class="mk-ev-t">Pukul ' + v.t + '</p>' +
        '<span class="mk-ev-ic" aria-hidden="true">' + UK.icon('map', 26) + '</span>' +
        '<p class="mk-ev-at">Bertempat di:<br>' + UK.esc(v.p) + '</p>' +
        '<a class="mk-btn" href="' + v.map + '" target="_blank" rel="noopener">' + UK.icon('map', 16) + 'Lihat Lokasi</a></div>';
    }).join('');
    var strip = [1, 2, 3, 4, 5, 6].map(function (i) { return ph(P + 'momen-' + i + '.jpg', 'Momen ' + i, 'strip'); }).join('');
    /* judul babak ditaruh di atas foto; tanpa foto (sembunyikan: foto-kisah) judul tampil di badan kartu */
    var story = S.story(c, 'mk', function (x, i) {
      return '<div class="mk-st-ph">' + ph(P + 'kisah-' + (i + 1) + '.jpg', 'Foto kisah ' + (i + 1)) + '<span class="mk-st-t" aria-hidden="true">' + x.t + '</span></div>';
    });
    var gal = ['momen-1', 'momen-2', 'momen-3', 'momen-4', 'momen-5', 'momen-6', 'berdua', 'berdua-2'].map(function (k, i) {
      return ph(P + k + '.jpg', 'Momen ' + (i + 1), 'g' + (i > 5 ? ' tall' : ''));
    }).join('');
    var banks = (e.banks || [e.bank]).filter(Boolean).map(function (b) {
      var logo = b.logo ? '<img class="mk-rek-logo" src="assets/img/bank/' + b.logo + '.svg" alt="' + UK.esc(b.name) + '">' : '<b class="mk-rek-bank">' + UK.esc(b.name) + '</b>';
      return '<div class="rek mk-rek" data-rv><div class="mk-rek-top"><i class="mk-chip" aria-hidden="true"></i>' + logo + '</div>' +
        '<div class="mk-rek-bot"><div><b class="mk-rek-own">' + UK.esc(b.owner) + (e.real ? '' : ' (contoh)') + '</b><span class="rek-no">' + b.no + '</span></div>' +
        '<button class="mk-copy copy" type="button">' + UK.icon('copy', 15) + '<span>Salin</span></button></div></div>';
    }).join('');
    var closing = /^assalam/i.test(c.t.greet || '') ? '<p class="mk-end-salam" data-rv>Wassalamualaikum Warahmatullahi Wabarakatuh</p>' : '';

    return '' +
      '<div class="sg-cover mk-cover" id="cover">' +
        '<div class="mk-slides" aria-hidden="true"><i style="background-image:url(' + P + 'berdua.jpg)"></i></div>' +
        '<div class="mk-cover-in">' +
          '<p class="mk-of">The Wedding Of</p><h1 class="mk-cover-nm">' + names + '</h1><p class="mk-cover-d">' + e.long + '</p>' +
          '<div class="mk-to"><div class="sg-to">Kepada Yth.</div><div class="sg-guest" id="guest-name">' + c.guest + '</div></div>' +
          '<button class="mk-btn ghost" id="open-btn" type="button">' + UK.icon('mail', 17) + 'Open Invitation</button>' +
        '</div>' +
      '</div>' +
      '<main class="sg mk" id="inv">' +
        '<section class="mk-sec mk-hero"><div class="mk-bg dim" aria-hidden="true">' +
          ['momen-1', 'berdua-2', 'momen-3'].map(function (k) { return '<i style="background-image:url(' + P + k + '.jpg)"></i>'; }).join('') + '</div>' +
          '<div class="mk-hero-in"><p class="mk-of">The Wedding Of</p><h1 class="mk-hero-nm">' + names + '</h1>' +
          '<p class="mk-hero-q">“Dua hati yang dipertemukan dengan cara-Nya, kini berjanji melangkah bersama dalam satu ikatan.”</p>' +
          '<div class="mk-cd">' + c.parts.countdown + '</div>' +
          '<a class="mk-btn ghost" href="#mk-acara">' + UK.icon('calendar', 16) + 'Save The Date</a></div>' +
        '</section>' +
        '<section class="mk-sec mk-people">' +
          '<h2 class="mk-h it" data-rv>Bride &amp; Groom</h2><p class="mk-greet" data-rv>' + c.t.greet + '</p>' +
          '<p class="mk-lead" data-rv>Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i ' + e.intro + '</p>' +
          '<div class="mk-pill">' + people + '</div>' +
        '</section>' +
        '<section class="mk-sec mk-verse">' +
          '<div class="mk-strip" aria-label="Deretan foto"><div class="mk-strip-in">' + strip + strip + '</div></div>' +
          (c.q.src ? '<p class="mk-src" data-rv>' + c.q.src + '</p>' : '') +
          (/ar-rum/i.test(c.q.src || '') ? '<p class="mk-ar" lang="ar" dir="rtl" data-rv>' + AR_RUM + '</p>' : '') +
          '<p class="mk-q" data-rv>' + c.q.text + '</p>' +
        '</section>' +
        '<section class="mk-sec mk-acara" id="mk-acara">' + bg(P + 'berdua.jpg', 'blur') +
          '<div class="mk-pill glass">' + events + '</div>' +
        '</section>' +
        (e.story ? '<section class="mk-sec mk-story"><h2 class="mk-h" data-rv>' + S.TITLES.story + '</h2>' + story + '</section>' : '') +
        '<section class="mk-sec mk-gal"><h2 class="mk-h" data-rv>' + S.TITLES.moments + '</h2><div class="mk-grid">' + gal + '</div></section>' +
        '<section class="mk-sec mk-gift"><div class="mk-card">' + ph(P + 'berdua.jpg', 'Foto berdua', 'top') +
          '<h2 class="mk-h" data-rv>Wedding Gift</h2>' +
          '<p class="mk-lead" data-rv>Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat memberi kado secara cashless.</p>' +
          banks + '</div></section>' +
        '<section class="mk-sec mk-rsvp"><div class="mk-card"><h2 class="mk-h sm" data-rv>RSVP</h2>' +
          '<p class="mk-lead" data-rv>Kirim ucapan, doa, dan konfirmasi kehadiran Anda.</p><div data-rv>' + c.parts.rsvp + '</div></div></section>' +
        '<footer class="mk-end">' + bg(P + 'berdua-2.jpg', 'dim') +
          '<div class="mk-end-in"><h2 class="mk-end-h" data-rv>Terima Kasih</h2>' +
          '<p data-rv>Atas kehadiran dan doa restu dari Bapak/Ibu/Saudara/i sekalian, kami mengucapkan terima kasih.</p>' + closing +
          '<p class="mk-end-by" data-rv>Kami yang berbahagia</p><p class="mk-end-nm" data-rv>' + names + '</p>' +
          '<small class="sg-credit">Dibuat dengan ' + UK.config.brand + '</small></div>' +
        '</footer>' +
      '</main>';
  };

  /* sampul: satu foto diam dengan zoom pelan; isi naik halus */
  L.intro = function () {
    if (!motion()) return;
    run(function () {
      gsap.fromTo('.mk-slides i', { scale: 1.12 }, { scale: 1, duration: 9, ease: 'none', repeat: -1, yoyo: true });
      gsap.from('.mk-cover-in > *', { y: 22, autoAlpha: 0, duration: 1, stagger: 0.14, ease: 'power3.out', delay: 0.3 });
    });
  };
  /* momen pembuka: isi sampul memudar, sampul terangkat, foto hero mendekat, nama muncul per huruf */
  L.open = function (done) {
    if (!motion()) return instant(done);
    run(function () {
      gsap.timeline({ onComplete: done })
        .to('.mk-cover-in', { autoAlpha: 0, y: -24, duration: 0.5, ease: 'power2.in' })
        .to('#cover', { yPercent: -100, duration: 1.1, ease: 'power3.inOut' }, 0.35);
      gsap.fromTo('.mk-hero .mk-bg i', { scale: 1.3 }, { scale: 1.08, duration: 2.4, ease: 'power3.out', delay: 0.4 });
      splitIn(document.querySelector('.mk-hero-nm'), 'words,chars', { delay: 0.9, stagger: 0.035 });
      gsap.from('.mk-hero .mk-of, .mk-hero-q, .mk-hero .mk-cd, .mk-hero .mk-btn', { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', delay: 1.2 });
    });
  };
  L.watch = function () {
    if (!motion()) return;
    run(function () {
      L.watchCommon();
      /* layar Save The Date: foto berganti silang tiap 4,5 detik, diulang terus */
      var sl = gsap.utils.toArray('.mk-hero .mk-bg i'), tl = gsap.timeline({ repeat: -1, delay: 2.5 });
      gsap.set(sl, { autoAlpha: 0 }); gsap.set(sl[0], { autoAlpha: 1 });
      if (sl.length > 1) sl.forEach(function (s, i) {
        var t = 4.5 * (i + 1);
        tl.to(s, { autoAlpha: 0, duration: 1.6, ease: 'sine.inOut' }, t).to(sl[(i + 1) % sl.length], { autoAlpha: 1, duration: 1.6, ease: 'sine.inOut' }, t);
      });
      /* foto hero & penutup bernapas: zoom pelan bolak-balik */
      gsap.to('.mk-hero .mk-bg i', { scale: 1, duration: 10, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.8 });
      gsap.fromTo('.mk-end .mk-bg i', { scale: 1 }, { scale: 1.12, duration: 12, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      /* deretan foto bergeser ke kiri tanpa henti (isi digandakan, jadi -50% = satu putaran) */
      gsap.to('.mk-strip-in', { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
      /* latar acara paralaks: bergerak lebih lambat dari isi */
      gsap.fromTo('.mk-acara .mk-bg i', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.mk-acara', start: 'top bottom', end: 'bottom top', scrub: true } });
      /* foto mempelai membesar dari kecil, foto kisah & galeri terbuka dari bawah */
      gsap.utils.toArray('#inv .mk-ph.oval').forEach(function (p) {
        gsap.from(p, { scale: 0.82, autoAlpha: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 88%', once: true } });
      });
      gsap.utils.toArray('#inv .mk-st-ph, #inv .mk-ph.g, #inv .mk-ph.top').forEach(function (p, i) {
        gsap.fromTo(p, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut', delay: (i % 3) * 0.1,
          scrollTrigger: { trigger: p, start: 'top 92%', once: true } });
      });
      gsap.utils.toArray('#inv .mk-h, #inv .mk-end-h').forEach(function (h) { splitIn(h, 'words,chars', { stagger: 0.03 }, h); });
    });
  };
  UK.layouts.monokrom = L;
})(window.UK);

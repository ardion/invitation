/* =========================================================
   EDISI KITA (layout majalah): undangan sebagai satu edisi majalah pernikahan. Tanpa hiasan;
   isinya foto, huruf, dan gerak, dengan tata letak majalah cetak yang asimetris.
   Palet: kertas #F2F2EE, tinta #141414, hijau botol #1F3A2E (juga latar gelap), abu tinta #55584F, garis #CFCFC6.
   Huruf: Fraunces (logo nama, judul, angka besar; tegak dan miring), Figtree (isi dan label), Amiri (ayat).
   Sampul: foto penuh dengan nama pasangan sebagai logo majalah; sudut kanan bawah terangkat sedikit, naik turun pelan.
   Momen pembuka: sampul dikelupas seperti kertas; garis lipatan menyapu dari sudut kanan bawah ke kiri atas,
     punggung halaman terlihat di atas lipatan, dan isi undangan tampak di baliknya.
   Gerak hidup: logo nama jatuh per huruf, daftar isi tergaris satu per satu, foto terbuka dengan sapuan diagonal, judul menebal saat digulir,
     foto Momen Kami berserakan lalu tertata,
     huruf inisial dan angka tahun bergeser paralaks, kutipan menebal per kata saat digulir, foto bergeser di dalam angka tanggal,
     angka tanggal menghitung naik, pita judul berjalan mengikuti kecepatan dan arah gulir,
     kolase Momen Kami bergerak dengan kecepatan berbeda tiap foto.
   ========================================================= */
(function (UK) {
  var S = UK.sg, run = S.run, motion = S.motion, instant = S.instant, splitIn = S.splitIn;
  var L = S.common();
  L.fonts = 'Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=Figtree:wght@400;500;600&family=Amiri';
  var P = 'assets/img/delima/';
  var AR_RUM = 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ';

  /* foto: bingkai luar (garis + sela kertas, kena sapuan), b = jendela foto yang memotong, i = gambar yang bergeser (paralaks) */
  function ph(src, label, cls) {
    return '<div class="mj-ph' + (cls ? ' ' + cls : '') + '" role="img" aria-label="' + label + '"><b><i style="background-image:url(' + src + ')"></i></b></div>';
  }
  /* "Sabtu, 14 Februari 2027" -> { day: 'Sabtu', d: '14', my: 'Februari 2027' } */
  function dateParts(long) {
    var m = /^([^,]+),\s*(\d+)\s+(.+)$/.exec(long || '');
    return m ? { day: m[1], d: m[2], my: m[3] } : { day: '', d: '', my: long || '' };
  }

  /* Lipatan kertas pada sampul. s = jarak garis lipatan dari sudut kanan bawah, diukur ke arah U (kiri, sedikit naik).
     Bagian sampul di sisi sudut (dekat pojok) dibuang lewat clip-path #cover; bagian itu dicerminkan ke seberang
     garis lipatan dan digambar sebagai punggung halaman (.mj-flap i). Semua koordinat relatif ke #cover. */
  var U = [-0.9085, -0.4179];
  function foldMax(c) { return c.clientWidth * -U[0] + c.clientHeight * -U[1] + 12; }
  function fold(s) {
    var c = document.getElementById('cover'), f = c && c.querySelector('.mj-flap i');
    if (!c || !f) return;
    var W = c.clientWidth, H = c.clientHeight, pts = [[0, 0], [W, 0], [W, H], [0, H]], keep = [], gone = [];
    var d = function (p) { return (p[0] - W) * U[0] + (p[1] - H) * U[1] - s; };   /* < 0 = sudah terlipat */
    for (var i = 0; i < 4; i++) {
      var a = pts[i], b = pts[(i + 1) % 4], da = d(a), db = d(b);
      (da >= 0 ? keep : gone).push(a);
      if ((da >= 0) !== (db >= 0)) { var t = da / (da - db), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; keep.push(q); gone.push(q); }
    }
    var poly = function (list) { return list.length > 2 ? 'polygon(' + list.map(function (p) { return p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px'; }).join(',') + ')' : 'polygon(0 0, 0 0, 0 0)'; };
    c.style.clipPath = poly(keep);
    f.style.clipPath = poly(gone.map(function (p) { var k = 2 * d(p); return [p[0] - k * U[0], p[1] - k * U[1]]; }));
  }

  L.html = function (c) {
    var e = c.e, dp = dateParts(e.long), pair = e.people.length > 1;
    var names = pair ? UK.esc(e.names[0]) + ' <span class="mj-amp">&amp;</span> ' + UK.esc(e.names[1]) : UK.esc(e.names[0]);
    var plain = UK.esc(S.namesOf(e, ' & '));

    var toc = [
      /* nomor halaman sama dengan nomor di kepala tiap bagian (.mj-folio) */
      ['mj-surat', '03', 'Dari Kami Berdua', 'Sepucuk surat untuk Anda'],
      ['mj-sosok', '05', pair ? 'Sosok' : 'Yang Berbahagia', pair ? 'Mengenal kedua mempelai' : 'Mengenal yang berbahagia'],
      ['mj-tanggal', '07', 'Tanggal & Tempat', 'Catat harinya, simpan lokasinya'],
      e.story ? ['mj-kisah', '11', S.TITLES.story, 'Perjalanan sampai hari ini'] : null,
      ['mj-momen', '15', S.TITLES.moments, 'Album kecil kami']
    ].filter(Boolean).map(function (x) {
      return '<li><a href="#' + x[0] + '"><span class="mj-toc-no">' + x[1] + '</span>' +
        '<span class="mj-toc-t"><b>' + x[2] + '</b><small>' + x[3] + '</small></span></a></li>';
    }).join('');

    var people = e.people.map(function (x, i) {
      var who = pair ? (i ? 'Mempelai wanita' : 'Mempelai pria') : 'Yang berbahagia';
      return '<article class="mj-person' + (i ? ' alt' : '') + '">' +
        '<span class="mj-ini" aria-hidden="true">' + UK.esc((e.names[i] || x.n).charAt(0)) + '</span>' +
        '<div class="mj-crop">' + ph(P + (pair && i === 1 ? 'wanita.jpg' : 'pria.jpg'), 'Foto ' + who.toLowerCase(), 'por') + '</div>' +
        '<div class="mj-person-tx"><p class="mj-kick" data-rv>' + who + '</p><h3 data-rv>' + UK.esc(x.n) + '</h3><p data-rv>' + UK.esc(x.d) + '</p></div>' +
      '</article>';
    }).join('');

    var events = e.events.map(function (v) {
      if (!e.split) return '<div class="mj-ev"><h3 data-rv>' + v.n + '</h3><p class="mj-ev-t" data-rv>' + v.t + '</p></div>';
      /* beda tempat: baris agenda ala majalah, jam besar di kiri, acara dan tempat di kanan */
      var m = /^(\d{1,2}[.:]\d{2})\s*(.*)$/.exec(v.t) || [0, v.t, ''];
      return '<div class="mj-ev mj-row" data-rv><p class="mj-row-t"><b>' + m[1] + '</b>' + (m[2] ? '<span>' + m[2] + '</span>' : '') + '</p>' +
        '<div><h3>' + v.n + '</h3><p class="mj-row-p">' + UK.esc(v.p) + '</p>' +
        '<a class="mj-btn line sm" href="' + v.map + '" target="_blank" rel="noopener">' + UK.icon('map', 15) + 'Petunjuk arah</a></div></div>';
    }).join(e.split ? '' : '<i class="mj-rule" aria-hidden="true"></i>');

    var story = S.story(c, 'mj', function (x, i) { return ph(P + 'kisah-' + (i + 1) + '.jpg', 'Foto kisah ' + (i + 1), 'st'); });

    var gal = ['berdua-2', 'momen-1', 'momen-2', 'momen-3', 'momen-4', 'momen-5', 'momen-6'].map(function (k, i) {
      return ph(P + k + '.jpg', 'Momen ' + (i + 1), 'g g' + (i + 1));
    }).join('');

    var banks = (e.banks || [e.bank]).filter(Boolean).map(function (b) {
      var head = b.logo ? '<img class="mj-rek-logo" src="assets/img/bank/' + b.logo + '.svg" alt="' + UK.esc(b.name) + '">' : '<b class="mj-rek-bank">' + UK.esc(b.name) + '</b>';
      return '<div class="rek mj-rek" data-rv>' + head +
        '<span class="rek-no">' + b.no + '</span><span class="mj-rek-own">a.n. ' + UK.esc(b.owner) + (e.real ? '' : ' (contoh)') + '</span>' +
        '<button class="mj-btn line copy" type="button">' + UK.icon('copy', 16) + '<span>Salin nomor</span></button></div>';
    }).join('');

    var ticker = '<span>' + plain + '</span><i></i><span>' + UK.esc(dp.d + ' ' + dp.my) + '</span><i></i><span>Edisi Pernikahan</span><i></i>';

    return '' +
      '<div class="sg-cover mj-cover" id="cover">' +
        '<div class="mj-cover-ph" aria-hidden="true"><i style="background-image:url(' + P + 'berdua.jpg)"></i></div>' +
        '<div class="mj-cover-in">' +
          '<div class="mj-mast-top"><span>Edisi Pernikahan</span><span>' + dp.my + '</span></div>' +
          '<h1 class="mj-mast">' + names + '</h1>' +
          '<div class="mj-cover-foot">' +
            '<p class="mj-cover-line">Terbit ' + e.long + '</p>' +
            '<div class="mj-to"><div class="sg-to">Dicetak khusus untuk</div><div class="sg-guest" id="guest-name">' + c.guest + '</div></div>' +
            '<button class="mj-btn light" id="open-btn" type="button">' + UK.icon('mail', 17) + 'Buka halaman</button>' +
          '</div>' +
        '</div>' +
        '<div class="mj-flap" aria-hidden="true"><i></i></div>' +
      '</div>' +
      '<main class="sg mj" id="inv">' +
        '<section class="mj-sec mj-toc">' +
          '<div class="mj-folio"><span>Edisi Pernikahan</span><span>02</span></div>' +
          '<h2 class="mj-h">Dalam Edisi Ini</h2>' +
          '<ol class="mj-toc-list">' + toc + '</ol>' +
          '<figure class="mj-toc-fig">' + ph(P + 'berdua-2.jpg', 'Foto berdua', 'wide') +
            '<figcaption data-rv>' + plain + ', menjelang hari pernikahan.</figcaption></figure>' +
        '</section>' +
        '<section class="mj-sec mj-surat" id="mj-surat">' +
          '<div class="mj-surat-bg" aria-hidden="true"><i style="background-image:url(' + P + 'momen-2.jpg)"></i></div>' +
          '<div class="mj-folio"><span>Dari Kami Berdua</span><span>03</span></div>' +
          '<p class="mj-greet" data-rv>' + c.t.greet + '</p>' +
          '<p class="mj-letter" data-rv><span class="mj-drop" aria-hidden="true">D</span><span class="sr">D</span>engan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i ' + e.intro + '</p>' +
          '<blockquote class="mj-pull">' +
            (/ar-rum/i.test(c.q.src || '') ? '<p class="mj-ar" lang="ar" dir="rtl" data-rv>' + AR_RUM + '</p>' : '') +
            '<p class="mj-pull-q">“' + c.q.text + '”</p>' +
            (c.q.src ? '<cite data-rv>' + c.q.src + '</cite>' : '') +
          '</blockquote>' +
          '<div class="mj-sign" data-rv><p>Salam hangat,</p><p class="mj-sign-n">' + names + '</p><i class="mj-sign-l" aria-hidden="true"></i></div>' +
        '</section>' +
        '<section class="mj-sec mj-sosok" id="mj-sosok">' +
          '<div class="mj-folio"><span>' + (pair ? 'Sosok' : 'Yang Berbahagia') + '</span><span>05</span></div>' +
          '<h2 class="mj-h">' + (pair ? 'Sosok' : 'Yang Berbahagia') + '</h2>' +
          people +
        '</section>' +
        '<section class="mj-sec mj-tanggal" id="mj-tanggal">' +
          '<div class="mj-folio"><span>Tanggal &amp; Tempat</span><span>07</span></div>' +
          '<p class="mj-kick" data-rv>' + dp.day + '</p>' +
          '<p class="mj-day" aria-label="' + UK.esc(e.long) + '" style="background-image:url(' + P + 'momen-1.jpg)">' + dp.d + '</p>' +
          '<p class="mj-my" data-rv>' + dp.my + '</p>' +
          '<div class="mj-cd" data-rv>' + c.parts.countdown + '</div>' +
        '</section>' +
        '<section class="mj-sec mj-jadwal">' +
          '<h2 class="mj-h">Jadwal Acara</h2>' +
          '<div class="mj-evs' + (e.split ? ' split' : '') + '">' + events + '</div>' +
          (e.split ? '' : '<div class="mj-place" data-rv><p class="mj-kick">Bertempat di</p><p class="mj-place-n">' + UK.esc(e.place || '') + '</p>' +
            '<a class="mj-btn" href="' + c.mapUrl + '" target="_blank" rel="noopener">' + UK.icon('map', 16) + 'Petunjuk arah</a></div>') +
        '</section>' +
        '<div class="mj-ticker" aria-hidden="true"><div class="mj-ticker-in">' + ticker + ticker + ticker + ticker + '</div></div>' +
        (e.story ? '<section class="mj-sec mj-kisah" id="mj-kisah"><div class="mj-folio"><span>' + S.TITLES.story + '</span><span>11</span></div>' +
          '<h2 class="mj-h">' + S.TITLES.story + '</h2>' + story + '</section>' : '') +
        '<section class="mj-sec mj-momen" id="mj-momen">' +
          '<div class="mj-folio"><span>' + S.TITLES.moments + '</span><span>15</span></div>' +
          '<h2 class="mj-h">' + S.TITLES.moments + '</h2>' +
          '<div class="mj-grid">' + gal + '</div>' +
        '</section>' +
        '<section class="mj-sec mj-hadiah">' +
          '<h2 class="mj-h">Tanda Kasih</h2>' +
          '<p class="mj-lead" data-rv>Doa restu Anda adalah hadiah terbaik bagi kami. Bila ingin berbagi tanda kasih, dapat melalui rekening berikut.</p>' +
          banks +
        '</section>' +
        '<section class="mj-sec mj-pembaca">' +
          '<h2 class="mj-h">Surat Pembaca</h2>' +
          '<p class="mj-lead" data-rv>Tulis ucapan dan doa, lalu kabari kami apakah Anda bisa hadir.</p>' +
          '<div data-rv>' + c.parts.rsvp + '</div>' +
        '</section>' +
        '<footer class="mj-end">' +
          '<div class="mj-end-ph" aria-hidden="true"><i style="background-image:url(' + P + 'berdua-2.jpg)"></i></div>' +
          '<div class="mj-end-in">' +
            '<h2 class="mj-end-h">Sampai jumpa di hari bahagia</h2>' +
            /* penutup singkat seperti sampul belakang majalah: nama dan tanggal saja */
            '<p class="mj-end-nm" data-rv>' + names + '</p><p class="mj-end-d" data-rv>' + e.long + '</p>' +
            '<small class="sg-credit">Dibuat dengan ' + UK.config.brand + '</small>' +
          '</div>' +
        '</footer>' +
      '</main>';
  };

  /* sampul: foto mendekat pelan, logo nama jatuh per huruf, baris sampul naik, sudut terlipat bernapas */
  L.intro = function () {
    if (!motion()) return;
    run(function () {
      gsap.fromTo('.mj-cover-ph i', { scale: 1.1 }, { scale: 1, duration: 8, ease: 'sine.out' });
      gsap.from('.mj-mast-top', { autoAlpha: 0, y: -12, duration: 0.8, ease: 'power3.out', delay: 0.2 });
      splitIn(document.querySelector('.mj-mast'), 'words,chars', { yPercent: -110, stagger: 0.04, duration: 1, delay: 0.35 });
      gsap.from('.mj-cover-foot > *', { autoAlpha: 0, x: -24, duration: 0.9, stagger: 0.15, ease: 'power3.out', delay: 0.9 });
      /* sudut terangkat sedikit lalu turun lagi, mengundang untuk dibuka */
      L._st = { s: 0 };
      gsap.to(L._st, { s: 46, duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.4, onUpdate: function () { fold(L._st.s); } });
    });
  };

  /* momen pembuka: sampul dikelupas dari sudut kanan bawah sampai habis, isi undangan tampak di baliknya */
  L.open = function (done) {
    if (!motion()) return instant(done);
    run(function () {
      var st = L._st || (L._st = { s: 0 }), c = document.getElementById('cover');
      gsap.killTweensOf(st);
      gsap.timeline({ onComplete: done })
        .to(st, { s: foldMax(c), duration: 1.7, ease: 'power2.inOut', onUpdate: function () { fold(st.s); } })
        .set('#cover', { autoAlpha: 0 });
      gsap.from('.mj-toc .mj-folio, .mj-toc .mj-h', { autoAlpha: 0, x: 30, duration: 1, stagger: 0.12, ease: 'power3.out', delay: 0.6 });
    });
  };

  L.watch = function () {
    /* contoh isian di form Surat Pembaca (markup form dari invitation.js, jadi diisi di sini) */
    var rn = document.getElementById('rn'), ru = document.getElementById('ru');
    if (rn) rn.placeholder = 'Nama Anda';
    if (ru) ru.placeholder = 'Tulis ucapan dan doa untuk kami';
    if (!motion()) return;
    run(function () {
      L.watchCommon();
      var at = function (el, start) { return { trigger: el, start: start || 'top 88%', once: true }; };

      /* judul per huruf dari balik masker (judul daftar isi sudah masuk saat sampul dibalik) */
      gsap.utils.toArray('#inv .mj-h, #inv .mj-end-h').forEach(function (h) {
        if (h.closest('.mj-toc')) return;
        splitIn(h, 'words,chars', { stagger: 0.025 }, h);
        /* judul "bernapas": huruf variabel Fraunces menebal dari tipis ke tebal saat judul naik ke tengah layar */
        gsap.fromTo(h, { fontVariationSettings: "'opsz' 144, 'wght' 280" }, { fontVariationSettings: "'opsz' 144, 'wght' 600", ease: 'none',
          scrollTrigger: { trigger: h, start: 'top bottom', end: 'top 42%', scrub: 0.4 } });
      });
      /* daftar isi: tiap baris tergaris dari kiri lalu teksnya masuk */
      gsap.utils.toArray('.mj-toc-list li').forEach(function (li, i) {
        gsap.timeline({ delay: 0.1 + i * 0.12 })
          .from(li, { '--line': 0, duration: 0.7, ease: 'power3.inOut' })
          .from(li.querySelector('a'), { autoAlpha: 0, x: -18, duration: 0.6, ease: 'power3.out' }, 0.25);
      });
      /* foto terbuka dengan sapuan diagonal (foto Momen Kami punya geraknya sendiri di bawah) */
      gsap.utils.toArray('#inv .mj-ph:not(.g)').forEach(function (p, i) {
        gsap.fromTo(p, { clipPath: 'polygon(0% 0%, 0% 0%, -40% 100%, -40% 100%)' },
          { clipPath: 'polygon(0% 0%, 140% 0%, 100% 100%, -40% 100%)', duration: 1.3, ease: 'power3.inOut', delay: (i % 2) * 0.08, scrollTrigger: at(p, 'top 92%') });
      });
      /* Momen Kami: foto mula-mula berserakan seperti cetakan di meja (miring, bergeser, berbayang),
         lalu lurus dan rapi masuk kolase mengikuti gulir */
      var spread = [[-18, 40, -6], [34, -10, 9], [-40, -20, -11], [26, 10, 7], [44, -30, -9], [-36, -40, 12], [20, -50, -6]];
      gsap.utils.toArray('#inv .mj-ph.g').forEach(function (p, i) {
        var v = spread[i % spread.length];
        gsap.fromTo(p, { x: v[0], y: v[1], rotation: v[2], scale: 0.9, boxShadow: '0 18px 34px -10px rgba(0,0,0,.55)' },
          { x: 0, y: 0, rotation: 0, scale: 1, boxShadow: '0 0px 0px 0px rgba(0,0,0,0)', ease: 'power1.out',
            scrollTrigger: { trigger: p, start: 'top 98%', end: 'top 55%', scrub: 0.6 } });
      });
      /* paralaks: gambar di dalam foto, inisial mempelai, dan tahun kisah bergeser lebih lambat dari halaman */
      gsap.utils.toArray('#inv .mj-ph i').forEach(function (img, i) {
        var amt = img.closest('.g') ? [10, 16, 7, 13, 9, 15, 11][i % 7] : 8;
        gsap.fromTo(img, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: img.closest('.mj-ph'), start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      gsap.utils.toArray('.mj-ini, .mj-st-y').forEach(function (el) {
        gsap.fromTo(el, { yPercent: 30 }, { yPercent: -30, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      /* huruf pertama surat membesar */
      /* latar foto surat bergeser lebih lambat dari halaman; garis tanda tangan tergores dari kiri */
      gsap.fromTo('.mj-surat-bg i', { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.mj-surat', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from('.mj-sign-l', { scaleX: 0, transformOrigin: '0% 50%', duration: 1.2, ease: 'power3.inOut', delay: 0.3, scrollTrigger: at('.mj-sign', 'top 90%') });
      gsap.from('.mj-drop', { scale: 0.4, autoAlpha: 0, transformOrigin: '0% 0%', duration: 1, ease: 'back.out(1.6)', scrollTrigger: at('.mj-surat') });
      /* kutipan "terbaca": kata demi kata menebal dari pudar ke penuh, mengikuti gulir */
      var pq = document.querySelector('.mj-pull-q');
      if (pq && window.SplitText) {
        gsap.fromTo(SplitText.create(pq, { type: 'words' }).words, { opacity: 0.2 },
          { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: pq, start: 'top 82%', end: 'bottom 48%', scrub: true } });
      }
      /* foto di dalam angka tanggal bergeser pelan dari atas ke bawah */
      gsap.fromTo('.mj-day', { backgroundPosition: '50% 0%' }, { backgroundPosition: '50% 100%', ease: 'none',
        scrollTrigger: { trigger: '.mj-tanggal', start: 'top bottom', end: 'bottom top', scrub: true } });
      /* angka tanggal menghitung naik */
      var day = document.querySelector('.mj-day'), d = parseInt(day && day.textContent, 10);
      if (d > 1) {
        var n = { v: 1 };
        day.textContent = '1';
        gsap.to(n, { v: d, duration: 1.6, ease: 'power2.out', snap: { v: 1 }, onUpdate: function () { day.textContent = n.v; }, scrollTrigger: at(day, 'top 80%') });
      }
      /* garis pemisah jadwal tumbuh dari atas */
      /* garis pemisah acara (hanya ada bila satu tempat; bila beda tempat acara tampil sebagai baris agenda) */
      if (document.querySelector('.mj-rule')) gsap.from('.mj-rule', { scaleY: 0, transformOrigin: '50% 0%', duration: 1, ease: 'power3.inOut', scrollTrigger: at('.mj-evs') });
      /* pita judul berjalan (isi diulang empat kali, -50% = dua ulangan) */
      var tick = gsap.to('.mj-ticker-in', { xPercent: -50, duration: 30, ease: 'none', repeat: -1 }), push;
      tick.totalTime(30 * 200);   /* mulai jauh dari awal supaya bisa diputar mundur tanpa berhenti di titik nol */
      /* pita ikut gulir: makin cepat digulir makin laju, gulir ke atas = pita berbalik arah, lalu kembali pelan */
      ScrollTrigger.create({ trigger: '#inv', start: 'top top', end: 'bottom bottom', onUpdate: function (self) {
        var dir = self.direction, boost = Math.min(Math.abs(self.getVelocity()) / 250, 8);
        if (push) push.kill();
        push = gsap.timeline().to(tick, { timeScale: dir * (1 + boost), duration: 0.25, ease: 'power2.out' })
          .to(tick, { timeScale: dir, duration: 1.2, ease: 'power2.out' });
      } });
      /* sampul belakang: foto bernapas pelan */
      gsap.fromTo('.mj-end-ph i', { scale: 1 }, { scale: 1.1, duration: 12, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });
  };
  /* link daftar isi: gulir ke bagiannya tanpa mengubah #hash, karena demo.html memakai #hash sebagai id template.
     Dipasang sekali di document, jadi tetap berlaku saat "kurangi gerakan" aktif (watch tidak berjalan). */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('.mj a[href^="#mj-"]'), to = a && document.getElementById(a.getAttribute('href').slice(1));
    if (!to) return;
    ev.preventDefault();
    to.scrollIntoView({ behavior: motion() ? 'smooth' : 'auto', block: 'start' });
  });
  UK.layouts.majalah = L;
})(window.UK);

/* EN-KA ortak sistem: merkezi tema + 6 öğeli dock + EN-KAI orb + ilk ziyaret rehberi.
   Tema yalnızca header'daki butondan değişir. Dock'ta ayar yoktur.
   EN-KAI butonu (rehber tamamlandıysa) doğrudan chatbot.html açar. */
(function () {
  'use strict';

  var PREFS_KEY = 'enka-prefs-v2';
  var TOUR_KEY = 'enka_site_onboarding_completed_v1';

  /* ── Tercihler / tema ── */
  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }
  var prefs = loadPrefs();
  function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {} }
  function resolvedTheme() {
    if (prefs.theme === 'light' || prefs.theme === 'dark') return prefs.theme;
    var legacy = null;
    try { legacy = localStorage.getItem('enka-theme'); } catch (e) {}
    if (legacy === 'light' || legacy === 'dark') return legacy;
    var h = new Date().getHours();
    return (h >= 19 || h < 7) ? 'dark' : 'light';
  }
  function applyTheme() {
    var t = resolvedTheme();
    var el = document.documentElement;
    el.dataset.theme = t;
    el.classList.toggle('dark', t === 'dark');
    el.classList.toggle('light', t !== 'dark');
    try {
      localStorage.setItem('enka-theme', t);
      localStorage.setItem('enkalens-theme', t);
      localStorage.setItem('dailyBriefMode', t);
      localStorage.setItem('manualTheme', t);
    } catch (e) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#18181B' : '#F7F6F2');
    return t;
  }
  function reducedMotion() {
    return (prefs.reduceMotion === true) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.motion === 'reduced';
  }
  function applyMotion() {
    document.documentElement.dataset.motion = reducedMotion() ? 'reduced' : 'ok';
    if (reducedMotion()) {
      document.querySelectorAll('video[autoplay]').forEach(function (v) { try { v.pause(); } catch (e) {} });
    }
  }
  window.EnkaTheme = {
    get: resolvedTheme,
    toggle: function () {
      prefs.theme = resolvedTheme() === 'dark' ? 'light' : 'dark';
      savePrefs(); applyTheme();
    }
  };

  /* ── İkonlar ── */
  var ICON = {
    home: '<svg class="dock-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
    layers: '<svg class="dock-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>',
    ruler: '<svg class="dock-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17 17 3l4 4L7 21l-4-4Z"/><path d="m8 16 1.5 1.5M11 13l1.5 1.5M14 10l1.5 1.5"/></svg>',
    chat: '<svg class="dock-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5Z"/></svg>',
    calc: '<svg class="dock-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    insta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/></svg>'
  };
  function orbSVG() {
    return '<svg class="enkai-orb-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<circle cx="24" cy="24" r="22.5" fill="var(--orb-glow)"/>' +
      '<circle cx="24" cy="24" r="19" fill="url(#enkaiOrbGrad)"/>' +
      '<g class="enkai-eyes">' +
        '<rect class="enkai-eye" x="15.5" y="19" width="5" height="9.5" rx="2.5" fill="#FFFFFF"/>' +
        '<rect class="enkai-eye" x="27.5" y="19" width="5" height="9.5" rx="2.5" fill="#FFFFFF"/>' +
      '</g></svg>';
  }
  var page = (window.location.pathname.split('/').pop() || 'index.html');
  function routeOf(f) {
    if (!f || f === 'index.html' || f === 'index-7.html') return 'home';
    if (f.indexOf('urunler') === 0) return 'urunler';
    if (f.indexOf('kalip') === 0) return 'kalip';
    if (f.indexOf('metraj') === 0) return 'metraj';
    if (f.indexOf('chatbot') === 0) return 'enkai';
    return '';
  }

  /* ── Dock ── */
  var dockWrap = null, enkaiBtn = null;
  function buildDock() {
    if (document.getElementById('enkaDockWrap')) { dockWrap = document.getElementById('enkaDockWrap'); return; }
    var defs = document.createElement('div');
    defs.setAttribute('aria-hidden', 'true');
    defs.innerHTML = '<svg width="0" height="0" style="position:absolute" focusable="false"><defs>' +
      '<radialGradient id="enkaiOrbGrad" cx="35%" cy="28%" r="85%">' +
      '<stop offset="0%" stop-color="var(--orb-3)"/><stop offset="48%" stop-color="var(--orb-1)"/><stop offset="100%" stop-color="var(--orb-2)"/>' +
      '</radialGradient></defs></svg>';
    document.body.appendChild(defs);

    var wrap = document.createElement('div');
    wrap.className = 'dock-wrap';
    wrap.id = 'enkaDockWrap';
    wrap.innerHTML =
      '<section class="dock-panel" id="contactPanel" aria-label="Bize ulaşın" hidden>' +
        '<div class="dp-head"><div><h2>Bize ulaşın</h2><p>Güçlükaya Mah. Zileliler Cad. NO:9/A Keçiören / Ankara</p></div>' +
        '<button class="dp-close" type="button" data-close aria-label="Kapat">' + ICON.close + '</button></div>' +
        '<div class="contact-rows">' +
          '<a href="https://wa.me/905368938558" target="_blank" rel="noopener">' + ICON.chat + '<div>WhatsApp<span>+90 536 893 85 58</span></div></a>' +
          '<a href="tel:+905368938558">' + ICON.phone + '<div>Hemen ara<span>+90 536 893 85 58</span></div></a>' +
          '<a href="https://www.instagram.com/enka_kumascilik_a.s/" target="_blank" rel="noopener">' + ICON.insta + '<div>Instagram<span>@enka_kumascilik_a.s</span></div></a>' +
          '<a href="https://maps.app.goo.gl/QDJ8ei1FDQk6J7mv8" target="_blank" rel="noopener">' + ICON.pin + '<div>Yol tarifi<span>Google Haritalar’da aç</span></div></a>' +
        '</div>' +
      '</section>' +
      '<div class="dock-row">' +
      '<nav class="dock" aria-label="Hızlı gezinme">' +
        '<a href="index.html" data-route="home" data-tour="home">' + ICON.home + '<span>Ana Menü</span>' + '</a>' +
        '<a href="urunler.html" data-route="urunler" data-tour="urunler">' + ICON.layers + '<span>Ürünler</span>' + '</a>' +
        '<a href="kalip-koleksiyonu.html" data-route="kalip" data-tour="kalip">' + ICON.ruler + '<span>Kalıplar</span>' + '</a>' +
        '<button type="button" class="dock-contact" id="dockContactBtn" data-tour="contact" aria-expanded="false" aria-controls="contactPanel">' + ICON.chat + '<span>Bize Ulaşın</span>' + '</button>' +
        '<a href="metraj.html" data-route="metraj" data-tour="metraj">' + ICON.calc + '<span>Metraj</span>' + '</a>' +
      '</nav>' +
      '<a href="chatbot.html" class="enkai-float" id="dockEnkaiBtn" data-route="enkai" data-tour="enkai" aria-label="EN-KAI’ye danış" title="EN-KAI">' + orbSVG() + '<span class="sr-only">EN-KAI</span></a>' +
      '</div>';
    document.body.appendChild(wrap);
    dockWrap = wrap;
    enkaiBtn = wrap.querySelector('#dockEnkaiBtn');

    var route = routeOf(page);
    wrap.querySelectorAll('a[data-route]').forEach(function (a) {
      if (a.getAttribute('data-route') === route) a.setAttribute('aria-current', 'page');
    });
    document.querySelectorAll('.main-nav a, .mobile-nav a').forEach(function (a) {
      if (route && routeOf((a.getAttribute('href') || '').split('/').pop()) === route) a.setAttribute('aria-current', 'page');
    });

    var panel = wrap.querySelector('#contactPanel');
    var contactBtn = wrap.querySelector('#dockContactBtn');
    function setContact(open) {
      panel.hidden = !open;
      contactBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) requestAnimationFrame(function () { panel.classList.add('open'); });
      else panel.classList.remove('open');
    }
    contactBtn.addEventListener('click', function () { setContact(panel.hidden); });
    wrap.querySelector('[data-close]').addEventListener('click', function () { setContact(false); });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !wrap.contains(e.target)) setContact(false);
    });
    window.addEventListener('enka:open-contact', function () { setContact(true); });
    window.EnkaDock = { openContact: function () { setContact(true); } };

    initEyes();
  }

  /* ── Göz bakışları (aralıklı, zarif) ── */
  var eyeTimer = null;
  function initEyes() {
    if (reducedMotion() || eyeTimer) return;
    var spots = [[0, 0], [1.5, 0.3], [-1.5, 0.3], [0.4, -0.9], [0, 1.1], [1.2, -0.5]];
    function look() {
      var s = spots[Math.floor(Math.random() * spots.length)];
      document.querySelectorAll('.enkai-eyes').forEach(function (g) {
        g.setAttribute('transform', 'translate(' + s[0] + ' ' + s[1] + ')');
      });
      eyeTimer = setTimeout(look, 2400 + Math.random() * 2200);
    }
    eyeTimer = setTimeout(look, 1800);
  }

  /* ── Header ── */
  var TIPS = [
    { t: 'Metraj hesapla', h: 'metraj.html' },
    { t: 'Yol tarifi al', h: 'https://maps.app.goo.gl/QDJ8ei1FDQk6J7mv8', ext: true },
    { t: 'Hava durumuna bak', h: 'dailybrief.html' },
    { t: 'Kalıp Koleksiyonu’nu keşfet', h: 'kalip-koleksiyonu.html' },
    { t: 'Ürünleri incele', h: 'urunler.html' },
    { t: 'EN-KAI’ye danış', h: 'chatbot.html' }
  ];
  function initHeader() {
    var header = document.getElementById('siteHeader');
    var themeBtn = document.getElementById('themeToggle');
    var menuBtn = document.getElementById('menuBtn');
    if (themeBtn && header) {
      themeBtn.addEventListener('click', function () { window.EnkaTheme.toggle(); });
    }
    if (menuBtn && header) {
      menuBtn.addEventListener('click', function () {
        var open = header.classList.toggle('menu-open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    /* Header yuksekligi sabittir: scroll'da boyut degisimi yok (titreme/sicrama onlenir) */
    var tip = document.getElementById('headerTip');
    var isHomePage = (!page || page === 'index.html' || page === 'index-7.html');
    if (tip && !isHomePage) { tip.remove(); tip = null; }
    if (tip) {
      var tipText = tip.querySelector('span');
      var route = routeOf(page);
      var startOrder = { kalip: 4, urunler: 3, metraj: 0, home: 1, enkai: 5 };
      var idx = (startOrder[route] != null ? startOrder[route] : 0);
      var tipTimer = null, tipBusy = false;
      function showTip(i) {
        var item = TIPS[i % TIPS.length];
        tip.href = item.h;
        if (item.ext) { tip.target = '_blank'; tip.rel = 'noopener'; }
        else { tip.removeAttribute('target'); tip.removeAttribute('rel'); }
        if (tipText) tipText.textContent = item.t;
        tip.setAttribute('aria-label', item.t);
      }
      function advanceTip() {
        if (tipBusy) return;
        tipBusy = true;
        tip.classList.add('fade');
        setTimeout(function () {
          idx = (idx + 1) % TIPS.length;
          showTip(idx);
          tip.classList.remove('fade');
          tipBusy = false;
        }, reducedMotion() ? 0 : 340);
      }
      showTip(idx);
      window.EnkaTip = { next: advanceTip, index: function () { return idx; }, all: TIPS };
      if (!reducedMotion()) {
        tipTimer = setInterval(function () {
          if (!document.hidden) advanceTip();
        }, 4200);
      }
    }
  }

  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ── İlk ziyaret rehberi ── */
  var STEPS = [
    { type: 'intro', title: 'Merhaba! Ben EN-KAI.', text: '<p>EN-KA KUMAŞ’a hoş geldin! Sana önce sitemizi kısaca tanıtayım. Birlikte keşfedelim!</p>' },
    { dock: 'home', title: 'Ana Menü', text: '<p>Buradan ana sayfamıza ulaşabilirsin. EN-KA KUMAŞ’ın öne çıkan koleksiyonlarını, güncel içeriklerini ve Halk Günü duyurularını keşfedebilirsin.</p>' },
    { dock: 'urunler', title: 'Ürünler', text: '<p>Ürünler bölümünde kumaş çeşitlerimizi inceleyebilirsin. Beğendiğin kumaşları keşfedebilir ve ürün detaylarına ulaşabilirsin.</p>' },
    { dock: 'kalip', title: 'Kalıplar', text: '<p>Yeni Kalıp Koleksiyonumuz burada! Farklı kalıp seçeneklerini inceleyebilir ve koleksiyonumuzu keşfedebilirsin.</p>' },
    { dock: 'contact', title: 'Bize Ulaşın', text: '<p>Bizimle iletişime geçmek, sorularını iletmek ve EN-KA KUMAŞ’a ulaşmak için bu bölümü kullanabilirsin.</p>' },
    { dock: 'metraj', title: 'Metraj', text: '<p>Alacağın veya kullanacağın kumaş için metraj hesaplamalarını bu bölümden gerçekleştirebilirsin.</p>' },
    { dock: 'enkai', title: 'EN-KAI', text: '<p>Ve işte ben! EN-KAI. Tekstil, kumaş ve dikiş konularında sana yardımcı olmak için buradayım. Şimdi de kendimi biraz daha yakından tanıtayım!</p>' },
    { type: 'final', title: 'Merhaba, ben EN-KAI!',
      text: '<p>EN-KA KUMAŞ’ın yapay zekâ destekli tekstil asistanıyım. Kumaşlar, dikiş, kalıplar ve tekstil projeleri hakkında sana yardımcı olmak için buradayım.</p>' +
            '<p>Kumaşının fotoğrafını yükleyebilir, özelliklerini öğrenebilir, dikim tavsiyeleri alabilir ve hayalindeki tasarıma uygun kumaş ve kalıp önerileri keşfedebilirsin.</p>' +
            '<p>İster teknik bir soru sor ister yeni bir proje hakkında fikir al. Tekstil yolculuğunda sana eşlik etmeye hazırım!</p>' +
            '<p class="tour-lens">Fotoğraf analizini sitemizdeki <a href="enkalens.html">EN-KA Lens</a> ile de hemen deneyebilirsin.</p>' }
  ];

  var tour = { active: false, idx: 0, overlay: null, orb: null, card: null, bubble: null, startRect: null };

  function tourDone() {
    try { return localStorage.getItem(TOUR_KEY) === '1'; } catch (e) { return false; }
  }
  function markTourDone() {
    try { localStorage.setItem(TOUR_KEY, '1'); } catch (e) {}
  }

  function buildTourDom() {
    if (tour.overlay) return;
    var overlay = document.createElement('div');
    overlay.id = 'tourOverlay'; overlay.setAttribute('aria-hidden', 'true'); overlay.hidden = true;
    document.body.appendChild(overlay);

    var orb = document.createElement('div');
    orb.id = 'tourOrb'; orb.setAttribute('aria-hidden', 'true'); orb.hidden = true;
    orb.innerHTML = orbSVG();
    document.body.appendChild(orb);

    var card = document.createElement('section');
    card.id = 'tourCard';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Site tanıtımı');
    card.setAttribute('aria-live', 'polite');
    card.hidden = true;
    card.innerHTML =
      '<div class="tour-top"><span class="tour-count" id="tourCount"></span>' +
      '<button type="button" class="tour-skip" id="tourSkip">Bilgilendirmeyi Atla</button></div>' +
      '<h2 id="tourTitle" tabindex="-1"></h2>' +
      '<div class="tour-text" id="tourText"></div>' +
      '<div class="tour-actions">' +
        '<button type="button" class="btn btn-ghost btn-sm" id="tourBack">Geri</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="tourDoneBtn" hidden>Tamam</button>' +
        '<button type="button" class="btn btn-accent btn-sm" id="tourNext">İleri</button>' +
        '<button type="button" class="btn btn-accent btn-sm" id="tourTry" hidden>Beni Dene</button>' +
      '</div>';
    document.body.appendChild(card);

    var bubble = document.createElement('div');
    bubble.id = 'enkaiBubble'; bubble.textContent = 'Ben buradayım.'; bubble.hidden = true;
    document.body.appendChild(bubble);

    tour.overlay = overlay; tour.orb = orb; tour.card = card; tour.bubble = bubble;

    card.querySelector('#tourSkip').addEventListener('click', function () { finishTour('skip'); });
    card.querySelector('#tourBack').addEventListener('click', function () { showStep(tour.idx - 1); });
    card.querySelector('#tourNext').addEventListener('click', function () {
      var now = Date.now();
      if (now - (tour.lastAdvance || 0) < 450) return;
      tour.lastAdvance = now;
      showStep(tour.idx + 1);
    });
    card.querySelector('#tourDoneBtn').addEventListener('click', function () { finishTour('done'); });
    card.querySelector('#tourTry').addEventListener('click', function () { finishTour('try'); });
    document.addEventListener('keydown', function (e) {
      if (tour.active && e.key === 'Escape') finishTour('skip');
    });
  }

  function dockItem(key) {
    return document.querySelector('.dock-wrap [data-tour="' + key + '"]');
  }
  function placeOrb(cx, cy, scale) {
    var size = tour.orb.offsetWidth || 96;
    /* merkezden transform ile konumla: left/top merkez-x/y eksi yarı boy */
    tour.orb.style.left = '0px'; tour.orb.style.top = '0px';
    tour.orb.style.transformOrigin = '0 0';
    var tx = cx - size / 2, ty = cy - size / 2;
    tour.orb.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
  }
  function orbFromDock() {
    if (!enkaiBtn) return;
    var r = enkaiBtn.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    /* dock orb'unun merkezinden başla ve büyüyerek hedefe uç */
    var size = tour.orb.offsetWidth || 96;
    tour.orb.style.transition = 'none';
    tour.orb.style.transformOrigin = 'center center';
    tour.orb.style.left = (cx - size / 2) + 'px';
    tour.orb.style.top = (cy - size / 2) + 'px';
    tour.orb.style.transform = 'scale(0.48)';
    tour.orb.getBoundingClientRect();
    tour.orb.style.transition = '';
    tour.orb.style.left = '0px'; tour.orb.style.top = '0px';
    tour.orb.style.transformOrigin = '0 0';
  }

  function showStep(i) {
    if (i < 0 || i >= STEPS.length) return;
    tour.idx = i;
    var step = STEPS[i];
    var isIntro = step.type === 'intro', isFinal = step.type === 'final';
    tour.card.scrollTop = 0;
    tour.card.querySelector('#tourTitle').textContent = step.title;
    tour.card.querySelector('#tourText').innerHTML = step.text;
    tour.card.querySelector('#tourCount').textContent = isIntro || isFinal ? '' : (i + ' / 6');
    tour.card.querySelector('#tourBack').hidden = isIntro || i === 0;
    tour.card.querySelector('#tourNext').hidden = isFinal;
    tour.card.querySelector('#tourDoneBtn').hidden = !isFinal;
    tour.card.querySelector('#tourTry').hidden = !isFinal;

    document.querySelectorAll('.dock-wrap .tour-spot').forEach(function (el) { el.classList.remove('tour-spot'); });

    var spotItem = step.dock ? dockItem(step.dock) : null;
    if (spotItem) spotItem.classList.add('tour-spot');
    tour.lastAdvance = Date.now();
    /* Orb, kartın üst kenarına yaslanır; konum kart ölçülerek hesaplanır (çakışma yok) */
    requestAnimationFrame(function () {
      if (!tour.active) return;
      var cardRect = tour.card.getBoundingClientRect();
      var cx = window.innerWidth / 2, scale = 0.95;
      if (spotItem) {
        var r = spotItem.getBoundingClientRect();
        cx = Math.min(Math.max(r.left + r.width / 2, cardRect.left + 46), Math.max(cardRect.left + 46, cardRect.right - 46));
        scale = 0.8;
      }
      if (isFinal) scale = 1.05;
      var cy = Math.max(72, cardRect.top - (isIntro || isFinal ? 52 : 38));
      if (reducedMotion()) tour.orb.style.transition = 'none';
      placeOrb(cx, cy, scale);
      if (reducedMotion()) tour.orb.style.transition = '';
    });
  }

  function startTour() {
    if (tour.active || tourDone()) return;
    buildTourDom();
    if (!enkaiBtn) return;
    tour.active = true;
    document.body.classList.add('touring');
    tour.overlay.hidden = false;
    tour.orb.hidden = false;
    tour.card.hidden = false;
    requestAnimationFrame(function () {
      tour.overlay.classList.add('open');
      tour.card.classList.add('open');
    });
    if (reducedMotion()) {
      showStep(0);
    } else {
      orbFromDock();
      requestAnimationFrame(function () { showStep(0); });
    }
  }

  function finishTour(action) {
    if (!tour.active) return;
    tour.active = false;
    markTourDone();
    document.querySelectorAll('.dock-wrap .tour-spot').forEach(function (el) { el.classList.remove('tour-spot'); });
    tour.card.classList.remove('open');
    tour.overlay.classList.remove('open');
    if (action === 'try') {
      tour.card.hidden = true; tour.orb.hidden = true; tour.overlay.hidden = true;
      document.body.classList.remove('touring');
      window.location.href = 'chatbot.html';
      return;
    }
    /* orbu bağımsız EN-KAI butonuna geri uçur */
    if (!reducedMotion() && enkaiBtn) {
      var r = enkaiBtn.getBoundingClientRect();
      placeOrb(r.left + r.width / 2, r.top + r.height / 2, 0.48);
    }
    setTimeout(function () {
      tour.card.hidden = true; tour.orb.hidden = true; tour.overlay.hidden = true;
      document.body.classList.remove('touring');
    }, reducedMotion() ? 0 : 680);
    if (action === 'done' && enkaiBtn) {
      var b = tour.bubble, r2 = enkaiBtn.getBoundingClientRect();
      b.style.right = Math.max(12, window.innerWidth - r2.right) + 'px';
      b.style.bottom = (window.innerHeight - r2.top + 12) + 'px';
      b.hidden = false;
      requestAnimationFrame(function () { b.classList.add('show'); });
      setTimeout(function () {
        b.classList.remove('show');
        setTimeout(function () { b.hidden = true; }, 350);
      }, 3400);
    }
  }

  window.EnkaTour = { start: startTour, done: tourDone };

  function maybeStartTour() {
    if (tourDone()) return;
    if (page.indexOf('chatbot') === 0 || page.indexOf('dailybrief') === 0) return;
    setTimeout(startTour, 750);
  }

  function initVideos() {
    /* Arka plan videolari: yalnizca gorunure yakinken oynar, ekran disinda durur.
       Yuklenemezse poster/kart zemini gorunur kalir (siyah/bos alan yok). */
    var vids = Array.prototype.slice.call(document.querySelectorAll('video[autoplay]'));
    vids.forEach(function (v) {
      function gone() { v.classList.add('video-missing'); }
      var src = v.querySelector('source');
      if (src) src.addEventListener('error', gone);
      v.addEventListener('error', gone);
    });
    if (!vids.length || reducedMotion()) {
      if (reducedMotion()) vids.forEach(function (v) { try { v.pause(); } catch (e) {} });
      return;
    }
    function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { if (!document.hidden) play(en.target); }
          else { try { en.target.pause(); } catch (e) {} }
        });
      }, { rootMargin: '280px 0px', threshold: 0.04 });
      vids.forEach(function (v) { io.observe(v); });
    } else {
      vids.forEach(play);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) vids.forEach(function (v) { try { v.pause(); } catch (e) {} });
    });
  }

  function init() {
    document.documentElement.classList.add('js');
    applyTheme();
    applyMotion();
    initVideos();
    initHeader();
    buildDock();
    initReveal();
    maybeStartTour();
    setInterval(function () {
      if (!(prefs.theme === 'light' || prefs.theme === 'dark')) applyTheme();
    }, 60000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

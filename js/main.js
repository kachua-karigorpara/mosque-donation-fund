(function () {
  'use strict';
  var I = window.I18N || { t: function (s) { return s; }, bn: function (n) { return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); }, lang: function () { return 'bn'; }, init: function () {} };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- মোবাইল মেনু ---------- */
  var burger = $('#burger'), nav = $('#nav'), header = $('header');
  var navbg = $('#navbg');
  function setMenu(open) {
    nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open);
    if (navbg) navbg.classList.toggle('show', open);
    document.body.classList.toggle('noscroll', open);
  }
  if (navbg) navbg.addEventListener('click', function () { setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1199 && nav.classList.contains('open')) setMenu(false); });
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('scroll', function () { header.classList.toggle('scrolled', window.scrollY > 10); }, { passive: true });

  /* ---------- সক্রিয় মেনু লিংক ---------- */
  var links = $$('nav a.l');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) io.observe(s); });
  }

  /* ---------- হিরো স্লাইডার (৫ স্লাইড) ---------- */
  var slider = $('.slider'), slides = $$('.slide', slider), dotsBox = $('.dots', slider);
  var cur = 0, timer = null, DELAY = 5500;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dots = slides.map(function (_, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('data-i18n-skip', ''); b.setAttribute('aria-label', I.t('স্লাইড') + ' ' + I.bn(i + 1));
    b.addEventListener('click', function () { go(i); restart(); });
    dotsBox.appendChild(b); return b;
  });
  function go(n) {
    cur = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle('active', i === cur); s.setAttribute('aria-hidden', i !== cur); });
    dots.forEach(function (d, i) { d.classList.toggle('on', i === cur); });
  }
  function start() { if (!reduce) timer = setInterval(function () { go(cur + 1); }, DELAY); }
  function stop() { clearInterval(timer); }
  function restart() { stop(); start(); }
  $('.prev', slider).addEventListener('click', function () { go(cur - 1); restart(); });
  $('.next', slider).addEventListener('click', function () { go(cur + 1); restart(); });
  slider.addEventListener('mouseenter', stop);
  slider.addEventListener('mouseleave', start);
  slider.addEventListener('focusin', stop);
  slider.addEventListener('focusout', start);
  // সোয়াইপ
  var x0 = null;
  slider.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 45) { go(cur + (dx < 0 ? 1 : -1)); restart(); }
    x0 = null;
  });
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : restart(); });
  go(0); start();

  /* ---------- টোস্ট ও কপি ---------- */
  var toastEl = $('#toast'), tm;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tm); tm = setTimeout(function () { toastEl.classList.remove('on'); }, 1900); }
  $$('.cp').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-copy');
      try { navigator.clipboard.writeText(v).then(function () { toast(I.t('কপি হয়েছে:') + ' ' + v); }, function () { toast(I.t('নম্বর:') + ' ' + v); }); }
      catch (e) { toast(I.t('নম্বর:') + ' ' + v); }
    });
  });

  /* ---------- ভিডিও (YouTube আইডি থাকলে প্লেয়ার খুলবে) ---------- */
  var vb = $('#video-btn');
  var sb = $('#short-btn');
  // YouTube থাম্বনেইল পাওয়া গেলে ডামি পোস্টারের বদলে সেটি দেখাবে (ইন্টারনেট না থাকলে পোস্টারই থাকবে)
  [vb, sb].forEach(function (btn) {
    if (!btn) return;
    var vid = btn.getAttribute('data-video-id'), poster = $('img', btn);
    if (!vid || !poster) return;
    var im = new Image();
    im.onload = function () { if (im.naturalWidth > 200) poster.src = im.src; };
    im.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(vid) + '/hqdefault.jpg';
  });
  // ক্লিক করলে ভিডিও গ্যালারির মতোই পপআপে খুলবে
  vb.addEventListener('click', function () { openV(vb); });
  if (sb) sb.addEventListener('click', function () { openV(sb); });

  /* ---------- ভিডিও গ্যালারি: ফিল্টার ---------- */
  var cat = 'all', yr = 'all', cards = $$('#videos .vcard'), empty = $('#vempty');
  function filt() {
    var n = 0;
    cards.forEach(function (c) {
      var ok = (cat === 'all' || c.dataset.cat === cat) && (yr === 'all' || c.dataset.year === yr);
      c.hidden = !ok; if (ok) n++;
    });
    empty.hidden = n > 0;
  }
  function tab(sel, fn) {
    var bs = $$(sel);
    bs.forEach(function (b) { b.addEventListener('click', function () { bs.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); fn(b); filt(); }); });
  }
  tab('#videos .vside button', function (b) { cat = b.dataset.f; });
  tab('#videos .vyears button', function (b) { yr = b.dataset.y; });

  /* ---------- ভিডিও পপআপ ---------- */
  var modal = $('#vmodal'), player = $('#vplayer'), vtitle = $('#vtitle'), lastBtn = null;
  function openV(card) {
    lastBtn = card;
    var id = card.dataset.videoId;
    $('#vmodal .mbox').classList.toggle('short', card.dataset.ratio === 'short');
    vtitle.textContent = I.t(card.dataset.title);
    player.innerHTML = '';
    if (id) {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&playsinline=1';
      f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = I.t(card.dataset.title);
      player.appendChild(f);
    } else {
      player.innerHTML = '<div class="mph"><div><b>' + I.t(card.dataset.title) + '</b><br>' + I.t('এখানে আপনার ভিডিও চলবে (ডামি)।') + '<br><small>' + I.t('data-video-id এ YouTube আইডি বসান।') + '</small></div></div>';
    }
    modal.hidden = false; document.body.classList.add('noscroll'); $('#vclose').focus();
  }
  function closeV() {
    modal.hidden = true; player.innerHTML = ''; document.body.classList.remove('noscroll');
    if (lastBtn) lastBtn.focus();
  }
  cards.forEach(function (c) { c.addEventListener('click', function () { openV(c); }); });
  $('#vclose').addEventListener('click', closeV);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeV(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeV(); });

  /* ---------- ছবির গ্যালারি: ফিল্টার ও পৃষ্ঠা ---------- */
  function bn(n) { return I.bn(n); }
  var items = $$('.pitem'), pcat = 'all', page = 1, PER = 12, pyr = 'all', pager = $('#pager'), pempty = $('#pempty');
  function filtered() { return items.filter(function (it) { return (pcat === 'all' || it.dataset.cat === pcat) && (pyr === 'all' || it.dataset.year === pyr); }); }
  function renderPhotos() {
    var list = filtered(), pages = Math.max(1, Math.ceil(list.length / PER));
    if (page > pages) page = pages;
    items.forEach(function (it) { it.hidden = true; });
    list.slice((page - 1) * PER, page * PER).forEach(function (it) { it.hidden = false; });
    pempty.hidden = list.length > 0;
    pager.innerHTML = '';
    if (pages < 2) return;
    function btn(label, p, opt) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('data-i18n-skip', '');
      if (opt && opt.on) b.classList.add('on');
      if (opt && opt.dis) b.disabled = true;
      if (opt && opt.aria) b.setAttribute('aria-label', opt.aria);
      b.addEventListener('click', function () { page = p; renderPhotos(); });
      pager.appendChild(b);
    }
    btn('‹', page - 1, { dis: page === 1, aria: I.t('আগের পৃষ্ঠা') });
    var shown = [];
    for (var p = 1; p <= pages; p++) if (p === 1 || p === pages || Math.abs(p - page) <= 1 || pages <= 6) shown.push(p);
    shown.forEach(function (p, i) {
      if (i && p - shown[i - 1] > 1) { var sp = document.createElement('span'); sp.textContent = '…'; pager.appendChild(sp); }
      btn(bn(p), p, { on: p === page });
    });
    btn('›', page + 1, { dis: page === pages, aria: I.t('পরের পৃষ্ঠা') });
  }
  var pbs = $$('.pside button');
  pbs.forEach(function (b) { b.addEventListener('click', function () { pbs.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); pcat = b.dataset.f; page = 1; renderPhotos(); }); });
  var pys = $$('.pyears button');
  pys.forEach(function (b) { b.addEventListener('click', function () { pys.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); pyr = b.dataset.y; page = 1; renderPhotos(); }); });
  renderPhotos();

  /* ---------- লাইটবক্স + জুম ---------- */
  var lb = $('#lbox'), stage = $('#lstage'), limg = $('#limg'), lcap = $('#lcap'), zl = $('#zlvl');
  var seq = [], idx = 0, sc = 1, tx = 0, ty = 0, lastOpener = null;
  var MIN = 1, MAX = 6;
  function apply() {
    var w = limg.offsetWidth * (sc - 1) / 2, h = limg.offsetHeight * (sc - 1) / 2;
    tx = Math.max(-w, Math.min(w, tx)); ty = Math.max(-h, Math.min(h, ty));
    if (sc === 1) { tx = 0; ty = 0; }
    limg.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + sc + ')';
    zl.textContent = bn(Math.round(sc * 100)) + '%';
  }
  function zoomTo(v) { sc = Math.max(MIN, Math.min(MAX, v)); apply(); }
  function setCap() { var it = seq[idx]; if (it) lcap.textContent = I.t(it.dataset.title) + ' (' + bn(idx + 1) + '/' + bn(seq.length) + ')'; }
  function show(i) {
    idx = (i + seq.length) % seq.length;
    var it = seq[idx]; limg.src = it.dataset.src; limg.alt = it.dataset.title;
    setCap();
    sc = 1; tx = 0; ty = 0; apply();
  }
  function openLb(it, list) {
    seq = list || filtered(); lastOpener = it; lb.hidden = false; document.body.classList.add('noscroll');
    show(seq.indexOf(it)); $('#lclose').focus();
  }
  function closeLb() { lb.hidden = true; document.body.classList.remove('noscroll'); limg.removeAttribute('src'); if (lastOpener) lastOpener.focus(); }
  items.forEach(function (it) { it.addEventListener('click', function () { openLb(it); }); });
  // "নির্মাণকাজ এক নজরে" সেকশনের ছবি: একই লাইটবক্সে খুলবে (শুধু এই ৪টি ছবির মধ্যে আগে-পরে যাওয়া যাবে)
  var shots = $$('#shots .shot');
  shots.forEach(function (it) { it.addEventListener('click', function () { openLb(it, shots); }); });
  $('#lclose').addEventListener('click', closeLb);
  $('#lprev').addEventListener('click', function () { show(idx - 1); });
  $('#lnext').addEventListener('click', function () { show(idx + 1); });
  $('#zin').addEventListener('click', function () { zoomTo(sc * 1.4); });
  $('#zout').addEventListener('click', function () { zoomTo(sc / 1.4); });
  $('#zrst').addEventListener('click', function () { zoomTo(1); });
  stage.addEventListener('click', function (e) {
    if (moved) return;
    var r = limg.getBoundingClientRect();
    var onImg = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!onImg) closeLb();
  });
  stage.addEventListener('wheel', function (e) { e.preventDefault(); zoomTo(sc * (e.deltaY < 0 ? 1.18 : 1 / 1.18)); }, { passive: false });
  limg.addEventListener('dblclick', function () { zoomTo(sc > 1 ? 1 : 2.5); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === '+' || e.key === '=') zoomTo(sc * 1.4);
    else if (e.key === '-') zoomTo(sc / 1.4);
  });
  // ড্র্যাগ ও পিঞ্চ
  var ptr = {}, startD = 0, startSc = 1, moved = false;
  function dist() { var k = Object.keys(ptr); if (k.length < 2) return 0; var a = ptr[k[0]], b = ptr[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
  stage.addEventListener('pointerdown', function (e) {
    ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; moved = false; stage.classList.add('drag');
    try { stage.setPointerCapture(e.pointerId); } catch (x) {}
    if (Object.keys(ptr).length === 2) { startD = dist(); startSc = sc; }
  });
  stage.addEventListener('pointermove', function (e) {
    var p = ptr[e.pointerId]; if (!p) return;
    var n = Object.keys(ptr).length;
    if (n === 2) { ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; if (startD) zoomTo(startSc * dist() / startD); moved = true; return; }
    var dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
    ptr[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (sc > 1) { tx += dx; ty += dy; apply(); }
  });
  function up(e) {
    var p = ptr[e.pointerId]; delete ptr[e.pointerId]; stage.classList.remove('drag');
    if (p && sc === 1 && !Object.keys(ptr).length) {
      // জুম ছাড়া সোয়াইপ করলে ছবি বদলাবে
      var dx = e.clientX - swipeX0; if (Math.abs(dx) > 70) show(idx + (dx < 0 ? 1 : -1));
    }
    setTimeout(function () { moved = false; }, 0);
  }
  var swipeX0 = 0;
  stage.addEventListener('pointerdown', function (e) { swipeX0 = e.clientX; });
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  /* ---------- ভাষা পরিবর্তনে গতিশীল অংশ হালনাগাদ ---------- */
  document.addEventListener('langchange', function () {
    dots.forEach(function (d, i) { d.setAttribute('aria-label', I.t('স্লাইড') + ' ' + I.bn(i + 1)); });
    renderPhotos();
    if (!lb.hidden) { setCap(); apply(); }
    if (!modal.hidden && lastBtn) { vtitle.textContent = I.t(lastBtn.dataset.title); }
  });
  I.init();
  /* ---------- মার্কি: স্ক্রিন অনুযায়ী গতি, হোভারে থামা ---------- */
  var mq = $('.mq marquee');
  if (mq && typeof mq.stop === 'function') {
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var tune = function () {
      var w = window.innerWidth;
      mq.setAttribute('scrollamount', w < 641 ? 2 : (w < 1200 ? 3 : 4));
      mq.stop(); if (!still) mq.start();
    };
    tune();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(tune, 200); });
    if (!still) {
      mq.addEventListener('mouseenter', function () { mq.stop(); });
      mq.addEventListener('mouseleave', function () { mq.start(); });
    }
  }
})();

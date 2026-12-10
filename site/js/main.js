/* ==========================================================================
   A little place called you — interactions
   ========================================================================== */
(function () {
  'use strict';

  var doc = document, root = doc.documentElement, win = window;
  var motionQuery = win.matchMedia('(prefers-reduced-motion: reduce)');
  function reduced() { return motionQuery.matches; }
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  var entered = false;
  var main = $('#main');

  /* ------------------------------------------------------------------
     Pixel gardens
     ------------------------------------------------------------------ */
  var SF = win.Sunflower;
  var grassURL = SF.grass();
  $$('.grass').forEach(function (g) { g.style.backgroundImage = 'url(' + grassURL + ')'; });

  function plant(container, specs, base, step) {
    return specs.map(function (s, i) {
      var o = {};
      for (var k in s) o[k] = s[k];
      o.delay = base + i * step + (s.extra || 0);
      var el = SF.create(o);
      if (s.opt) el.classList.add('opt');
      container.appendChild(el);
      return el;
    });
  }

  // Left and right answer each other: same family, mirrored rhythm.
  var leftSpecs = [
    { R: 11, stem: 74, petals: 14, rot: 0.2, bend: 1, leaves: [[0.18, 'r'], [0.42, 'l'], [0.66, 'r']] },
    { R: 9, stem: 50, petals: 12, rot: 0.5, bend: -1, leaves: [[0.25, 'l'], [0.55, 'r']] },
    { R: 8, stem: 30, petals: 11, rot: 0.9, bend: 0, leaves: [[0.35, 'r']] }
  ];
  var rightSpecs = [
    { R: 11, stem: 66, petals: 13, rot: 0.7, bend: -1, leaves: [[0.2, 'l'], [0.48, 'r'], [0.7, 'l']] },
    { R: 10, stem: 44, petals: 12, rot: 0.1, bend: 1, leaves: [[0.3, 'r'], [0.58, 'l']] },
    { R: 7, stem: 24, petals: 10, rot: 0.4, bend: 0, leaves: [[0.4, 'l']] }
  ];
  var sideFlowers = []
    .concat(plant($('#garden-left'), leftSpecs, 0.2, 0.7))
    .concat(plant($('#garden-right'), rightSpecs, 0.55, 0.7));

  // Small pair of clumps for the hero on phones and tablets.
  var heroGarden = $('#hero-garden');
  var heroFlowers = [];
  (function () {
    var grass = doc.createElement('div'); grass.className = 'grass';
    grass.style.backgroundImage = 'url(' + grassURL + ')';
    var a = doc.createElement('div'); a.className = 'pair';
    var b = doc.createElement('div'); b.className = 'pair';
    heroGarden.appendChild(grass); heroGarden.appendChild(a); heroGarden.appendChild(b);
    heroFlowers = plant(a, [
      { R: 9, stem: 40, petals: 12, rot: 0.3, bend: 1, leaves: [[0.25, 'r'], [0.55, 'l']] },
      { R: 7, stem: 22, petals: 10, rot: 0.8, leaves: [[0.4, 'r']] }
    ], 0.3, 0.6).concat(plant(b, [
      { R: 7, stem: 26, petals: 10, rot: 0.2, leaves: [[0.4, 'l']] },
      { R: 10, stem: 46, petals: 13, rot: 0.6, bend: -1, leaves: [[0.22, 'l'], [0.5, 'r']] }
    ], 0.6, 0.6));
  })();

  // The closing garden: a full row, fewer stems on small screens.
  var finalGarden = $('#final-garden');
  var finalFlowers = plant(finalGarden, [
    { R: 8, stem: 34, petals: 11, rot: 0.1, leaves: [[0.4, 'r']], opt: true },
    { R: 10, stem: 56, petals: 13, rot: 0.6, bend: 1, leaves: [[0.25, 'l'], [0.55, 'r']] },
    { R: 7, stem: 26, petals: 10, rot: 0.3, leaves: [[0.4, 'l']], opt: true },
    { R: 11, stem: 72, petals: 14, rot: 0.9, bend: -1, leaves: [[0.2, 'r'], [0.45, 'l'], [0.7, 'r']] },
    { R: 9, stem: 44, petals: 12, rot: 0.2, leaves: [[0.3, 'l'], [0.6, 'r']] },
    { R: 12, stem: 80, petals: 15, rot: 0.45, bend: 1, leaves: [[0.18, 'l'], [0.4, 'r'], [0.62, 'l']] },
    { R: 9, stem: 46, petals: 12, rot: 0.75, leaves: [[0.3, 'r'], [0.6, 'l']] },
    { R: 11, stem: 68, petals: 13, rot: 0.05, bend: -1, leaves: [[0.2, 'l'], [0.46, 'r'], [0.7, 'l']] },
    { R: 7, stem: 24, petals: 10, rot: 0.5, leaves: [[0.4, 'r']], opt: true },
    { R: 10, stem: 52, petals: 12, rot: 0.85, bend: 1, leaves: [[0.28, 'r'], [0.56, 'l']] },
    { R: 8, stem: 32, petals: 11, rot: 0.35, leaves: [[0.4, 'l']], opt: true }
  ], 0, 0);
  // bloom from the centre outwards
  var mid = (finalFlowers.length - 1) / 2;
  finalFlowers.forEach(function (f, i) { f.style.setProperty('--d', (Math.abs(i - mid) * 0.35).toFixed(2) + 's'); });

  function bloom(list) { list.forEach(function (f) { f.classList.add('bloom'); }); }
  function rebloom(list) {
    list.forEach(function (f) { f.classList.remove('bloom'); });
    void doc.body.offsetWidth;
    bloom(list);
  }

  // Small pixel details
  var sproutURL = SF.sprout();
  $('#opening-sprout').src = sproutURL;
  $$('.more-sprout').forEach(function (im) { im.src = sproutURL; });
  var tiny = SF.create({ R: 9, stem: 4, petals: 12, rot: 0.3, leaves: [] });
  var headImgs = $$('.sf-l', tiny);
  // compose the bloomed head into one image for the letter stamp and record label
  (function () {
    var w = parseInt(tiny.style.getPropertyValue('--cw'), 10);
    var c = doc.createElement('canvas'); c.width = w; c.height = w;
    var g = c.getContext('2d');
    var loaded = 0, imgs = [], srcs = [headImgs[2].src, headImgs[3].src, headImgs[4].src];
    srcs.forEach(function (src, i) {
      var im = new Image();
      im.onload = function () {
        loaded++;
        if (loaded === srcs.length) {
          srcs.forEach(function (_, j) { g.drawImage(imgs[j], 0, 0); });
          var url = c.toDataURL();
          $('#paper-stamp').src = url;
          $('#disc-flower').src = url;
        }
      };
      imgs[i] = im;
      im.src = src;
    });
  })();

  /* ------------------------------------------------------------------
     Floating petals
     ------------------------------------------------------------------ */
  var petalsBox = $('#petals');
  function startPetals() {
    if (reduced() || petalsBox.childElementCount) return;
    var url = SF.petal();
    var count = win.innerWidth < 700 ? 6 : 11;
    for (var i = 0; i < count; i++) {
      var p = doc.createElement('span');
      p.className = 'petal';
      var dur = 18 + Math.random() * 14;
      p.style.setProperty('--x', (Math.random() * 100).toFixed(1) + 'vw');
      p.style.setProperty('--dur', dur.toFixed(1) + 's');
      p.style.setProperty('--delay', (-Math.random() * dur).toFixed(1) + 's');
      p.style.setProperty('--drift', ((Math.random() - 0.3) * 30).toFixed(1) + 'vw');
      p.style.setProperty('--s', (Math.random() < 0.5 ? 3 : 4) + 'px');
      p.style.setProperty('--fl', (2.4 + Math.random() * 2.4).toFixed(1) + 's');
      p.innerHTML = '<i style="background-image:url(' + url + ')"></i>';
      petalsBox.appendChild(p);
    }
  }
  doc.addEventListener('visibilitychange', function () {
    petalsBox.classList.toggle('paused', doc.hidden);
  });

  /* ------------------------------------------------------------------
     Smooth, eased in-page scrolling
     ------------------------------------------------------------------ */
  var scrollAnim = null;
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function cancelScroll() {
    if (!scrollAnim) return;
    cancelAnimationFrame(scrollAnim.raf);
    root.style.scrollBehavior = '';
    scrollAnim = null;
  }
  function smoothScrollTo(y) {
    cancelScroll();
    var max = root.scrollHeight - win.innerHeight;
    y = Math.max(0, Math.min(max, y));
    if (reduced()) { root.style.scrollBehavior = 'auto'; win.scrollTo(0, y); root.style.scrollBehavior = ''; return; }
    var start = win.pageYOffset, dist = y - start;
    var dur = Math.min(1600, Math.max(700, Math.abs(dist) * 0.45));
    var t0 = null;
    root.style.scrollBehavior = 'auto';
    scrollAnim = {};
    function step(ts) {
      if (t0 === null) t0 = ts;
      var t = Math.min(1, (ts - t0) / dur);
      win.scrollTo(0, start + dist * easeInOut(t));
      if (t < 1) scrollAnim.raf = requestAnimationFrame(step);
      else { root.style.scrollBehavior = ''; scrollAnim = null; }
    }
    scrollAnim.raf = requestAnimationFrame(step);
  }
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) {
    win.addEventListener(ev, cancelScroll, { passive: true });
  });
  function scrollToEl(el) {
    var navH = 56;
    smoothScrollTo(el.getBoundingClientRect().top + win.pageYOffset - (el.id === 'home' ? 0 : navH));
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var target = doc.getElementById(a.getAttribute('href').slice(1));
    if (!target) return;
    e.preventDefault();
    scrollToEl(target);
    if (history.replaceState) history.replaceState(null, '', a.getAttribute('href'));
  });

  /* ------------------------------------------------------------------
     Scroll reveals
     ------------------------------------------------------------------ */
  function startReveals() {
    var items = $$('.reveal');
    if (!('IntersectionObserver' in win)) { items.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------
     Navigation: hide on the way down, return on the way up
     ------------------------------------------------------------------ */
  var nav = $('#site-nav'), toTop = $('#to-top');
  var lastY = 0, ticking = false;
  function onScroll() {
    var y = win.pageYOffset;
    if (Math.abs(y - lastY) > 6) {
      nav.classList.toggle('hidden', y > lastY && y > 240 && !scrollAnim);
      lastY = y;
    }
    nav.classList.toggle('scrolled', y > 20);
    toTop.classList.toggle('show', y > win.innerHeight * 0.8);
    ticking = false;
  }
  win.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  nav.addEventListener('focusin', function () { nav.classList.remove('hidden'); });
  toTop.addEventListener('click', function () {
    smoothScrollTo(0);
    var t = $('#hero-title');
    setTimeout(function () { t.focus({ preventScroll: true }); }, reduced() ? 0 : 900);
  });

  if ('IntersectionObserver' in win) {
    var links = {};
    $$('.site-nav nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        $$('.site-nav nav a.active').forEach(function (a) { a.classList.remove('active'); a.removeAttribute('aria-current'); });
        var a = links[e.target.id];
        if (a) { a.classList.add('active'); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section').forEach(function (s) { spy.observe(s); });

    // finale: let the side flowers step aside for the full garden
    var finaleIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { root.classList.toggle('at-finale', e.isIntersecting); });
    }, { rootMargin: '0px 0px -55% 0px' });
    finaleIO.observe($('#promise'));

    // the floating mini player steps aside while the full player is visible
    var playerIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { root.classList.toggle('player-in-view', e.isIntersecting); });
    }, { threshold: 0.15 });
    playerIO.observe($('#player'));

    var gardenIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && entered) { bloom(finalFlowers); gardenIO.disconnect(); }
      });
    }, { threshold: 0.2 });
    gardenIO.observe(finalGarden);
  } else {
    bloom(finalFlowers);
  }
  $('#replay').addEventListener('click', function () {
    rebloom(finalFlowers);
    if (win.innerWidth < 900) rebloom(heroFlowers);
  });

  /* ------------------------------------------------------------------
     Music
     ------------------------------------------------------------------ */
  var audio = $('#audio');
  var seek = $('#seek'), vol = $('#volume');
  var tCur = $('#t-cur'), tDur = $('#t-dur'), miniFill = $('#mini-fill');
  var seeking = false, targetVol = 0.7, fadeRaf = null;
  var STORE = 'mj-song-time';

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function fill(range, pct) { range.style.setProperty('--fill', pct + '%'); }

  // iOS ignores element volume; hide the slider there and keep mute.
  (function () {
    var before = audio.volume;
    audio.volume = 0.5;
    if (audio.volume !== 0.5) root.classList.add('no-volume');
    audio.volume = before;
  })();
  audio.volume = targetVol;
  fill(vol, targetVol * 100);

  function syncPlay() {
    var playing = !audio.paused && !audio.ended;
    root.classList.toggle('is-playing', playing);
    $$('[data-play]').forEach(function (b) { b.setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' our song'); });
  }
  function syncTime() {
    var d = audio.duration, t = audio.currentTime;
    if (!seeking && isFinite(d) && d > 0) {
      seek.value = (t / d * 100).toFixed(1);
      fill(seek, t / d * 100);
      miniFill.style.transform = 'scaleX(' + (t / d).toFixed(4) + ')';
    }
    tCur.textContent = fmt(t);
  }
  function syncVol() {
    var muted = audio.muted || audio.volume === 0;
    root.classList.toggle('is-muted', muted);
    var m = $('[data-mute]');
    m.setAttribute('aria-pressed', String(audio.muted));
    m.setAttribute('aria-label', audio.muted ? 'Unmute' : 'Mute');
    if (!fadeRaf) { vol.value = audio.muted ? 0 : audio.volume; fill(vol, (audio.muted ? 0 : audio.volume) * 100); }
  }

  function play(fade) {
    cancelAnimationFrame(fadeRaf); fadeRaf = null;
    if (fade && !reduced() && !root.classList.contains('no-volume')) {
      audio.volume = 0;
      var t0 = null;
      var step = function (ts) {
        if (t0 === null) t0 = ts;
        var k = Math.min(1, (ts - t0) / 2200);
        audio.volume = targetVol * k;
        if (k < 1) fadeRaf = requestAnimationFrame(step);
        else { fadeRaf = null; syncVol(); }
      };
      fadeRaf = requestAnimationFrame(step);
    } else {
      audio.volume = targetVol;
    }
    var p = audio.play();
    if (p && p.catch) p.catch(function () { cancelAnimationFrame(fadeRaf); fadeRaf = null; audio.volume = targetVol; syncPlay(); });
  }

  $$('[data-play]').forEach(function (b) {
    b.addEventListener('click', function () { if (audio.paused) play(false); else audio.pause(); });
  });
  $('[data-mute]').addEventListener('click', function () {
    audio.muted = !audio.muted;
    if (!audio.muted && audio.volume === 0) { targetVol = 0.5; audio.volume = targetVol; }
  });
  vol.addEventListener('input', function () {
    cancelAnimationFrame(fadeRaf); fadeRaf = null;
    targetVol = parseFloat(vol.value);
    audio.volume = targetVol;
    audio.muted = targetVol === 0;
    fill(vol, targetVol * 100);
  });
  seek.addEventListener('input', function () {
    seeking = true;
    fill(seek, seek.value);
    if (isFinite(audio.duration)) tCur.textContent = fmt(seek.value / 100 * audio.duration);
  });
  seek.addEventListener('change', function () {
    if (isFinite(audio.duration)) audio.currentTime = seek.value / 100 * audio.duration;
    seeking = false;
  });

  audio.addEventListener('play', syncPlay);
  audio.addEventListener('pause', syncPlay);
  audio.addEventListener('ended', syncPlay);
  audio.addEventListener('timeupdate', syncTime);
  audio.addEventListener('volumechange', syncVol);
  audio.addEventListener('loadedmetadata', function () {
    tDur.textContent = fmt(audio.duration);
    var saved = parseFloat(sessionStorage.getItem(STORE));
    if (saved > 0 && saved < audio.duration - 2 && audio.currentTime < 1) audio.currentTime = saved;
    syncTime();
  });
  // remember where the song was, so a refresh picks it back up
  var saveEvery = 0;
  audio.addEventListener('timeupdate', function () {
    if (++saveEvery % 8 === 0) try { sessionStorage.setItem(STORE, audio.currentTime.toFixed(1)); } catch (e) { /* private mode */ }
  });
  win.addEventListener('pagehide', function () {
    try { sessionStorage.setItem(STORE, audio.currentTime.toFixed(1)); } catch (e) { /* private mode */ }
  });
  syncVol();

  /* ------------------------------------------------------------------
     Opening → enter
     ------------------------------------------------------------------ */
  var opening = $('#opening');
  if ('inert' in main) main.inert = true;
  win.scrollTo(0, 0);

  function enter() {
    if (entered) return;
    entered = true;
    if ($('#music-opt').checked) play(true);   // inside the click: allowed to make sound

    opening.classList.add('leaving');
    if ('inert' in main) main.inert = false;
    root.classList.remove('locked');
    root.classList.add('entered');
    setTimeout(function () { opening.hidden = true; }, reduced() ? 0 : 1500);

    setTimeout(function () {
      startReveals();
      bloom(sideFlowers);
      bloom(heroFlowers);
      startPetals();
    }, reduced() ? 0 : 500);

    $('#hero-title').focus({ preventScroll: true });
  }
  $('#enter-btn').addEventListener('click', enter);
  opening.addEventListener('keydown', function (e) {
    // keep keyboard focus inside the opening card
    if (e.key !== 'Tab') return;
    var f = [$('#enter-btn'), $('#music-opt')];
    var i = f.indexOf(doc.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });
  $('#enter-btn').focus({ preventScroll: true });

  /* ------------------------------------------------------------------
     Photo reel ("Us, so far")
     ------------------------------------------------------------------ */
  $$('[data-reel]').forEach(function (wrap) {
    var reel = $('.reel', wrap), items = $$('.reel-item', reel);
    var prev = $('.reel-prev', wrap), next = $('.reel-next', wrap), dotsBox = $('.reel-dots', wrap);
    var cur = 0, raf = null, freeTimer = null;

    var dots = items.map(function (_, i) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Photo ' + (i + 1) + ' of ' + items.length);
      b.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(b);
      return b;
    });

    function centerOf(i) { var it = items[i]; return it.offsetLeft + it.offsetWidth / 2 - reel.clientWidth / 2; }
    function nearest() {
      var mid = reel.scrollLeft + reel.clientWidth / 2, best = 0, bd = Infinity;
      items.forEach(function (it, i) {
        var d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid);
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    }
    function mark(i) {
      cur = i;
      items.forEach(function (it, j) { it.classList.toggle('current', j === i); });
      dots.forEach(function (d, j) { d.setAttribute('aria-current', j === i ? 'true' : 'false'); });
      prev.disabled = i === 0;
      next.disabled = i === items.length - 1;
    }
    function go(i) {
      i = Math.max(0, Math.min(items.length - 1, i));
      mark(i);
      reel.scrollTo({ left: centerOf(i), behavior: reduced() ? 'auto' : 'smooth' });
    }
    reel.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = null; var n = nearest(); if (n !== cur) mark(n); });
    }, { passive: true });
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    reel.addEventListener('keydown', function (e) {
      if (e.target !== reel) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    });

    // Mouse drag that glides: follow the cursor, then ease to the nearest photo.
    var drag = null, justDragged = false;
    reel.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      clearTimeout(freeTimer);
      drag = { x: e.clientX, left: reel.scrollLeft, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0 };
    });
    win.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; reel.classList.add('dragging'); }
      if (!drag.moved) return;
      var now = performance.now();
      drag.v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT);
      drag.lastX = e.clientX; drag.lastT = now;
      reel.scrollLeft = drag.left - dx;
    });
    win.addEventListener('pointerup', function () {
      if (!drag) return;
      var d = drag; drag = null;
      if (!d.moved) return;
      justDragged = true;
      setTimeout(function () { justDragged = false; }, 0);
      // keep snapping off while we glide, so nothing jumps
      reel.classList.add('free');
      reel.classList.remove('dragging');
      var target = nearest();
      if (Math.abs(d.v) > 0.4 && target === cur) target = cur + (d.v < 0 ? 1 : -1);
      go(target);
      freeTimer = setTimeout(function () { reel.classList.remove('free'); }, 900);
    });
    reel.addEventListener('click', function (e) {
      if (justDragged) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    win.addEventListener('resize', function () {
      reel.style.scrollBehavior = 'auto';
      reel.scrollLeft = centerOf(cur);
      reel.style.scrollBehavior = '';
    });
    // start on the first photo once the images have their size
    function init() { reel.style.scrollBehavior = 'auto'; reel.scrollLeft = centerOf(0); reel.style.scrollBehavior = ''; mark(0); }
    var first = $('img', items[0]);
    if (first.complete) init(); else first.addEventListener('load', init);
    mark(0);
  });

  /* ------------------------------------------------------------------
     Letter
     ------------------------------------------------------------------ */
  var stage = $('#letter-stage'), openBtn = $('#open-letter');
  openBtn.addEventListener('click', function () {
    stage.classList.add('open');
    openBtn.setAttribute('aria-expanded', 'true');
    var paper = $('#letter-paper');
    paper.setAttribute('tabindex', '-1');
    setTimeout(function () {
      stage.classList.add('opened');
      paper.focus({ preventScroll: true });
      scrollToEl(stage);
    }, reduced() ? 0 : 1500);
  });

  /* ------------------------------------------------------------------
     Lightbox with sliding transitions and swipe
     ------------------------------------------------------------------ */
  var lb = $('#lightbox'), lbStage = $('.lb-stage', lb), lbImg = $('.lb-img', lb);
  var lbCap = $('.lb-cap', lb), lbCount = $('.lb-count', lb);
  var lbItems = [], lbIndex = 0, lbOpener = null, lbBusy = false;
  var SLIDE_OUT = 'transform .34s cubic-bezier(.55,0,.8,.3), opacity .3s ease';
  var SLIDE_IN = 'transform .7s cubic-bezier(.22,1,.36,1), opacity .5s ease';

  function lbFill(i) {
    var t = lbItems[i];
    lbImg.src = t.getAttribute('data-full');
    lbImg.alt = $('img', t).alt;
    lbCap.textContent = t.getAttribute('data-caption') || '';
    lbCount.textContent = (i + 1) + ' / ' + lbItems.length;
  }
  function setStage(x, opacity, transition) {
    lbStage.style.transition = transition || 'none';
    lbStage.style.transform = x ? 'translate3d(' + x + ',0,0)' : '';
    lbStage.style.opacity = opacity == null ? '' : String(opacity);
  }
  function lbOpen(trigger) {
    var g = trigger.getAttribute('data-group');
    lbItems = $$('[data-lb][data-group="' + g + '"]');
    lbIndex = Math.max(0, lbItems.indexOf(trigger));
    lbOpener = trigger;
    lb.classList.toggle('lb-single', lbItems.length < 2);
    setStage(0, null);
    lbFill(lbIndex);
    lb.hidden = false;
    root.classList.add('lb-locked');
    requestAnimationFrame(function () { requestAnimationFrame(function () { lb.classList.add('open'); }); });
    $('.lb-close', lb).focus();
  }
  function lbClose() {
    lb.classList.remove('open');
    root.classList.remove('lb-locked');
    setTimeout(function () { lb.hidden = true; lbImg.removeAttribute('src'); }, reduced() ? 0 : 450);
    if (lbOpener) lbOpener.focus({ preventScroll: true });
  }
  function lbGo(dir) {
    if (lbBusy || lbItems.length < 2) return;
    lbBusy = true;
    var nextI = (lbIndex + dir + lbItems.length) % lbItems.length;
    var pre = new Image();
    pre.src = lbItems[nextI].getAttribute('data-full');
    var ready = pre.decode ? pre.decode().catch(function () {}) : Promise.resolve();
    if (reduced()) {
      ready.then(function () { lbIndex = nextI; lbFill(nextI); lbBusy = false; });
      return;
    }
    setStage((-dir * 14) + 'vw', 0, SLIDE_OUT);
    Promise.all([ready, wait(340)]).then(function () {
      lbIndex = nextI;
      lbFill(nextI);
      setStage((dir * 14) + 'vw', 0);
      void lbStage.offsetWidth;
      setStage(0, 1, SLIDE_IN);
      setTimeout(function () { lbBusy = false; }, 380);
    });
  }

  doc.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-lb]');
    if (t) lbOpen(t);
  });
  $('.lb-close', lb).addEventListener('click', lbClose);
  $('.lb-prev', lb).addEventListener('click', function () { lbGo(-1); });
  $('.lb-next', lb).addEventListener('click', function () { lbGo(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); lbClose(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); lbGo(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); lbGo(-1); }
    else if (e.key === 'Tab') {
      var f = $$('.lb-btn', lb).filter(function (b) { return b.offsetParent !== null; });
      var i = f.indexOf(doc.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  // Swipe: the photo follows the finger, then glides on or settles back.
  var sw = null;
  lbStage.addEventListener('pointerdown', function (e) {
    if (lbBusy || lbItems.length < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    sw = { x: e.clientX, y: e.clientY, dx: 0, id: e.pointerId, horiz: null };
  });
  lbStage.addEventListener('pointermove', function (e) {
    if (!sw || e.pointerId !== sw.id) return;
    var dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    if (sw.horiz === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      sw.horiz = Math.abs(dx) > Math.abs(dy);
      if (sw.horiz) try { lbStage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
    if (!sw.horiz) return;
    sw.dx = dx;
    setStage(dx + 'px', 1 - Math.min(0.5, Math.abs(dx) / 700));
  });
  function swipeEnd() {
    if (!sw) return;
    var s = sw; sw = null;
    if (!s.horiz) return;
    if (Math.abs(s.dx) > Math.min(90, win.innerWidth * 0.18)) lbGo(s.dx < 0 ? 1 : -1);
    else setStage(0, 1, SLIDE_IN);
  }
  lbStage.addEventListener('pointerup', swipeEnd);
  lbStage.addEventListener('pointercancel', swipeEnd);
  lbImg.addEventListener('dragstart', function (e) { e.preventDefault(); });
})();

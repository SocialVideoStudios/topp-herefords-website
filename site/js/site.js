(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var bar = $('.bar'), mb = $('#mb'), pg = $('#pg'), ann = $('#ann'), home = document.body.className === 'home';
  function sc() {
    var m = document.documentElement.scrollHeight - innerHeight;
    bar.classList.toggle('over', home && scrollY < 90 && !bar.classList.contains('open'));
    pg.style.transform = 'scaleX(' + (m > 0 ? Math.min(1, scrollY / m) : 0) + ')';
  }
  mb.onclick = function () { var o = bar.classList.toggle('open'); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu'; sc(); };
  $('button', ann).onclick = function () { ann.hidden = true; sc(); };
  addEventListener('scroll', sc, { passive: true }); sc();
  all('.dd').forEach(function (d) { if ($('[aria-current]', d)) d.classList.add('on'); });

  // Days until the sale
  var t = new Date(), d = Math.round((Date.UTC(2027, 1, 12) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5);
  all('[data-count]').forEach(function (x) { x.textContent = d > 1 ? d + ' days until sale day' : d === 1 ? 'The sale is tomorrow' : 'Sale day is today'; x.hidden = d < 0; });

  // Foundation females: search and family filter
  var q = $('#fq'), ff = $('#ff');
  if (q) {
    var cows = all('#fl article'), filt = function () {
      var n = 0, s = q.value.trim().toLowerCase();
      cows.forEach(function (c) { var ok = (!ff.value || c.dataset.f === ff.value) && c.dataset.s.indexOf(s) > -1; c.hidden = !ok; if (ok) n++; });
      $('#fn').textContent = n + (n === 1 ? ' female' : ' females'); $('#f0').hidden = n > 0;
    };
    q.addEventListener('input', filt); ff.addEventListener('change', filt); filt();
  }

  // Sale bulls: sort by EPD
  var bs = $('#bs'), bl = $('#bl');
  if (bs) bs.addEventListener('change', function () {
    var p = (bs.value || 'i,1').split(','), k = p[0], s = +p[1];
    [].slice.call(bl.children).sort(function (a, b) { return (a.dataset[k] - b.dataset[k]) * s || a.dataset.i - b.dataset.i; }).forEach(function (x) { bl.appendChild(x); });
    bl.dataset.k = k;
  });

  // TH Pitz price by group size
  var h = $('#head');
  if (h) {
    var money = function (n) { return '$' + n.toLocaleString('en-US'); }, calc = function () {
      var n = +h.value, r = n <= 58 ? 1 : n <= 116 ? 2 : 3, p = [0, 4550, 4475, 4450][r], l = Math.ceil(n / 58);
      $('#hn').textContent = n; $('#ph').textContent = money(p); $('#tt').textContent = money(p * n);
      $('#ld').textContent = n < 58 ? 'Less than a full load' : n % 58 ? 'More than ' + (l - 1) + (l === 2 ? ' load' : ' loads') : l + (l === 1 ? ' load' : ' loads');
      all('[data-t]').forEach(function (x) { x.classList.toggle('on', +x.dataset.t === r); });
    };
    h.addEventListener('input', calc); calc();
  }

  // Photo viewer
  var lb = $('#lb'), li = $('img', lb), cur, show = function (b) { cur = b; li.src = 'img/' + b.dataset.lb + '.jpg'; li.alt = $('img', b).alt; };
  var shots = all('[data-lb]');
  shots.forEach(function (b) { b.onclick = function () { show(b); lb.showModal(); }; });
  lb.onclick = function (e) { if (e.target !== li) lb.close(); };
  lb.addEventListener('keydown', function (e) { var n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { var b = shots[shots.indexOf(cur) + n]; if (b) show(b); } });

  // What ranchers believe in: one open at a time, with its photo
  var bv = all('.bv li');
  function bvOpen(li) { bv.forEach(function (x) { x.classList.toggle('on', x === li); $('button', x).setAttribute('aria-expanded', x === li); }); }
  var bvHover = matchMedia('(hover: hover) and (pointer: fine)'), bvX = -1, bvY = -1, bvT = 0;
  bv.forEach(function (li) {
    var b = $('button', li);
    b.addEventListener('click', function () { bvOpen(li); });
    b.addEventListener('focus', function () { bvOpen(li); });
    // opens on hover; only real mouse movement counts, so the list shifting under a still cursor never flips it
    li.addEventListener('pointermove', function (e) {
      if (!bvHover.matches || e.pointerType !== 'mouse' || li.classList.contains('on')) return;
      if (e.clientX === bvX && e.clientY === bvY) return;
      bvX = e.clientX; bvY = e.clientY;
      clearTimeout(bvT); bvT = setTimeout(function () { bvOpen(li); }, 90);
    });
    li.addEventListener('pointerleave', function () { clearTimeout(bvT); });
  });

  // YouTube's player script, loaded once and shared by both films
  var ytQ = [];
  function ytApi(cb) {
    if (window.YT && YT.Player) return cb();
    ytQ.push(cb); if (ytQ.length > 1) return;
    window.onYouTubeIframeAPIReady = function () { ytQ.splice(0).forEach(function (f) { f(); }); };
    var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
  }

  // Hero: fills the screen under the ribbon, and drifts gently as you scroll away from it
  var hero = $('.hero'), an0 = $('.an0');
  function heroFit() { document.documentElement.style.setProperty('--an', (an0 && an0.isConnected && an0.offsetHeight) ? an0.offsetHeight + 'px' : '0px'); }
  heroFit(); addEventListener('resize', heroFit);
  if (an0) new MutationObserver(heroFit).observe(document.body, { childList: true, subtree: false, attributes: true, attributeFilter: ['class', 'style'] });
  if (an0) an0.addEventListener('click', function () { setTimeout(heroFit, 50); setTimeout(heroFit, 400); });
  if (hero && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var hImg = $(':scope>img', hero), hW = $(':scope>.w', hero), hS = $('.scr', hero), hQ = false;
    var drift = function () {
      hQ = false;
      var h = hero.offsetHeight, y = Math.min(Math.max(scrollY, 0), h), p = y / h;
      if (hImg) hImg.style.translate = '0 ' + (y * 0.32).toFixed(1) + 'px';
      if (hW) { hW.style.translate = '0 ' + (-y * 0.1).toFixed(1) + 'px'; hW.style.opacity = Math.max(0, 1 - p * 1.35).toFixed(3); }
      if (hS) hS.style.opacity = Math.max(0, 1 - p * 5).toFixed(3);
    };
    addEventListener('scroll', function () { if (!hQ) { hQ = true; requestAnimationFrame(drift); } }, { passive: true });
    drift();
  }

  // Film pop-up: starts at the beginning with sound. YouTube's own buttons, title and logo stay hidden:
  // our layer sits over the player, so it never sees the mouse, and our cover hides it until it is playing.
  var vd = $('#vd'), bgPause = function () {}, bgPlay = function () {}, pp = null, ptick = 0;
  var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
  function mmss(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function film() {
    bgPause();
    var vf = $('.vf', vd);
    vf.className = 'vf';
    vf.innerHTML = '<div class="vp"><div id="pv"></div></div><div class="vk"></div>' +
      '<button class="vc" type="button" aria-label="Play the video"><span>' + ICON_PLAY + '</span></button>' +
      '<div class="vbar"><button class="vpb" type="button" aria-label="Play">' + ICON_PLAY + '</button>' +
      '<input class="vs" type="range" min="0" max="1000" step="1" value="0" aria-label="Video position">' +
      '<span class="vt">0:00</span></div>';
    var vk = $('.vk', vf), vc = $('.vc', vf), vpb = $('.vpb', vf), vs = $('.vs', vf), vt = $('.vt', vf);
    var ok = false, playing = false, shown = false, dragging = false, reveal = 0;
    function toggle() { if (!ok) return; if (playing) pp.pauseVideo(); else pp.playVideo(); }
    function draw() {
      vpb.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
      vpb.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      vf.classList.toggle('play', playing && shown);
    }
    vk.addEventListener('click', toggle); vc.addEventListener('click', toggle); vpb.addEventListener('click', toggle);
    vs.addEventListener('input', function () { dragging = true; var d = ok && pp.getDuration(); if (d) vt.textContent = mmss(d * vs.value / 1000) + ' / ' + mmss(d); });
    vs.addEventListener('change', function () { dragging = false; var d = ok && pp.getDuration(); if (d) pp.seekTo(d * vs.value / 1000, true); });
    vd.showModal();
    vc.focus();
    ytApi(function () {
      if (!vd.open || !$('#pv', vf)) return;
      pp = new YT.Player('pv', {
        host: 'https://www.youtube-nocookie.com', videoId: 'huIl3icbmIo',
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, iv_load_policy: 3, cc_load_policy: 0, playsinline: 1, start: 0 },
        events: {
          onReady: function () {
            ok = true;
            var f = pp.getIframe(); f.tabIndex = -1; f.title = 'Topp Herefords on LiveAg Originals';
            try { pp.unloadModule('captions'); pp.unloadModule('cc'); } catch (x) {}
            pp.unMute(); pp.setVolume(100); pp.playVideo();
            ptick = setInterval(function () {
              var d = pp.getDuration && pp.getDuration(), t = pp.getCurrentTime && pp.getCurrentTime();
              if (!d || dragging) return;
              vs.value = Math.round(1000 * t / d);
              vs.style.setProperty('--p', (100 * t / d) + '%');
              vt.textContent = mmss(t) + ' / ' + mmss(d);
            }, 250);
          },
          onStateChange: function (e) {
            playing = e.data === 1;
            // YouTube shows its title for the first moments of playback, so the cover lifts once that has gone
            clearTimeout(reveal);
            shown = false;
            // YouTube flashes its own play mark when playback starts, so the cover lifts just after it
            if (playing) reveal = setTimeout(function () { shown = true; draw(); }, 800);
            if (e.data === 0) { pp.seekTo(0, true); pp.pauseVideo(); }
            draw();
          }
        }
      });
    });
  }
  if (vd && vd.showModal) {
    all('[data-video]').forEach(function (b) {
      b.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); e.stopPropagation(); film(); });
    });
    vd.addEventListener('click', function (e) { if (!e.target.closest('.vf')) vd.close(); });
    vd.addEventListener('keydown', function (e) { if (e.key === ' ' && !e.target.closest('button,input') && pp && pp.getPlayerState) { e.preventDefault(); if (pp.getPlayerState() === 1) pp.pauseVideo(); else pp.playVideo(); } });
    vd.addEventListener('close', function () {
      clearInterval(ptick);
      try { if (pp) pp.destroy(); } catch (x) {}
      pp = null; $('.vf', vd).innerHTML = ''; bgPlay();
    });
  }

  // Silent film behind the quote. Clicking anywhere on the section opens the pop-up.
  var qt = $('.qt');
  if (qt && vd && vd.showModal) {
    qt.classList.add('can');
    qt.addEventListener('click', function () { if (!String(getSelection())) film(); });
    var asked = false, FROM = 71, TO = 585, bg = $('.bg', qt), yt = null, ready = false, seen = false, wait = 0;
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
    var hide = function () { clearTimeout(wait); bg.classList.remove('on'); };
    bgPause = function () { hide(); if (ready) yt.pauseVideo(); };
    bgPlay = function () { if (ready && seen && !vd.open && !document.hidden) { yt.mute(); yt.playVideo(); } };
    var start = function () {
      yt = new YT.Player('bgv', {
        host: 'https://www.youtube-nocookie.com', videoId: 'huIl3icbmIo',
        playerVars: { autoplay: 1, mute: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, iv_load_policy: 3, cc_load_policy: 0, playsinline: 1, start: FROM },
        events: {
          onReady: function () {
            ready = true; yt.mute();
            var f = yt.getIframe(); f.tabIndex = -1; f.title = 'Background video';
            if (seen) bgPlay(); else yt.pauseVideo();
          },
          onStateChange: function (e) {
            hide();
            if (e.data === 1) {
              try { yt.unloadModule('captions'); } catch (x) {}
              // YouTube shows its title and buttons for a moment after play; wait until they are gone
              wait = setTimeout(function () { if (!vd.open) bg.classList.add('on'); }, 4000);
            } else if (e.data === 0) { yt.seekTo(FROM, true); bgPlay(); }
          }
        }
      });
      setInterval(function () {
        if (!ready || !seen || !yt.getCurrentTime || yt.getCurrentTime() < TO) return;
        hide(); setTimeout(function () { yt.seekTo(FROM, true); bgPlay(); }, 1000);
      }, 2000);
    };
    if (!calm && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (n) {
        seen = n[n.length - 1].isIntersecting;
        if (!seen) return bgPause();
        if (ready) return bgPlay();
        if (yt || asked) return;
        asked = true; ytApi(start);
      }, { rootMargin: '200px' }).observe(qt);
      document.addEventListener('visibilitychange', function () { if (document.hidden) bgPause(); else bgPlay(); });
    }
  }

  // Lot number carried over from a lot page
  var lot = (location.search.match(/[?&]lot=([1-9])\b/) || [])[1], box = $('#inquiry-4');
  if (lot && box) box.value = 'Lot ' + lot;

  // HerdYard's own script saves the submission; this keeps the visitor on the page
  all('form[data-champion-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = !!$('script[src*="/t/cc.js"]');
      $('.msg', f).textContent = ok ? 'Thanks. We will be in touch. Need an answer today? Call 701-674-3152.' : 'This form could not be sent from here. Please call 701-674-3152.';
      if (ok) f.reset();
    });
  });

  // While the HerdYard store has no listings, keep its empty message and cart out of sight. Both return once something is listed.
  var tries = 0, timer = setInterval(function () {
    var s = $('#hy-embed-host'), c = $('#hy-embed-chrome-host');
    if (s && s.shadowRoot) { var empty = /Nothing is listed right now/i.test(s.shadowRoot.textContent); s.style.display = empty ? 'none' : ''; if (c) c.style.display = empty ? 'none' : ''; }
    if (++tries > 40) clearInterval(timer);
  }, 500);
})();

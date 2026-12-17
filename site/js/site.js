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

  // Hero video: plays in a pop-up, and stops when the pop-up closes
  var vb = $('#vb'), vd = $('#vd');
  if (vb && vd) {
    vb.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || !vd.showModal) return;
      e.preventDefault();
      $('.vf', vd).innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/huIl3icbmIo?start=71&autoplay=1&rel=0&playsinline=1" title="Topp Herefords on LiveAg Originals" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
      vd.showModal();
    });
    vd.addEventListener('click', function (e) { if (!e.target.closest('.vf')) vd.close(); });
    vd.addEventListener('close', function () { $('.vf', vd).innerHTML = ''; });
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

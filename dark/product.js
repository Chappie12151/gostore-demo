/* GoStore · Dark. Барааны хуудас (#/p/<id>): зургийн gallery, lightbox, дэлгэрэнгүй, төстэй бараа.
   Өгөгдөл: store.js (GoStore.images, GoStore.source.related). Карт, товч, theme нь dark.css-ийнх. */
(function () {
  'use strict';
  var S = window.GoStore, U = window.GoUI;
  var $ = U.$, $$ = U.$$, esc = U.esc;
  var BATCH = 18;
  var el = $('#prodpage'), lb = $('#lightbox'), lbImg = $('#lb-img'), lbCap = $('#lb-cap');
  var P = null;                 // нээлттэй бараа
  var G = { imgs: [], i: 0 };   // gallery-ийн төлөв
  var L = { n: 0, ids: {}, offset: 0, total: 0, loading: false, error: false, done: false, req: 0, other: false };
  var io = null, opener = null;
  var arrow = { prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.500 6-6 6 6 6"/></svg>', next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.500 6 6 6-6 6"/></svg>' };
  var src = function (im) { return 'img/' + im.src; };

  /* ---------- Gallery ---------- */
  function galleryHtml() {
    var imgs = G.imgs, many = imgs.length > 1;
    return '<div class="gal" id="pd-gal" role="group" aria-roledescription="зургийн цомог" aria-label="Барааны зураг"' + (many ? ' tabindex="0"' : '') + '>' +
      '<div class="gal-main">' +
      '<button class="gal-zoom" type="button" data-zoom aria-label="Зургийг томруулж үзэх"><img id="gal-img" src="' + esc(src(imgs[0])) + '" alt="' + esc(imgs[0].alt || P.n) + '" width="640" height="640" decoding="async"><span class="gal-fallback" hidden>Зураг ачаалагдсангүй</span></button>' +
      (many ? '<button class="gal-nav gal-prev" type="button" data-gal="prev" aria-label="Өмнөх зураг">' + arrow.prev + '</button><button class="gal-nav gal-next" type="button" data-gal="next" aria-label="Дараах зураг">' + arrow.next + '</button>' : '') +
      '<span class="gal-count" id="gal-count" aria-live="polite">1 / ' + imgs.length + '</span></div>' +
      (many ? '<div class="gal-thumbs" role="group" aria-label="Зураг сонгох">' + imgs.map(function (im, k) {
        return '<button class="gal-thumb" type="button" data-gal="' + k + '" aria-label="' + (k + 1) + '-р зураг"' + (k === 0 ? ' aria-current="true"' : '') + '><img src="' + esc(src(im)) + '" alt="" width="72" height="72" loading="lazy"></button>';
      }).join('') + '</div>' : '') + '</div>';
  }
  function showImg(k) {
    var n = G.imgs.length; if (!n) return;
    G.i = (k + n) % n;
    var im = G.imgs[G.i], img = $('#gal-img');
    if (img) {
      img.hidden = false; $('.gal-fallback', el).hidden = true;
      img.src = src(im); img.alt = im.alt || P.n;
      $('#gal-count').textContent = (G.i + 1) + ' / ' + n;
      $$('.gal-thumb', el).forEach(function (b, j) { if (j === G.i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
    if (lb.open) paintLb();
  }
  /* Lightbox */
  function paintLb() {
    var im = G.imgs[G.i], many = G.imgs.length > 1;
    lbImg.src = src(im); lbImg.alt = im.alt || P.n;
    lbCap.textContent = P.n + ' · ' + (G.i + 1) + ' / ' + G.imgs.length;
    $$('.lb-nav', lb).forEach(function (b) { b.hidden = !many; });
  }
  function openLb(from) { opener = from || document.activeElement; paintLb(); if (!lb.open) lb.showModal(); }
  lb.addEventListener('close', function () { if (opener && document.contains(opener)) opener.focus({ preventScroll: true }); opener = null; });
  lb.addEventListener('click', function (e) {
    if (e.target === lb) return lb.close();
    var b = e.target.closest('[data-lb]'); if (b) showImg(G.i + (b.getAttribute('data-lb') === 'prev' ? -1 : 1));
  });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { showImg(G.i - 1); e.preventDefault(); } else if (e.key === 'ArrowRight') { showImg(G.i + 1); e.preventDefault(); }
  });
  /* Алдаатай зураг: эвдэрсэн дүрс биш, тайлбартай төлөв */
  el.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.id === 'gal-img') { t.hidden = true; $('.gal-fallback', el).hidden = false; }
    else if (t && t.tagName === 'IMG' && t.closest('.gal-thumb')) t.closest('.gal-thumb').classList.add('broken');
  }, true);
  el.addEventListener('keydown', function (e) {
    if (!e.target.closest || !e.target.closest('#pd-gal') || G.imgs.length < 2) return;
    if (e.key === 'ArrowLeft') { showImg(G.i - 1); e.preventDefault(); } else if (e.key === 'ArrowRight') { showImg(G.i + 1); e.preventDefault(); }
  });
  /* Mobile: хажуу тийш шударч солино */
  var tx = null, ty = 0;
  el.addEventListener('touchstart', function (e) { if (e.target.closest('.gal-main') && e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } else tx = null; }, { passive: true });
  el.addEventListener('touchend', function (e) {
    if (tx === null || G.imgs.length < 2) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; showImg(G.i + (dx < 0 ? 1 : -1)); }
  }, { passive: true });
  var swiped = false;

  /* ---------- Дэлгэрэнгүй ---------- */
  function infoHtml(p) {
    var c = S.cargo(p.w), saved = S.saved.has(p.id), rows = '<div><span>Ангилал</span><b>' + esc(S.catName(p.c)) + '</b></div>';
    if (p.t) rows += '<div><span>Төрөл</span><b>' + esc(p.t) + '</b></div>';
    rows += '<div><span>Жин (ойролцоо)</span><b>' + (p.w > 0 ? p.w + ' кг' : 'Агуулахад хэмжинэ') + '</b></div>';
    if (c.mnt != null) rows += '<div><span>Каргоны ойролцоо тооцоо</span><b>≈ ' + S.fmt(c.mnt) + '</b></div><div><span>Бараа + карго, ойролцоогоор</span><b>≈ ' + S.fmt(p.mnt + c.mnt) + '</b></div>';
    else rows += '<div><span>Карго</span><b>' + (p.w > 0 ? 'Том ачаа: эзлэхүүнээр тооцно' : 'Жин, эзлэхүүн тодорхой болоход тооцно') + '</b></div>';
    return '<div class="pd-info"><span><i class="src">' + esc(p.source) + '</i></span><h1 id="pd-title">' + esc(p.n) + '</h1>' + (p.e ? '<p class="en">' + esc(p.e) + '</p>' : '') +
      '<p class="price' + (p.sale ? ' sale' : '') + '">' + (p.old ? '<span class="old">' + S.fmt(p.old) + '</span>' : '') + S.fmt(p.mnt) + '</p>' +
      '<div class="kv">' + rows + '</div>' +
      '<div class="detail-act"><button class="btn btn-main" type="button" data-add="' + p.id + '">Сагслах</button><button class="btn btn-line" type="button" data-save="' + p.id + '" aria-pressed="' + saved + '">' + (saved ? 'Хадгалсан ✓' : 'Хадгалах') + '</button></div>' +
      '<ul class="pd-notes"><li>Карго нь Эрээн агуулахаас Монгол хүртэлх тээвэр. Бараанд эзлэхүүний мэдээлэл байхгүй тул дүн нь ойролцоо; эцсийн төлбөрийг агуулахад хэмжсэн жин, эзлэхүүнээр тогтооно. <a href="#/cargo">Тарифыг үзэх</a></li>' +
      (p.demo ? '<li>Зураг, үнэ нь дэлгүүрийн загвар турших жишээ каталог. Бодит GoStore/Taobao борлуулалтын санал биш.</li>' : '') +
      (p.sale ? '<li>Хямдралын үнэ нь загвар харуулах жишээ санал.</li>' : '') +
      '<li>Өнгө, хэмжээ сонгох өгөгдөл энэ жишээнд байхгүй.</li></ul></div>';
  }
  function render(p) {
    var cat = S.catName(p.c);
    document.title = p.n + ' · GoStore';
    el.setAttribute('aria-labelledby', 'pd-title');
    el.innerHTML = '<div class="wrap">' +
      '<nav class="crumbs" aria-label="Байршил"><button class="cp-back" type="button" data-pd-back>Буцах</button><ol><li><a href="#/">Нүүр</a></li><li><a href="#/c/' + esc(p.c) + '">' + esc(cat) + '</a></li><li aria-current="page">' + esc(p.n) + '</li></ol></nav>' +
      '<article class="pd">' + galleryHtml() + infoHtml(p) + '</article>' +
      '<section class="pd-rel" aria-labelledby="pd-rel-t"><div class="sec-head"><h2 id="pd-rel-t">Танд таалагдаж магадгүй</h2></div>' +
      '<p class="pd-rel-none" id="pd-none" hidden>Ижил ангилалд өөр бараа алга.</p>' +
      '<div class="product-grid" id="pd-same"></div>' +
      '<h3 class="pd-rel-sub" id="pd-other-t" hidden>Бусад санал</h3>' +
      '<div class="product-grid" id="pd-other"></div>' +
      '<div class="cp-status" id="pd-status" role="status" aria-live="polite"></div>' +
      '<div class="more"><button class="btn btn-line" id="pd-more" type="button" hidden>Цааш үзэх</button></div><div id="pd-sentinel" aria-hidden="true"></div></section></div>';
  }

  /* ---------- Төстэй бараа: 18-аар, доош ойртоход дараагийнх ---------- */
  function resetList() { L.req++; L.n = 0; L.ids = {}; L.offset = 0; L.total = 0; L.loading = false; L.error = false; L.done = false; L.other = false; }
  function status() {
    var st = $('#pd-status'), more = $('#pd-more'); if (!st) return;
    if (L.loading) st.innerHTML = '<span class="cp-loading">Ачаалж байна…</span>';
    else if (L.error) st.innerHTML = '<span class="cp-err">Санал болгох барааг ачаалж чадсангүй.</span><button class="btn btn-line" type="button" data-pd-retry>Дахин үзэх</button>';
    else if (!L.total) st.innerHTML = '<div class="empty">Санал болгох бараа одоогоор алга.</div>';
    else if (L.done) st.innerHTML = '<span class="cp-end">Бүх санал болгох барааг үзлээ · ' + L.n + ' бараа</span>';
    else st.innerHTML = '';
    more.hidden = L.loading || L.error || L.done || !L.total;
    more.textContent = 'Цааш үзэх (' + Math.min(BATCH, L.total - L.offset) + ')';
  }
  function load(limit, cb) {
    if (!P || L.loading || L.done) return;           // давхар хүсэлт гаргахгүй
    var req = ++L.req, first = L.offset === 0;
    L.loading = true; L.error = false; status();
    S.source.related(P.id, L.offset, limit || BATCH).then(function (res) {
      if (req !== L.req) return;                     // өөр бараа нээгдсэн бол хуучин хариуг хаяна
      var same = '', other = '';
      res.items.forEach(function (it) {
        if (L.ids[it.p.id]) return; L.ids[it.p.id] = true; L.n++;
        if (it.group === 'same') same += U.card(it.p); else other += U.card(it.p);
      });
      L.offset += res.items.length; L.total = res.total; L.loading = false;
      L.done = L.offset >= res.total || !res.items.length;
      if (same) $('#pd-same').insertAdjacentHTML('beforeend', same);
      if (other) { L.other = true; $('#pd-other-t').hidden = false; $('#pd-other').insertAdjacentHTML('beforeend', other); }
      if (first) $('#pd-none').hidden = !!same || !res.total;
      status();
      if (cb) cb();
      near();
    }, function () {
      if (req !== L.req) return;
      L.loading = false; L.error = true; status();
      if (cb) cb();
    });
  }
  function near() {
    var s = $('#pd-sentinel');
    if (!s || !P || el.hidden || L.loading || L.done || L.error) return;
    if (s.getBoundingClientRect().top < window.innerHeight + 500) load();
  }
  window.addEventListener('scroll', function () { if (P) near(); }, { passive: true });

  el.addEventListener('click', function (e) {
    var t = e.target.closest('[data-gal],[data-zoom],[data-pd-back],[data-pd-retry],#pd-more');
    if (!t || !P) return;
    if (t.hasAttribute('data-gal')) { var a = t.getAttribute('data-gal'); return showImg(a === 'prev' ? G.i - 1 : a === 'next' ? G.i + 1 : +a); }
    if (t.hasAttribute('data-zoom')) { if (swiped) { swiped = false; return; } return openLb(t); }
    if (t.hasAttribute('data-pd-back')) { if (history.length > 1) history.back(); else U.go('#/c/' + P.c); return; }
    load();
  });

  function cleanup() {
    L.req++;                                           // хүлээгдэж буй хүсэлтийн хариуг хүчингүй болгоно
    if (io) { io.disconnect(); io = null; }
    if (lb.open) lb.close();
  }
  window.GoProd = {
    show: function (id, o) {
      o = o || {};
      var p = S.byId(id); if (!p) return;
      cleanup();
      P = p; G.imgs = S.images(p); G.i = 0;            // бараа солигдоход gallery эхний зурагтаа
      S.viewed.add(p.id);
      render(p); resetList();
      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) near(); }, { rootMargin: '0px 0px 500px 0px' });
        io.observe($('#pd-sentinel'));
      }
      load(Math.max(BATCH, o.want || 0), function () { if (o.done) o.done(); });
    },
    hide: function () { cleanup(); P = null; el.innerHTML = ''; },
    count: function () { return P ? L.offset : 0; },
    /* Туршилтад: gallery-ийн одоогийн төлөв */
    state: function () { return { i: G.i, n: G.imgs.length, lightbox: lb.open }; }
  };
})();

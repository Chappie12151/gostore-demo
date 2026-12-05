/* GoStore · Dark. Барааны хуудас (#/p/<id>): шудардаг зургийн gallery, lightbox, хувилбар сонгох, ижил төрлийн бараа.
   Өгөгдөл: store.js (GoStore.images, GoStore.source.related), variants-demo.js (GoStore.detail: жишээ зураг, хувилбар).
   Карт, товч, theme нь dark.css-ийнх. */
(function () {
  'use strict';
  var S = window.GoStore, U = window.GoUI;
  var $ = U.$, $$ = U.$$, esc = U.esc;
  var RELATED = 30;             // ижил төрлийн барааг ихдээ 30-ыг харуулна; үлдсэнийг ангиллын хайлтаар
  var el = $('#prodpage'), lb = $('#lightbox'), lbImg = $('#lb-img'), lbCap = $('#lb-cap');
  var P = null;                 // нээлттэй бараа
  var D = null;                 // жишээ дэлгэрэнгүй: зураг, хувилбар
  var V = { opts: [], qty: 1 }; // сонгосон хувилбар
  var G = { imgs: [], i: 0 };   // gallery-ийн төлөв
  var L = { n: 0, ids: {}, offset: 0, total: 0, loading: false, error: false, done: false, req: 0 };
  var io = null, opener = null;
  var arrow = { prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.500 6-6 6 6 6"/></svg>', next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.500 6 6 6-6 6"/></svg>' };
  var src = function (im) { return 'img/' + im.src; };

  /* ---------- Gallery: зургууд нэг мөрөнд, хажуу тийш шударч солино ---------- */
  function galleryHtml() {
    var imgs = G.imgs, many = imgs.length > 1;
    return '<div class="gal" id="pd-gal" role="group" aria-roledescription="зургийн цомог" aria-label="Барааны зураг"' + (many ? ' tabindex="0"' : '') + '>' +
      '<div class="gal-main"><div class="gal-track" id="gal-track">' + imgs.map(function (im, k) {
        return '<button class="gal-slide" type="button" data-zoom aria-label="' + (k + 1) + '-р зургийг томруулж үзэх"><img src="' + esc(src(im)) + '" alt="' + esc(im.alt || P.n) + '" width="640" height="640" decoding="async" draggable="false"' + (k ? ' loading="lazy"' : '') + '><span class="gal-fallback">Зураг ачаалагдсангүй</span></button>';
      }).join('') + '</div>' +
      (many ? '<button class="gal-nav gal-prev" type="button" data-gal="prev" aria-label="Өмнөх зураг">' + arrow.prev + '</button><button class="gal-nav gal-next" type="button" data-gal="next" aria-label="Дараах зураг">' + arrow.next + '</button>' : '') +
      '<span class="gal-count" id="gal-count" aria-live="polite">1 / ' + imgs.length + '</span></div>' +
      (many ? '<div class="gal-thumbs" id="gal-thumbs" role="group" aria-label="Зураг сонгох">' + imgs.map(function (im, k) {
        return '<button class="gal-thumb" type="button" data-gal="' + k + '" aria-label="' + (k + 1) + '-р зураг"' + (k === 0 ? ' aria-current="true"' : '') + '><img src="' + esc(src(im)) + '" alt="" width="72" height="72" loading="lazy" draggable="false"></button>';
      }).join('') + '</div>' : '') + '</div>';
  }
  function paintGal() {
    var c = $('#gal-count'); if (c) c.textContent = (G.i + 1) + ' / ' + G.imgs.length;
    var box = $('#gal-thumbs');
    $$('.gal-thumb', el).forEach(function (b, j) {
      if (j !== G.i) return b.removeAttribute('aria-current');
      b.setAttribute('aria-current', 'true');
      if (box) box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: U.reduce ? 'auto' : 'smooth' });
    });
    if (lb.open) paintLb();
  }
  function showImg(k, quick) {
    var n = G.imgs.length; if (!n) return;
    G.i = (k + n) % n;
    var tr = $('#gal-track');
    if (tr) tr.scrollTo({ left: G.i * tr.clientWidth, behavior: quick || U.reduce ? 'auto' : 'smooth' });
    paintGal();
  }
  /* Хуруугаар шудрахад (scroll-snap) байрлалаас идэвхтэй зургийг тодорхойлно; хулганаар чирж бас солино */
  var drag = null, swiped = false;
  function bindTrack() {
    var tr = $('#gal-track'); if (!tr) return;
    tr.addEventListener('scroll', function () {
      if (drag && drag.moved) return;
      var k = Math.round(tr.scrollLeft / (tr.clientWidth || 1));
      if (k !== G.i && k >= 0 && k < G.imgs.length) { G.i = k; paintGal(); }
    }, { passive: true });
    tr.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || G.imgs.length < 2) return;
      drag = { x: e.clientX, l: tr.scrollLeft, moved: false };
    });
  }
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var tr = $('#gal-track'), dx = e.clientX - drag.x; if (!tr) { drag = null; return; }
    if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; tr.classList.add('dragging'); }
    if (drag.moved) tr.scrollLeft = drag.l - dx;
  });
  window.addEventListener('pointerup', function (e) {
    if (!drag) return;
    var d = drag, tr = $('#gal-track'); drag = null;
    if (!d.moved || !tr) return;
    var dx = e.clientX - d.x, k = Math.round(tr.scrollLeft / (tr.clientWidth || 1));
    if (k === G.i && Math.abs(dx) > 40) k = G.i + (dx < 0 ? 1 : -1);
    tr.classList.remove('dragging');
    swiped = true; setTimeout(function () { swiped = false; }, 0);
    showImg(Math.max(0, Math.min(G.imgs.length - 1, k)));
  });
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
    var b = e.target.closest('[data-lb]'); if (b) showImg(G.i + (b.getAttribute('data-lb') === 'prev' ? -1 : 1), true);
  });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { showImg(G.i - 1, true); e.preventDefault(); } else if (e.key === 'ArrowRight') { showImg(G.i + 1, true); e.preventDefault(); }
  });
  /* Алдаатай зураг: эвдэрсэн дүрс биш, тайлбартай төлөв */
  el.addEventListener('error', function (e) {
    var t = e.target; if (!t || t.tagName !== 'IMG' || !t.closest) return;
    var box = t.closest('.gal-slide, .gal-thumb, .pv-opt'); if (box) box.classList.add('broken');
  }, true);
  el.addEventListener('keydown', function (e) {
    if (!e.target.closest || !e.target.closest('#pd-gal') || G.imgs.length < 2) return;
    if (e.key === 'ArrowLeft') { showImg(G.i - 1); e.preventDefault(); } else if (e.key === 'ArrowRight') { showImg(G.i + 1); e.preventDefault(); }
  });

  /* ---------- Хувилбар: өнгө + хэмжээ (2 бүлэг) эсвэл зурагтай загварууд (1 бүлэг) ---------- */
  var cur = function () { return D.variants.filter(function (v) { return v.opts.every(function (o, i) { return o === V.opts[i]; }); })[0]; };
  var hasStock = function (i, val, strict) {
    return D.variants.some(function (v) { return v.stock > 0 && v.opts[i] === val && (!strict || v.opts.every(function (o, k) { return k === i || o === V.opts[k]; })); });
  };
  function variantsHtml() {
    return '<div class="pv" id="pv">' + D.dims.map(function (d, i) {
      var tiles = !!d.values[0].img, many = d.values.length > 8;
      return '<div class="pv-group"><div class="pv-head"><b>' + esc(d.name) + '</b><span class="pv-cur" id="pv-cur-' + i + '"></span>' +
        (many ? '<button class="lnk pv-all" type="button" data-pv-all="' + i + '" aria-expanded="false" aria-controls="pv-row-' + i + '">Бүгдийг харах (' + d.values.length + ')</button>' : '<small>' + d.values.length + ' сонголт</small>') + '</div>' +
        '<div class="pv-row ' + (tiles ? 'pv-tiles' : 'pv-chips') + '" id="pv-row-' + i + '" role="group" aria-label="' + esc(d.name) + '">' + d.values.map(function (x, j) {
          return '<button class="pv-opt" type="button" data-pv="' + i + ':' + j + '" aria-pressed="false">' + (tiles ? '<img src="img/' + esc(x.img) + '" alt="" width="64" height="64" loading="lazy" draggable="false">' : '') + '<span>' + esc(x.v) + '</span></button>';
        }).join('') + '</div></div>';
    }).join('') +
      '<p class="pv-sum" id="pv-sum" role="status" aria-live="polite"></p>' +
      '<div class="pv-buy"><span class="pv-qty-l">Тоо ширхэг</span><div class="pv-qty"><button type="button" data-pv-q="-1" aria-label="Тоо бууруулах">−</button><b id="pv-q" aria-live="polite">1</b><button type="button" data-pv-q="1" aria-label="Тоо нэмэх">+</button></div>' +
      '<span class="pv-total">Барааны дүн <b id="pv-total"></b></span></div></div>';
  }
  function paintSel() {
    var v = cur(); if (!v) return;
    $$('.pv-opt', el).forEach(function (b) {
      var a = b.getAttribute('data-pv').split(':'), i = +a[0], val = D.dims[i].values[+a[1]].v;
      b.setAttribute('aria-pressed', String(V.opts[i] === val));
      b.disabled = !(i === 0 ? hasStock(i, val, false) : hasStock(i, val, true));
    });
    D.dims.forEach(function (d, i) { var c = $('#pv-cur-' + i); if (c) c.textContent = V.opts[i]; });
    V.qty = Math.max(1, Math.min(V.qty, 99, v.stock || 1));
    $('#pv-q').textContent = V.qty;
    $('[data-pv-q="-1"]', el).disabled = V.qty <= 1;
    $('[data-pv-q="1"]', el).disabled = V.qty >= Math.min(99, v.stock);
    $('#pv-sum').innerHTML = '<em>Сонгосон: <b>' + esc(v.label) + '</b></em><span>' + (v.stock > 0 ? 'Үлдэгдэл: ' + v.stock : 'Дууссан') + '</span>';
    $('#pd-price').innerHTML = (P.old && v.mnt === P.mnt ? '<span class="old">' + S.fmt(P.old) + '</span>' : '') + S.fmt(v.mnt);
    $('#pv-total').textContent = S.fmt(v.mnt * V.qty);
    var add = $('[data-pd-buy]', el); if (add) add.disabled = !(v.stock > 0);
  }
  function pick(i, j) {
    var val = D.dims[i].values[j].v;
    V.opts[i] = val;
    var v = cur();
    if (!v || !(v.stock > 0)) {                       // энэ хослол дууссан бол бэлэн байгаа хамгийн ойрыг сонгоно
      var alt = D.variants.filter(function (x) { return x.opts[i] === val && x.stock > 0; })[0];
      if (alt) V.opts = alt.opts.slice();
    }
    paintSel();
    v = cur();
    if (v && v.img) { var k = G.imgs.map(function (m) { return m.src; }).indexOf(v.img); if (k > -1 && (i === 0 || D.dims.length === 1)) showImg(k); }
  }

  /* ---------- Дэлгэрэнгүй ---------- */
  function infoHtml(p) {
    var c = S.cargo(p.w), saved = S.saved.has(p.id), rows = '<div><span>Ангилал</span><b>' + esc(S.catName(p.c)) + '</b></div>';
    if (p.t) rows += '<div><span>Төрөл</span><b>' + esc(p.t) + '</b></div>';
    if (D) rows += '<div><span>Хувилбар</span><b>' + D.dims.map(function (d) { return d.values.length + ' ' + d.name.toLowerCase(); }).join(' · ') + '</b></div>' +
      '<div><span>Илгээх газар</span><b>' + esc(D.from) + '</b></div><div><span>Илгээлт</span><b>' + esc(D.ship) + '</b></div>';
    rows += '<div><span>Жин (ойролцоо)</span><b>' + (p.w > 0 ? p.w + ' кг' : 'Агуулахад хэмжинэ') + '</b></div>';
    if (c.mnt != null) rows += '<div><span>Каргоны ойролцоо тооцоо</span><b>≈ ' + S.fmt(c.mnt) + '</b></div>';
    else rows += '<div><span>Карго</span><b>' + (p.w > 0 ? 'Том ачаа: эзлэхүүнээр тооцно' : 'Жин, эзлэхүүн тодорхой болоход тооцно') + '</b></div>';
    return '<div class="pd-info"><span><i class="src">' + esc(p.source) + '</i></span><h1 id="pd-title">' + esc(p.n) + '</h1>' + (p.e ? '<p class="en">' + esc(p.e) + '</p>' : '') +
      '<p class="price' + (p.sale ? ' sale' : '') + '" id="pd-price">' + (p.old ? '<span class="old">' + S.fmt(p.old) + '</span>' : '') + S.fmt(p.mnt) + '</p>' +
      (D ? variantsHtml() : '') +
      '<div class="detail-act"><button class="btn btn-main" type="button" data-add="' + p.id + '" data-pd-buy>Сагслах</button><button class="btn btn-line" type="button" data-save="' + p.id + '" aria-pressed="' + saved + '">' + (saved ? 'Хадгалсан ✓' : 'Хадгалах') + '</button></div>' +
      '<div class="kv">' + rows + '</div>' +
      (S.desc ? '<div class="pd-desc"><h2>Барааны тайлбар</h2><p>' + esc(S.desc(p)) + '</p></div>' : '') +
      '<ul class="pd-notes"><li>Карго нь Эрээн агуулахаас Монгол хүртэлх тээвэр. Бараанд эзлэхүүний мэдээлэл байхгүй тул дүн нь ойролцоо; эцсийн төлбөрийг агуулахад хэмжсэн жин, эзлэхүүнээр тогтооно. <a href="#/cargo">Тарифыг үзэх</a></li>' +
      (p.demo ? '<li>Зураг, үнэ нь дэлгүүрийн загвар турших жишээ каталог. Бодит GoStore/Taobao борлуулалтын санал биш.</li>' : '') +
      (p.sale ? '<li>Хямдралын үнэ нь загвар харуулах жишээ санал.</li>' : '') +
      '<li>Нэмэлт зураг, хувилбар, үлдэгдэл, илгээлтийн мэдээлэл нь загвар харуулах жишээ өгөгдөл.</li></ul></div>';
  }
  var moreHref = function (p) { return '#/c/' + p.c + (p.t ? '?q=' + encodeURIComponent(p.t) : ''); };
  function render(p) {
    var cat = S.catName(p.c), kind = p.t || cat;
    document.title = p.n + ' · GoStore';
    el.setAttribute('aria-labelledby', 'pd-title');
    el.innerHTML = '<div class="wrap">' +
      '<nav class="crumbs" aria-label="Байршил"><button class="cp-back" type="button" data-pd-back>Буцах</button><ol><li><a href="#/">Нүүр</a></li><li><a href="#/c/' + esc(p.c) + '">' + esc(cat) + '</a></li><li aria-current="page">' + esc(p.n) + '</li></ol></nav>' +
      '<article class="pd">' + galleryHtml() + infoHtml(p) + '</article>' +
      '<section class="pd-rel" aria-labelledby="pd-rel-t"><div class="sec-head"><h2 id="pd-rel-t">Ижил төрлийн бараа: ' + esc(kind) + '</h2><a class="sec-link" id="pd-rel-all" href="' + esc(moreHref(p)) + '">Илүүг үзэх</a></div>' +
      '<p class="pd-rel-none" id="pd-none" hidden>Энэ төрлийн өөр бараа одоогоор алга.</p>' +
      '<div class="product-grid" id="pd-same"></div>' +
      '<div class="cp-status" id="pd-status" role="status" aria-live="polite"></div>' +
      '<div class="more"><a class="btn btn-line" id="pd-more" href="' + esc(moreHref(p)) + '" hidden>«' + esc(kind) + '» бүгдийг үзэх</a></div><div id="pd-sentinel" aria-hidden="true"></div></section></div>';
  }

  /* ---------- Ижил төрлийн бараа: зөвхөн ижил ангилал + төрөл, ихдээ 30. Цаашхыг ангиллын хайлтаар нээнэ. ---------- */
  function resetList() { L.req++; L.n = 0; L.ids = {}; L.offset = 0; L.total = 0; L.loading = false; L.error = false; L.done = false; }
  function status() {
    var st = $('#pd-status'), more = $('#pd-more'); if (!st) return;
    if (L.loading) st.innerHTML = '<span class="cp-loading">Ачаалж байна…</span>';
    else if (L.error) st.innerHTML = '<span class="cp-err">Ижил төрлийн барааг ачаалж чадсангүй.</span><button class="btn btn-line" type="button" data-pd-retry>Дахин үзэх</button>';
    else if (L.total > L.n) st.innerHTML = '<span class="cp-end">' + L.total + ' бараанаас ' + L.n + '-г харууллаа</span>';
    else st.innerHTML = '';
    more.hidden = L.loading || L.error || !L.total;
  }
  function load() {
    if (!P || L.loading || L.done) return;           // давхар хүсэлт гаргахгүй
    var req = ++L.req;
    L.loading = true; L.error = false; status();
    S.source.related(P.id, 0, RELATED).then(function (res) {
      if (req !== L.req) return;                     // өөр бараа нээгдсэн бол хуучин хариуг хаяна
      var same = '';
      res.items.forEach(function (it) { if (L.ids[it.p.id]) return; L.ids[it.p.id] = true; L.n++; same += U.card(it.p); });
      L.offset = res.items.length; L.total = res.total; L.loading = false; L.done = true;
      $('#pd-same').innerHTML = same;
      $('#pd-none').hidden = !!same;
      status();
    }, function () {
      if (req !== L.req) return;
      L.loading = false; L.error = true; status();
    });
  }
  function near() {
    var s = $('#pd-sentinel');
    if (!s || !P || el.hidden || L.loading || L.done || L.error) return;
    if (s.getBoundingClientRect().top < window.innerHeight + 500) load();
  }
  window.addEventListener('scroll', function () { if (P) near(); }, { passive: true });

  el.addEventListener('click', function (e) {
    var more = e.target.closest('#pd-rel-all, #pd-more');
    if (more && P) { e.preventDefault(); e.stopPropagation(); return U.go(more.getAttribute('href'), { to: 'results' }); }   // хуудасны эхэнд биш, үр дүнгийн самбарт шууд очно
    var t = e.target.closest('[data-gal],[data-zoom],[data-pd-back],[data-pd-retry],[data-pv],[data-pv-all],[data-pv-q],[data-pd-buy]');
    if (!t || !P) return;
    if (t.hasAttribute('data-gal')) { var a = t.getAttribute('data-gal'); return showImg(a === 'prev' ? G.i - 1 : a === 'next' ? G.i + 1 : +a); }
    if (t.hasAttribute('data-zoom')) { if (swiped) return; return openLb(t); }
    if (t.hasAttribute('data-pd-back')) { if (history.length > 1) history.back(); else U.go('#/c/' + P.c); return; }
    if (t.hasAttribute('data-pv')) { var p = t.getAttribute('data-pv').split(':'); return pick(+p[0], +p[1]); }
    if (t.hasAttribute('data-pv-all')) {
      var row = $('#pv-row-' + t.getAttribute('data-pv-all')), open = row.classList.toggle('open');
      t.setAttribute('aria-expanded', String(open));
      t.textContent = open ? 'Хураах' : 'Бүгдийг харах (' + row.children.length + ')';
      return;
    }
    if (t.hasAttribute('data-pv-q')) { V.qty += +t.getAttribute('data-pv-q'); return paintSel(); }
    if (t.hasAttribute('data-pd-buy')) { var cv = D && cur(); if (cv) S.cart.note(P.id, cv.label); if (V.qty > 1) S.cart.add(P.id, V.qty - 1); return; }   // эхний 1-ийг dark.js-ийн data-add нэмнэ
    load();
  });

  function cleanup() {
    L.req++;                                           // хүлээгдэж буй хүсэлтийн хариуг хүчингүй болгоно
    if (io) { io.disconnect(); io = null; }
    if (lb.open) lb.close();
    drag = null;
  }
  window.GoProd = {
    show: function (id, o) {
      o = o || {};
      var p = S.byId(id); if (!p) return;
      cleanup();
      P = p; D = S.detail ? S.detail(p) : null;
      G.imgs = S.images(p); G.i = 0;                   // бараа солигдоход gallery эхний зурагтаа
      V.qty = 1;
      if (D) { var first = D.variants.filter(function (v) { return v.stock > 0; })[0] || D.variants[0]; V.opts = first.opts.slice(); }
      S.viewed.add(p.id);
      render(p); resetList(); bindTrack();
      if (D) paintSel();
      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) near(); }, { rootMargin: '0px 0px 500px 0px' });
        io.observe($('#pd-sentinel'));
      }
      load();
      if (o.done) setTimeout(o.done, 0);
    },
    hide: function () { cleanup(); P = null; D = null; el.innerHTML = ''; },
    count: function () { return P ? L.offset : 0; },
    /* Туршилтад: gallery-ийн одоогийн төлөв */
    state: function () { return { i: G.i, n: G.imgs.length, lightbox: lb.open, variant: D ? (cur() || {}).label : '' }; }
  };
})();

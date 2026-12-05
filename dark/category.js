/* GoStore · Dark v4. Ангиллын хуудасны нийтлэг component.
   Нэг загвар бүх ангилалд ажиллана: агуулга нь curation.js-ийн pages / collections тохиргоо болон store.js-ийн өгөгдлөөс гарна.
   Бүтэц: breadcrumb → баннер → дэд ангилал → цуглуулга → хямдралтай бараа → шүүлтүүр + бүх бараа.
   Шүүлт бүхэлдээ URL-д хадгалагдана (dark.js-ийн чиглүүлэлт). */
(function () {
  'use strict';
  var S = window.GoStore, U = window.GoUI, C = S.curation;
  var $ = U.$, $$ = U.$$, esc = U.esc, reduce = U.reduce;
  var PAGES = C.pages || {}, PAGE = 24, MEDIA = window.GO_CATEGORY_MEDIA;
  var el = $('#catpage'), drawer = $('#fdrawer'), fdBody = $('#fd-body');
  var F = null, draft = null, banner = null, cars = [], io = null;
  var acc = { sub: true, price: true, col: true, sale: true };
  var L = { items: [], ids: {}, offset: 0, total: 0, loading: false, error: false, done: false, req: 0 };
  var focusSel = '', focusIn = '';

  var clone = function (f) { return { cat: f.cat, q: f.q, sub: f.sub, col: f.col.slice(), min: f.min, max: f.max, sale: f.sale, sort: f.sort }; };
  var bare = function (cat) { return { cat: cat, q: '', sub: '', col: [], min: null, max: null, sale: false, sort: '' }; };
  var cfg = function (cat) { return PAGES[cat] || {}; };
  var title = function (cat) { return cfg(cat).title || S.catName(cat) || 'Бүх бараа'; };
  var pic = function (img, alt, size, lazy) { return '<img src="img/' + esc(img) + '" alt="' + esc(alt || '') + '" width="' + size + '" height="' + size + '"' + (lazy === false ? '' : ' loading="lazy"') + '>'; };
  var catImg = function (id) { var c = S.cats.filter(function (x) { return x.id === id; })[0]; return c ? c.img : ''; };
  var hasFilters = function (f) { return !!(f.q || f.sub || f.col.length || f.min != null || f.max != null || f.sale); };
  /* Тухайн ангилалд бараатай цуглуулгууд */
  function pageCols(cat) {
    var fac = S.facets(bare(cat));
    return (C.featured || cfg(cat).collections || Object.keys(C.collections || {})).filter(function (k) { return fac.cols[k] > 0; });
  }
  var arrow = { prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.500 6-6 6 6 6"/></svg>', next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.500 6 6 6-6 6"/></svg>' };

  /* ---------- Хуудасны яс ---------- */
  function carBlock(id, h, label, note) {
    return '<section class="cp-block" id="' + id + '" aria-labelledby="' + id + '-t" hidden><div class="sec-head"><h2 id="' + id + '-t">' + h + '</h2>' +
      '<div class="car-nav"><button class="car-btn" type="button" data-car="prev" aria-label="' + h + ': өмнөх">' + arrow.prev + '</button><button class="car-btn" type="button" data-car="next" aria-label="' + h + ': дараах">' + arrow.next + '</button></div></div>' +
      '<div class="car-track" role="group" aria-label="' + label + '"></div>' + (note ? '<p class="sec-note">' + note + '</p>' : '') + '</section>';
  }
  function skeleton(f) {
    var cat = f.cat, c = cfg(cat), t = title(cat);
    el.setAttribute('aria-labelledby', 'cp-h1');
    el.innerHTML = '<div class="wrap">' +
      '<nav class="crumbs" aria-label="Байршил"><button class="cp-back" type="button" data-back>Буцах</button><ol><li><a href="#/">Нүүр</a></li>' +
      (cat !== 'all' ? '<li><a href="#/c/all">Бүх бараа</a></li>' : '') + '<li aria-current="page">' + esc(t) + '</li></ol></nav>' +
      '<h1 class="sr" id="cp-h1">' + esc(t) + '</h1>' +
      '<div class="slider cp-banner" id="cp-banner" hidden></div>' +
      '<section class="cp-block" id="cp-subs" aria-labelledby="cp-subs-t" hidden><div class="sec-head"><h2 id="cp-subs-t">' + (cat === 'all' ? 'Ангилал' : 'Онцлох дэд ангилал') + '</h2></div><div class="cp-subs" id="cp-subs-list" role="group" aria-labelledby="cp-subs-t"></div></section>' +
      '<div class="cp-mist"><div class="cp-mist-head"><span class="cp-mist-wave" aria-hidden="true"></span><img src="img/bot-hi-cut.png" alt="" width="520" height="520"><p><b>' + (cat === 'all' ? 'Сонголт нэг дор' : esc(t)) + '</b><i aria-hidden="true"></i></p></div>' +
      '<section class="cp-all" id="cp-all" aria-labelledby="cp-all-t"><aside class="cp-side cp-filters" id="cp-side" aria-label="Ангилал ба шүүлтүүр"></aside><div class="cp-main">' +
      '<div class="cp-top"><h2 id="cp-all-t"></h2><span class="grid-count" id="cp-count" role="status" aria-live="polite"></span>' +
      '<button class="btn btn-line cp-fbtn" type="button" id="cp-fbtn" aria-haspopup="dialog">Шүүх</button>' +
      '<label class="cp-sort"><span>Эрэмбэлэх</span><select id="cp-sort"><option value="">Онцлох</option><option value="price-asc">Үнэ өсөхөөр</option><option value="price-desc">Үнэ буурахаар</option><option value="name">Нэрээр</option></select></label></div>' +
      '<form class="cp-search" id="cp-search" role="search" novalidate><input id="cp-q" type="search" autocomplete="off" maxlength="80" aria-label="' + esc(t) + ' дотроос хайх" placeholder="«' + esc(t) + '» дотроос хайх…"><button class="btn btn-main" type="submit">Хайх</button></form>' +
      '<div class="cp-colchips" id="cp-colchips" role="group" aria-label="Цуглуулгаар шүүх"></div>' +
      '<div class="cp-active" id="cp-active"></div>' +
      '<div class="product-grid g4" id="cp-grid"></div>' +
      '<div class="cp-status" id="cp-status" role="status" aria-live="polite"></div>' +
      '<div class="more"><button class="btn btn-line" id="cp-more" type="button" hidden>Цааш үзэх</button></div><div id="cp-sentinel" aria-hidden="true"></div>' +
      '</div></section></div>' +
      /* Цуглуулга, хямдралын эгнээ жагсаалтын доор: бараа эхний дэлгэцэд гарна (шүүлтүүрт хоёулаа бий). */
      carBlock('cp-cols', cat === 'all' ? 'Онцлох сонголтууд' : 'Онцлох цуглуулга', 'Онцлох цуглуулгын жагсаалт') +
      carBlock('cp-sale', 'Онцлох хямдралтай бараа', 'Хямдралтай барааны жагсаалт', 'Хямдралын үнэ нь загвар харуулах жишээ санал.') +
      '</div>';
    el.classList.toggle('cp-allpage', cat === 'all'); el.classList.add('cp-uni');

    /* Өргөн фото баннер; бүтээгдэхүүний жижиг зургийг poster болгон томруулахгүй. */
    var slides = [];
    (c.slides || []).forEach(function (s, i) {
      if (s.image) {
        slides.push('<img class="bn-photo" src="img/' + esc(s.image) + '" alt="' + esc(s.imageAlt || t) + '" width="1600" height="600" style="object-position:' + esc(s.position || 'center') + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '>' +
          '<div class="bn-shade" aria-hidden="true"></div><div class="bn-copy"><span class="bn-eyebrow">GOSTORE / ' + esc(t) + '</span><b>' + esc(s.title) + '</b><span class="bn-text">' + esc(s.text) + '</span>' +
          '<button class="btn btn-main" type="button" data-go="' + i + '">' + esc(s.cta || 'Үзэх') + ' <span aria-hidden="true">↗</span></button></div>');
        return;
      }
      var pics = S.pick(s.pics).slice(0, 3);
      if (!pics.length) return;
      slides.push('<div class="bn-copy"><span class="bn-eyebrow">' + esc(t) + '</span><b>' + esc(s.title) + '</b><span class="bn-text">' + esc(s.text) + '</span>' +
        '<button class="btn btn-main" type="button" data-go="' + i + '">' + esc(s.cta || 'Үзэх') + '</button></div>' +
        '<div class="bn-pics n' + pics.length + '" data-go="' + i + '">' + pics.map(function (p) { return '<span class="bn-pic">' + pic(p.img, p.n, 300, slides.length > 0) + '</span>'; }).join('') + '</div>');
    });
    if (banner) banner.destroy();
    /* Бүх ангиллын хуудас нүүрний баннерын загвартай: ангиллын өөрийн слайд + нүүрний 5 слайд, 3 секунд тутам. */
    var heroMode = !!U.heroSlides, hs = (U.heroSlides || []).slice();
    var WIDE = { home: 'editorial/interior', tech: 'editorial/headphones', accessories: 'editorial/watch', beauty: 'editorial/perfume', men: 'editorial/men', women: 'editorial/women', office: 'editorial/workspace' };
    if (cat !== 'all') hs.unshift('<img class="hero-photo" src="img/' + (WIDE[cat] || 'cats/wide/' + esc(cat)) + '.jpg" alt="" width="1600" height="640" fetchpriority="high" onerror="this.onerror=null;this.src=&quot;img/cats/' + esc(cat) + '.jpg&quot;"><div class="hero-photo-shade" aria-hidden="true"></div><div class="hero-message"><span class="hero-label"><b class="hl-go">Go</b><b class="hl-store">store</b> · ' + esc(t.toUpperCase()) + '</span><h2>' + esc(t) + '</h2><p>' + esc(c.lead || 'Энэ ангиллын бүх бараа нэг дор.') + '</p><button class="btn btn-main" type="button" data-cp-results>Бараа үзэх <span aria-hidden="true">↗</span></button></div>');
    $('#cp-banner').classList.toggle('hero-gallery', !!heroMode); $('#cp-banner').classList.toggle('cp-hero', !!heroMode);
    banner = heroMode ? U.makeSlider($('#cp-banner'), hs, 'GoStore: цуглуулгын баннер', { interval: 3000, slide: true }) : U.makeSlider($('#cp-banner'), slides, t + ': баннер');

    /* Дэд ангилал */
    var subs = S.facets(bare(cat)).subs;
    $('#cp-subs').hidden = subs.length < 2;
    $('#cp-subs-list').innerHTML = subs.map(function (s) {
      var image = MEDIA && MEDIA.subPhoto(cat, s.n) || (cat === 'all' ? catImg(s.key) || s.img : s.img);
      if (cat !== 'none') return '<button class="sub-tile cat-tile" type="button" data-f-sub="' + esc(s.key) + '" aria-pressed="false"><img src="img/' + (cat === 'all' ? 'cats/' + esc(s.key) + '.jpg' : esc(image)) + '" alt="" width="280" height="160" loading="lazy" onerror="this.onerror=null;this.src=&quot;img/' + esc(image) + '&quot;"><span class="sub-n">' + esc(s.n) + '</span></button>';
      return '<button class="sub-tile" type="button" data-f-sub="' + esc(s.key) + '" aria-pressed="false"><span class="sub-pic">' + pic(image, '', 96) + '</span><span class="sub-n">' + esc(s.n) + '</span></button>';
    }).join('');

    /* Цуглуулга (баталгаажсан брэндийн өгөгдөл байхгүй тул брэндийн оронд) */
    var keys = pageCols(cat);
    $('#cp-cols').hidden = !keys.length;
    $('#cp-cols .car-track').innerHTML = keys.map(function (k) {
      var col = S.collection(k), q = bare(cat); q.col = [k];
      var list = S.find(q);
      var cover = MEDIA ? MEDIA.collectionPhoto(cat, k) : list[0].img;
      if (cat === 'all') return '<button class="col-card pick-tile" type="button" data-f-colcard="' + esc(k) + '" aria-pressed="false">' + pic(cover, '', 400) + '<span class="pt-copy"><b>' + esc(col.n) + '</b><em>' + list.length + ' бараа</em></span></button>';
      return '<button class="col-card" type="button" data-f-colcard="' + esc(k) + '" aria-pressed="false"><span class="col-pic">' + pic(cover, col.n + ': цуглуулгын зураг', 400) + '<span class="col-mark" aria-hidden="true">↗</span></span>' +
        '<span class="col-body"><b>' + esc(col.n) + '</b><small>' + esc(col.d) + '</small><span class="col-foot"><span class="col-thumbs">' +
        list.slice(1, 4).map(function (p) { return pic(p.img, '', 32); }).join('') + '</span><em>' + list.length + ' бараа</em></span></span></button>';
    }).join('');

    /* Хямдралтай бараа: зөвхөн хямдралын өгөгдөлтэй бараа */
    var sq = bare(cat); sq.sale = true;
    var sale = S.find(sq);
    $('#cp-sale').hidden = !sale.length;
    $('#cp-sale .car-track').innerHTML = U.cards(sale);

    cars = [$('#cp-cols'), $('#cp-sale')].map(carousel);
    if (io) io.disconnect();
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) near(); }, { rootMargin: '0px 0px 500px 0px' });
      io.observe($('#cp-sentinel'));
    }
  }

  /* Carousel бүр өөрийн track, товч, байрлалтай: нэгийг удирдахад нөгөө нь хөдлөхгүй */
  function carousel(sec) {
    var track = $('.car-track', sec), prev = $('[data-car="prev"]', sec), next = $('[data-car="next"]', sec), nav = $('.car-nav', sec);
    function upd() {
      var max = track.scrollWidth - track.clientWidth;
      nav.hidden = max <= 2;
      prev.disabled = track.scrollLeft <= 2; next.disabled = track.scrollLeft >= max - 2;
      if (max > 2) track.setAttribute('tabindex', '0'); else track.removeAttribute('tabindex');
    }
    function move(dir) { track.scrollBy({ left: dir * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); }
    prev.addEventListener('click', function () { move(-1); });
    next.addEventListener('click', function () { move(1); });
    track.addEventListener('scroll', upd, { passive: true });
    upd();
    return upd;
  }
  window.addEventListener('resize', function () { cars.forEach(function (u) { u(); }); });

  /* ---------- Шүүлтүүр ---------- */
  function active(f) {
    var a = [];
    if (f.q) a.push({ k: 'q', n: 'Хайлт: «' + f.q + '»' });
    if (f.sub) a.push({ k: 'sub', n: f.cat === 'all' ? S.catName(f.sub) || f.sub : f.sub });
    f.col.forEach(function (k) { a.push({ k: 'col:' + k, n: S.collection(k).n }); });
    if (f.min != null || f.max != null) a.push({ k: 'price', n: 'Үнэ: ' + (f.min != null ? S.fmt(f.min) : '0 ₮') + ' – ' + (f.max != null ? S.fmt(f.max) : '…') });
    if (f.sale) a.push({ k: 'sale', n: 'Хямдралтай' });
    return a;
  }
  function activeHtml(f) {
    var a = active(f);
    if (!a.length) return '';
    return a.map(function (x) {
      return '<button class="f-chip" type="button" data-rm="' + esc(x.k) + '" aria-label="Шүүлт хасах: ' + esc(x.n) + '"><span>' + esc(x.n) + '</span><i aria-hidden="true">×</i></button>';
    }).join('') + '<button class="lnk" type="button" data-clear>Бүгдийг цэвэрлэх</button>';
  }
  function group(key, h, body) {
    return '<details class="f-group" data-acc="' + key + '"' + (acc[key] ? ' open' : '') + '><summary>' + h + '</summary><div class="f-body">' + body + '</div></details>';
  }
  function filtersHtml(f, withTitle) {
    var fac = S.facets(f), h = withTitle ? '<h2 class="f-title">Ангилал ба шүүлтүүр</h2>' : '';
    var chips = activeHtml(f);
    h += '<div class="f-active"' + (chips ? '' : ' hidden') + '>' + chips + '</div>';
    var subs = fac.subs.slice();
    if (f.sub && !subs.some(function (s) { return s.key === f.sub; })) subs.push({ key: f.sub, n: f.cat === 'all' ? S.catName(f.sub) || f.sub : f.sub, count: 0 });
    if (subs.length > 1 || f.sub) {
      var allQ = clone(f); allQ.sub = '';
      h += group('sub', f.cat === 'all' ? 'Ангилал' : 'Дэд ангилал', '<ul class="f-list"><li><button class="f-row" type="button" data-f-sub="" aria-pressed="' + !f.sub + '"><span>Бүгд</span><i>' + S.find(allQ).length + '</i></button></li>' +
        subs.map(function (s) { return '<li><button class="f-row" type="button" data-f-sub="' + esc(s.key) + '" aria-pressed="' + (f.sub === s.key) + '"><span>' + esc(s.n) + '</span><i>' + s.count + '</i></button></li>'; }).join('') + '</ul>');
    }
    h += group('price', 'Үнэ (₮)', '<form class="f-price" data-f-price novalidate><label><span>Доод</span><input name="min" type="text" inputmode="numeric" autocomplete="off" value="' + (f.min != null ? f.min : '') + '"' + (fac.lo != null ? ' placeholder="' + fac.lo + '"' : '') + '></label>' +
      '<label><span>Дээд</span><input name="max" type="text" inputmode="numeric" autocomplete="off" value="' + (f.max != null ? f.max : '') + '"' + (fac.hi != null ? ' placeholder="' + fac.hi + '"' : '') + '></label>' +
      '<button class="btn btn-line" type="submit">Үнээр шүүх</button><p class="f-err" role="alert" hidden></p></form>');
    var keys = (C.featured || Object.keys(C.collections || {})).filter(function (k) { return fac.cols[k] > 0; }); f.col.forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    if (keys.length) h += group('col', 'Онцлох сонголт', keys.map(function (k) {
      return '<label class="f-check"><input type="checkbox" data-f-col="' + esc(k) + '"' + (f.col.indexOf(k) > -1 ? ' checked' : '') + '><span>' + esc(S.collection(k).n) + '</span><i>' + (fac.cols[k] || 0) + '</i></label>';
    }).join(''));
    h += group('sale', 'Хямдрал', '<label class="f-check"><input type="checkbox" data-f-sale' + (f.sale ? ' checked' : '') + (!fac.sale && !f.sale ? ' disabled' : '') + '><span>Хямдралтай бараа</span><i>' + fac.sale + '</i></label>' +
      (fac.sale || f.sale ? '<p class="f-note">Хямдралын үнэ нь жишээ санал.</p>' : '<p class="f-note">Энэ сонголтод хямдралтай бараа алга.</p>'));
    return h;
  }
  function renderDrawer() {
    fdBody.innerHTML = filtersHtml(draft, false);
    $('[data-fd-apply]', drawer).textContent = 'Хэрэглэх (' + S.find(draft).length + ')';
  }
  function refocus() {
    if (!focusSel || !focusIn) return;
    var box = $(focusIn), t = box && $(focusSel, box);
    focusSel = focusIn = '';
    if (t && !t.disabled) t.focus({ preventScroll: true });
  }
  /* Шүүлт солигдоход: гарчиг, тоо, sidebar, chips, идэвхтэй төлөв */
  function update() {
    var f = F, ct = f.cat === 'all' && f.col.length === 1 && !f.q ? S.collection(f.col[0]).n : '', t = ct || title(f.cat);
    var h1 = $('#cp-h1'), ol = el.querySelector('.crumbs ol'); if (h1) h1.textContent = t; if (ol) ol.innerHTML = '<li><a href="#/">Нүүр</a></li>' + (f.cat !== 'all' || ct ? '<li><a href="#/c/all">Бүх бараа</a></li>' : '') + '<li aria-current="page">' + esc(t) + '</li>';
    var ch = $('#cp-colhead'), allEl = $('#cp-all');
    if (!ch && allEl) { ch = document.createElement('div'); ch.id = 'cp-colhead'; ch.className = 'cp-colhead'; allEl.parentNode.insertBefore(ch, allEl); }
    if (ch) {
      ch.hidden = !ct; el.classList.toggle('cp-col-mode', !!ct); ch.setAttribute('data-col', ct ? f.col[0] : '');
      if (ct) { var MD = window.GO_CATEGORY_MEDIA, im = MD && MD.collections && MD.collections[f.col[0]];
        ch.innerHTML = (im ? '<img src="img/' + esc(MD.collectionPhoto('all', f.col[0])) + '" alt="">' : '') + '<div class="cp-colhead-shade" aria-hidden="true"></div><div class="cp-colhead-copy"><span><b class="hl-go">Go</b><b class="hl-store">store</b> · ОНЦЛОХ СОНГОЛТ</span><h2>' + esc(ct) + '</h2><p>' + esc(S.collection(f.col[0]).d || '') + '</p></div>'; }
    }
    el.classList.toggle('cp-q-mode', !!f.q); cars.forEach(function (u) { u(); });   // хайлтын үед үр дүн шууд дээр гарна
    document.title = (f.q ?'«' + f.q + '» · ' : '') + t + ' · GoStore';
    $('#cp-all-t').textContent = f.q ? '«' + f.q + '» хайлтын үр дүн' : (ct || (f.cat === 'all' ? 'Бүх бараа' : t + ': бүх бараа'));
    $('#cp-sort').value = f.sort;
    var cq = $('#cp-q'); if (cq && document.activeElement !== cq) cq.value = f.q;
    $('#cp-side').innerHTML = filtersHtml(f, true);
    var chips = activeHtml(f), act = $('#cp-active');
    act.innerHTML = chips; act.hidden = !chips;
    var keys = pageCols(f.cat), cc = $('#cp-colchips');
    cc.hidden = !keys.length;
    cc.innerHTML = keys.map(function (k) { return '<button class="chip" type="button" data-f-chipcol="' + esc(k) + '" aria-pressed="' + (f.col.indexOf(k) > -1) + '">' + esc(S.collection(k).n) + '</button>'; }).join('');
    $$('#cp-subs-list [data-f-sub]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-f-sub') === f.sub)); });
    $$('#cp-cols [data-f-colcard]').forEach(function (b) { b.setAttribute('aria-pressed', String(f.col.length === 1 && f.col[0] === b.getAttribute('data-f-colcard'))); });
    var n = active(f).length, fb = $('#cp-fbtn');
    fb.textContent = n ? 'Шүүх (' + n + ')' : 'Шүүх';
  }

  /* ---------- Бараа ачаалах: 24-өөр, доош ойртоход дараагийнх ---------- */
  function resetList() {
    L.req++; L.items = []; L.ids = {}; L.offset = 0; L.total = 0; L.loading = false; L.error = false; L.done = false;
    $('#cp-grid').innerHTML = '';
  }
  function status() {
    var st = $('#cp-status'), more = $('#cp-more');
    if (!st) return;
    $('#cp-count').textContent = L.loading || L.error ? '' : L.total + ' бараа';
    if (L.loading) st.innerHTML = '<span class="cp-loading">Ачаалж байна…</span>';
    else if (L.error) st.innerHTML = '<span class="cp-err">Бараа ачаалж чадсангүй.</span><button class="btn btn-line" type="button" data-retry>Дахин үзэх</button>';
    else if (!L.total) st.innerHTML = '<div class="empty">Тохирох бараа олдсонгүй. Шүүлтээ өөрчилж үзээрэй.' + (hasFilters(F) ? '<br><button class="btn btn-line" type="button" data-clear>Бүгдийг цэвэрлэх</button>' : '') + '</div>';
    else if (L.done) st.innerHTML = '<span class="cp-end">Бүх барааг үзлээ · ' + L.total + ' бараа</span>';
    else st.innerHTML = '';
    var rest = L.total - L.items.length;
    more.hidden = L.loading || L.error || L.done || rest <= 0;
    more.textContent = 'Цааш үзэх (' + Math.min(PAGE, rest) + ')';
  }
  function load(limit, cb) {
    if (!F || L.loading || L.done) return;       // давхар хүсэлт гаргахгүй
    var req = ++L.req;
    L.loading = true; L.error = false; status();
    S.source.page(F, L.offset, limit || PAGE).then(function (res) {
      if (req !== L.req) return;                 // хуучин шүүлтийн хариуг хаяна
      var fresh = res.items.filter(function (p) { if (L.ids[p.id]) return false; L.ids[p.id] = true; return true; });
      L.offset += res.items.length;
      L.items = L.items.concat(fresh); L.total = res.total; L.loading = false;
      L.done = L.offset >= res.total || !res.items.length;
      $('#cp-grid').insertAdjacentHTML('beforeend', U.cards(fresh));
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
    var s = $('#cp-sentinel');
    if (!s || el.hidden || L.loading || L.done || L.error) return;
    if (s.getBoundingClientRect().top < window.innerHeight + 500) load();
  }

  /* IntersectionObserver-ээс гадна scroll дээр давхар шалгана (нэг хүсэлт л явна) */
  window.addEventListener('scroll', function () { if (F) near(); }, { passive: true });

  /* ---------- Үйлдлүүд ---------- */
  function selOf(t) {
    var names = ['data-f-sub', 'data-f-col', 'data-f-sale', 'data-f-chipcol', 'data-clear'];
    for (var i = 0; i < names.length; i++) if (t.hasAttribute(names[i])) return '[' + names[i] + '="' + t.getAttribute(names[i]).replace(/["\\]/g, '\\$&') + '"]';
    return '';
  }
  function mutate(t, fn, opt) {
    var inDrawer = !!t.closest('#fdrawer'), f = inDrawer ? draft : clone(F);
    fn(f);
    focusSel = selOf(t);
    focusIn = inDrawer ? '#fd-body' : (t.closest('#cp-side') ? '#cp-side' : t.closest('#cp-colchips') ? '#cp-colchips' : '');
    if (inDrawer) { renderDrawer(); refocus(); } else U.go(U.build(f), opt);
  }
  function rm(f, k) {
    if (k === 'q') f.q = ''; else if (k === 'sub') f.sub = ''; else if (k === 'price') { f.min = f.max = null; } else if (k === 'sale') f.sale = false;
    else if (k.indexOf('col:') === 0) f.col = f.col.filter(function (x) { return x !== k.slice(4); });
  }
  function clear(f) { f.q = ''; f.sub = ''; f.col = []; f.min = f.max = null; f.sale = false; }
  var scope = function (t) { return t.closest('#catpage, #fdrawer'); };

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-cp-results]') && scope(e.target) && F) return window.GoCat.settle('results');
    var t = e.target.closest('[data-back],[data-go],[data-f-sub],[data-f-colcard],[data-f-chipcol],[data-rm],[data-clear],[data-retry],#cp-more,#cp-fbtn,[data-fd-apply],[data-fd-clear]');
    if (!t || !scope(t) || !F) return;
    if (t.hasAttribute('data-back')) { if (el.classList.contains('cp-col-mode')) U.go('#/c/all'); else if (history.length > 1) history.back(); else U.go('#/'); return; }
    if (t.hasAttribute('data-go')) {
      var s = (cfg(F.cat).slides || [])[+t.getAttribute('data-go')];
      if (!s) return;
      var nf = bare(F.cat); nf.sort = F.sort;
      if (s.go && s.go.sub) nf.sub = s.go.sub;
      if (s.go && s.go.col) nf.col = s.go.col.slice();
      return U.go(U.build(nf), { to: 'results' });
    }
    var top = !!t.closest('#cp-subs, #cp-cols') ? { to: 'results' } : null;
    if (t.hasAttribute('data-f-sub')) { var key = t.getAttribute('data-f-sub'); return mutate(t, function (f) { f.sub = f.sub === key && top ? '' : key; }, top); }
    if (t.hasAttribute('data-f-colcard')) { var k = t.getAttribute('data-f-colcard'); return mutate(t, function (f) { f.col = f.col.length === 1 && f.col[0] === k ? [] : [k]; }, top); }
    if (t.hasAttribute('data-f-chipcol')) { var c = t.getAttribute('data-f-chipcol'); return mutate(t, function (f) { var i = f.col.indexOf(c); if (i > -1) f.col.splice(i, 1); else f.col.push(c); }); }
    if (t.hasAttribute('data-rm')) { var r = t.getAttribute('data-rm'); return mutate(t, function (f) { rm(f, r); }); }
    if (t.hasAttribute('data-clear')) return mutate(t, clear);
    if (t.hasAttribute('data-retry') || t.id === 'cp-more') return load();
    if (t.id === 'cp-fbtn') { draft = clone(F); renderDrawer(); drawer.showModal(); return; }
    if (t.hasAttribute('data-fd-clear')) { clear(draft); renderDrawer(); return; }
    if (t.hasAttribute('data-fd-apply')) { drawer.close(); return U.go(U.build(draft), { to: 'results' }); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!F || !t.closest || !scope(t)) return;
    if (t.hasAttribute('data-f-col')) { var k = t.getAttribute('data-f-col'), on = t.checked; return mutate(t, function (f) { f.col = f.col.filter(function (x) { return x !== k; }); if (on) f.col.push(k); }); }
    if (t.hasAttribute('data-f-sale')) { var s = t.checked; return mutate(t, function (f) { f.sale = s; }); }
    if (t.id === 'cp-sort') { var nf = clone(F); nf.sort = t.value; focusSel = '#cp-sort'; focusIn = '#cp-all'; U.go(U.build(nf)); }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'cp-search' && F) { e.preventDefault(); var sf = clone(F); sf.q = $('#cp-q').value.trim().slice(0, 80); return U.go(U.build(sf)); }
    var form = e.target.closest ? e.target.closest('[data-f-price]') : null;
    if (!form || !F) return;
    e.preventDefault();
    var err = $('.f-err', form), val = function (n) { return form.elements[n].value.replace(/[\s₮,']/g, ''); };
    var a = val('min'), b = val('max'), bad = '';
    if ((a && !/^\d{1,9}$/.test(a)) || (b && !/^\d{1,9}$/.test(b))) bad = 'Үнийг зөвхөн тоогоор оруулна уу.';
    else if (a && b && +a > +b) bad = 'Доод үнэ дээд үнээс их байна.';
    err.hidden = !bad; err.textContent = bad;
    if (bad) return;
    var inDrawer = !!form.closest('#fdrawer'), f = inDrawer ? draft : clone(F);
    f.min = a ? +a : null; f.max = b ? +b : null;
    if (inDrawer) renderDrawer(); else U.go(U.build(f));
  });
  /* Accordion бүрийн нээлттэй/хаалттай төлөвийг дахин зурахад хадгална */
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (d && d.getAttribute && d.hasAttribute('data-acc')) acc[d.getAttribute('data-acc')] = d.open;
  }, true);
  drawer.addEventListener('click', function (e) { if (e.target === drawer) drawer.close(); });
  drawer.addEventListener('close', function () { var b = $('#cp-fbtn'); if (b) b.focus({ preventScroll: true }); });

  /* ---------- dark.js-ийн чиглүүлэлтээс дуудагдана ---------- */
  window.GoCat = {
    show: function (f, o) {
      o = o || {};
      var same = !!o.same && !!F && F.cat === f.cat && !!el.firstChild;
      F = f;
      if (drawer.open) drawer.close();
      if (!same) skeleton(f);
      update();
      resetList();
      load(Math.max(PAGE, o.want || 0), function () { if (o.done) o.done(); refocus(); });
    },
    hide: function () {
      if (!F && !el.firstChild) return;
      L.req++; F = null;
      if (banner) { banner.destroy(); banner = null; }
      if (io) { io.disconnect(); io = null; }
      if (drawer.open) drawer.close();
      cars = []; el.innerHTML = '';
    },
    count: function () { return F ? L.items.length : 0; },
    /* Шүүлт солигдсоны дараа үр дүнгийн эхийг харуулна */
    settle: function (to, instant) {
      var m = el.querySelector('.cp-mist');
      if (instant && m) { window.scrollTo({ top: m.getBoundingClientRect().top + window.scrollY - 86, behavior: 'instant' }); return; }
      var r = $('#cp-all'); if (!r) return;
      if (to === 'results' || r.getBoundingClientRect().top < 0) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  };
})();

/* GoStore · Dark v3. Харагдац: header, нүүрний хэсгүүд, жагсаалт, слайд, карго тооцоолуур, сагс.
   Өгөгдөл, хайлт, сагс, хадгалсан нь store.js (window.GoStore); нүүрний сонголт нь curation.js. */
(function () {
  'use strict';
  var S = window.GoStore, C = S.curation;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var PAGE = 24;

  /* Дэлгүүрүүд. Зөвхөн Taobao идэвхтэй, бусад нь тун удахгүй. */
  var STORES = [
    { country: 'Хятад', items: [{ n: 'Taobao', live: true }, { n: '1688' }, { n: 'Pinduoduo' }] },
    { country: 'Америк', items: [{ n: 'Amazon USA' }] },
    { country: 'Япон', items: [{ n: 'Amazon Japan' }] }
  ];
  /* «Бүгдийг үзэх»-ийн жагсаалтууд */
  var LISTS = {
    all: { title: 'Бүх бараа' },
    wear: { title: 'Өвлийн сонголт', ids: C.winterWear },
    shoes: { title: 'Гутал', cats: ['shoes', 'women-shoes'] },
    women: { cat: 'women' },
    men: { cat: 'men' }
  };

  /* ---------- Мэдэгдэл ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 3000);
  }

  /* ---------- Header-ийн цэс ---------- */
  var pops = [], byKey = false;
  function bindPop(btn, pop) {
    pops.push({ btn: btn, pop: pop });
    btn.addEventListener('click', function () {
      var open = pop.hidden;
      closePops();
      if (open) { pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); var f = $('button:not(:disabled)', pop); if (f && byKey) f.focus(); }
    });
  }
  document.addEventListener('keydown', function (e) { byKey = e.key === 'Enter' || e.key === ' '; if (e.key === 'Escape') closePops(); });
  document.addEventListener('pointerdown', function (e) { byKey = false; if (!e.target.closest('.pop-wrap')) closePops(); });
  function closePops() { pops.forEach(function (p) { p.pop.hidden = true; p.btn.setAttribute('aria-expanded', 'false'); }); }

  function renderStores() {
    $('#storePop').innerHTML = STORES.map(function (g) {
      return '<h3>' + esc(g.country) + '</h3>' + g.items.map(function (s) {
        return '<button class="srow' + (s.live ? ' on' : '') + '" type="button"' + (s.live ? ' data-store="' + esc(s.n) + '" aria-current="true"' : ' disabled aria-disabled="true"') + '><span>' + esc(s.n) + '</span><i class="tagpill' + (s.live ? ' live' : '') + '">' + (s.live ? 'Идэвхтэй' : 'Тун удахгүй') + '</i></button>';
      }).join('');
    }).join('');
  }

  /* ---------- Ангилал: header цэс, sidebar, жагсаалтын chips ---------- */
  function catRow(c, cls) {
    return '<button class="' + cls + '" type="button" data-cat="' + esc(c.id) + '"><img src="img/' + esc(c.img) + '" alt="" width="28" height="28" loading="lazy"><span>' + esc(c.n) + '</span></button>';
  }
  function renderCats() {
    $('#catPop').innerHTML = S.cats.map(function (c) { return catRow(c, 'cat-item'); }).join('');
    $('#side-list').innerHTML = S.cats.slice(0, 8).map(function (c) { return '<li>' + catRow(c, 'side-row') + '</li>'; }).join('');
    $('#side-more').innerHTML = S.cats.slice(8).map(function (c) { return '<li>' + catRow(c, 'side-row') + '</li>'; }).join('');
    $('#chips').innerHTML = '<button class="chip" type="button" data-chip="all" aria-pressed="false">Бүгд</button>' + S.cats.map(function (c) {
      return '<button class="chip" type="button" data-chip="' + esc(c.id) + '" aria-pressed="false">' + esc(c.n) + '</button>';
    }).join('');
  }
  $('#side-toggle').addEventListener('click', function () {
    var more = $('#side-more'), open = more.hidden;
    more.hidden = !open;
    this.setAttribute('aria-expanded', String(open));
    this.textContent = open ? 'Хураах' : 'Бусад ангилал';
  });

  /* ---------- Барааны карт ---------- */
  var heartSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-8-5-8-10.700A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.800c0 5.700-8 10.700-8 10.700Z"/></svg>';
  var cartSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.600l2.200 10.200A2 2 0 0 0 9.800 16h7.900a2 2 0 0 0 2-1.600L21 8H7.700L7.200 5.600A2 2 0 0 0 5.200 4H3Zm6.500 14a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3Zm8 0a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3Z"/></svg>';
  function heartBtn(p) {
    return '<button class="icon-btn heart" type="button" data-save="' + p.id + '" aria-pressed="' + S.saved.has(p.id) + '" aria-label="Хадгалах: ' + esc(p.n) + '">' + heartSvg + '</button>';
  }
  function card(p) {
    return '<article class="product-card"><button class="product-card__media" type="button" data-open="' + p.id + '" aria-label="Дэлгэрэнгүй: ' + esc(p.n) + '"><img src="img/' + esc(p.img) + '" alt="" width="200" height="200" loading="lazy">' +
      (p.sale ? '<span class="product-card__sale">−' + p.sale + '%</span>' : '') + '<span class="product-card__src">' + esc(p.source) + '</span></button>' + heartBtn(p) +
      '<div class="product-card__body"><button class="product-card__title" type="button" data-open="' + p.id + '">' + esc(p.n) + '</button>' +
      '<div class="product-card__row"><div class="product-card__prices">' + (p.old ? '<span class="product-card__old">' + S.fmt(p.old) + '</span>' : '') +
      '<span class="product-card__price' + (p.sale ? ' sale' : '') + '">' + S.fmt(p.mnt) + '</span></div>' +
      '<button class="icon-btn cart" type="button" data-add="' + p.id + '" aria-label="Сагслах: ' + esc(p.n) + '">' + cartSvg + '</button></div></div></article>';
  }
  var cards = function (list) { return list.map(card).join(''); };

  /* ---------- C. Өнөөдрийн онцлох ---------- */
  function renderFeature() {
    var p = S.keyed.feature, box = $('#feature');
    if (!p) { box.hidden = true; return; }
    var c = S.cargo(p.w);
    box.innerHTML = '<button class="feature-pic" type="button" data-open="' + p.id + '" aria-label="Дэлгэрэнгүй: ' + esc(p.n) + '"><img src="img/' + esc(p.img) + '" alt="' + esc(p.n) + '" width="447" height="520" loading="lazy"></button>' +
      '<div class="feature-info"><span class="eyebrow" id="today-title">Өнөөдрийн онцлох</span><h2>' + esc(p.n) + '</h2><span class="meta">' + esc(S.catName(p.c)) + ' · ' + esc(p.source) + '</span>' +
      '<p class="price">' + S.fmt(p.mnt) + '</p>' +
      '<ul><li>Жин ойролцоогоор ' + p.w + ' кг</li><li>Каргоны ойролцоо тооцоо ≈ ' + S.fmt(c.mnt) + '</li><li>Карготой нийт ≈ ' + S.fmt(p.mnt + c.mnt) + '</li></ul>' +
      '<div class="feature-act"><button class="btn btn-main" type="button" data-add="' + p.id + '">Сагслах</button><button class="btn btn-line" type="button" data-open="' + p.id + '">Дэлгэрэнгүй</button>' + heartBtn(p) + '</div></div>';
  }

  /* ---------- D–H. Нүүрний барааны хэсгүүд ---------- */
  var typeState = { women: 'all', men: 'all' };
  function renderTyped(key) {
    var list = S.pick(C[key]), types = [];
    list.forEach(function (p) { if (p.t && types.indexOf(p.t) < 0) types.push(p.t); });
    $('#' + key + '-types').innerHTML = ['all'].concat(types).map(function (t) {
      return '<button class="chip" type="button" data-type="' + esc(t) + '" data-sec="' + key + '" aria-pressed="' + (typeState[key] === t) + '">' + (t === 'all' ? 'Бүгд' : esc(t)) + '</button>';
    }).join('');
    var shown = typeState[key] === 'all' ? list : list.filter(function (p) { return p.t === typeState[key]; });
    $('#' + key).innerHTML = cards(shown);
  }
  function renderHome() {
    renderFeature();
    $('#week').innerHTML = cards(S.pick(C.weekly));
    $('#wear').innerHTML = cards(S.pick(C.winterWear));
    var other = S.pick(C.otherShoes);
    $('#shoes').innerHTML = cards(S.pick(C.winterShoes)) + (other.length ? '<p class="grid-sub">Бусад гутал</p>' + cards(other) : '');
    renderTyped('women'); renderTyped('men');
  }

  /* ---------- Жагсаалт: хайлт, ангилал, «Бүгдийг үзэх» ---------- */
  var catalog = $('#grid');
  var state = { q: '', cat: 'all', ids: null, cats: null, title: '', limit: PAGE };
  function currentList() {
    if (state.ids) return S.pick(state.ids);
    return S.query({ q: state.q, cat: state.q ? 'all' : state.cat, cats: state.q ? null : state.cats });
  }
  function renderCatalog() {
    var list = currentList();
    $('#grid-title').textContent = state.q ? '«' + state.q + '» хайлтын үр дүн' : (state.title || (state.cat === 'all' ? 'Бүх бараа' : S.catName(state.cat)));
    $('#grid-count').textContent = list.length + ' бараа';
    $('#products').innerHTML = list.length ? cards(list.slice(0, state.limit)) : '<div class="empty">Олдсонгүй. Өөр үгээр хайх эсвэл ангиллаа сольж үзээрэй.</div>';
    var rest = list.length - state.limit;
    $('#more').hidden = rest <= 0;
    $('#more').textContent = 'Дахин үзүүлэх (' + Math.min(PAGE, rest) + ')';
    var plain = !state.q && !state.ids && !state.cats;
    $$('#chips .chip').forEach(function (b) { b.setAttribute('aria-pressed', String(plain && b.getAttribute('data-chip') === state.cat)); });
  }
  function setNotice(msg) { var n = $('#notice'); n.hidden = !msg; n.textContent = msg || ''; }
  function openList(o) {
    state.q = o.q || ''; state.cat = o.cat || 'all'; state.ids = o.ids || null; state.cats = o.cats || null; state.title = o.title || ''; state.limit = PAGE;
    if (!state.q) $('#q').value = '';
    setNotice(o.notice || '');
    catalog.hidden = false;
    renderCatalog(); layout(); reveal();
    catalog.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function closeList() {
    catalog.hidden = true; state.q = ''; $('#q').value = ''; setNotice('');
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }
  $('#grid-close').addEventListener('click', closeList);

  $('#hsearch').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#q').value.trim();
    closePops();
    if (S.isLink(v)) return openList({ notice: 'Холбоосоор хайх боломж одоогоор байхгүй. Барааны нэрээр хайна уу, жишээ нь «гутал».' });
    openList({ q: v });
  });

  /* ---------- E, F. Слайд ---------- */
  var sliderSvg = {
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.500 6-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.500 6 6 6-6 6"/></svg>',
    toggle: '<svg class="ic-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg><svg class="ic-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
  };
  function slider(el, slides) {
    slides = slides.map(function (s) { return { s: s, p: S.byId(s.id) }; }).filter(function (x) { return x.p; });
    if (!slides.length) { el.hidden = true; return; }
    var n = slides.length, i = 0, timer = 0, userPaused = reduce, hover = false, visible = true;
    el.setAttribute('role', 'region'); el.setAttribute('aria-roledescription', 'слайд баннер'); el.setAttribute('aria-label', el.getAttribute('data-label'));
    el.innerHTML = slides.map(function (x, k) {
      return '<div class="slide" role="group" aria-roledescription="слайд" aria-label="' + (k + 1) + ' / ' + n + '"><b>' + esc(x.s.title) + '</b><span>' + esc(x.s.text) + '</span>' +
        '<div class="slide-pic"><img src="img/' + esc(x.p.img) + '" alt="' + esc(x.p.n) + '" width="300" height="300" loading="lazy"></div>' +
        '<button class="btn btn-main" type="button" data-open="' + x.p.id + '">' + 'Бараа үзэх</button></div>';
    }).join('') +
      '<div class="slider-ui"><button class="sl-btn" type="button" data-sl="prev" aria-label="Өмнөх слайд">' + sliderSvg.prev + '</button>' +
      '<div class="sl-dots">' + slides.map(function (x, k) { return '<button class="sl-dot" type="button" data-sl="' + k + '" aria-label="' + (k + 1) + '-р слайд"></button>'; }).join('') + '</div>' +
      (reduce ? '' : '<button class="sl-btn" type="button" data-sl="toggle" aria-pressed="false" aria-label="Автомат солихыг зогсоох">' + sliderSvg.toggle + '</button>') +
      '<button class="sl-btn" type="button" data-sl="next" aria-label="Дараах слайд">' + sliderSvg.next + '</button></div>';
    var els = $$('.slide', el), dots = $$('.sl-dot', el), tog = $('[data-sl="toggle"]', el);
    function show(k) {
      i = (k + n) % n;
      els.forEach(function (s, j) { var on = j === i; s.classList.toggle('on', on); s.setAttribute('aria-hidden', String(!on)); });
      dots.forEach(function (d, j) { if (j === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    }
    function play() {
      clearInterval(timer); timer = 0;
      if (userPaused || hover || !visible || document.hidden || n < 2) return;
      timer = setInterval(function () { show(i + 1); }, 7000);
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sl]'); if (!b) return;
      var a = b.getAttribute('data-sl');
      if (a === 'prev') show(i - 1); else if (a === 'next') show(i + 1);
      else if (a === 'toggle') {
        userPaused = !userPaused;
        b.setAttribute('aria-pressed', String(userPaused));
        b.setAttribute('aria-label', userPaused ? 'Автомат солихыг үргэлжлүүлэх' : 'Автомат солихыг зогсоох');
      } else show(+a);
      play();
    });
    el.addEventListener('mouseenter', function () { hover = true; play(); });
    el.addEventListener('mouseleave', function () { hover = false; play(); });
    el.addEventListener('focusin', function () { hover = true; play(); });
    el.addEventListener('focusout', function (e) { if (!el.contains(e.relatedTarget)) { hover = false; play(); } });
    document.addEventListener('visibilitychange', play);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; play(); }).observe(el);
    show(0); play();
    void tog;
  }

  /* ---------- I. Карго тооцоолуур (store.js-ийн cargo() дүрэм) ---------- */
  var CFG = S.CFG;
  var num = function (v) { v = String(v).trim().replace(',', '.'); return v === '' ? null : (/^\d*\.?\d+$/.test(v) || /^\d+\.$/.test(v) ? parseFloat(v) : NaN); };
  $('#calc-note').textContent = 'Ойролцоо тооцоо. Тариф нь энэ жишээ хуудсын тохиргоо (0.5 кг тутам ' + S.fmt(CFG.stepMnt) + '; ' + CFG.limitKg + ' кг-аас дээш эсвэл ' + CFG.limitM3 + ' м³-ээс их ачааг тонн, м³-ээр) бөгөөд GoStore-ийн одоогийн албан ёсны тариф гэж баталгаажаагүй.';
  $('#calc').addEventListener('submit', function (e) {
    e.preventDefault();
    var wi = $('#cw'), vi = $('#cv'), out = $('#calc-out'), w = num(wi.value), v = num(vi.value), err = '';
    wi.removeAttribute('aria-invalid'); vi.removeAttribute('aria-invalid');
    if (w === null) { err = 'Жингээ оруулна уу.'; wi.setAttribute('aria-invalid', 'true'); }
    else if (isNaN(w) || w <= 0) { err = 'Жин 0-ээс их тоо байх ёстой, жишээ нь 2.5.'; wi.setAttribute('aria-invalid', 'true'); }
    else if (w > 30000) { err = 'Жин хэт их байна. 30 000 кг-аас бага утга оруулна уу.'; wi.setAttribute('aria-invalid', 'true'); }
    else if (v !== null && (isNaN(v) || v < 0 || v > 200)) { err = 'Эзлэхүүн 0–200 м³ хооронд тоо байх ёстой, эсвэл хоосон орхино уу.'; vi.setAttribute('aria-invalid', 'true'); }
    if (err) { out.innerHTML = '<span class="calc-err">' + esc(err) + '</span>'; (wi.hasAttribute('aria-invalid') ? wi : vi).focus(); return; }
    var c = S.cargo(w, v || 0), how;
    if (c.large) how = 'Том ачаа: тонн тутам ' + CFG.tonne + ' ¥ эсвэл м³ тутам ' + CFG.m3 + ' ¥-ийн аль ихээр, 1 ¥ ≈ ' + CFG.rate + ' ₮.';
    else how = Math.round(c.mnt / CFG.stepMnt) + ' × 0.5 кг, 0.5 кг тутам ' + S.fmt(CFG.stepMnt) + '.';
    out.innerHTML = '<span class="calc-sum">≈ ' + S.fmt(c.mnt) + '</span><span class="calc-how">' + esc(how) + '</span>';
  });

  /* ---------- Хадгалсан, сагс, дэлгэрэнгүй ---------- */
  var panel = $('#panel'), panelBody = $('#panel-body'), modal = $('#modal'), mode = '';
  function lineHtml(p, extra) {
    return '<div class="line"><img src="img/' + esc(p.img) + '" alt="" width="64" height="64"><div><b>' + esc(p.n) + '</b><span class="u">' + S.fmt(p.mnt) + ' · ' + esc(p.source) + '</span>' + extra + '</div></div>';
  }
  function renderPanel() {
    if (mode === 'cart') {
      $('#panel-title').textContent = 'Сагс (' + S.cart.count() + ')';
      var lines = S.cart.lines();
      if (!lines.length) {
        panelBody.innerHTML = '<div class="panel-empty"><p>Сагс хоосон байна.</p><button class="btn btn-main" type="button" data-close data-list="all">Бараа үзэх</button></div>'; return;
      }
      var t = S.cart.totals();
      panelBody.innerHTML = lines.map(function (l) {
        return lineHtml(l.p, '<div class="line-act"><div class="qty"><button type="button" data-dec="' + l.p.id + '" aria-label="Хасах">−</button><output aria-label="Тоо">' + l.q + '</output><button type="button" data-inc="' + l.p.id + '" aria-label="Нэмэх">+</button></div><button class="lnk" type="button" data-del="' + l.p.id + '">Устгах</button><span class="line-price">' + S.fmt(l.p.mnt * l.q) + '</span></div>');
      }).join('') +
        '<div class="sum"><div><span>Барааны дүн</span><span>' + S.fmt(t.goods) + '</span></div><div><span>Каргоны тооцоо (жишиг)</span><span>≈ ' + S.fmt(t.cargo) + '</span></div><div class="tot"><span>Нийт ≈</span><span>' + S.fmt(t.total) + '</span></div><small>Каргоны дүн нь жишиг тарифаар бодсон ойролцоо тооцоо.</small></div>' +
        '<button class="btn btn-main checkout" type="button" data-checkout>Захиалга баталгаажуулах</button><div id="demo-box"></div>';
    } else if (mode === 'saved') {
      $('#panel-title').textContent = 'Хадгалсан бараа (' + S.saved.count() + ')';
      var list = S.saved.list();
      if (!list.length) {
        panelBody.innerHTML = '<div class="panel-empty"><p>Хадгалсан бараа алга. Барааны зүрхэн дээр дарж хадгална.</p><button class="btn btn-main" type="button" data-close data-list="all">Бараа үзэх</button></div>'; return;
      }
      panelBody.innerHTML = list.map(function (p) {
        return lineHtml(p, '<div class="line-act"><button class="btn btn-line" type="button" data-add="' + p.id + '">Сагслах</button><button class="lnk" type="button" data-save="' + p.id + '">Хасах</button></div>');
      }).join('');
    }
  }
  function openPanel(m) { mode = m; closePops(); renderPanel(); if (!panel.open) panel.showModal(); }
  function openDetail(id) {
    var p = S.byId(id); if (!p) return;
    var c = S.cargo(p.w), saved = S.saved.has(p.id);
    $('#modal-body').innerHTML = '<div class="detail"><div class="pic"><img src="img/' + esc(p.img) + '" alt="' + esc(p.n) + '" width="400" height="400"></div><div class="info">' +
      '<span><i class="src">' + esc(p.source) + '</i></span><h2 id="modal-title">' + esc(p.n) + '</h2>' + (p.e ? '<p class="en">' + esc(p.e) + '</p>' : '') +
      '<p class="price' + (p.sale ? ' sale' : '') + '">' + (p.old ? '<span class="old">' + S.fmt(p.old) + '</span>' : '') + S.fmt(p.mnt) + '</p>' +
      '<div class="kv"><div><span>Ангилал</span><b>' + esc(S.catName(p.c)) + '</b></div><div><span>Жин</span><b>' + p.w + ' кг</b></div><div><span>Каргоны тооцоо (жишиг)</span><b>≈ ' + S.fmt(c.mnt) + '</b></div><div><span>Карготой ≈</span><b>' + S.fmt(p.mnt + c.mnt) + '</b></div></div>' +
      '<div class="detail-act"><button class="btn btn-main" type="button" data-add="' + p.id + '">Сагслах</button><button class="btn btn-line" type="button" data-save="' + p.id + '" aria-pressed="' + saved + '">' + (saved ? 'Хадгалсан ✓' : 'Хадгалах') + '</button></div>' +
      '<small>' + (p.sale ? 'Хямдралын үнэ нь жишээ санал. ' : '') + 'Өнгө, хэмжээ сонгох өгөгдөл энэ жишээнд байхгүй.</small></div></div>';
    if (!modal.open) modal.showModal();
  }
  [panel, modal].forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); });

  /* ---------- Үндсэн click удирдлага ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-open],[data-add],[data-save],[data-chip],[data-cat],[data-type],[data-list],[data-act],[data-close],[data-store],[data-dec],[data-inc],[data-del],[data-checkout],#more');
    if (!t) return;
    if (t.hasAttribute('data-close')) { var d = t.closest('dialog'); if (d) d.close(); }
    if (t.hasAttribute('data-list')) {
      var L = LISTS[t.getAttribute('data-list')] || LISTS.all;
      return openList({ cat: L.cat, ids: L.ids, cats: L.cats, title: L.title });
    }
    if (t.hasAttribute('data-open')) return openDetail(+t.getAttribute('data-open'));
    if (t.hasAttribute('data-add')) {
      S.cart.add(+t.getAttribute('data-add'), 1);
      if (t.classList.contains('icon-btn')) { t.classList.add('done'); setTimeout(function () { t.classList.remove('done'); }, 1200); }
      toast('Сагсанд нэмлээ'); return;
    }
    if (t.hasAttribute('data-save')) { toast(S.saved.toggle(+t.getAttribute('data-save')) ? 'Хадгаллаа' : 'Хадгалснаас хаслаа'); return; }
    if (t.hasAttribute('data-chip')) { state.q = ''; $('#q').value = ''; state.cat = t.getAttribute('data-chip'); state.ids = state.cats = null; state.title = ''; state.limit = PAGE; setNotice(''); renderCatalog(); return; }
    if (t.hasAttribute('data-cat')) { closePops(); return openList({ cat: t.getAttribute('data-cat') }); }
    if (t.hasAttribute('data-type')) { var k = t.getAttribute('data-sec'); typeState[k] = t.getAttribute('data-type'); renderTyped(k); var pr = $('#' + k + '-types [aria-pressed="true"]'); if (pr) pr.focus(); return; }
    if (t.hasAttribute('data-store')) { closePops(); toast(t.getAttribute('data-store') + ' идэвхтэй эх үүсвэр байна.'); return; }
    if (t.hasAttribute('data-dec')) { var a = +t.getAttribute('data-dec'); S.cart.set(a, S.cart.qty(a) - 1); return; }
    if (t.hasAttribute('data-inc')) { var b = +t.getAttribute('data-inc'); S.cart.set(b, S.cart.qty(b) + 1); return; }
    if (t.hasAttribute('data-del')) { S.cart.remove(+t.getAttribute('data-del')); return; }
    if (t.hasAttribute('data-checkout')) {
      $('#demo-box').innerHTML = '<div class="demo-box"><b>Энэ бол жишээ дэлгүүр</b>Төлбөр авахгүй, захиалга үүсгэхгүй. QPay холбогдоогүй тул QR код гаргаагүй, төлбөр хийгдсэн гэж харуулахгүй.</div>'; return;
    }
    if (t.id === 'more') { state.limit += PAGE; renderCatalog(); return; }
    var act = t.getAttribute('data-act');
    if (act === 'cart') openPanel('cart');
    else if (act === 'saved') openPanel('saved');
    else if (act === 'track') toast('Захиалга хянах хэсэг энэ жишээнд холбогдоогүй байна.');
    else if (act === 'user') toast('Нэвтрэх хэсэг энэ жишээнд холбогдоогүй байна.');
  });

  /* ---------- Тоо, зүрх шинэчлэх ---------- */
  function sync() {
    var c = S.cart.count(), s = S.saved.count();
    $$('[data-count="cart"]').forEach(function (el) { el.textContent = c; el.hidden = !c; });
    $$('[data-count="saved"]').forEach(function (el) { el.textContent = s; el.hidden = !s; });
    $$('[data-save][aria-pressed]').forEach(function (b) {
      var on = S.saved.has(+b.getAttribute('data-save'));
      b.setAttribute('aria-pressed', String(on));
      if (b.classList.contains('btn')) b.textContent = on ? 'Хадгалсан ✓' : 'Хадгалах';
    });
    if (panel.open) renderPanel();
  }
  S.subscribe(sync);

  /* ---------- Байрлал, reveal, харагдахгүй animation зогсоох ---------- */
  var hdr = $('#hdr');
  function layout() { document.documentElement.style.scrollPaddingTop = (hdr.offsetHeight + 12) + 'px'; }
  var rev = $$('main > .sec > .wrap');
  rev.forEach(function (el) { el.classList.add('reveal'); });
  function reveal() {
    rev.forEach(function (el) {
      if (!el.classList.contains('in') && (reduce || el.getBoundingClientRect().top < window.innerHeight * 0.96)) el.classList.add('in');
    });
  }
  var tick = false;
  window.addEventListener('scroll', function () {
    if (tick) return; tick = true;
    requestAnimationFrame(function () { tick = false; reveal(); });
  }, { passive: true });
  window.addEventListener('resize', function () { layout(); reveal(); });
  window.addEventListener('load', function () { layout(); reveal(); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { en.target.classList.toggle('paused', !en.isIntersecting); }); });
    [$('#hero'), $('#feature')].forEach(function (el) { if (el) io.observe(el); });
  }

  /* ---------- Эхлүүлэх ---------- */
  bindPop($('#storeBtn'), $('#storePop'));
  bindPop($('#catBtn'), $('#catPop'));
  renderStores(); renderCats(); renderHome();
  slider($('#wear-slider'), C.wearSlides);
  slider($('#shoe-slider'), C.shoeSlides);
  sync(); layout(); reveal();
})();

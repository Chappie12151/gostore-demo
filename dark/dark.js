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
  var LISTS = { all: '#/c/all', household: '#/c/all?col=household', wear: '#/c/all?col=winter', shoes: '#/c/all?col=wintershoes', women: '#/c/all?col=womenpick', men: '#/c/all?col=menpick', week: '#/c/all?col=weekly' };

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
  /* Онцлох ангиллын хавтан: барааны зураг биш, ангиллын утгыг илэрхийлэх цэвэр зураг (img/cats/<id>.jpg) */
  function sideRow(c) {
    return '<button class="side-row" type="button" data-cat="' + esc(c.id) + '"><img src="img/cats/' + esc(c.id) + '.jpg" alt="" width="600" height="380" loading="lazy" onerror="this.onerror=null;this.src=&quot;img/' + esc(c.img) + '&quot;"><span>' + esc(c.n) + '</span></button>';
  }
  function renderCats() {
    $('#catPop').innerHTML = S.cats.map(function (c) { return catRow(c, 'cat-item'); }).join('');
    $('#side-list').innerHTML = S.cats.slice(0, 8).map(function (c) { return '<li>' + sideRow(c) + '</li>'; }).join('');
    $('#side-more').innerHTML = S.cats.slice(8).map(function (c) { return '<li>' + sideRow(c) + '</li>'; }).join('');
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
      (S.short ? '<p class="product-card__desc">' + esc(S.short(p)) + '</p>' : '') +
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
    box.innerHTML = '<button class="feature-pic" type="button" data-open="' + p.id + '" aria-label="Дэлгэрэнгүй: ' + esc(p.n) + '"><img src="img/feature-photo.jpg" alt="' + esc(p.n) + '" width="796" height="772" loading="lazy">' + (p.sale ? '<span class="ft-sale">−' + p.sale + '%</span>' : '') + '</button>' +
      '<div class="feature-info"><div class="ft-top"><span class="eyebrow" id="today-title">Өнөөдрийн онцлох</span><span class="ft-timer"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><i>Дуусахад</i><b id="ft-clock" role="timer" aria-label="Өнөөдрийн санал дуусах хүртэл">--:--:--</b></span></div><h2>' + esc(p.n) + '</h2><span class="meta"><b>Auralis</b> · ' + esc(S.catName(p.c)) + ' · ' + esc(p.source) + '</span>' +
      '<p class="price">' + S.fmt(p.mnt) + (p.old ? '<s>' + S.fmt(p.old) + '</s><em>Хямдрал −' + p.sale + '%</em>' : '') + '</p>' +
      '<p class="ft-desc">Чихийг бүтэн бүрхэх зөөлөн дэвсгэртэй, дуу чимээ тусгаарладаг утасгүй чихэвч. Нэг цэнэгээр 30 цаг хүртэл ажиллана.</p>' +
      (c.mnt != null ? '<dl class="ft-cargo"><div><dt>Каргоны тооцоо</dt><dd>≈ ' + S.fmt(c.mnt) + '</dd></div><div class="ft-total"><dt>Карготой нийт</dt><dd>≈ ' + S.fmt(p.mnt + c.mnt) + '</dd></div></dl>' : '<dl class="ft-cargo"><div><dt>Каргоны тооцоо</dt><dd>Эзлэхүүнээр</dd></div></dl>') +
      '<p class="ft-weight">Ойролцоо жин: ' + p.w + ' кг</p>' +
      '<div class="feature-act"><button class="btn btn-main" type="button" data-add="' + p.id + '">Сагслах</button><button class="btn btn-line" type="button" data-open="' + p.id + '">Дэлгэрэнгүй</button>' + heartBtn(p) + '</div></div>';
    var clock = $('#ft-clock'), two = function (n) { return (n < 10 ? '0' : '') + n; };
    var tick = function () { var n = new Date(), e = new Date(n); e.setHours(24, 0, 0, 0); var s = Math.max(0, Math.floor((e - n) / 1000)); clock.textContent = two(Math.floor(s / 3600)) + ':' + two(Math.floor(s % 3600 / 60)) + ':' + two(s % 60); };
    clearInterval(window.__ftTimer); tick(); window.__ftTimer = setInterval(tick, 1000);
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
    /* Сүүлийн 7 хоногт хамгийн их авсан бараа. Тоо нь жишээ өгөгдөл: бодит захиалгын тооллоготой холбох хүртэл. */
    var sold = [214, 187, 163, 142, 128, 117, 96, 88, 74, 61, 53, 47], top = sold[0], sum = 0;
    $('#week').innerHTML = S.pick(C.weekly).map(function (p, i) {
      var n = sold[i] || 30; sum += n;
      return card(p).replace('<article class="product-card">', '<article class="product-card wk' + (i < 3 ? ' wk-top' : '') + '">')
        .replace(/<p class="product-card__desc">[^<]*<\/p>/, '<p class="wk-sold"><i>#' + (i + 1) + '</i><span><b>' + n + '</b> хүн авсан</span></p><span class="wk-bar" aria-hidden="true"><span style="width:' + Math.round(n / top * 100) + '%"></span></span>');
    }).join('');
    var ws = $('#week-sum'); if (ws) ws.textContent = '7 хоногт ' + sum.toLocaleString('en-US').replace(/,/g, ' ') + ' захиалга';
    var household = S.find({ cat: 'all', col: ['household'], sale: true });
    $('#household').innerHTML = cards(household.slice(0, 12));
    $('#household-count').textContent = household.length + ' хямдралтай бараа';
    $('#household-section').hidden = !household.length;
    $('#wear').innerHTML = cards(S.pick(C.winterWear));
    $('#shoes').innerHTML = cards(S.pick(C.winterShoes));
    $('#women').innerHTML = cards(S.pick(C.women)); $('#men').innerHTML = cards(S.pick(C.men));
  }

  /* ---------- Хайлт: «Бүх бараа» хуудсанд q шүүлтээр нээнэ ---------- */
  $('#hsearch').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#q').value.trim();
    closePops();
    if (S.isLink(v)) return toast('Холбоосоор хайх боломж одоогоор байхгүй. Барааны нэрээр хайна уу, жишээ нь «гутал».');
    go(build({ cat: 'all', q: v.slice(0, 80) }));
  });

  /* ---------- Слайд баннер (нүүр болон ангиллын хуудсанд нийтлэг) ---------- */
  var sliderSvg = {
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.500 6-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.500 6 6 6-6 6"/></svg>',
    toggle: '<svg class="ic-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg><svg class="ic-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
  };
  /* htmls: слайд бүрийн дотоод HTML. Тус бүр өөрийн index, timer, удирдлагатай. destroy() буцаана. */
  function makeSlider(el, htmls, label, opts) {
    opts = opts || {};
    var n = htmls.length;
    if (!n) { el.hidden = true; el.innerHTML = ''; return { destroy: function () {} }; }
    el.hidden = false;
    var i = 0, timer = 0, userPaused = reduce, hover = false, visible = true, dead = false, io = null;
    el.setAttribute('role', 'region'); el.setAttribute('aria-roledescription', 'слайд баннер'); el.setAttribute('aria-label', label);
    el.innerHTML = htmls.map(function (h, k) {
      return '<div class="slide" role="group" aria-roledescription="слайд" aria-label="' + (k + 1) + ' / ' + n + '">' + h + '</div>';
    }).join('') + (n < 2 ? '' :
      '<div class="slider-ui"><button class="sl-btn" type="button" data-sl="prev" aria-label="Өмнөх слайд">' + sliderSvg.prev + '</button>' +
      '<div class="sl-dots">' + htmls.map(function (x, k) { return '<button class="sl-dot" type="button" data-sl="' + k + '" aria-label="' + (k + 1) + '-р слайд"></button>'; }).join('') + '</div>' +
      (reduce ? '' : '<button class="sl-btn" type="button" data-sl="toggle" aria-pressed="false" aria-label="Автомат солихыг зогсоох">' + sliderSvg.toggle + '</button>') +
      '<button class="sl-btn" type="button" data-sl="next" aria-label="Дараах слайд">' + sliderSvg.next + '</button></div>');
    var els = $$('.slide', el), dots = $$('.sl-dot', el);
    var started = false; if (opts.slide) el.classList.add("slide-x");
    function show(k, back) {
      var old = i, nk = (k + n) % n;
      if (opts.slide && started && nk !== old) {
        var inc = els[nk];
        inc.style.transition = "none"; inc.classList.remove("out", "out-r"); inc.classList.toggle("from-l", !!back); void inc.offsetWidth; inc.style.transition = "";
        els.forEach(function (s) { s.classList.remove("out", "out-r"); }); els[old].classList.add(back ? "out-r" : "out");
      }
      started = true;
      i = (k + n) % n;
      els.forEach(function (s, j) { var on = j === i; s.classList.toggle('on', on); s.setAttribute('aria-hidden', String(!on)); s.inert = !on; });
      dots.forEach(function (d, j) { if (j === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    }
    function play() {
      clearInterval(timer); timer = 0;
      if (dead || userPaused || hover || !visible || document.hidden || n < 2) return;
      timer = setInterval(function () { show(i + 1); }, opts.interval || 7000);
    }
    function onClick(e) {
      var b = e.target.closest('[data-sl]'); if (!b) return;
      var a = b.getAttribute('data-sl');
      if (a === "prev") show(i - 1, true); else if (a === "next") show(i + 1);
      else if (a === 'toggle') {
        userPaused = !userPaused;
        b.setAttribute('aria-pressed', String(userPaused));
        b.setAttribute('aria-label', userPaused ? 'Автомат солихыг үргэлжлүүлэх' : 'Автомат солихыг зогсоох');
      } else show(+a, +a < i);
      play();
    }
    function onEnter() { hover = true; play(); }
    function onLeave() { hover = false; play(); }
    function onOut(e) { if (!el.contains(e.relatedTarget)) { hover = false; play(); } }
    el.addEventListener('click', onClick);
    el.addEventListener('mouseenter', onEnter); el.addEventListener('mouseleave', onLeave);
    el.addEventListener('focusin', onEnter); el.addEventListener('focusout', onOut);
    document.addEventListener('visibilitychange', play);
    if ('IntersectionObserver' in window) { io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; play(); }); io.observe(el); }
    show(0); play();
    return {
      destroy: function () {
        dead = true; clearInterval(timer);
        el.removeEventListener('click', onClick);
        el.removeEventListener('mouseenter', onEnter); el.removeEventListener('mouseleave', onLeave);
        el.removeEventListener('focusin', onEnter); el.removeEventListener('focusout', onOut);
        document.removeEventListener('visibilitychange', play);
        if (io) io.disconnect();
      }
    };
  }
  function slider(el, slides) {
    makeSlider(el, slides.map(function (s) { return { s: s, p: S.byId(s.id) }; }).filter(function (x) { return x.p; }).map(function (x) {
      return '<b>' + esc(x.s.title) + '</b><span>' + esc(x.s.text) + '</span>' +
        '<div class="slide-pic"><img src="img/' + esc(x.p.img) + '" alt="' + esc(x.p.n) + '" width="300" height="300" loading="lazy"></div>' +
        '<button class="btn btn-main" type="button" data-open="' + x.p.id + '">Бараа үзэх</button>';
    }), el.getAttribute('data-label'));
  }

  /* ---------- Хадгалсан, сагс, сүүлд үзсэн ---------- */
  var panel = $('#panel'), panelBody = $('#panel-body'), mode = '';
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
        return lineHtml(l.p, (l.v ? '<span class="line-var">Сонголт: <b>' + esc(l.v) + '</b></span>' : '') + '<div class="line-act"><div class="qty"><button type="button" data-dec="' + l.p.id + '" aria-label="Хасах">−</button><output aria-label="Тоо">' + l.q + '</output><button type="button" data-inc="' + l.p.id + '" aria-label="Нэмэх">+</button></div><button class="lnk" type="button" data-del="' + l.p.id + '">Устгах</button><span class="line-price">' + S.fmt(l.p.mnt * l.q) + '</span></div>');
      }).join('') +
        '<div class="sum"><div><span>Барааны дүн</span><span>' + S.fmt(t.goods) + '</span></div><div><span>Тооцох боломжтой карго ≈</span><span>' + S.fmt(t.cargo) + '</span></div><div class="tot"><span>' + (t.open ? 'Дэд дүн ≈' : 'Нийт ≈') + '</span><span>' + S.fmt(t.total) + '</span></div><small>Карго: Эрээн агуулахаас Монгол хүртэл, жижиг илгээмжийн эхэлсэн 0.5 кг тутамд 1 000 ₮. Эцсийн дүнг агуулахад хэмжсэн жин, эзлэхүүнээр тогтооно.' + (t.open ? ' ' + t.open + ' барааны жин эсвэл эзлэхүүн дутуу тул карго нь энэ дүнд ороогүй.' : '') + '</small></div>' +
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
    } else if (mode === 'viewed') {
      $('#panel-title').textContent = 'Сүүлд үзсэн (' + S.viewed.count() + ')';
      var seen = S.viewed.list();
      if (!seen.length) {
        panelBody.innerHTML = '<div class="panel-empty"><p>Үзсэн бараа алга. Барааны дэлгэрэнгүйг нээхэд энд бүртгэгдэнэ.</p><button class="btn btn-main" type="button" data-close data-list="all">Бараа үзэх</button></div>'; return;
      }
      panelBody.innerHTML = '<div class="panel-tools"><button class="lnk" type="button" data-viewed-clear>Түүх цэвэрлэх</button></div>' + seen.map(function (p) {
        return lineHtml(p, '<div class="line-act"><button class="btn btn-line" type="button" data-close data-open="' + p.id + '">Дэлгэрэнгүй</button><button class="lnk" type="button" data-add="' + p.id + '">Сагслах</button></div>');
      }).join('');
    }
  }
  function openPanel(m) {
    mode = m; closePops(); renderPanel();
    if (!panel.open) panel.showModal();
    if (m === 'viewed') S.viewed.markRead();
  }
  /* Барааны дэлгэрэнгүй нь тусдаа хуудас (#/p/<id>): product.js */
  function openDetail(id) { if (S.byId(id)) go('#/p/' + id); }
  panel.addEventListener('click', function (e) { if (e.target === panel) panel.close(); });

  /* ---------- Чиглүүлэлт (hash) ----------
     #/ нүүр · #/c/<ангилал>?sub=&col=&min=&max=&sale=1&sort=&q= · #/p/<барааны id> · #/cargo */
  var SORTS = ['price-asc', 'price-desc', 'name'];
  function build(f) {
    var qs = [];
    if (f.q) qs.push('q=' + encodeURIComponent(f.q));
    if (f.sub) qs.push('sub=' + encodeURIComponent(f.sub));
    if (f.col && f.col.length) qs.push('col=' + f.col.map(encodeURIComponent).join(','));
    if (f.min != null) qs.push('min=' + f.min);
    if (f.max != null) qs.push('max=' + f.max);
    if (f.sale) qs.push('sale=1');
    if (f.sort) qs.push('sort=' + f.sort);
    return '#/c/' + f.cat + (qs.length ? '?' + qs.join('&') : '');
  }
  function parse(hash) {
    var home = { view: 'home', key: '#/', anchor: '' };
    if (hash.indexOf('#/') !== 0) { home.anchor = hash.slice(1); return home; }
    var s = hash.slice(2), qi = s.indexOf('?'), path = qi < 0 ? s : s.slice(0, qi), qs;
    try { qs = new URLSearchParams(qi < 0 ? '' : s.slice(qi + 1)); } catch (e) { return home; }
    var int = function (k) { var v = qs.get(k); return v !== null && /^\d{1,9}$/.test(v) ? +v : null; };
    if (path === 'cargo') return { view: 'cargo', key: '#/cargo', anchor: '' };
    var sm = /^(fashion|perfume)(?:\/([\w-]{1,24}))?$/.exec(path);                     // үзэсгэлэнгийн хуудас: showroom.js
    if (sm) return { view: 'show', wall: sm[1], item: sm[2] || '', key: '#/' + sm[1] + (sm[2] ? '/' + sm[2] : ''), anchor: '' };
    var lk = /^look\/(men|women)(?:\/(\d))?$/.exec(path);                               // төрхийн тайз: runway.js
    if (lk) return { view: 'look', who: lk[1], item: lk[2] || '', key: '#/look/' + lk[1] + (lk[2] ? '/' + lk[2] : ''), anchor: '' };
    var pm = /^p\/(\d{1,6})$/.exec(path), pid = pm ? +pm[1] : int('p');   // ?p= нь хуучин холбоосын хэлбэр
    if (pid !== null && S.byId(pid) && !S.byId(pid).hidden) return { view: 'prod', id: pid, key: '#/p/' + pid, anchor: '', legacy: !pm };
    var m = /^c\/([\w-]+)$/.exec(path);
    if (!m || (m[1] !== 'all' && !S.catName(m[1]))) return home;
    var f = {
      cat: m[1], q: (qs.get('q') || '').trim().slice(0, 80), sub: qs.get('sub') || '',
      col: (qs.get('col') || '').split(',').filter(function (k, i, a) { return k && S.collection(k) && a.indexOf(k) === i; }),
      min: int('min'), max: int('max'), sale: qs.get('sale') === '1', sort: SORTS.indexOf(qs.get('sort')) > -1 ? qs.get('sort') : ''
    };
    return { view: 'cat', f: f, key: build(f), anchor: '' };
  }
  /* Байрлал, ачаалсан барааны тоог session-д хадгална: буцах, refresh хийхэд сэргээнэ. */
  var pos = (function () {
    var K = 'gostore-dark-pos', m = {};
    try { m = JSON.parse(sessionStorage.getItem(K) || '{}') || {}; } catch (e) { m = {}; }
    return { get: function (k) { return m[k]; }, set: function (k, v) { m[k] = v; try { sessionStorage.setItem(K, JSON.stringify(m)); } catch (e) {} } };
  })();
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  var main = $('#top');
  /* Хуудас бүрийн модуль: show/hide/count. Дараа ачаалагдах файлууд window дээр бүртгэнэ. */
  var MODS = { cat: 'GoCat', prod: 'GoProd', cargo: 'GoCargoPage', show: 'GoShow', look: 'GoLook' }, PAGE_EL = { cat: $('#catpage'), prod: $('#prodpage'), cargo: $('#cargopage'), show: $('#showpage'), look: $('#lookpage') };
  var mod = function (view) { return MODS[view] ? window[MODS[view]] : null; };
  var HOME_TITLE = document.title;
  var cur = null, linkNav = false, navOpt = null, restoring = false;
  function go(hash, opt) {
    var before = location.href;
    linkNav = true; navOpt = opt || null;
    location.hash = hash;
    if (location.href === before) { linkNav = false; navOpt = null; }
  }
  function jump(y) { window.scrollTo({ top: y, behavior: 'instant' }); }
  function route() {
    var r = parse(location.hash), prev = cur, byLink = linkNav, opt = navOpt || {};
    linkNav = false; navOpt = null; cur = r;
    if (r.legacy) { try { history.replaceState(null, '', r.key); } catch (e) {} }
    if (prev && prev.key === r.key) return;
    var sameCat = !!prev && prev.view === 'cat' && r.view === 'cat' && prev.f.cat === r.f.cat;
    var saved = byLink ? null : pos.get(r.key);
    var done = function () { layout(); if (saved) jump(saved.y); restoring = false; };
    closePops();
    if (panel.open) panel.close();
    if (prev && prev.view !== r.view && mod(prev.view)) mod(prev.view).hide();
    main.setAttribute('data-view', r.view);
    Object.keys(PAGE_EL).forEach(function (k) { PAGE_EL[k].hidden = k !== r.view; });
    $$('.cargo-link').forEach(function (a) { if (r.view === 'cargo') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('.fx-fashion').forEach(function (a) { if (r.view === 'show' || r.view === 'look') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    restoring = true;
    $('#q').value = r.view === 'cat' ? r.f.q || '' : '';
    if (r.view === 'cat') {
      if (!saved && !sameCat) jump(0);
      mod('cat').show(r.f, {
        same: sameCat, want: saved ? saved.n : 0,
        done: function () { layout(); if (saved) jump(saved.y); else if (sameCat) mod('cat').settle(opt.to); else if (opt.to) mod('cat').settle(opt.to, true); restoring = false; }
      });
    } else if (r.view === 'prod') {
      if (!saved) jump(0);
      mod('prod').show(r.id, { want: saved ? saved.n : 0, done: done });
    } else if (r.view === 'show') {
      mod('show').show(r, { same: !!prev && prev.view === 'show' });
      jump(0); saved = null; done();
    } else if (r.view === 'look') {
      mod('look').show(r);
      jump(0); saved = null; done();
    } else if (r.view === 'cargo') {
      mod('cargo').show();
      if (!saved) jump(0);
      done();
    } else {
      document.title = HOME_TITLE;
      layout(); reveal();
      var a = r.anchor && document.getElementById(r.anchor);
      if (a) a.scrollIntoView({ behavior: 'instant', block: 'start' }); else jump(saved ? saved.y : 0);
      reveal(); restoring = false;
    }
  }
  /* Refresh: эхний хоёрт байсан газраа сэргээнэ, дараалсан 3 дахь refresh нь нүүр хуудасны эхэнд аваачна.
     Өөр хуудас руу шилжвэл тоолуур тэглэгдэнэ. */
  var reloads = (function () {
    var K = 'gostore-dark-reloads';
    var put = function (n) { try { sessionStorage.setItem(K, String(n)); } catch (e) {} };
    return {
      reset: function () { put(0); },
      check: function () {
        var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], n = 0;
        if (!nav || nav.type !== 'reload') return put(0);
        try { n = +sessionStorage.getItem(K) || 0; } catch (e) {}
        if (++n < 3) return put(n);
        put(0); pos.set('#/', null);
        try { history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) { location.hash = '#/'; }
      }
    };
  })();
  window.addEventListener('hashchange', function () { reloads.reset(); route(); });
  var saveTick = false;
  window.addEventListener('scroll', function () {
    if (saveTick || restoring || !cur) return; saveTick = true;
    setTimeout(function () {
      saveTick = false;
      if (!cur || restoring) return;
      var m = mod(cur.view);
      pos.set(cur.key, { y: Math.round(window.scrollY), n: m && m.count ? m.count() : 0 });
    }, 120);
  }, { passive: true });

  /* ---------- Light / dark ---------- */
  var root = document.documentElement, THEME_KEY = 'gostore-demo-theme', themeT;
  function paintTheme() {
    var dark = root.getAttribute('data-theme') === 'dark';
    $$('[data-act="theme"]').forEach(function (b) { b.setAttribute('aria-pressed', String(dark)); });
    var tc = $('#theme-color'); if (tc) tc.setAttribute('content', dark ? '#141B2D' : '#0D1E49');
  }
  function setTheme(t, save) {
    if (!reduce) { root.classList.add('theming'); clearTimeout(themeT); themeT = setTimeout(function () { root.classList.remove('theming'); }, 300); }
    root.setAttribute('data-theme', t);
    if (save) { try { localStorage.setItem(THEME_KEY, t); } catch (e) {} }
    paintTheme();
  }
  /* Сонголт хадгалаагүй үед системийн theme-ийг дагана */
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  if (mq && mq.addEventListener) mq.addEventListener('change', function (e) {
    var st = null; try { st = localStorage.getItem(THEME_KEY); } catch (er) {}
    if (st !== 'dark' && st !== 'light') setTheme(e.matches ? 'dark' : 'light', false);
  });

  /* ---------- Үндсэн click удирдлага ---------- */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#/"]');
    if (link) { e.preventDefault(); closePops(); return go(link.getAttribute('href')); }
    var t = e.target.closest('[data-open],[data-add],[data-save],[data-cat],[data-type],[data-list],[data-act],[data-close],[data-store],[data-dec],[data-inc],[data-del],[data-checkout],[data-viewed-clear]');
    if (!t) return;
    if (t.hasAttribute('data-close')) { var d = t.closest('dialog'); if (d) d.close(); }
    if (t.hasAttribute('data-list')) { closePops(); return go(LISTS[t.getAttribute('data-list')] || LISTS.all); }
    if (t.hasAttribute('data-open')) return openDetail(+t.getAttribute('data-open'));
    if (t.hasAttribute('data-add')) {
      S.cart.add(+t.getAttribute('data-add'), 1);
      if (t.classList.contains('icon-btn')) { t.classList.add('done'); setTimeout(function () { t.classList.remove('done'); }, 1200); }
      toast('Сагсанд нэмлээ'); return;
    }
    if (t.hasAttribute('data-save')) { toast(S.saved.toggle(+t.getAttribute('data-save')) ? 'Хадгаллаа' : 'Хадгалснаас хаслаа'); return; }
    if (t.hasAttribute('data-cat')) { closePops(); return go('#/c/' + t.getAttribute('data-cat')); }
    if (t.hasAttribute('data-type')) { var k = t.getAttribute('data-sec'); typeState[k] = t.getAttribute('data-type'); renderTyped(k); var pr = $('#' + k + '-types [aria-pressed="true"]'); if (pr) pr.focus(); return; }
    if (t.hasAttribute('data-store')) { closePops(); toast(t.getAttribute('data-store') + ' идэвхтэй эх үүсвэр байна.'); return; }
    if (t.hasAttribute('data-dec')) { var a = +t.getAttribute('data-dec'); S.cart.set(a, S.cart.qty(a) - 1); return; }
    if (t.hasAttribute('data-inc')) { var b = +t.getAttribute('data-inc'); S.cart.set(b, S.cart.qty(b) + 1); return; }
    if (t.hasAttribute('data-del')) { S.cart.remove(+t.getAttribute('data-del')); return; }
    if (t.hasAttribute('data-checkout')) {
      $('#demo-box').innerHTML = '<div class="demo-box"><b>Энэ бол жишээ дэлгүүр</b>Төлбөр авахгүй, захиалга үүсгэхгүй. QPay холбогдоогүй тул QR код гаргаагүй, төлбөр хийгдсэн гэж харуулахгүй.</div>'; return;
    }
    if (t.hasAttribute('data-viewed-clear')) { S.viewed.clear(); toast('Үзсэн түүхийг цэвэрлэлээ'); return; }
    var act = t.getAttribute('data-act');
    if (act) closePops();
    if (act === 'cart') openPanel('cart');
    else if (act === 'saved') openPanel('saved');
    else if (act === 'viewed') openPanel('viewed');
    else if (act === 'theme') setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    else if (act === 'track') toast('Захиалга хянах хэсэг энэ жишээнд холбогдоогүй байна.');
    else if (act === 'user') toast('Нэвтрэх хэсэг энэ жишээнд холбогдоогүй байна. Нэвтрэлт хийгдээгүй.');
  });

  /* ---------- Тоо, зүрх шинэчлэх ---------- */
  function sync() {
    var c = S.cart.count(), s = S.saved.count(), v = S.viewed.unreadCount();
    $$('[data-count="viewed"]').forEach(function (el) { el.textContent = v; el.hidden = !v; });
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
    if (main.getAttribute('data-view') !== 'home') return;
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
  bindPop($('#phoneBtn'), $('#phonePop'));
  bindPop($('#userBtn'), $('#userPop'));
  bindPop($('#moreBtn'), $('#morePop'));
  $('.skip').addEventListener('click', function (e) { e.preventDefault(); main.setAttribute('tabindex', '-1'); main.focus(); });
  renderStores(); renderCats(); renderHome();
  var SB = C.sectionBanners || {};
  function banner(el, b) {
    if (!el || !b) return;
    makeSlider(el, b.slides.map(function (s) {
      return '<img class="pb-photo" src="img/demo/' + esc(s.img) + '.jpg" alt="" width="560" height="900" loading="lazy"><div class="pb-shade" aria-hidden="true"></div>' +
        '<div class="pb-copy"><i class="pb-tag"><em>Go</em>store</i><b>' + esc(s.title) + '</b><span>' + esc(s.text) + '</span>' +
        '<button class="btn btn-main" type="button" data-list="' + esc(b.list) + '">Сонголт үзэх</button></div>';
    }), el.getAttribute('data-label'), { interval: 5000 });
  }
  banner($('#wear-slider'), SB.wear); banner($('#shoe-slider'), SB.shoes); banner($('#women-slider'), SB.women); banner($('#men-slider'), SB.men);
  paintTheme(); sync(); layout();

  /* Ангиллын хуудас (category.js) эдгээрийг дахин ашиглана */
  window.GoUI = { heartBtn: heartBtn, $: $, $$: $$, esc: esc, reduce: reduce, card: card, cards: cards, makeSlider: makeSlider, go: go, build: build, toast: toast, layout: layout, hdr: hdr };
  /* category.js ачаалагдсаны дараа эхний чиглүүлэлтийг хийнэ */
  document.addEventListener('DOMContentLoaded', function () { reloads.check(); route(); reveal(); });
})();

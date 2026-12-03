'use strict';
/* GOStore демо дэлгүүр. Нэг код, гурван загвар. Бараа, үнэ нь жишээ. */
const CFG = { rate: 510, step: 0.5, stepMnt: 1000, m3: 390, tonne: 1300, limitKg: 70, limitM3: 1 };
const SITE = document.documentElement.dataset.site;
const DATA = window.GO_DATA;
const CATS = DATA.cats, PRODUCTS = DATA.products.map((p, i) => ({ ...p, id: i, mnt: Math.round(p.y * CFG.rate / 100) * 100 }));
const catName = id => (CATS.find(c => c.id === id) || {}).n || '';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ') + ' ₮';
const kg = n => (Math.round(n * 10) / 10).toLocaleString('en-US') + ' кг';

/* ---------- Каргоны тооцоо (GOStore-ийн тарифын дүрэм) ---------- */
function cargo(w, v) {
  w = Number(w); v = Number(v) || 0;
  if (!(w > 0)) return null;
  const large = w >= CFG.limitKg || v > CFG.limitM3;
  if (large) {
    const wc = w * CFG.tonne / 1000, vc = v * CFG.m3, cny = Math.max(wc, vc);
    return { large, cny, mnt: Math.ceil(cny * CFG.rate), basis: wc >= vc ? 'жингээр' : 'эзлэхүүнээр' };
  }
  const steps = Math.max(1, Math.ceil(Number((w / CFG.step).toFixed(8))));
  return { large, steps, mnt: steps * CFG.stepMnt };
}

/* ---------- Сагс ---------- */
let cart = {};
try { cart = JSON.parse(localStorage.getItem('gostore-demo-cart') || '{}') || {}; } catch (e) { cart = {}; }
const saveCart = () => { try { localStorage.setItem('gostore-demo-cart', JSON.stringify(cart)); } catch (e) {} };
const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const cartLines = () => Object.entries(cart).map(([id, q]) => ({ p: PRODUCTS[id], q })).filter(l => l.p);
function addToCart(id, q = 1) { cart[id] = Math.min(99, (cart[id] || 0) + q); saveCart(); syncCount(); toast('Сагсанд нэмлээ'); }
function setQty(id, q) { if (q <= 0) delete cart[id]; else cart[id] = Math.min(99, q); saveCart(); syncCount(); }
function syncCount() { document.querySelectorAll('[data-count]').forEach(el => { const n = cartCount(); el.textContent = n; el.hidden = n === 0; }); }

/* ---------- Дүрс ---------- */
const I = {
  search: '<path d="M11 4a7 7 0 1 0 4.4 12.5l4 4 1.4-1.4-4-4A7 7 0 0 0 11 4Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z"/>',
  cart: '<path d="M3 4h2.6l2.2 10.2A2 2 0 0 0 9.8 16h7.9a2 2 0 0 0 2-1.6L21 8H7.7L7.2 5.6A2 2 0 0 0 5.2 4H3Zm6.5 14a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm8 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"/>',
  home: '<path d="M12 3 3 10.5V21h6v-6h6v6h6V10.5L12 3Z"/>',
  grid: '<path d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z"/>',
  truck: '<path d="M2 6h12v9H2V6Zm13 3h4l3 3.5V15h-7V9ZM6 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm11 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"/>',
  check: '<path d="m9.5 16.2-4-4L4 13.7l5.5 5.5L20 8.7l-1.5-1.5-9 9Z"/>',
  back: '<path d="M14.7 5.3 8 12l6.7 6.7 1.4-1.4L10.8 12l5.3-5.3-1.4-1.4Z"/>',
  pin: '<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z"/>'
};
const SRC = f => (window.GO_IMG && window.GO_IMG[f]) || 'img/' + f;
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const img = (f, alt = '') => `<img src="${SRC(f)}" alt="${esc(alt)}" loading="lazy" width="200" height="200">`;

/* ---------- Хэсгүүд ---------- */
function productCard(p) {
  const c = cargo(p.w);
  return `<article class="card">
    <a class="card-pic" href="#p-${p.id}" data-go="p-${p.id}">${img(p.img, p.n)}</a>
    <div class="card-body">
      <a class="card-name" href="#p-${p.id}" data-go="p-${p.id}">${esc(p.n)}</a>
      <p class="card-cat">${esc(catName(p.c))}</p>
      <p class="card-price">${money(p.mnt)}</p>
      <p class="card-landed">Карготой ≈ <b>${money(p.mnt + c.mnt)}</b></p>
      <button class="btn btn-add" type="button" data-add="${p.id}">Сагслах</button>
    </div></article>`;
}
const grid = list => `<div class="grid">${list.map(productCard).join('')}</div>`;

function header() {
  const logo = SITE === 'calm' ? window.GO_LOGO : window.GO_LOGO_WHITE;
  return `<div class="ribbon">Демо загвар · бараа, үнэ нь жишээ · захиалга, төлбөр хийгдэхгүй</div>
  <header class="top"><div class="wrap top-row">
    <a class="logo" href="#home" data-go="home" aria-label="GOStore нүүр хуудас">${logo}</a>
    <form class="search" id="search-form" role="search">
      <label class="sr" for="q">Бараа хайх</label>
      <input id="q" name="q" type="search" placeholder="Бараа хайх: чихэвч, хөшиг, гутал…" autocomplete="off">
      <button type="submit" aria-label="Хайх">${icon('search')}<span>Хайх</span></button>
    </form>
    <nav class="nav" aria-label="Үндсэн цэс">
      <a href="#cats" data-go="cats">Ангилал</a>
      <a href="#cargo" data-go="cargo">Карго тооцоолох</a>
      <a href="#help" data-go="help">Хэрхэн захиалах</a>
    </nav>
    <button class="big-toggle" type="button" id="big-toggle" aria-pressed="false" title="Үсгийг томруулах">A<b>A</b></button>
    <a class="cart-link" href="#cart" data-go="cart">${icon('cart')}<span>Сагс</span><i data-count hidden>0</i></a>
  </div></header>`;
}
function tabbar() {
  const t = (go, ic, label, extra = '') => `<a href="#${go}" data-go="${go}" data-tab="${go}">${icon(ic)}<span>${label}</span>${extra}</a>`;
  return `<nav class="tabbar" aria-label="Доод цэс">${t('home', 'home', 'Нүүр')}${t('cats', 'grid', 'Ангилал')}${t('cargo', 'truck', 'Карго')}${t('cart', 'cart', 'Сагс', '<i data-count hidden>0</i>')}</nav>`;
}
function footer() {
  return `<footer class="foot"><div class="wrap foot-grid">
    <div><div class="foot-logo">${window.GO_LOGO_WHITE}</div><p>Сонголт нэг дор.</p>
      <p class="small">GOStore.mn үйлчилгээг «Арвис транс Ки Эл Ти Си» ХХК эрхлэн явуулдаг.</p></div>
    <div><h3>Холбоо барих</h3><p>Утас: 86079077</p><p>shop@gostore.mn</p><p>Өдөр бүр 09:00–18:00</p></div>
    <div><h3>Салбарууд</h3><p>Улаанбаатар агуулах</p><p>Замын-Үүд салбар</p><p>Сайншанд салбар</p><p>Эрээн агуулах · БНХАУ</p></div>
    <div><h3>Апп</h3><p>iPhone, iPad: App Store</p><p>Android: тун удахгүй</p></div>
  </div><div class="wrap foot-note">Энэ бол хөрөнгө оруулагчдад зориулсан демо загвар. Бараа, үнэ, ханш нь жишээ.</div></footer>`;
}

/* ---------- Нүүрний гурван өөр толгой хэсэг ---------- */
const HERO = {
  poster: () => `<section class="hero hero-poster"><div class="blob b1"></div><div class="blob b2"></div>
    <div class="wrap hp-in">
      <p class="hp-tag t1">Taobao<br>Tmall</p><p class="hp-tag t2">Төгрөгөөр<br>QPay</p><p class="hp-tag t3">Эрээн →<br>Улаанбаатар</p>
      <h1 class="hp-word" aria-label="Сонголт нэг дор">СОНГОЛТ</h1>
      <div class="hp-photo"><img src="${SRC('pack.webp')}" alt="GOStore-ийн хайрцаг, уут" width="900" height="600"></div>
      <p class="hp-sub">нэг дор.</p>
      <a class="hp-cta" href="#cats" data-go="cats">ДЭЛГҮҮР<br>ҮЗЭХ</a>
    </div><div class="checker" aria-hidden="true"></div></section>`,
  night: () => `<section class="hero hero-night"><div class="wrap hn-in">
      <div class="hn-copy">
        <h1>ХЯТАДААС<br>ШУУД<br>ГАРТ ЧИНЬ.</h1>
        <p class="hn-lead">Taobao, Tmall-ийн барааг төгрөгөөр.</p>
        <p class="hn-sub">Карготойгоо нийлээд хэд болохыг захиалахаасаа өмнө харна.</p>
        <div class="hn-act"><a class="btn btn-accent" href="#cats" data-go="cats">Бараа үзэх ↗</a><a class="btn btn-ghost" href="#cargo" data-go="cargo">Карго тооцоолох</a></div>
      </div>
      <div class="hn-art"><canvas id="ember" aria-hidden="true"></canvas></div>
    </div>
    <div class="hn-strip" aria-hidden="true"><span>TAOBAO</span><i>/</i><span>TMALL</span><i>/</i><span>QPAY</span><i>/</i><span>ЭРЭЭН КАРГО</span></div></section>`,
  calm: () => `<section class="hero hero-calm"><div class="wrap hc-in">
      <div class="hc-copy">
        <h1>Захиалахад амар.<br>Үнэ нь ил.</h1>
        <p>Хятадын дэлгүүрийн барааг төгрөгөөр, QPay-ээр. Карго нь хэд болохыг эхнээс нь мэднэ.</p>
        <div class="hc-act"><a class="btn btn-accent" href="#cats" data-go="cats">Бараа үзэх ↗</a><a class="hc-link" href="#help" data-go="help">Хэрхэн захиалах вэ ↗</a></div>
      </div>
      <form class="hc-card" id="mini-cargo">
        <p class="hc-card-top">${icon('truck')} Эрээн → Улаанбаатар карго</p>
        <label for="mini-w">Ачааны жин, кг</label>
        <input id="mini-w" type="number" inputmode="decimal" min="0.1" step="0.1" value="1.2">
        <div class="hc-out"><span>Каргоны төлбөр</span><b id="mini-out"></b></div>
        <p class="hc-note" id="mini-note"></p>
      </form>
    </div>
    <ul class="hc-facts wrap">
      <li><b>Taobao · Tmall</b>шууд каталог</li><li><b>QPay</b>төгрөгөөр төлнө</li><li><b>Өөрийн агуулах</b>Эрээн, Улаанбаатар</li><li><b>Захиалга хянах</b>зурагтай, алхам алхмаар</li><li><b>4 салбар</b>УБ, Замын-Үүд, Сайншанд, Эрээн</li>
    </ul></section>`
};

function vHome() {
  const featured = [0, 12, 27, 33, 45, 58, 71, 84, 96, 110].map(i => PRODUCTS[i % PRODUCTS.length]);
  return `${HERO[SITE]()}
  <section class="wrap trust">
    <div><b>Төгрөгөөр, QPay-ээр</b><span>Юань солих, гадаад карт хэрэггүй</span></div>
    <div><b>Карго нь ил</b><span>Бараа бүр дээр карготой нийт үнэ</span></div>
    <div><b>Өөрийн агуулах</b><span>Эрээн болон Улаанбаатарт</span></div>
    <div><b>Захиалгаа хянана</b><span>Хаана яваа нь зурагтай харагдана</span></div>
  </section>
  <section class="wrap sec"><div class="sec-head"><h2>Ангилал</h2><a href="#cats" data-go="cats">Бүгдийг үзэх →</a></div>
    <div class="cats">${CATS.slice(0, 12).map(c => `<a class="cat" href="#c-${c.id}" data-go="c-${c.id}">${img(c.img, '')}<span>${esc(c.n)}</span></a>`).join('')}</div></section>
  <section class="wrap sec"><div class="sec-head"><h2>Санал болгох бараа</h2><a href="#cats" data-go="cats">Бүх бараа →</a></div>${grid(featured)}</section>
  <section class="wrap sec landed"><div class="landed-pic"><img src="${SRC('pack.webp')}" alt="GOStore-ийн савлагаа" loading="lazy" width="900" height="600"></div>
    <div class="landed-copy"><h2>Гар дээр ирэх үнээ эхнээс нь мэд</h2>
      <p>Каргоны төлбөрийг бараа ирсний дараа л мэддэг байсан бол одоо бараа бүрийн доор карготой нийт үнэ бичээстэй.</p>
      <div class="sum"><div><span>Барааны үнэ</span><b>${money(PRODUCTS[19].mnt)}</b></div><div><span>Карго · ${kg(PRODUCTS[19].w)}</span><b>${money(cargo(PRODUCTS[19].w).mnt)}</b></div><div class="sum-total"><span>Нийт</span><b>${money(PRODUCTS[19].mnt + cargo(PRODUCTS[19].w).mnt)}</b></div></div>
      <a class="btn btn-main" href="#cargo" data-go="cargo">Карго тооцоолох</a></div></section>
  ${stepsBlock()}${branchesBlock()}`;
}
function stepsBlock() {
  const s = [['Бараагаа сонго', 'Монгол хэлээр хайж, сагсандаа хийнэ.'], ['QPay-ээр төл', 'Барааны үнийг төгрөгөөр төлнө.'], ['Явцыг нь хяна', 'Эрээний агуулахаас Улаанбаатар хүртэл.'], ['Салбараас ав', 'Каргоны төлбөрөө бодит жингээр төлж авна.']];
  return `<section class="wrap sec"><div class="sec-head"><h2>Хэрхэн захиалах вэ</h2></div><ol class="steps">${s.map((x, i) => `<li><i>${i + 1}</i><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol></section>`;
}
function branchesBlock() {
  const b = [['Улаанбаатар агуулах', 'Сүхбаатар дүүрэг, 3-р хороо, 5-р хороолол, 14б байр, 4 тоот', '86079077'], ['Замын-Үүд салбар', '1-р баг, Захиргааны замын эсрэг талд, 117-р байр', '91117189'], ['Сайншанд салбар', 'Цахилгаан түгээхийн баруун талд, Билэг дугуй сервис', '88563280'], ['Эрээн агуулах · БНХАУ', 'Өөрөө захиалсан ачаагаа хүргүүлэх хаяг, карго ID авна', '']];
  return `<section class="wrap sec"><div class="sec-head"><h2>Агуулах, салбарууд</h2><span class="hours">Өдөр бүр 09:00–18:00</span></div><div class="branches">${b.map(x => `<div class="branch">${icon('pin')}<b>${x[0]}</b><span>${x[1]}</span>${x[2] ? `<em>Утас: ${x[2]}</em>` : ''}</div>`).join('')}</div></section>`;
}
function vCats(active) {
  const list = active ? PRODUCTS.filter(p => p.c === active) : PRODUCTS;
  const sort = state.sort;
  const sorted = [...list].sort(sort === 'low' ? (a, b) => a.mnt - b.mnt : sort === 'high' ? (a, b) => b.mnt - a.mnt : () => 0);
  return `<section class="wrap sec page"><h1 class="page-title">${active ? esc(catName(active)) : 'Бүх ангилал'}</h1>
    <div class="chips" role="list"><a role="listitem" class="chip${active ? '' : ' on'}" href="#cats" data-go="cats">Бүгд</a>${CATS.map(c => `<a role="listitem" class="chip${c.id === active ? ' on' : ''}" href="#c-${c.id}" data-go="c-${c.id}">${esc(c.n)}</a>`).join('')}</div>
    <div class="list-bar"><span>${sorted.length} бараа</span><label for="sort">Эрэмбэлэх</label><select id="sort"><option value="rec"${sort === 'rec' ? ' selected' : ''}>Санал болгох</option><option value="low"${sort === 'low' ? ' selected' : ''}>Хямдаас үнэтэй</option><option value="high"${sort === 'high' ? ' selected' : ''}>Үнэтэйгээс хямд</option></select></div>
    ${grid(sorted)}</section>`;
}
function vSearch() {
  const q = state.q.trim().toLowerCase();
  const list = q ? PRODUCTS.filter(p => (p.n + ' ' + catName(p.c) + ' ' + p.e).toLowerCase().includes(q)) : [];
  return `<section class="wrap sec page"><h1 class="page-title">«${esc(state.q)}» хайлт</h1>
    ${list.length ? `<div class="list-bar"><span>${list.length} бараа олдлоо</span></div>${grid(list)}` : `<div class="empty"><p>Ийм бараа олдсонгүй. Өөр үгээр хайж үзээрэй.</p><a class="btn btn-main" href="#cats" data-go="cats">Бүх ангилал үзэх</a></div>`}</section>`;
}
function vProduct(id) {
  const p = PRODUCTS[id]; if (!p) return vCats();
  const q = state.qty, c = cargo(p.w * q), more = PRODUCTS.filter(x => x.c === p.c && x.id !== p.id).slice(0, 4);
  return `<section class="wrap sec page">
    <a class="back" href="#c-${p.c}" data-go="c-${p.c}">${icon('back')} ${esc(catName(p.c))}</a>
    <div class="pd"><div class="pd-pic">${img(p.img, p.n)}</div>
      <div class="pd-info"><h1>${esc(p.n)}</h1>${p.e ? `<p class="pd-en">${esc(p.e)}</p>` : ''}
        <p class="pd-price">${money(p.mnt)} <small>¥${p.y} · 1¥ = ${CFG.rate} ₮</small></p>
        <div class="qty"><span>Тоо ширхэг</span><div class="stepper"><button type="button" data-qty="-1" aria-label="Нэгээр хасах">−</button><output aria-live="polite">${q}</output><button type="button" data-qty="1" aria-label="Нэгээр нэмэх">+</button></div></div>
        <div class="sum"><div><span>Барааны үнэ${q > 1 ? ` × ${q}` : ''}</span><b>${money(p.mnt * q)}</b></div>
          <div><span>Карго · ойролцоогоор ${kg(p.w * q)}</span><b>${money(c.mnt)}</b></div>
          <div class="sum-total"><span>Гар дээр ирэх нийт үнэ</span><b>${money(p.mnt * q + c.mnt)}</b></div></div>
        <p class="hint">Каргоны эцсийн төлбөрийг бараа ирэхэд бодит жингээр тооцно. Хятад доторх хүргэлт 0¥.</p>
        <button class="btn btn-main btn-wide" type="button" data-add="${p.id}" data-q="${q}">Сагсанд хийх</button>
      </div></div>
    ${more.length ? `<div class="sec-head"><h2>Ижил төстэй бараа</h2></div>${grid(more)}` : ''}</section>`;
}
function vCart() {
  const lines = cartLines();
  if (!lines.length) return `<section class="wrap sec page"><h1 class="page-title">Сагс</h1><div class="empty"><p>Сагс хоосон байна.</p><a class="btn btn-main" href="#cats" data-go="cats">Бараа үзэх</a></div></section>`;
  const sub = lines.reduce((a, l) => a + l.p.mnt * l.q, 0), w = lines.reduce((a, l) => a + l.p.w * l.q, 0), c = cargo(w);
  return `<section class="wrap sec page"><h1 class="page-title">Сагс</h1><div class="cart">
    <ul class="lines">${lines.map(l => `<li class="line"><a href="#p-${l.p.id}" data-go="p-${l.p.id}" class="line-pic">${img(l.p.img, l.p.n)}</a>
      <div class="line-main"><a href="#p-${l.p.id}" data-go="p-${l.p.id}"><b>${esc(l.p.n)}</b></a><span>${money(l.p.mnt)} · ${kg(l.p.w)}</span>
        <div class="stepper"><button type="button" data-line="${l.p.id}" data-d="-1" aria-label="Нэгээр хасах">−</button><output>${l.q}</output><button type="button" data-line="${l.p.id}" data-d="1" aria-label="Нэгээр нэмэх">+</button></div></div>
      <div class="line-end"><b>${money(l.p.mnt * l.q)}</b><button type="button" class="link" data-line="${l.p.id}" data-d="-99">Хасах</button></div></li>`).join('')}</ul>
    <aside class="total"><h2>Төлбөрийн тойм</h2>
      <div class="sum"><div><span>Барааны үнэ</span><b>${money(sub)}</b></div><div><span>Карго · ойролцоогоор ${kg(w)}</span><b>${money(c.mnt)}</b></div><div class="sum-total"><span>Нийт</span><b>${money(sub + c.mnt)}</b></div></div>
      <p class="hint">Одоо барааны үнийг QPay-ээр төлнө. Каргоны төлбөрийг бараа ирэхэд бодит жингээр тооцно.</p>
      <button class="btn btn-main btn-wide" type="button" id="checkout">Захиалах</button></aside></div></section>`;
}
function vCargo() {
  return `<section class="wrap sec page"><h1 class="page-title">Карго тооцоолох</h1>
    <div class="calc"><form id="calc" class="calc-form">
      <label for="cw">Жин, кг</label><input id="cw" type="number" inputmode="decimal" min="0.1" step="0.1" value="${state.cw}">
      <label for="cv">Эзлэхүүн, м³ <small>(том ачаанд)</small></label><input id="cv" type="number" inputmode="decimal" min="0" step="0.01" value="${state.cv}">
      <div class="calc-out" id="calc-out" aria-live="polite"></div></form>
      <div class="calc-info"><h2>Тариф</h2><ul>
        <li><b>Жижиг илгээмж</b> ${CFG.limitKg} кг-аас доош, ${CFG.limitM3} м³-ээс ихгүй: эхэлсэн ${CFG.step} кг тутамд ${money(CFG.stepMnt)}</li>
        <li><b>Том ачаа</b> ${CFG.m3} ¥/м³ эсвэл ${CFG.tonne} ¥/тонн, аль их дүнгээр нь</li>
        <li><b>Хятад доторх хүргэлт</b> Эрээн хүртэл 0¥</li></ul>
        <p class="hint">Өөрөө Taobao-оос захиалдаг бол Эрээний агуулахын хаяг, карго ID-гаа аваад ачаагаа манайхаар татуулж болно.</p></div></div>
    ${branchesBlock()}</section>`;
}
function vHelp() { return `<section class="wrap sec page"><h1 class="page-title">Хэрхэн захиалах вэ</h1></section>${stepsBlock()}${branchesBlock()}`; }

/* ---------- Чиглүүлэлт ---------- */
const state = { route: 'home', q: '', qty: 1, sort: 'rec', cw: 1.2, cv: 0 };
function render() {
  const r = state.route;
  const view = r === 'cats' ? vCats() : r.startsWith('c-') ? vCats(r.slice(2)) : r.startsWith('p-') ? vProduct(+r.slice(2)) : r === 'cart' ? vCart() : r === 'cargo' ? vCargo() : r === 'help' ? vHelp() : r === 'search' ? vSearch() : vHome();
  $('#main').innerHTML = view;
  const tab = r === 'cart' || r === 'cargo' || r === 'home' ? r : r === 'help' ? '' : 'cats';
  document.querySelectorAll('[data-tab]').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  syncCount(); afterRender();
}
function go(route, keepScroll) {
  if (route !== state.route) state.qty = 1;
  state.route = route || 'home';
  try { if (location.hash.slice(1) !== state.route) history.replaceState(null, '', '#' + state.route); } catch (e) {}
  render(); if (!keepScroll) window.scrollTo(0, 0);
}
function afterRender() {
  const out = $('#calc-out');
  if (out) {
    const upd = () => { state.cw = $('#cw').value; state.cv = $('#cv').value; const c = cargo(state.cw, state.cv);
      out.innerHTML = c ? `<span>Каргоны төлбөр</span><b>${money(c.mnt)}</b><small>${c.large ? `Том ачаа, ${c.basis}: ¥${Math.round(c.cny * 100) / 100} × ${CFG.rate} ₮` : `Жижиг илгээмж: ${c.steps} × ${CFG.step} кг × ${money(CFG.stepMnt)}`}</small>` : '<span>Жингээ оруулна уу</span>'; };
    $('#calc').addEventListener('input', upd); $('#calc').addEventListener('submit', e => e.preventDefault()); upd();
  }
  const mini = $('#mini-cargo');
  if (mini) {
    const upd = () => { const c = cargo($('#mini-w').value); $('#mini-out').textContent = c ? money(c.mnt) : '—'; $('#mini-note').textContent = c ? (c.large ? 'Том ачааны тарифаар' : `${c.steps} × ${CFG.step} кг × ${money(CFG.stepMnt)}`) : 'Жингээ оруулна уу'; };
    mini.addEventListener('input', upd); mini.addEventListener('submit', e => e.preventDefault()); upd();
  }
  const sort = $('#sort'); if (sort) sort.addEventListener('change', () => { state.sort = sort.value; render(); });
  if ($('#ember')) startEmber($('#ember'));
  fitWord();
}
let toastTimer;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 1800); }

document.addEventListener('click', e => {
  const goEl = e.target.closest('[data-go]'); if (goEl) { e.preventDefault(); go(goEl.dataset.go); return; }
  const add = e.target.closest('[data-add]'); if (add) { addToCart(+add.dataset.add, +(add.dataset.q || 1)); return; }
  const qb = e.target.closest('[data-qty]'); if (qb) { state.qty = Math.max(1, Math.min(99, state.qty + +qb.dataset.qty)); render(); return; }
  const lb = e.target.closest('[data-line]'); if (lb) { const id = lb.dataset.line; setQty(id, (cart[id] || 0) + +lb.dataset.d); render(); return; }
  if (e.target.closest('#checkout')) { $('#dialog').showModal(); return; }
  if (e.target.closest('[data-close]')) { $('#dialog').close(); return; }
  if (e.target.closest('#big-toggle')) { const on = document.documentElement.classList.toggle('big'); $('#big-toggle').setAttribute('aria-pressed', on); try { localStorage.setItem('gostore-demo-big', on ? '1' : ''); } catch (err) {} }
});
document.addEventListener('submit', e => { if (e.target.id === 'search-form') { e.preventDefault(); state.q = $('#q').value; if (state.q.trim()) go('search'); } });
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== state.route) go(h); });

/* ---------- Шөнийн загварын гэрэлт үүл ---------- */
let emberRaf;
function startEmber(cv) {
  cancelAnimationFrame(emberRaf);
  const ctx = cv.getContext('2d'), N = 2600, pts = [];
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; pts.push([Math.cos(a) * r, y, Math.sin(a) * r, Math.random()]); }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(ms) {
    const box = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), W = box.width * d, H = box.height * d;
    if (!W) return; if (cv.width !== W | 0 || cv.height !== H | 0) { cv.width = W | 0; cv.height = H | 0; }
    const t = ms / 1000, R = Math.min(W, H) * 0.36, ca = Math.cos(t * 0.12), sa = Math.sin(t * 0.12);
    ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
    for (const p of pts) {
      const n = Math.sin(p[0] * 3.1 + t * 0.6) * Math.cos(p[1] * 2.7 - t * 0.45) + Math.sin(p[2] * 4.3 + t * 0.3) * 0.6;
      const k = 1 + n * 0.22 + p[3] * 0.08, x = (p[0] * ca - p[2] * sa) * k, z = (p[0] * sa + p[2] * ca) * k, y = p[1] * k;
      const heat = Math.max(0, n * 0.7 + 0.35 - y * 0.25), s = (1.1 + z * 0.5) * d;
      ctx.fillStyle = heat > 0.45 ? `rgba(255,96,52,${0.22 + heat * 0.4})` : heat > 0.2 ? `rgba(70,170,225,${0.26 + z * 0.08})` : `rgba(170,182,204,${0.2 + z * 0.08})`;
      ctx.beginPath(); ctx.arc(W / 2 + x * R, H / 2 + y * R, heat > 0.45 ? s * 1.9 : s, 0, 6.3); ctx.fill();
    }
    if (!still && cv.isConnected) emberRaf = requestAnimationFrame(frame);
  }
  emberRaf = requestAnimationFrame(still ? () => frame(4000) : frame);
}

/* Плакатын том үгийг дэлгэцийн өргөнд яг тааруулна (фонт ачаалаагүй үед ч тасрахгүй). */
function fitWord() {
  const w = $('.hp-word'); if (!w) return;
  w.style.fontSize = ''; const box = w.parentElement.clientWidth; let size = parseFloat(getComputedStyle(w).fontSize);
  w.style.display = 'inline-block'; const natural = w.getBoundingClientRect().width; w.style.display = '';
  if (natural > 0) w.style.fontSize = (size * box / natural * 0.995) + 'px';
}
window.addEventListener('resize', fitWord);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWord);

/* ---------- Эхлэл ---------- */
document.getElementById('shell-top').innerHTML = header();
document.getElementById('shell-bottom').innerHTML = footer() + tabbar();
try { if (localStorage.getItem('gostore-demo-big')) { document.documentElement.classList.add('big'); $('#big-toggle').setAttribute('aria-pressed', 'true'); } } catch (e) {}
go(location.hash.slice(1) || 'home', true);

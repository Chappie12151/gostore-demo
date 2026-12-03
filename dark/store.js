/* GoStore · Dark. Өгөгдөл, хайлт, хадгалсан, сагс, каргоны тооцоо.
   Харагдацаас (DOM) бүрэн тусдаа тул бусад загварт шууд ашиглаж болно.
   Бараа, үнэ, тариф нь жишээ. Захиалга, төлбөр хийгдэхгүй. */
(function (g) {
  'use strict';
  // Тариф ба ханш: source/src/app.js-ийн CFG-тэй ижил (жишээ тохиргоо).
  var CFG = { rate: 510, step: 0.5, stepMnt: 1000, m3: 390, tonne: 1300, limitKg: 70, limitM3: 1 };
  var KEY = { cart: 'gostore-demo-cart', saved: 'gostore-demo-saved' }; // сагс нь бусад загвартай нийтлэг

  var DATA = g.GO_DATA || { cats: [], products: [] };
  var CATS = DATA.cats;
  var PRODUCTS = DATA.products.map(function (p, i) {
    p.id = i;
    p.mnt = Math.round(p.y * CFG.rate / 100) * 100;
    p.source = 'Taobao';
    return p;
  });
  /* Нүүрний сонголт (curation.js): нэрийн засвар, жишээ бараа, жишээ хямдрал. */
  var CUR = g.GO_CURATION || {};
  var KEYED = {};
  Object.keys(CUR.names || {}).forEach(function (id) {
    var p = PRODUCTS[id], o = CUR.names[id];
    if (!p) return;
    if (o.n) p.n = o.n;
    if (o.t) p.t = o.t;
  });
  (CUR.extra || []).forEach(function (x) {
    var p = { id: PRODUCTS.length, c: x.c, n: x.n, e: x.e || '', img: x.img, w: x.w, mnt: x.mnt, source: 'Taobao', demo: true };
    PRODUCTS.push(p); KEYED[x.key] = p;
  });
  Object.keys(CUR.demoSales || {}).forEach(function (id) {
    var p = PRODUCTS[id], s = CUR.demoSales[id];
    if (!p || !(s > 0)) return;
    p.old = p.mnt; p.sale = s; p.mnt = Math.round(p.mnt * (1 - s / 100) / 100) * 100;
  });
  var pick = function (ids) { return (ids || []).map(function (id) { return PRODUCTS[id]; }).filter(Boolean); };
  var byId = function (id) { return PRODUCTS[id]; };
  var catName = function (id) { var c = CATS.filter(function (x) { return x.id === id; })[0]; return c ? c.n : ''; };

  /* ---------- Хадгалалт ---------- */
  function read(k) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v; } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var cart = (function () { var c = read(KEY.cart); return c && typeof c === 'object' && !Array.isArray(c) ? c : {}; })();
  var saved = (function () { var s = read(KEY.saved); return Array.isArray(s) ? s : []; })();
  // Эвдэрсэн эсвэл байхгүй бараа цэвэрлэнэ
  Object.keys(cart).forEach(function (id) { if (!byId(id) || !(cart[id] > 0)) delete cart[id]; });
  saved = saved.filter(function (id) { return !!byId(id); });

  var subs = [];
  function emit() { subs.forEach(function (f) { f(); }); }
  g.addEventListener('storage', function (e) {
    if (e.key === KEY.cart) { var c = read(KEY.cart); cart = c && typeof c === 'object' ? c : {}; emit(); }
    if (e.key === KEY.saved) { var s = read(KEY.saved); saved = Array.isArray(s) ? s : []; emit(); }
  });

  /* ---------- Карго (жишиг тарифын дүрэм) ---------- */
  function cargo(w, v) {
    w = Number(w); v = Number(v) || 0;
    if (!(w > 0)) return { mnt: 0, large: false };
    if (w >= CFG.limitKg || v > CFG.limitM3) {
      var cny = Math.max(w * CFG.tonne / 1000, v * CFG.m3);
      return { large: true, mnt: Math.ceil(cny * CFG.rate) };
    }
    var steps = Math.max(1, Math.ceil(Number((w / CFG.step).toFixed(8))));
    return { large: false, mnt: steps * CFG.stepMnt };
  }

  /* ---------- Хайлт ба шүүлт ---------- */
  var norm = function (s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); };
  function query(o) {
    o = o || {};
    var q = norm(o.q), cat = o.cat && o.cat !== 'all' ? o.cat : null;
    var cats = o.cats && o.cats.length ? o.cats : null;
    return PRODUCTS.filter(function (p) {
      if (cat && p.c !== cat) return false;
      if (cats && cats.indexOf(p.c) < 0) return false;
      if (!q) return true;
      return norm(p.n).indexOf(q) > -1 || norm(p.e).indexOf(q) > -1 || norm(catName(p.c)).indexOf(q) > -1;
    });
  }
  var isLink = function (s) { return /^\s*(https?:\/\/|www\.)|\.(com|cn)\b\/?/i.test(s || ''); };

  /* ---------- Сагс ---------- */
  var count = function () { return Object.keys(cart).reduce(function (a, k) { return a + cart[k]; }, 0); };
  var Cart = {
    add: function (id, q) { cart[id] = Math.min(99, (cart[id] || 0) + (q || 1)); write(KEY.cart, cart); emit(); },
    set: function (id, q) { if (q <= 0) delete cart[id]; else cart[id] = Math.min(99, q); write(KEY.cart, cart); emit(); },
    remove: function (id) { delete cart[id]; write(KEY.cart, cart); emit(); },
    qty: function (id) { return cart[id] || 0; },
    count: count,
    lines: function () { return Object.keys(cart).map(function (id) { return { p: byId(id), q: cart[id] }; }).filter(function (l) { return l.p; }); },
    totals: function () {
      var goods = 0, cg = 0;
      Cart.lines().forEach(function (l) { goods += l.p.mnt * l.q; cg += cargo(l.p.w).mnt * l.q; });
      return { goods: goods, cargo: cg, total: goods + cg };
    }
  };
  var Saved = {
    has: function (id) { return saved.indexOf(id) > -1; },
    toggle: function (id) {
      var i = saved.indexOf(id);
      if (i > -1) saved.splice(i, 1); else saved.unshift(id);
      write(KEY.saved, saved); emit(); return i === -1;
    },
    list: function () { return saved.map(byId).filter(Boolean); },
    count: function () { return saved.length; }
  };

  var fmt = function (n) { return Math.round(n).toLocaleString('en-US').replace(/,/g, ' ') + ' ₮'; };

  g.GoStore = { CFG: CFG, cats: CATS, products: PRODUCTS, byId: byId, pick: pick, keyed: KEYED, curation: CUR, catName: catName, query: query, isLink: isLink, cargo: cargo, cart: Cart, saved: Saved, fmt: fmt, subscribe: function (f) { subs.push(f); } };
})(window);

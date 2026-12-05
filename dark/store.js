/* GoStore · Dark. Өгөгдөл, хайлт, хадгалсан, сагс, каргоны тооцоо.
   Харагдацаас (DOM) бүрэн тусдаа тул бусад загварт шууд ашиглаж болно.
   Бараа, үнэ, тариф нь жишээ. Захиалга, төлбөр хийгдэхгүй. */
(function (g) {
  'use strict';
  // Ханш: барааны юанийн үнийг төгрөгт хөрвүүлэх ЖИШЭЭ ханш (бодит цагийн ханш биш). Каргоны тариф нь cargo.js дотор.
  var CFG = { rate: 510 };
  var KEY = { cart: 'gostore-demo-cart', saved: 'gostore-demo-saved', viewed: 'gostore-demo-viewed' }; // сагс нь бусад загвартай нийтлэг

  var DATA = g.GO_DATA || { cats: [], products: [] };
  var CATS = DATA.cats;
  var PRODUCTS = DATA.products.map(function (p, i) {
    p.id = i;
    p.mnt = Math.round(p.y * CFG.rate / 100) * 100;
    p.source = p.sourceLabel || 'Taobao';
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
    var p = { id: PRODUCTS.length, c: x.c, n: x.n, e: x.e || '', img: x.img, w: x.w, t: x.t, mnt: x.mnt, source: x.sourceLabel || 'Taobao', demo: true };
    if (x.old > x.mnt && x.sale > 0) { p.old = x.old; p.sale = x.sale; }
    PRODUCTS.push(p); KEYED[x.key] = p;
  });
  Object.keys(CUR.demoSales || {}).forEach(function (id) {
    var p = PRODUCTS[id], s = CUR.demoSales[id];
    if (!p || !(s > 0)) return;
    p.old = p.mnt; p.sale = s; p.mnt = Math.round(p.mnt * (1 - s / 100) / 100) * 100;
  });
  var pick = function (ids) { return (ids || []).map(function (id) { return typeof id === 'string' ? KEYED[id] : PRODUCTS[id]; }).filter(Boolean); };
  var byId = function (id) { return PRODUCTS[id]; };
  /* Барааны зургууд: [{src, alt}]. Одоогийн өгөгдөлд бараа бүр НЭГ зурагтай; олон өнцгийн бодит зураг ирвэл p.images-д нэмнэ.
     Нэг зургийг давтаж олон мэт харуулахгүй. */
  var images = function (p) { return p.images && p.images.length ? p.images : [{ src: p.img, alt: p.n }]; };
  var catName = function (id) { var c = CATS.filter(function (x) { return x.id === id; })[0]; return c ? c.n : ''; };

  /* Давхардсан бараа (ижил ангилал, зураг, үнэ) жагсаалтад нэг л удаа гарна. Нэр зассан нь үлдэнэ. */
  (function () {
    var seen = {}, named = CUR.names || {};
    PRODUCTS.forEach(function (p) {
      var k = p.c + '|' + p.img + '|' + (p.old || p.mnt), first = seen[k];
      if (!first) { seen[k] = p; return; }
      if (named[p.id] && !named[first.id]) { first.hidden = true; seen[k] = p; } else p.hidden = true;
    });
  })();

  /* Цуглуулга: key → барааны жагсаалт */
  var COLS = {};
  Object.keys(CUR.collections || {}).forEach(function (k) {
    var c = CUR.collections[k];
    var list = c.match ? PRODUCTS.filter(c.match) : c.cats ? PRODUCTS.filter(function (p) { return c.cats.indexOf(p.c) > -1; }) : pick(c.ids);
    COLS[k] = { key: k, n: c.n, d: c.d || '', has: {} };
    list.forEach(function (p) { if (!p.hidden) COLS[k].has[p.id] = true; });
  });

  /* ---------- Хадгалалт ---------- */
  function read(k) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v; } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var cart = (function () { var c = read(KEY.cart); return c && typeof c === 'object' && !Array.isArray(c) ? c : {}; })();
  var saved = (function () { var s = read(KEY.saved); return Array.isArray(s) ? s : []; })();
  // Эвдэрсэн эсвэл байхгүй бараа цэвэрлэнэ
  Object.keys(cart).forEach(function (id) { if (!byId(id) || !(cart[id] > 0)) delete cart[id]; });
  saved = saved.filter(function (id) { return !!byId(id); });
  var viewed = (function () { var v = read(KEY.viewed); return Array.isArray(v) ? v.filter(function (id) { return !!byId(id); }) : []; })();
  var viewedUnreadKey = KEY.viewed + '-unread';
  var viewedUnread = (function () {
    var ids = read(viewedUnreadKey);
    return (Array.isArray(ids) ? ids : viewed).filter(function (id) { return viewed.indexOf(id) !== -1; });
  })();

  var subs = [];
  function emit() { subs.forEach(function (f) { f(); }); }
  g.addEventListener('storage', function (e) {
    if (e.key === KEY.cart) { var c = read(KEY.cart); cart = c && typeof c === 'object' ? c : {}; emit(); }
    if (e.key === KEY.saved) { var s = read(KEY.saved); saved = Array.isArray(s) ? s : []; emit(); }
  });

  /* ---------- Карго: дүрэм нь cargo.js (GoCargo) дотор. Энд зөвхөн барааны жингээр дуудна. ----------
     Бараанд эзлэхүүний өгөгдөл байхгүй тул дүн нь ойролцоо (provisional). mnt === null бол эцсийн дүн гаргах боломжгүй. */
  function cargo(w) {
    var r = g.GoCargo.calculate({ weightKg: w });
    if (r.error) return { mnt: null, error: r.error };
    return r;
  }

  /* ---------- Хайлт ба шүүлт ---------- */
  var norm = function (s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); };
  function query(o) {
    o = o || {};
    var q = norm(o.q), cat = o.cat && o.cat !== 'all' ? o.cat : null;
    var cats = o.cats && o.cats.length ? o.cats : null;
    return PRODUCTS.filter(function (p) {
      if (p.hidden) return false;
      if (cat && p.c !== cat) return false;
      if (cats && cats.indexOf(p.c) < 0) return false;
      if (!q) return true;
      return norm(p.n).indexOf(q) > -1 || norm(p.e).indexOf(q) > -1 || norm(catName(p.c)).indexOf(q) > -1;
    });
  }
  var isLink = function (s) { return /^\s*(https?:\/\/|www\.)|\.(com|cn)\b\/?/i.test(s || ''); };

  /* ---------- Ангиллын хуудасны шүүлт, эрэмбэ, тоолол ----------
     f = { cat, q, sub, col:[key], min, max, sale, sort }. Дэд ангилал: «all» хуудсанд ангилал, бусдад барааны төрөл (t). */
  var subOf = function (f, p) { return f.cat && f.cat !== 'all' ? (p.t || '') : p.c; };
  function match(f, p, skip) {
    if (p.hidden) return false;
    if (f.cat && f.cat !== 'all' && p.c !== f.cat) return false;
    if (f.q) { var q = norm(f.q); if (norm(p.n).indexOf(q) < 0 && norm(p.e).indexOf(q) < 0 && norm(p.t || '').indexOf(q) < 0 && norm(catName(p.c)).indexOf(q) < 0) return false; }
    if (skip !== 'sub' && f.sub && subOf(f, p) !== f.sub) return false;
    if (skip !== 'col' && f.col && f.col.length && !f.col.some(function (k) { return COLS[k] && COLS[k].has[p.id]; })) return false;
    if (skip !== 'price') { if (f.min != null && p.mnt < f.min) return false; if (f.max != null && p.mnt > f.max) return false; }
    if (skip !== 'sale' && f.sale && !p.sale) return false;
    return true;
  }
  function find(f) {
    var list = PRODUCTS.filter(function (p) { return match(f, p); });
    if (f.sort === 'price-asc') list.sort(function (a, b) { return a.mnt - b.mnt || a.id - b.id; });
    else if (f.sort === 'price-desc') list.sort(function (a, b) { return b.mnt - a.mnt || a.id - b.id; });
    else if (f.sort === 'name') list.sort(function (a, b) { return a.n.localeCompare(b.n, 'mn') || a.id - b.id; });
    return list;
  }
  /* Шүүлтүүрийн тоонууд: тухайн бүлгээс бусад идэвхтэй шүүлтийг тооцсон бодит тоо. */
  function facets(f) {
    var subs = [], subN = {}, cols = {}, sale = 0, lo = null, hi = null;
    PRODUCTS.forEach(function (p) {
      if (match(f, p, 'sub')) { var s = subOf(f, p); if (s) { if (!(s in subN)) { subN[s] = 0; subs.push({ key: s, img: p.img }); } subN[s]++; } }
      if (match(f, p, 'col')) Object.keys(COLS).forEach(function (k) { if (COLS[k].has[p.id]) cols[k] = (cols[k] || 0) + 1; });
      if (match(f, p, 'sale') && p.sale) sale++;
      if (match(f, p, 'price')) { lo = lo == null ? p.mnt : Math.min(lo, p.mnt); hi = hi == null ? p.mnt : Math.max(hi, p.mnt); }
    });
    subs.forEach(function (s) { s.count = subN[s.key]; s.n = f.cat && f.cat !== 'all' ? s.key : catName(s.key); });
    return { subs: subs, cols: cols, sale: sale, lo: lo, hi: hi };
  }
  /* Өгөгдлийн adapter. Одоогоор зөвхөн repo-ийн локал өгөгдөл; гадны API холбогдоогүй.
     Promise буцаадаг тул дараа нь бодит feed-ээр сольж болно. failNext: алдааны төлөв шалгах туршилтын тохиргоо. */
  /* Ижил төстэй бараа: ижил ангилал, төрөлтэй бараа л харуулна.
     Төрөл тодорхойгүй үед ижил ангиллаар хязгаарлана. */
  function related(id) {
    var p = byId(id); if (!p) return [];
    var same = [];
    PRODUCTS.forEach(function (x) {
      if (x.hidden || x.id === p.id || (x.img === p.img && x.c === p.c)) return;
      if (x.c === p.c && (!p.t || x.t === p.t)) same.push(x);
    });
    same.sort(function (a, b) { return (b.t && b.t === p.t ? 1 : 0) - (a.t && a.t === p.t ? 1 : 0) || a.id - b.id; });
    return same.map(function (x) { return { p: x, group: 'same' }; });
  }
  var source = {
    kind: 'local', failNext: false,
    related: function (id, offset, limit) {
      return new Promise(function (ok, fail) {
        setTimeout(function () {
          if (source.failNext) { source.failNext = false; return fail(new Error('load')); }
          var list = related(id);
          ok({ items: list.slice(offset, offset + limit), total: list.length });
        }, 0);
      });
    },
    page: function (f, offset, limit) {
      return new Promise(function (ok, fail) {
        setTimeout(function () {
          if (source.failNext) { source.failNext = false; return fail(new Error('load')); }
          var list = find(f);
          ok({ items: list.slice(offset, offset + limit), total: list.length });
        }, 0);
      });
    }
  };

  /* ---------- Сагс ---------- */
  var NOTE_KEY = 'gostore-dark-cart-variants', notes = (function () { var n = read(NOTE_KEY); return n && typeof n === 'object' && !Array.isArray(n) ? n : {}; })();
  var dropNote = function (id) { if (notes[id] != null) { delete notes[id]; write(NOTE_KEY, notes); } };
  var count = function () { return Object.keys(cart).reduce(function (a, k) { return a + cart[k]; }, 0); };
  var Cart = {
    add: function (id, q) { cart[id] = Math.min(99, (cart[id] || 0) + (q || 1)); write(KEY.cart, cart); emit(); },
    set: function (id, q) { if (q <= 0) { delete cart[id]; dropNote(id); } else cart[id] = Math.min(99, q); write(KEY.cart, cart); emit(); },
    remove: function (id) { delete cart[id]; dropNote(id); write(KEY.cart, cart); emit(); },
    /* Сонгосон хувилбар (өнгө, размер). Сагсны түлхүүр бусад загвартай нийтлэг тул тусад нь хадгална. */
    note: function (id, label) { notes[id] = String(label).slice(0, 80); write(NOTE_KEY, notes); emit(); },
    qty: function (id) { return cart[id] || 0; },
    count: count,
    lines: function () { return Object.keys(cart).map(function (id) { return { p: byId(id), q: cart[id], v: notes[id] || '' }; }).filter(function (l) { return l.p; }); },
    totals: function () {
      var goods = 0, cg = 0;
      var open = 0;   // каргоны дүн гаргах боломжгүй мөрийн тоо (том ачаа, эзлэхүүн мэдэгдээгүй)
      Cart.lines().forEach(function (l) { var c = cargo(l.p.w); goods += l.p.mnt * l.q; if (c.mnt == null) open++; else cg += c.mnt * l.q; });
      return { goods: goods, cargo: cg, total: goods + cg, open: open };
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

  /* ---------- Сүүлд үзсэн: шинэ нь эхэндээ, давхардалгүй, ихдээ 50 ---------- */
  var Viewed = {
    add: function (id) {
      if (!byId(id)) return;
      viewed = [id].concat(viewed.filter(function (x) { return x !== id; })).slice(0, 50);
      viewedUnread = [id].concat(viewedUnread.filter(function (x) { return x !== id && viewed.indexOf(x) !== -1; }));
      write(viewedUnreadKey, viewedUnread);
      write(KEY.viewed, viewed); emit();
    },
    list: function () { return viewed.map(byId).filter(Boolean); },
    count: function () { return viewed.length; },
    unreadCount: function () { return viewedUnread.length; },
    markRead: function () { viewedUnread = []; write(viewedUnreadKey, viewedUnread); emit(); },
    clear: function () { viewed = []; viewedUnread = []; write(KEY.viewed, viewed); write(viewedUnreadKey, viewedUnread); emit(); }
  };

  var fmt = function (n) { return Math.round(n).toLocaleString('en-US').replace(/,/g, ' ') + ' ₮'; };

  g.GoStore = { CFG: CFG, images: images, cats: CATS, products: PRODUCTS, byId: byId, pick: pick, keyed: KEYED, curation: CUR, catName: catName, query: query, isLink: isLink, cargo: cargo, cart: Cart, saved: Saved, viewed: Viewed, find: find, facets: facets, source: source, collection: function (k) { return COLS[k]; }, fmt: fmt, subscribe: function (f) { subs.push(f); } };
})(window);

/* GoStore · Dark v2. Харагдац: header, hero, дэлгүүр, ангилал, барааны grid, сагс, робот.
   Өгөгдөл, хайлт, сагс, хадгалсан нь store.js (window.GoStore) дотор. */
(function () {
  'use strict';
  var S = window.GoStore;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var PAGE = 20;
  var state = { cat: 'all', q: '', limit: PAGE };

  /* Дэлгүүрүүд. Зөвхөн Taobao идэвхтэй, бусад нь тун удахгүй. */
  var STORES = [
    { country: 'Хятад', items: [{ n: 'Taobao', live: true, mk: 'T' }, { n: '1688', mk: '1' }, { n: 'Pinduoduo', mk: 'P' }] },
    { country: 'Америк', items: [{ n: 'Amazon USA', mk: 'A' }] },
    { country: 'Япон', items: [{ n: 'Amazon Japan', mk: 'A' }] }
  ];

  /* ---------- Мэдэгдэл ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 3000);
  }

  /* ---------- Popover (дэлгүүр, ангилал) ---------- */
  var pops = [];
  function bindPop(btn, pop) {
    pops.push({ btn: btn, pop: pop });
    btn.addEventListener('click', function () {
      var open = pop.hidden;
      closePops();
      if (open) { pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); var f = $('button:not(:disabled)', pop); if (f && e_isKey) f.focus(); }
    });
  }
  var e_isKey = false;
  document.addEventListener('keydown', function (e) { e_isKey = e.key === 'Enter' || e.key === ' '; if (e.key === 'Escape') closePops(); });
  document.addEventListener('pointerdown', function (e) { e_isKey = false; if (!e.target.closest('.pop-wrap')) closePops(); });
  function closePops() { pops.forEach(function (p) { p.pop.hidden = true; p.btn.setAttribute('aria-expanded', 'false'); }); }

  /* ---------- Дэлгүүр сонгох ---------- */
  function renderStores() {
    $('#storePop').innerHTML = STORES.map(function (g) {
      return '<h3>' + esc(g.country) + '</h3>' + g.items.map(function (s) {
        return '<button class="srow' + (s.live ? ' on' : '') + '" type="button"' + (s.live ? ' data-store="' + esc(s.n) + '" aria-current="true"' : ' disabled aria-disabled="true"') + '><span>' + esc(s.n) + '</span><i class="tagpill' + (s.live ? ' live' : '') + '">' + (s.live ? 'Идэвхтэй' : 'Тун удахгүй') + '</i></button>';
      }).join('');
    }).join('');
    var flat = [];
    STORES.forEach(function (g) { g.items.forEach(function (s) { flat.push({ s: s, c: g.country }); }); });
    $('#stores').innerHTML = flat.map(function (x) {
      var s = x.s;
      return '<li><button class="store' + (s.live ? ' live' : '') + '" type="button"' + (s.live ? ' data-store="' + esc(s.n) + '" aria-current="true"' : ' disabled aria-disabled="true"') + '><span class="mk" aria-hidden="true">' + s.mk + '</span><span><b>' + esc(s.n) + '</b><small>' + (s.live ? 'Идэвхтэй эх үүсвэр · ' : 'Тун удахгүй · ') + esc(x.c) + '</small></span></button></li>';
    }).join('');
  }

  /* ---------- Ангилал ---------- */
  function renderCats() {
    $('#catPop').innerHTML = S.cats.map(function (c) {
      return '<button class="cat-item" type="button" data-cat="' + esc(c.id) + '"><img src="img/' + esc(c.img) + '" alt="" width="30" height="30" loading="lazy"><span>' + esc(c.n) + '</span></button>';
    }).join('');
    var h = '<button class="chip all" type="button" data-chip="all" aria-pressed="true">Бүгд</button>';
    h += S.cats.map(function (c) {
      return '<button class="chip" type="button" data-chip="' + esc(c.id) + '" aria-pressed="false"><img src="img/' + esc(c.img) + '" alt="" width="30" height="30" loading="lazy">' + esc(c.n) + '</button>';
    }).join('');
    $('#chips').innerHTML = h;
  }
  function syncChips() {
    $$('.chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-chip') === state.cat && !state.q)); });
    if (!state.q && state.cat === 'all') $('.chip.all').setAttribute('aria-pressed', 'true');
  }

  /* ---------- Барааны grid ---------- */
  var heartSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500s-8-5-8-10.700A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.800c0 5.700-8 10.700-8 10.700Z"/></svg>';
  function card(p) {
    var saved = S.saved.has(p.id);
    return '<article class="card"><button class="card-pic" type="button" data-open="' + p.id + '" aria-label="Дэлгэрэнгүй: ' + esc(p.n) + '"><img src="img/' + esc(p.img) + '" alt="' + esc(p.n) + '" width="300" height="300" loading="lazy"></button>' +
      '<button class="heart" type="button" data-save="' + p.id + '" aria-pressed="' + saved + '" aria-label="Хадгалах: ' + esc(p.n) + '">' + heartSvg + '</button>' +
      '<div class="card-body"><button class="card-name" type="button" data-open="' + p.id + '">' + esc(p.n) + '</button>' +
      '<div class="card-meta"><span class="src">' + esc(p.source) + '</span><span>' + esc(S.catName(p.c)) + '</span></div>' +
      '<p class="card-price">' + S.fmt(p.mnt) + '</p>' +
      '<button class="add" type="button" data-add="' + p.id + '">Сагслах</button></div></article>';
  }
  function renderGrid() {
    var list = S.query({ q: state.q, cat: state.q ? 'all' : state.cat });
    var title = state.q ? '«' + state.q + '» хайлтын үр дүн' : (state.cat === 'all' ? 'Бүх бараа' : S.catName(state.cat));
    $('#grid-title').textContent = title;
    $('#grid-count').textContent = list.length + ' бараа';
    var box = $('#products');
    if (!list.length) {
      box.innerHTML = '<div class="empty">Олдсонгүй. Өөр үгээр хайх эсвэл ангиллаа сольж үзээрэй.</div>';
    } else {
      box.innerHTML = list.slice(0, state.limit).map(card).join('');
    }
    $('#more').hidden = list.length <= state.limit;
    $('#more').textContent = 'Дахин үзүүлэх (' + Math.min(PAGE, list.length - state.limit) + ')';
    syncChips();
  }
  function setNotice(msg) { var n = $('#notice'); n.hidden = !msg; n.textContent = msg || ''; }
  function goGrid() { $('#grid').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }

  /* ---------- Хайлт ---------- */
  $('#hsearch').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#q').value.trim();
    closePops();
    if (S.isLink(v)) {
      setNotice('Холбоосоор хайх боломж одоогоор байхгүй. Барааны нэрээр хайна уу, жишээ нь «хөшиг».');
      state.q = ''; state.limit = PAGE; renderGrid(); goGrid(); return;
    }
    setNotice('');
    state.q = v; state.cat = 'all'; state.limit = PAGE;
    renderGrid(); goGrid();
  });
  $('#q').addEventListener('input', function () {
    if (!$('#q').value.trim() && state.q) { state.q = ''; setNotice(''); state.limit = PAGE; renderGrid(); }
  });

  /* ---------- Хадгалсан, сагс, дэлгэрэнгүй ---------- */
  var panel = $('#panel'), panelBody = $('#panel-body'), modal = $('#modal'), mode = '';
  function lineHtml(p, extra) {
    return '<div class="line"><img src="img/' + esc(p.img) + '" alt="" width="68" height="68"><div><b>' + esc(p.n) + '</b><span class="u">' + S.fmt(p.mnt) + ' · ' + esc(p.source) + '</span>' + extra + '</div></div>';
  }
  function renderPanel() {
    if (mode === 'cart') {
      $('#panel-title').textContent = 'Сагс (' + S.cart.count() + ')';
      var lines = S.cart.lines();
      if (!lines.length) {
        panelBody.innerHTML = '<div class="panel-empty"><p>Сагс хоосон байна.</p><button class="btn btn-main" type="button" data-close data-go="grid">Бараа үзэх</button></div>'; return;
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
        panelBody.innerHTML = '<div class="panel-empty"><p>Хадгалсан бараа алга. Барааны зүрхэн дээр дарж хадгална.</p><button class="btn btn-main" type="button" data-close data-go="grid">Бараа үзэх</button></div>'; return;
      }
      panelBody.innerHTML = list.map(function (p) {
        return lineHtml(p, '<div class="line-act"><button class="btn btn-line" style="min-height:44px;padding:0 16px" type="button" data-add="' + p.id + '">Сагслах</button><button class="lnk" type="button" data-save="' + p.id + '">Хасах</button></div>');
      }).join('');
    }
  }
  function openPanel(m) {
    mode = m; closePops(); renderPanel();
    if (!panel.open) panel.showModal();
  }
  function openDetail(id) {
    var p = S.byId(id); if (!p) return;
    var c = S.cargo(p.w), saved = S.saved.has(p.id);
    $('#modal-body').innerHTML = '<div class="detail"><div class="pic"><img src="img/' + esc(p.img) + '" alt="' + esc(p.n) + '" width="440" height="440"></div><div class="info">' +
      '<span><i class="src">' + esc(p.source) + '</i></span><h2 id="modal-title">' + esc(p.n) + '</h2><p class="en">' + esc(p.e) + '</p><p class="price">' + S.fmt(p.mnt) + '</p>' +
      '<div class="kv"><div><span>Ангилал</span><b>' + esc(S.catName(p.c)) + '</b></div><div><span>Жин</span><b>' + p.w + ' кг</b></div><div><span>Каргоны тооцоо (жишиг)</span><b>≈ ' + S.fmt(c.mnt) + '</b></div><div><span>Карготой ≈</span><b>' + S.fmt(p.mnt + c.mnt) + '</b></div></div>' +
      '<div class="detail-act"><button class="btn btn-main" type="button" data-add="' + p.id + '">Сагслах</button><button class="btn btn-line" type="button" data-save="' + p.id + '" aria-pressed="' + saved + '">' + (saved ? 'Хадгалсан ✓' : 'Хадгалах') + '</button></div>' +
      '<small>Өнгө, хэмжээ сонгох өгөгдөл энэ жишээнд байхгүй, тиймээс сонголт харуулаагүй.</small></div></div>';
    modal.setAttribute('aria-labelledby', 'modal-title');
    if (!modal.open) modal.showModal();
  }
  [panel, modal].forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  });

  /* ---------- Үндсэн click удирдлага ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-open],[data-add],[data-save],[data-chip],[data-cat],[data-act],[data-close],[data-go],[data-store],[data-dec],[data-inc],[data-del],[data-checkout],#more');
    if (!t) return;
    if (t.hasAttribute('data-close')) { var d = t.closest('dialog'); if (d) d.close(); }
    if (t.hasAttribute('data-go')) { e.preventDefault(); setTimeout(goGrid, 60); return; }
    if (t.hasAttribute('data-open')) return openDetail(+t.getAttribute('data-open'));
    if (t.hasAttribute('data-add')) {
      var id = +t.getAttribute('data-add'); S.cart.add(id, 1);
      if (t.classList.contains('add')) { t.classList.add('done'); t.textContent = 'Сагсанд орлоо ✓'; setTimeout(function () { t.classList.remove('done'); t.textContent = 'Сагслах'; }, 1300); }
      else toast('Сагсанд нэмлээ');
      return;
    }
    if (t.hasAttribute('data-save')) {
      var sid = +t.getAttribute('data-save'), on = S.saved.toggle(sid);
      toast(on ? 'Хадгаллаа' : 'Хадгалснаас хаслаа'); return;
    }
    if (t.hasAttribute('data-chip')) {
      state.cat = t.getAttribute('data-chip'); state.q = ''; state.limit = PAGE; $('#q').value = ''; setNotice(''); renderGrid(); return;
    }
    if (t.hasAttribute('data-cat')) {
      state.cat = t.getAttribute('data-cat'); state.q = ''; state.limit = PAGE; $('#q').value = ''; setNotice('');
      closePops(); renderGrid();
      var chip = $('.chip[data-chip="' + state.cat + '"]'); if (chip && chip.scrollIntoView) chip.scrollIntoView({ inline: 'center', block: 'nearest' });
      goGrid(); return;
    }
    if (t.hasAttribute('data-store')) { closePops(); toast(t.getAttribute('data-store') + ' идэвхтэй эх үүсвэр байна.'); return; }
    if (t.hasAttribute('data-dec')) { var a = +t.getAttribute('data-dec'); S.cart.set(a, S.cart.qty(a) - 1); return; }
    if (t.hasAttribute('data-inc')) { var b = +t.getAttribute('data-inc'); S.cart.set(b, S.cart.qty(b) + 1); return; }
    if (t.hasAttribute('data-del')) { S.cart.remove(+t.getAttribute('data-del')); return; }
    if (t.hasAttribute('data-checkout')) {
      $('#demo-box').innerHTML = '<div class="demo-box"><b>Энэ бол жишээ дэлгүүр</b>Төлбөр авахгүй, захиалга үүсгэхгүй. QPay холбогдоогүй тул QR код гаргаагүй, төлбөр хийгдсэн гэж харуулахгүй.</div>'; return;
    }
    if (t.id === 'more') { state.limit += PAGE; renderGrid(); return; }
    var act = t.getAttribute('data-act');
    if (act === 'cart') openPanel('cart');
    else if (act === 'saved') openPanel('saved');
    else if (act === 'track') toast('Захиалга хянах хэсэг энэ жишээнд холбогдоогүй байна.');
    else if (act === 'user') toast('Нэвтрэх хэсэг энэ жишээнд холбогдоогүй байна.');
    else if (act === 'cargo') toast('Карго тооцоолуур дараагийн шатанд нэмэгдэнэ. Одоо бараа бүрийн жишиг каргог дэлгэрэнгүйгээс харна уу.');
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

  /* ---------- Робот ---------- */
  var hdr = $('#hdr');
  function layout() {
    document.documentElement.style.scrollPaddingTop = (hdr.offsetHeight + 12) + 'px';
  }

  /* ---------- Section орох шилжилт (scroll дээр суурилсан, нуугдмал үлдэхгүй) ---------- */
  var rev = $$('.stores,.perks,.shop .wrap');
  rev.forEach(function (el) { el.classList.add('reveal'); });
  function reveal() {
    rev.forEach(function (el) {
      if (!el.classList.contains('in') && (reduce || el.getBoundingClientRect().top < window.innerHeight * 0.95)) el.classList.add('in');
    });
  }
  var tick = false;
  window.addEventListener('scroll', function () {
    if (tick) return; tick = true;
    requestAnimationFrame(function () { tick = false; reveal(); });
  }, { passive: true });
  window.addEventListener('resize', function () { layout(); reveal(); });
  window.addEventListener('load', layout);

  /* ---------- Эхлүүлэх ---------- */
  bindPop($('#storeBtn'), $('#storePop'));
  bindPop($('#catBtn'), $('#catPop'));
  renderStores(); renderCats(); renderGrid(); sync(); layout(); reveal();
})();

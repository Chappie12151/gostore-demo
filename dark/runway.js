/* Fashion lookbook: gallery and shareable outfit detail routes. */
(function () {
  'use strict';
  var U = window.GoUI, S = window.GoStore, el = document.getElementById('lookpage');
  if (!U || !S || !el) return;
  var $ = U.$, $$ = U.$$, esc = U.esc;

  var LOOKS = {
    men: {
      title: 'Эрэгтэй загвар',
      items: [
        { n: 'Хотын хэв маяг', ids: [46, 'mo8', 20] },
        { n: 'Албан уулзалт', ids: ['mo6', 'mo7', 'sh5'] },
        { n: 'Амралтын өдөр', ids: [46, 'mo8', 19] },
        { n: 'Гудамжны хэв маяг', ids: ['mo9', 'mo7', 21] },
        { n: 'Намрын өнгө', ids: ['mo4', 'mo7', 'sh4'] },
        { n: 'Аяллын өглөө', ids: [48, 'mo7', 240] }
      ]
    },
    women: {
      title: 'Эмэгтэй загвар',
      items: [
        { n: 'Тайван өдөр', ids: ['ww4', 'wo9', 73] },
        { n: 'Албан уулзалт', ids: [55, 'wo9', 328] },
        { n: 'Амралтын өдөр', ids: ['ww4', 54, 'wo9', 73] },
        { n: 'Оройн зоог', ids: [53, 'wo4', 'sh8'] },
        { n: 'Гудамжны хэв маяг', ids: [59, 56, 73] },
        { n: 'Намрын зугаалга', ids: ['ww3', 'wo9', 'sh6', 15] }
      ]
    }
  };
  var arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var who = '', looks = null, current = 0, opened = -1, timer = 0, paused = false;
  var drag = null, suppressClick = false, movingPhoto = null;
  var panelMode = 'look', productId = null;
  var dwell = 4400;
  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var picture = function (i) { return 'img/runway/models-v2/' + who + '-' + (i + 1) + '.webp'; };
  var hash = function (i) { return '#/look/' + who + (i >= 0 ? '/' + (i + 1) : ''); };
  var number = function (i) { return '0' + (i + 1); };
  var cross = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

  function build() {
    el.innerHTML = '<div class="rw" data-who="' + who + '">' +
      '<header class="rw-head"><div><a class="rw-home" href="#/fashion">GoStore Fashion</a><h1>' + esc(looks.title) + '</h1></div>' +
      '<div class="rw-tools"><nav class="rw-tabs" aria-label="Загварын ангилал"><a href="#/look/men"' + (who === 'men' ? ' aria-current="page"' : '') + '>Эрэгтэй</a>' +
      '<a href="#/look/women"' + (who === 'women' ? ' aria-current="page"' : '') + '>Эмэгтэй</a></nav>' +
      '<button class="rw-bag-btn" type="button" data-rw="bag" aria-label="Fashion сагс нээх" aria-controls="rw-fashion-panel" aria-expanded="false">Сагс <b class="rw-bag-count">0</b></button></div></header>' +
      '<div class="rw-content">' +
      '<div class="rw-stage" role="group" aria-label="Загварууд">' + looks.items.map(function (look, i) {
        return '<button class="rw-f" type="button" data-look="' + i + '" aria-label="' + esc(look.n) + ', бараа үзэх">' +
          '<span class="rw-pic"><img src="' + picture(i) + '" alt="" draggable="false"></span>' +
          '<span class="rw-tag">' + esc(look.n) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="rw-detail" hidden><div class="rw-expanded"><div class="rw-view" tabindex="0" role="region" aria-label="Загварын зураг"></div></div>' +
      '<aside class="rw-panel" id="rw-fashion-panel" tabindex="-1" aria-labelledby="rw-look-title"></aside>' +
      '<button class="rw-close" type="button" data-rw="close" aria-label="Төрхийг хаах">' + cross + '</button></div></div>' +
      '<div class="rw-bar" aria-label="Загвар гүйлгэх">' +
      '<button class="rw-arrow rw-prev" type="button" data-rw="prev" aria-label="Өмнөх төрх">' + arrow + '</button>' +
      '<div class="rw-segs" role="group" aria-label="Төрх сонгох">' + looks.items.map(function (look, i) {
        return '<button class="rw-seg" type="button" data-look-go="' + i + '" aria-label="' + esc(look.n) + '"><i></i><span>' + number(i) + '</span></button>';
      }).join('') + '</div>' +
      '<button class="rw-play" type="button" data-rw="play"></button>' +
      '<button class="rw-arrow" type="button" data-rw="next" aria-label="Дараах төрх">' + arrow + '</button></div>' +
      '<p class="rw-status" role="status" aria-live="polite"></p></div>';
    updateBag();
  }

  function panel(i) {
    var look = looks.items[i];
    var view = $('.rw-view', el);
    view.innerHTML = '<img src="' + picture(i) + '" alt="' + esc(look.n) + ' төрхтэй загвар өмсөгч" draggable="false">';
    view.scrollTop = 0;
    renderPanel();
  }

  function renderLook() {
    var look = looks.items[opened], products = S.pick(look.ids);
    var sum = products.reduce(function (total, product) { return total + product.mnt; }, 0);
    return '<p class="rw-count">' + number(opened) + ' / ' + number(looks.items.length - 1) + '</p><h2 id="rw-look-title">' + esc(look.n) + '</h2>' +
      '<p class="rw-similar">Төстэй бараа</p>' +
      '<ul class="rw-list">' + products.map(function (p) {
        return '<li class="rw-item"><button class="rw-thumb" type="button" data-rw-product="' + p.id + '" aria-label="' + esc(p.n) + ': дэлгэрэнгүй"><img src="img/' + esc(p.img) + '" alt="" width="64" height="64"></button>' +
          '<div class="rw-meta"><button class="rw-pn" type="button" data-rw-product="' + p.id + '">' + esc(p.n) + '</button><b>' + S.fmt(p.mnt) + '</b></div>' +
          '<button class="rw-add" type="button" data-rw-add="' + p.id + '" aria-label="Сагслах: ' + esc(p.n) + '">+</button></li>';
      }).join('') + '</ul>' +
      (products.length ? '<div class="rw-foot"><div class="rw-sum"><span>Барааны нийт үнэ</span><b>' + S.fmt(sum) + '</b></div>' +
        '<button class="rw-all" type="button" data-rw="all">Бүгдийг сагслах' + arrow + '</button><small>Карго тусдаа тооцогдоно.</small></div>' : '');
  }

  function backButton() {
    return '<button class="rw-back-products" type="button" data-rw="products">← Төрхийн бараа</button>';
  }

  function renderProduct() {
    var p = S.byId(productId);
    if (!p) return renderLook();
    return backButton() + '<p class="rw-product-type">' + esc(p.t || S.catName(p.c)) + '</p>' +
      '<h2 id="rw-look-title">' + esc(p.n) + '</h2>' +
      '<div class="rw-product-photo"><img src="img/' + esc(p.img) + '" alt="' + esc(p.n) + '"></div>' +
      '<p class="rw-product-price"><strong>' + S.fmt(p.mnt) + '</strong>' + (p.old ? '<del>' + S.fmt(p.old) + '</del>' : '') + '</p>' +
      '<p class="rw-product-desc">' + esc(S.short ? S.short(p) : p.t || '') + '</p>' +
      '<button class="rw-all" type="button" data-rw-add="' + p.id + '">Сагслах' + arrow + '</button>' +
      '<p class="rw-note">Карго тусдаа тооцогдоно.</p>';
  }

  function fashionLines() {
    var ids = {};
    Object.keys(LOOKS).forEach(function (key) {
      LOOKS[key].items.forEach(function (look) {
        S.pick(look.ids).forEach(function (p) { ids[p.id] = true; });
      });
    });
    return S.cart.lines().filter(function (line) { return ids[line.p.id]; });
  }

  function renderBag() {
    var lines = fashionLines();
    var sum = lines.reduce(function (total, line) { return total + line.p.mnt * line.q; }, 0);
    return backButton() + '<h2 id="rw-look-title">Fashion сагс</h2>' +
      (lines.length ? '<ul class="rw-list">' + lines.map(function (line) {
        var p = line.p;
        return '<li class="rw-item"><button class="rw-thumb" type="button" data-rw-product="' + p.id + '" aria-label="' + esc(p.n) + ': дэлгэрэнгүй"><img src="img/' + esc(p.img) + '" alt="" width="64" height="64"></button>' +
          '<div class="rw-meta"><button class="rw-pn" type="button" data-rw-product="' + p.id + '">' + esc(p.n) + '</button><b>' + S.fmt(p.mnt * line.q) + '</b>' +
          '<div class="rw-quantity" role="group" aria-label="' + esc(p.n) + ': тоо хэмжээ">' +
          '<button type="button" data-rw-quantity="' + p.id + '" data-delta="-1" aria-label="Цөөлөх: ' + esc(p.n) + '"' + (line.q <= 1 ? ' disabled' : '') + '>−</button>' +
          '<output aria-label="Тоо хэмжээ">' + line.q + '</output>' +
          '<button type="button" data-rw-quantity="' + p.id + '" data-delta="1" aria-label="Нэмэх: ' + esc(p.n) + '"' + (line.q >= 99 ? ' disabled' : '') + '>+</button></div></div>' +
          '<button class="rw-remove" type="button" data-rw-remove="' + p.id + '" aria-label="Хасах: ' + esc(p.n) + '">' + cross + '</button></li>';
      }).join('') + '</ul><div class="rw-foot"><div class="rw-sum"><span>Барааны нийт үнэ</span><b>' + S.fmt(sum) + '</b></div>' +
      '<p class="rw-note">Карго тусдаа тооцогдоно. Демо сагс, захиалга үүсэхгүй.</p></div>' :
      '<p class="rw-empty">Сагс хоосон байна. Төрхийн бараанаас сонгоорой.</p>');
  }

  function renderPanel() {
    var target = $('.rw-panel', el);
    target.classList.toggle('rw-cart', panelMode === 'bag');
    target.classList.toggle('rw-product', panelMode === 'product');
    target.innerHTML = panelMode === 'bag' ? renderBag() : panelMode === 'product' ? renderProduct() : renderLook();
    $('.rw-bag-btn', el).setAttribute('aria-expanded', String(panelMode === 'bag' && opened >= 0));
  }

  function updateBag() {
    var badge = $('.rw-bag-count', el);
    if (badge) badge.textContent = fashionLines().reduce(function (total, line) { return total + line.q; }, 0);
  }

  function openBag() {
    panelMode = 'bag';
    if (opened < 0) return U.go(hash(current));
    renderPanel();
    $('.rw-panel', el).focus({ preventScroll: true });
  }

  S.subscribe(function () {
    if (!looks) return;
    updateBag();
    if (opened >= 0 && panelMode === 'bag') {
      var active = document.activeElement;
      var id = active && active.getAttribute('data-rw-quantity');
      var delta = active && active.getAttribute('data-delta');
      renderPanel();
      var replacement = id && $('[data-rw-quantity="' + id + '"][data-delta="' + delta + '"]', el);
      if (replacement) replacement.focus({ preventScroll: true });
    }
  });

  function gap(index) {
    var count = looks.items.length;
    return (index - current + count + Math.floor(count / 2)) % count - Math.floor(count / 2);
  }

  function paint() {
    var root = $('.rw', el);
    $$('.rw-f', el).forEach(function (card, i) {
      var next = gap(i);
      var before = card.dataset.offset;
      card.classList.toggle('rw-wrap', before !== undefined && Math.abs(next - Number(before)) > 3);
      card.dataset.offset = next;
      card.style.setProperty('--offset', next);
      card.style.setProperty('--distance', Math.abs(next));
      card.classList.toggle('on', i === current);
    });
    $$('.rw-seg', el).forEach(function (segment, i) {
      if (i === current) segment.setAttribute('aria-current', 'true');
      else segment.removeAttribute('aria-current');
    });
    $('.rw-stage', el).inert = opened >= 0;
    root.classList.toggle('rw-open', opened >= 0);
    root.classList.toggle('rw-paused', paused || motion.matches || opened >= 0);
    $('.rw-bag-btn', el).setAttribute('aria-expanded', String(panelMode === 'bag' && opened >= 0));
    var play = $('.rw-play', el);
    play.hidden = motion.matches || opened >= 0;
    play.setAttribute('aria-label', paused ? 'Автомат гүйлгэлтийг үргэлжлүүлэх' : 'Автомат гүйлгэлтийг зогсоох');
    document.title = (opened >= 0 ? looks.items[opened].n + ' · ' : '') + looks.title + ' · GoStore Fashion';
  }

  function tick() {
    clearTimeout(timer);
    if (!looks || paused || drag || document.hidden || opened >= 0 || motion.matches) return;
    timer = setTimeout(function () { select(current + 1); }, dwell);
  }

  function select(index) {
    var count = looks.items.length;
    var next = ((index % count) + count) % count;
    if (opened >= 0) {
      panelMode = 'look';
      if (next === opened) return renderPanel();
      return U.go(hash(next));
    }
    current = next;
    paint();
    tick();
  }

  function cardPicture(i) { return $('[data-look="' + i + '"] .rw-pic', el); }

  function clearMovement() {
    if (movingPhoto) movingPhoto.remove();
    movingPhoto = null;
  }

  /* Animate the selected photo from its current card to its detail frame and back. */
  function movePicture(from, target, index, closing) {
    if (motion.matches || !from || !target || !target.animate) return;
    var to = target.getBoundingClientRect();
    if (!from.width || !to.width || !from.height || !to.height) return;
    clearMovement();
    var preview = document.createElement('div');
    preview.className = 'rw-flight';
    preview.setAttribute('aria-hidden', 'true');
    var image = document.createElement('img');
    image.src = picture(index);
    image.alt = '';
    preview.append(image);
    el.append(preview);
    movingPhoto = preview;
    target.classList.add('rw-arriving');
    var frame = function (rect) {
      return { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' };
    };
    var animation = preview.animate([frame(from), frame(to)], {
      duration: closing ? 520 : 780, easing: 'cubic-bezier(.22,.75,.22,1)', fill: 'both'
    });
    animation.onfinish = function () {
      preview.remove();
      if (movingPhoto === preview) movingPhoto = null;
      target.classList.remove('rw-arriving');
    };
  }

  function setOpen(index, fresh) {
    var before = opened;
    var detail = $('.rw-detail', el), view = $('.rw-view', el);
    var from = (index >= 0 ? cardPicture(index) : view).getBoundingClientRect();
    clearMovement();
    $$('.rw-arriving', el).forEach(function (node) { node.classList.remove('rw-arriving'); });
    opened = index;
    if (index >= 0) {
      if (before < 0 && !fresh) {
        panel(index);
        detail.hidden = false;
        requestAnimationFrame(function () {
          if (opened === index && view.isConnected) movePicture(from, view, index, false);
        });
      } else {
        panel(index);
        detail.hidden = false;
        if (!fresh && before !== index && !motion.matches && view.animate) {
          view.animate([{ opacity: .35, transform: 'translateX(12px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'ease-out' });
        }
      }
      current = index;
    } else if (before >= 0) {
      detail.hidden = true;
      requestAnimationFrame(function () {
        if (opened < 0 && view.isConnected) movePicture(from, cardPicture(before), before, true);
      });
    }
    paint();
    tick();
    $('.rw-status', el).textContent = '';
    if (index >= 0 && (before < 0 || fresh)) $('.rw-close', el).focus({ preventScroll: true });
    if (index < 0 && before >= 0) $('[data-look="' + current + '"]', el).focus({ preventScroll: true });
  }

  el.addEventListener('click', function (event) {
    if (!looks) return;
    var product = event.target.closest('[data-rw-product]');
    if (product) {
      productId = Number(product.dataset.rwProduct);
      panelMode = 'product';
      S.viewed.add(productId);
      renderPanel();
      return $('.rw-panel', el).focus({ preventScroll: true });
    }
    var add = event.target.closest('[data-rw-add]');
    if (add) {
      var p = S.byId(Number(add.dataset.rwAdd));
      if (p) {
        S.cart.add(p.id, 1);
        $('.rw-status', el).textContent = p.n + ' сагсанд нэмэгдлээ.';
      }
      return;
    }
    var quantity = event.target.closest('[data-rw-quantity]');
    if (quantity) {
      var id = Number(quantity.dataset.rwQuantity);
      return S.cart.set(id, S.cart.qty(id) + Number(quantity.dataset.delta));
    }
    var remove = event.target.closest('[data-rw-remove]');
    if (remove) {
      S.cart.remove(Number(remove.dataset.rwRemove));
      return $('.rw-back-products', el).focus({ preventScroll: true });
    }
    var control = event.target.closest('[data-look],[data-look-go],[data-rw]');
    if (!control) return;
    if (control.hasAttribute('data-look')) {
      if (suppressClick) return;
      panelMode = 'look';
      return U.go(hash(Number(control.dataset.look)));
    }
    if (control.hasAttribute('data-look-go')) return select(Number(control.dataset.lookGo));
    var action = control.dataset.rw;
    if (action === 'prev') return select(current - 1);
    if (action === 'next') return select(current + 1);
    if (action === 'bag') return openBag();
    if (action === 'products') {
      panelMode = 'look';
      renderPanel();
      return $('.rw-panel', el).focus({ preventScroll: true });
    }
    if (action === 'close') return U.go(hash(-1));
    if (action === 'play') { paused = !paused; paint(); tick(); }
    if (action === 'all' && opened >= 0) {
      S.pick(looks.items[opened].ids).forEach(function (p) { S.cart.add(p.id, 1); });
      $('.rw-status', el).textContent = 'Төрхийн бараанууд сагсанд нэмэгдлээ.';
      openBag();
    }
  });

  document.addEventListener('click', function (event) {
    if (!looks || el.hidden || !event.target.closest('[data-act="cart"]')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openBag();
  }, true);

  el.addEventListener('pointerdown', function (event) {
    var stage = event.target.closest('.rw-stage');
    if (!looks || !stage || opened >= 0 || !event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    drag = { stage: stage, id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, active: false };
    clearTimeout(timer);
  });

  window.addEventListener('pointermove', function (event) {
    if (!drag || event.pointerId !== drag.id) return;
    var dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) return finishDrag(event, false);
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      drag.active = true;
      drag.stage.setPointerCapture(event.pointerId);
      drag.stage.classList.add('rw-drag');
    }
    drag.dx = dx;
    drag.stage.style.setProperty('--drag', Math.max(-180, Math.min(180, dx * .8)) + 'px');
  });

  function finishDrag(event, commit) {
    if (!drag || event.pointerId !== drag.id) return;
    var active = drag.active, dx = drag.dx, stage = drag.stage;
    drag = null;
    stage.classList.remove('rw-drag');
    stage.style.removeProperty('--drag');
    if (active) {
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 0);
      if (commit && Math.abs(dx) > 42) return select(current + (dx < 0 ? 1 : -1));
    }
    tick();
  }

  window.addEventListener('pointerup', function (event) { finishDrag(event, true); });
  window.addEventListener('pointercancel', function (event) { finishDrag(event, false); });
  document.addEventListener('keydown', function (event) {
    if (!looks || el.hidden || event.target.closest('input,textarea,select,dialog,.pop-wrap')) return;
    if (event.target !== document.body && !el.contains(event.target)) return;
    if (event.key === 'Escape' && opened >= 0) {
      event.preventDefault();
      if (panelMode !== 'look') {
        panelMode = 'look';
        renderPanel();
        return $('.rw-panel', el).focus({ preventScroll: true });
      }
      U.go(hash(-1));
    }
    if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && !event.target.closest('.rw-quantity')) {
      event.preventDefault();
      select(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  document.addEventListener('visibilitychange', tick);
  motion.addEventListener('change', function () { if (looks) { paint(); tick(); } });

  window.GoLook = {
    show: function (route) {
      var fresh = who !== route.who || !$('.rw', el);
      if (fresh) {
        who = route.who;
        looks = LOOKS[who];
        if (!looks) return U.go('#/fashion');
        current = 0;
        opened = -1;
        paused = false;
        panelMode = 'look';
        productId = null;
        build();
      }
      el.style.setProperty('--hh', U.hdr.offsetHeight + 'px');
      var index = Number(route.item) - 1;
      setOpen(index >= 0 && index < looks.items.length ? index : -1, fresh);
    },
    hide: function () {
      clearTimeout(timer);
      clearMovement();
      drag = null;
      el.innerHTML = '';
      looks = null;
      who = '';
      opened = -1;
    }
  };
})();

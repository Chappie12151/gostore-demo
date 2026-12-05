/* GoStore · Dark. Үзэсгэлэнгийн хуудас: #/fashion (4 тасгийн хана), #/perfume (үнэртний хана).
   Хана бүр гэрэлтсэн хонхорхой тавиуруудтай: хулгана очиход гэрэл нэмэгдэнэ, дарахад тэр тавиур руу ойртож мэдээлэл гарна.
   #/<хана>/<түлхүүр> нь ойртсон төлөв тул «буцах» товч, refresh хэвийн ажиллана.

   ХАНЫН ЗУРАГ (гол арга): img/showroom/fashion-wall.jpg, perfume-wall.jpg гэсэн НЭГ бүтэн өргөн зураг байвал хана тэр зургаар гарна.
   scene.spots = тавиур бүрийн [зүүн, дээд, өргөн, өндөр] (зургийн хэмжээний хувиар, 0–1). Шинэ зураг тавихад үүнийг тааруулна.
   Ханын зураг байхгүй үед: img/showroom/<түлхүүр>.jpg (босоо 9:16) файл байвал түүнийг ашиглана.
   Байхгүй бол доорх түр зураг (ph) эсвэл зурсан шил (bottle) харагдана.
   Үнэртний нэр, найрлага, үнэ нь загвар харуулах жишээ өгөгдөл. */
(function () {
  'use strict';
  var U = window.GoUI, $ = U.$, $$ = U.$$, esc = U.esc;
  var el = $('#showpage');
  var WALLS = {
    fashion: {
      eyebrow: 'GoStore · Онцгой тасаг', title: 'GoStore <em>Fashion</em>', lead: 'Сонгомол хувцас, үнэртэн, гоёл чимэглэл нэг ханан дээр.',
      doc: 'Fashion · GoStore', ratio: .5625, layout: 'panels',
      scene: { src: 'img/showroom/fashion-wall.jpg', spots: [[.075, .074, .181, .742], [.305, .074, .177, .742], [.526, .074, .177, .742], [.747, .074, .183, .742]] },
      items: [
        { key: 'men', n: 'Эрэгтэй', s: 'Хувцас, гутал', ph: 'img/editorial/men-look.jpg', pos: '36% 26%', op: '42% 9%', tint: '#7fa8ff',
          kicker: 'Тасаг 01', d: 'Өдөр тутмын болон албан хэв маягийн сонгомол өмсгөл. Хүрэм, цамц, өмд, гутлыг нэг төрхөөр нь бүрдүүлж үзнэ.',
          rows: [['Төрөл', 'Хүрэм, цамц, өмд, гутал'], ['Хэмжээ', 'S – 2XL'], ['Хүргэлт', 'Өөрийн каргогоор']], cta: 'Төрхүүдийг үзэх', href: '#/look/men' },
        { key: 'women', n: 'Эмэгтэй', s: 'Хувцас, гутал', ph: 'img/editorial/women-look.jpg', pos: '50% 22%', op: '50% 7%', tint: '#ffb27a',
          kicker: 'Тасаг 02', d: 'Улирлын өнгө, шинэ загварын сонголт. Даашинз, цамц, гадуур хувцас, гутал.',
          rows: [['Төрөл', 'Даашинз, цамц, хүрэм, гутал'], ['Хэмжээ', 'S – 2XL'], ['Хүргэлт', 'Өөрийн каргогоор']], cta: 'Төрхүүдийг үзэх', href: '#/look/women' },
        { key: 'perfume', n: 'Үнэртэн', s: 'Удахгүй ирнэ', ph: 'img/editorial/perfume.jpg', pos: '84% 50%', op: '100% 55%', oz: 2.5, oo: '94% 56%', tint: '#ffc66b', bottle: { shape: 'rect', c1: '#ffcf7a', c2: '#a8540c', cap: 'cyl', capc: '#2a1c12' },
          kicker: 'Тасаг 03', d: 'Сонгомол үнэртний цуглуулга удахгүй нэмэгдэнэ. Тэр хүртэл одоо байгаа үнэртнүүдийг үзээрэй.',
          rows: [['Цуглуулга', '5 үнэр'], ['Хэмжээ', '50 мл, 100 мл'], ['Төлөв', 'Удахгүй худалдаанд']], cta: 'Одоо байгаа үнэртэн үзэх', href: '#/c/all?col=perfume' },
        { key: 'jewelry', n: 'Гоёл чимэглэл', s: 'Зүүлт, ээмэг, цаг', ph: 'img/editorial/watch.jpg', pos: '50% 50%', op: '50% 50%', tint: '#9af0c4',
          kicker: 'Тасаг 04', d: 'Зүүлт, ээмэг, бугуйвч, цаг. Төрхийг гүйцээх нарийн ширхэгүүд.',
          rows: [['Төрөл', 'Зүүлт, ээмэг, бугуйвч, цаг'], ['Савлагаа', 'Бэлгийн хайрцагтай'], ['Хүргэлт', 'Өөрийн каргогоор']], cta: 'Гоёл чимэглэл үзэх', href: '#/c/accessories' }
      ]
    },
    perfume: {
      eyebrow: 'GoStore Fashion · Үнэртэн', title: 'Шөнийн <em>цуглуулга</em>', lead: 'Таван үнэр. Гэрэл рүү ойртоод сонгоорой.',
      doc: 'Үнэртэн · GoStore', ratio: .476, back: '#/fashion',
      scene: { src: 'img/showroom/perfume-wall.jpg', spots: [[.077, .124, .121, .66], [.261, .124, .118, .66], [.443, .124, .116, .66], [.624, .124, .124, .66], [.813, .124, .134, .66]] },
      items: [
        { key: 'huv', n: 'Хув', s: 'Модлог · дулаан', tint: '#ffb14a', bottle: { shape: 'rect', c1: '#ffcf7a', c2: '#a8540c', cap: 'cyl', capc: '#2a1c12' },
          kicker: 'Eau de parfum', d: 'Хув, зандан мод, ваниль. Оройн цагт зөөлөн дулаан үлдэц.', notes: ['Бергамот', 'Хув, зандан', 'Ваниль, заар'], mnt: 289000 },
        { key: 'sarnai', n: 'Сарнай сар', s: 'Цэцэгс · зөөлөн', tint: '#ff9fb5', bottle: { shape: 'round', c1: '#ffd9e0', c2: '#e2687f', cap: 'ball', capc: '#0c0c10' },
          kicker: 'Eau de parfum', d: 'Сарнай, ягаан чинжүү, цагаан заар. Хөнгөн, тунгалаг цэцгэн үнэр.', notes: ['Ягаан чинжүү', 'Сарнай, цээнэ', 'Цагаан заар'], mnt: 315000 },
        { key: 'tsai', n: 'Ногоон цай', s: 'Шинэхэн · цэвэр', tint: '#cfe6b0', bottle: { shape: 'square', c1: '#e6f0c8', c2: '#8ea869', cap: 'egg', capc: '#f1f1ee' },
          kicker: 'Eau de toilette', d: 'Ногоон цай, нимбэг, хуш мод. Өдөр тутмын цэвэр сэргэг үнэр.', notes: ['Нимбэг, гаа', 'Ногоон цай', 'Хуш мод'], mnt: 245000 },
        { key: 'tengis', n: 'Шөнийн тэнгис', s: 'Усан · гүн', tint: '#6fa8ff', bottle: { shape: 'tall', c1: '#5d9cff', c2: '#0b2a78', cap: 'cyl', capc: '#c9a25a' },
          kicker: 'Eau de parfum', d: 'Далайн давс, арц, хар мод. Сэрүүн, гүн, удаан тогтоцтой.', notes: ['Далайн давс', 'Арц, мэлрэг', 'Хар мод'], mnt: 335000 },
        { key: 'utaa', n: 'Ягаан утаа', s: 'Амтлаг · тансаг', tint: '#f0a6c0', bottle: { shape: 'flat', c1: '#f6c9d6', c2: '#b85c7c', cap: 'block', capc: '#101014' },
          kicker: 'Eau de parfum', d: 'Гүргэм, сарнайн мод, утлага. Тод, тансаг, оройн үнэр.', notes: ['Гүргэм', 'Сарнайн мод', 'Утлага, арьс'], mnt: 359000 }
      ]
    }
  };

  /* Зурсан үнэртний шил: жинхэнэ зураг ирэх хүртэлх түр дүрс. */
  var SHAPES = {
    rect: { top: 120, f: function (i) { return '<rect x="' + (45 + i) + '" y="' + (120 + i) + '" width="' + (110 - 2 * i) + '" height="' + (200 - 2 * i) + '" rx="' + (12 - i / 2) + '"'; } },
    round: { top: 136, f: function (i) { return '<circle cx="100" cy="226" r="' + (92 - i) + '"'; } },
    square: { top: 152, f: function (i) { return '<rect x="' + (36 + i) + '" y="' + (152 + i) + '" width="' + (128 - 2 * i) + '" height="' + (166 - 2 * i) + '" rx="' + (18 - i / 2) + '"'; } },
    tall: { top: 98, f: function (i) { return '<rect x="' + (62 + i) + '" y="' + (98 + i) + '" width="' + (76 - 2 * i) + '" height="' + (222 - 2 * i) + '" rx="' + (9 - i / 2) + '"'; } },
    flat: { top: 142, f: function (i) { return '<rect x="' + (30 + i) + '" y="' + (142 + i) + '" width="' + (140 - 2 * i) + '" height="' + (176 - 2 * i) + '" rx="' + (7 - i / 3) + '"'; } }
  };
  function bottle(b, id) {
    var sh = SHAPES[b.shape], t = sh.top, cap;
    if (b.cap === 'ball') cap = '<circle cx="100" cy="' + (t - 36) + '" r="27" fill="url(#c' + id + ')"/>';
    else if (b.cap === 'egg') cap = '<ellipse cx="100" cy="' + (t - 38) + '" rx="42" ry="31" fill="url(#c' + id + ')"/>';
    else if (b.cap === 'block') cap = '<rect x="68" y="' + (t - 56) + '" width="64" height="44" rx="4" fill="url(#c' + id + ')"/>';
    else cap = '<rect x="78" y="' + (t - 62) + '" width="44" height="50" rx="5" fill="url(#c' + id + ')"/>';
    return '<svg class="sr-bottle" viewBox="0 0 200 340" aria-hidden="true"><defs>' +
      '<linearGradient id="l' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + b.c1 + '"/><stop offset="1" stop-color="' + b.c2 + '"/></linearGradient>' +
      '<linearGradient id="c' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + b.capc + '"/><stop offset=".35" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="' + b.capc + '"/><stop offset="1" stop-color="' + b.capc + '"/></linearGradient>' +
      '<radialGradient id="g' + id + '" cx=".5" cy=".42" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="k' + id + '">' + sh.f(8) + '/></clipPath></defs>' +
      '<ellipse cx="100" cy="324" rx="84" ry="9" fill="#000" opacity=".5"/>' +
      '<rect x="88" y="' + (t - 14) + '" width="24" height="18" fill="#d9d9d9" opacity=".55"/>' + cap +
      sh.f(0) + ' fill="#fff" fill-opacity=".13" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/>' +
      sh.f(8) + ' fill="url(#l' + id + ')" opacity=".93"/>' +
      '<g clip-path="url(#k' + id + ')"><rect x="20" y="90" width="160" height="240" fill="url(#g' + id + ')"/>' +
      '<rect x="58" y="90" width="9" height="240" fill="#fff" opacity=".3"/><rect x="136" y="90" width="4" height="240" fill="#fff" opacity=".16"/></g>' +
      '</svg>';
  }

  var built = '', wall = null, open = '', gen = 0, mode = 'classic', ratio = 1;
  var price = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '₮'; };
  function find(key) { for (var i = 0; i < wall.items.length; i++) if (wall.items[i].key === key) return wall.items[i]; return null; }
  var pct = function (v) { return (v * 100).toFixed(3) + '%'; };

  /* Бүтэн ханын зураг (scene) байвал түүнийг ачаална. Байхгүй бол зурсан тавиурууд руу шилжинэ. */
  function load(w, cb) {
    if (!w.scene) return cb(null);
    var im = new Image();
    im.onload = function () { cb(im.naturalWidth > 0 ? im : null); };
    im.onerror = function () { cb(null); };
    im.src = w.scene.src;
  }
  var cap = function (it, i) { return '<span class="sr-cap"><i>' + ('0' + (i + 1)) + '</i><b>' + esc(it.n) + '</b><small>' + esc(it.s) + '</small></span>'; };

  /* Самбарын горим (Fashion): дэлгэц дүүрэн зурган самбарууд. Хулгана очсон нь тэлж өнгө орно, дарсан нь бүтэн нээгдэнэ. */
  function buildPanels(name) {
    mode = 'panels';
    var arrow = function (d, p) { return '<button type="button" data-sr-go="' + d + '" aria-label="' + (d < 0 ? 'Өмнөх тасаг' : 'Дараах тасаг') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'; };
    el.innerHTML = '<div class="shw fp" data-wall="' + name + '" style="--n:' + wall.items.length + '">' +
      '<div class="fp-stage" id="sr-wall">' + wall.items.map(function (it, i) {
        return '<div class="sr-n fp-p" role="button" tabindex="0" data-item="' + it.key + '" style="--i:' + i + '" aria-label="' + esc(it.n + ': ' + it.s) + '">' +
          '<img src="img/showroom/' + it.key + '.jpg" alt="" style="--pos:' + it.pos + ';--op:' + it.op + (it.oz ? ';--oz:' + it.oz + ';--oo:' + it.oo : '') + '" data-ph="' + esc(it.ph) + '" onerror="this.onerror=null;this.src=this.getAttribute(\'data-ph\')">' +
          '<span class="fp-veil" aria-hidden="true"></span>' +
          '<span class="fp-tag"><b>' + esc(it.n) + '</b><small>' + esc(it.s) + '</small></span>' +
          '<span class="fp-body"><strong>' + esc(it.n) + '</strong><span class="fp-desc">' + esc(it.d) + '</span>' +
          '<span class="fp-act"><a class="btn btn-main" href="' + it.href + '">' + esc(it.cta) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' +
          '<span class="fp-step">' + arrow(-1, 'M15 6l-6 6 6 6') + arrow(1, 'M9 6l6 6-6 6') + '</span></span></span></div>';
      }).join('') + '</div>' +
      '<span class="fp-light" aria-hidden="true"></span>' +
      '<div class="fp-head"><h1>' + wall.title + '</h1></div>' +
      '<button class="sr-close" id="sr-close" type="button" aria-label="Хаах, бүх тасаг руу буцах"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>' +
      '</div>';
  }

  function build(name, im) {
    wall = WALLS[name]; built = name; open = '';
    if (!im && wall.layout === 'panels') return buildPanels(name);
    var sc = im ? wall.scene : null, src = sc ? esc(sc.src) : '', r = wall.ratio, stage;
    mode = sc && window.innerWidth >= 760 ? 'scene' : 'classic';
    if (sc) { ratio = im.naturalWidth / im.naturalHeight; r = (sc.spots[0][2] * ratio / sc.spots[0][3]).toFixed(4); }
    if (mode === 'scene') {
      /* Нэг бүтэн зураг. Тавиур бүр дээр тухайн хэсгийн гэрэлтсэн хуулбар (sc-lit) давхарлана. */
      stage = '<div class="sr-wall sc-cam" id="sr-wall"><img class="sc-img" src="' + src + '" alt=""><span class="sc-dim" aria-hidden="true"></span>' +
        wall.items.map(function (it, i) {
          var s = sc.spots[i];
          return '<button class="sr-n sc-spot" type="button" data-item="' + it.key + '" style="left:' + pct(s[0]) + ';top:' + pct(s[1]) + ';width:' + pct(s[2]) + ';height:' + pct(s[3]) + ';--tint:' + it.tint + ';--i:' + i + '" aria-label="' + esc(it.n + ': ' + it.s) + '">' +
            '<span class="sc-lit" aria-hidden="true"><img src="' + src + '" alt="" style="width:' + pct(1 / s[2]) + ';height:' + pct(1 / s[3]) + ';left:' + pct(-s[0] / s[2]) + ';top:' + pct(-s[1] / s[3]) + '"></span>' + cap(it, i) + '</button>';
        }).join('') + '</div><span class="sc-shade" aria-hidden="true"></span>';
    } else {
      stage = '<div class="sr-bg" aria-hidden="true"></div><div class="sr-floor" aria-hidden="true"></div><div class="sr-wall" id="sr-wall">' +
        wall.items.map(function (it, i) {
          var id = name + i, s = sc && sc.spots[i], pic;
          if (s) pic = '<span class="sr-crop" style="background-image:url(\'' + src + '\');background-size:' + pct(1 / s[2]) + ' ' + pct(1 / s[3]) + ';background-position:' + pct(s[0] / (1 - s[2])) + ' ' + pct(s[1] / (1 - s[3])) + '"></span>';
          else if (it.bottle) pic = bottle(it.bottle, id) + '<img class="sr-real" src="img/showroom/' + it.key + '.jpg" alt="" onerror="this.remove()">';
          else pic = '<img src="img/showroom/' + it.key + '.jpg" alt="" style="object-position:' + it.pos + '" data-ph="' + esc(it.ph) + '" onerror="this.onerror=null;this.classList.add(\'sr-ph\');this.src=this.getAttribute(\'data-ph\')">';
          return '<button class="sr-n' + (s ? ' sr-n-crop' : '') + '" type="button" data-item="' + it.key + '" style="--tint:' + it.tint + ';--i:' + i + '" aria-label="' + esc(it.n + ': ' + it.s) + '">' +
            '<span class="sr-lamp" aria-hidden="true"></span><span class="sr-pic">' + pic + '<span class="sr-beam" aria-hidden="true"></span></span>' +
            '<span class="sr-shelf" aria-hidden="true"></span>' + cap(it, i) + '</button>';
        }).join('') + '</div>';
    }
    el.innerHTML = '<div class="shw' + (mode === 'scene' ? ' shw-scene' : '') + '" data-wall="' + name + '" style="--n:' + wall.items.length + ';--r:' + r + '">' + stage +
      '<div class="sr-top"><p class="sr-eyebrow">' + esc(wall.eyebrow) + '</p>' +
      (wall.back ? '<a class="sr-back" href="' + wall.back + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Fashion хана</a>' : '') + '</div>' +
      '<div class="sr-title"><h1>' + wall.title + '</h1><p>' + esc(wall.lead) + '</p></div>' +
      '<p class="sr-hint">Гэрэл рүү хулганаа аваач · дарж ойрт</p>' +
      '<aside class="sr-info" id="sr-info" aria-live="polite"></aside>' +
      '<button class="sr-close" id="sr-close" type="button" aria-label="Хаах, хана руу буцах"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>' +
      '</div>';
  }

  function info(it) {
    var n = wall.items.length, i = wall.items.indexOf(it);
    var rows = it.notes ? [['Дээд', it.notes[0]], ['Дунд', it.notes[1]], ['Суурь', it.notes[2]]] : it.rows;
    var act = it.notes
      ? '<p class="sr-price"><b>' + price(it.mnt) + '</b><span>50 мл · жишээ үнэ</span></p>' +
        '<div class="sr-act"><button class="btn btn-main" type="button" data-sr-soon>Удахгүй ирнэ</button><a class="sr-link" href="#/c/all?col=perfume">Одоо байгаа үнэртэн үзэх</a></div>'
      : '<div class="sr-act"><a class="btn btn-main" href="' + it.href + '">' + esc(it.cta) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div>';
    var arrow = function (d, p) { return '<button type="button" data-sr-go="' + d + '" aria-label="' + (d < 0 ? 'Өмнөх' : 'Дараах') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'; };
    return '<p class="sr-kicker">' + esc(it.kicker) + '</p><h2>' + esc(it.n) + '</h2><p class="sr-desc">' + esc(it.d) + '</p>' +
      '<dl>' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' + act +
      '<div class="sr-foot"><button class="sr-return" type="button" data-sr-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Хана руу буцах</button>' +
      '<span class="sr-step">' + arrow(-1, 'M15 6l-6 6 6 6') + '<b>' + ('0' + (i + 1)) + ' / ' + ('0' + n) + '</b>' + arrow(1, 'M9 6l6 6-6 6') + '</span></div>';
  }

  /* Байрлал. scene горимд зураг тайзыг бүрхэнэ (cover). Сонгосон тавиурыг голд аваачихдаа хана өөрөө томорч шилжинэ. */
  function place() {
    var sr = $('.shw', el), w = $('#sr-wall');
    if (!sr || !w) return;
    if (mode === 'panels') return;
    var W = sr.clientWidth, H = sr.clientHeight, small = W < 760;
    if (mode === 'scene') {
      var cw = W, chh = cw / ratio;                      // өргөнөөр нь бүтэн багтаана: бүх тавиур үргэлж харагдана
      w.style.width = cw + 'px'; w.style.height = chh + 'px'; w.style.left = '0px'; w.style.top = (chh >= H ? (H - chh) / 2 : (H - chh) * .3) + 'px';
    }
    if (!open) { w.style.transform = ''; return; }
    var n = $('.sr-n[data-item="' + open + '"]', w), pic = $('.sr-pic', n);
    var pw = (pic || n).offsetWidth, ph = (pic || n).offsetHeight;
    var cx = n.offsetLeft + (pic ? pic.offsetLeft : 0) + pw / 2, cy = n.offsetTop + (pic ? pic.offsetTop : 0) + ph / 2;
    var s = Math.min((small ? .5 : mode === 'scene' ? .86 : .74) * H / ph, (small ? .62 : .4) * W / pw);
    var X = small ? W / 2 : W * (mode === 'scene' ? .6 : .64), Y = small ? H * .3 : H * (mode === 'scene' ? .5 : .47);
    w.style.transform = 'translate(' + (X - w.offsetLeft - cx * s).toFixed(1) + 'px,' + (Y - w.offsetTop - cy * s).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
  }
  function setOpen(key) {
    var sr = $('.shw', el), it = key ? find(key) : null;
    if (!sr) return;
    open = it ? key : '';
    sr.classList.toggle('sr-open', !!open);
    $$('.sr-n', el).forEach(function (n) { n.classList.toggle('sr-on', n.getAttribute('data-item') === open); n.tabIndex = open && mode !== 'panels' ? -1 : 0; });
    if (it && $('#sr-info')) { $('#sr-info').innerHTML = info(it); sr.style.setProperty('--tint', it.tint); }
    place();
  }
  function enter(item) {
    var sr = $('.shw', el);
    if (item) { sr.classList.add('sr-in', 'sr-snap'); setOpen(item); setTimeout(function () { sr.classList.remove('sr-snap'); }, 80); }
    else { place(); requestAnimationFrame(function () { requestAnimationFrame(function () { sr.classList.add('sr-in'); }); }); }
  }

  el.addEventListener('click', function (e) {
    var n = e.target.closest('.sr-n'), step = e.target.closest('[data-sr-go]');
    if (n && built === 'fashion' && !e.target.closest('a, button[data-sr-go]')) {
      var department = n.getAttribute('data-item');
      if (department === 'men' || department === 'women') return U.go('#/look/' + department);
    }
    if (n && !open) return U.go('#/' + built + '/' + n.getAttribute('data-item'));
    if (n && mode === 'panels' && !n.classList.contains('sr-on')) return U.go('#/' + built + '/' + n.getAttribute('data-item'));
    if (step && open) {
      var k = wall.items.length, i = (wall.items.indexOf(find(open)) + +step.getAttribute('data-sr-go') + k) % k;
      return U.go('#/' + built + '/' + wall.items[i].key);
    }
    if (e.target.closest('[data-sr-soon]')) return U.toast('Үнэртэн удахгүй худалдаанд гарна.');
    if (e.target.closest('#sr-close, [data-sr-close]')) U.go('#/' + built);
  });
  /* Самбар div тул Enter / Space-ээр нээгдэнэ. Хулганыг дагах зөөлөн гэрэл. */
  el.addEventListener('keydown', function (e) {
    var n = e.target.classList && e.target.classList.contains('fp-p') ? e.target : null;
    if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); n.click(); }
  });
  var lightTick = false;
  el.addEventListener('pointermove', function (e) {
    if (mode !== 'panels' || lightTick || e.pointerType === 'touch') return;
    lightTick = true;
    requestAnimationFrame(function () {
      lightTick = false;
      var sr = $('.shw', el); if (!sr) return;
      var r = sr.getBoundingClientRect();
      sr.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); sr.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
    });
  });
  document.addEventListener('keydown', function (e) {
    if (el.hidden || !open) return;
    if (e.key === 'Escape') U.go('#/' + built);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { var b = $('[data-sr-go="' + (e.key === 'ArrowLeft' ? -1 : 1) + '"]', el); if (b) b.click(); }
  });
  window.addEventListener('resize', function () { if (!el.hidden && $('.shw', el)) place(); });

  window.GoShow = {
    walls: WALLS,
    show: function (r) {
      el.style.setProperty('--hh', U.hdr.offsetHeight + 'px');
      document.title = WALLS[r.wall].doc;
      if (built === r.wall && $('.shw', el)) return setOpen(r.item);
      var token = ++gen, name = r.wall, item = r.item;
      built = name; wall = WALLS[name]; open = ''; el.innerHTML = '';
      load(wall, function (im) { if (token !== gen) return; build(name, im); enter(item); });
    },
    hide: function () { gen++; el.innerHTML = ''; built = ''; open = ''; }
  };
})();

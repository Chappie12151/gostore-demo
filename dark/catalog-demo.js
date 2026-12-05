/* Загвар каталог: нүүрний «сонголт» хэсгүүдэд зориулсан жишээ бараа, цэвэр зурагтай.
   Бодит зар биш. Зургийн эх сурвалж: img/demo/sources.json. curation.js-ийн дараа, store.js-ийн өмнө ачаална. */
(function () {
  'use strict';
  var C = window.GO_CURATION;
  if (!C) return;
  var add = function (key, c, t, n, mnt, w) {
    return { key: key, c: c, t: t, n: n, e: '', img: 'demo/' + key + '.jpg', mnt: mnt, w: w, sourceLabel: 'Загвар каталог' };
  };
  var items = [
    /* Өвлийн сонголт: эрэгтэй 5 */
    add('mw1', 'men', 'Цамц', 'Малгайтай дулаан цамц', 89000, 0.6),
    add('mw2', 'men', 'Хүрэм', 'Өвлийн парка хүрэм', 249000, 1.2),
    add('mw3', 'men', 'Хүрэм', 'Үслэг захтай жинсэн хүрэм', 189000, 1.0),
    add('mw4', 'men', 'Хүрэм', 'Арьсан хүрэм', 329000, 1.3),
    add('mw5', 'men', 'Малгай', 'Ноосон малгай', 29000, 0.1),
    /* Өвлийн сонголт: эмэгтэй 5 */
    add('ww1', 'women', 'Пальто', 'Бүстэй ноосон пальто', 289000, 1.2),
    add('ww2', 'women', 'Хүрэм', 'Үслэг доторлогоотой хүрэм', 219000, 1.0),
    add('ww3', 'women', 'Пальто', 'Урт пальто', 259000, 1.1),
    add('ww4', 'women', 'Цамц', 'Сүлжмэл ноосон цамц', 99000, 0.5),
    add('ww5', 'women', 'Ороолт', 'Ноосон ороолт', 49000, 0.3),
    /* Өвлийн гутлын сонголт: 10 */
    add('sh1', 'shoes', 'Түрийтэй гутал', 'Арьсан түрийтэй гутал', 219000, 1.2),
    add('sh2', 'shoes', 'Түрийтэй гутал', 'Үдээстэй арьсан гутал', 239000, 1.3),
    add('sh3', 'shoes', 'Түрийтэй гутал', 'Зузаан ултай түрийтэй гутал', 259000, 1.5),
    add('sh4', 'shoes', 'Арьсан гутал', 'Эрэгтэй арьсан гутал', 199000, 1.0),
    add('sh5', 'shoes', 'Арьсан гутал', 'Сонгодог арьсан гутал', 209000, 1.0),
    add('sh6', 'women-shoes', 'Ботинк', 'Өсгийтэй арьсан ботинк', 189000, 0.9),
    add('sh7', 'women-shoes', 'Ботинк', 'Үдээстэй өсгийтэй ботинк', 179000, 0.9),
    add('sh8', 'women-shoes', 'Ботинк', 'Намхан түрийтэй арьсан ботинк', 169000, 0.8),
    add('sh9', 'women-shoes', 'Ботинк', 'Нарийн хоншоортой ботинк', 199000, 0.8),
    add('sh10', 'shoes', 'Кет', 'Өндөр түрийтэй кет', 119000, 0.8),
    /* Эрэгтэй хувцасны сонголт: өвлийн биш 10 */
    add('mo1', 'men', 'Футболк', 'Цагаан футболк', 39000, 0.2),
    add('mo2', 'men', 'Футболк', 'Хар футболк', 39000, 0.2),
    add('mo3', 'men', 'Футболк', 'Хэвлэмэл футболк', 45000, 0.2),
    add('mo4', 'men', 'Цамц', 'Товчтой цамц', 69000, 0.3),
    add('mo5', 'men', 'Цамц', 'Поло цамц', 59000, 0.3),
    add('mo6', 'men', 'Костюм', 'Хөх костюм', 389000, 1.4),
    add('mo7', 'men', 'Өмд', 'Чино өмд', 79000, 0.5),
    add('mo8', 'men', 'Өмд', 'Жинсэн өмд', 89000, 0.7),
    add('mo9', 'men', 'Хүрэм', 'Хөнгөн бомбер хүрэм', 139000, 0.6),
    add('mo10', 'men', 'Хүрэм', 'Жинсэн хүрэм', 129000, 0.8),
    /* Эмэгтэй хувцасны сонголт: өвлийн биш 10 */
    add('wo1', 'women', 'Даашинз', 'Улаан даашинз', 129000, 0.4),
    add('wo2', 'women', 'Даашинз', 'Жинсэн даашинз', 99000, 0.5),
    add('wo3', 'women', 'Даашинз', 'Цэцгэн хээтэй даашинз', 109000, 0.3),
    add('wo4', 'women', 'Юбка', 'Нугалаастай юбка', 79000, 0.3),
    add('wo5', 'women', 'Цамц', 'Судалтай цамц', 69000, 0.3),
    add('wo6', 'women', 'Цамц', 'Хатгамалтай цамц', 75000, 0.3),
    add('wo7', 'women', 'Футболк', 'Хэвлэмэл футболк', 42000, 0.2),
    add('wo8', 'women', 'Шорт', 'Жинсэн шорт', 55000, 0.3),
    add('wo9', 'women', 'Өмд', 'Судалтай өргөн өмд', 85000, 0.4),
    add('wo10', 'women', 'Хүрэм', 'Жинсэн хүрэм', 119000, 0.7)
  ];
  C.extra = (C.extra || []).concat(items);

  var keys = function (prefix, n) { var a = []; for (var i = 1; i <= n; i++) a.push(prefix + i); return a; };
  /* Хэсэг бүр баннер + яг 10 бараа */
  C.winterWear = keys('mw', 5).concat(keys('ww', 5));
  C.winterShoes = keys('sh', 10);
  C.otherShoes = [];
  C.women = keys('wo', 10);
  C.men = keys('mo', 10);
  if (C.collections && C.collections.winter) C.collections.winter.ids = C.winterWear.slice();

  /* Хэсгийн баннер: барааны биш, амьдралын хэв маягийн 3 зураг. list нь dark.js-ийн LISTS-ийн түлхүүр. */
  C.sectionBanners = {
    wear: { list: 'wear', slides: [
      { img: 'bn-winter1', title: 'Өвлийн сонголт', text: 'Дулаан, загварлаг гадуур хувцас.' },
      { img: 'bn-winter2', title: 'Давхарлаж өмс', text: 'Хүрэм, малгай, ороолтоо хослуул.' },
      { img: 'bn-winter3', title: 'Хүйтэнд бэлэн', text: 'Эрэгтэй, эмэгтэй 10 загвар.' }
    ] },
    shoes: { list: 'shoes', slides: [
      { img: 'bn-shoes2', title: 'Өвлийн гутлын сонголт', text: 'Арьсан, түрийтэй загварууд.' },
      { img: 'bn-shoes3', title: 'Алхам бүрт дулаан', text: 'Өдөр тутамд өмсөх бат бөх гутал.' },
      { img: 'bn-shoes1', title: 'Хослуулахад амар', text: 'Жинс, пальто хоёуланд зохино.' }
    ] },
    women: { list: 'women', slides: [
      { img: 'bn-women1', title: 'Эмэгтэй хувцасны сонголт', text: 'Даашинз, цамц, юбка.' },
      { img: 'bn-women2', title: 'Хөнгөн, цэвэрхэн', text: 'Өдөр тутмын энгийн загвар.' },
      { img: 'bn-women3', title: 'Өнгөлөг улирал', text: 'Хавар, зуны шинэ өнгө.' }
    ] },
    men: { list: 'men', slides: [
      { img: 'bn-men1', title: 'Эрэгтэй хувцасны сонголт', text: 'Футболк, цамц, жинс.' },
      { img: 'bn-men2', title: 'Энгийн ч цэгцтэй', text: 'Ажил, амралт хоёуланд.' },
      { img: 'bn-men3', title: 'Өнгөө сонго', text: 'Суурь хувцасны 10 загвар.' }
    ] }
  };
})();

/* Онцлох сонголтууд: «Бүх бараа»-ын доорх тусдаа хуудсууд (#/c/all?col=<түлхүүр>).
   Нүүрний хэсэг, баннер бүр эдгээрийн нэг рүү орно. Шүүлтүүрт зөвхөн энэ 8 харагдана. */
(function () {
  'use strict';
  var C = window.GO_CURATION, M = window.GO_CATEGORY_MEDIA;
  if (!C || !C.collections) return;
  var K = C.collections;
  K.winter = { n: 'Өвлийн сонголт', d: 'Эрэгтэй, эмэгтэй дулаан гадуур хувцас', ids: C.winterWear.slice() };
  K.wintershoes = { n: 'Өвлийн гутлын сонголт', d: 'Арьсан, түрийтэй, дулаан гутал', ids: C.winterShoes.slice() };
  K.womenpick = { n: 'Эмэгтэй хувцасны сонголт', d: 'Даашинз, цамц, юбка', ids: C.women.slice() };
  K.menpick = { n: 'Эрэгтэй хувцасны сонголт', d: 'Футболк, цамц, жинс', ids: C.men.slice() };
  K.weekly = { n: 'Энэ 7 хоногийн эрэлттэй бараа', d: 'Сүүлийн 7 хоногт хамгийн их авсан бараа', ids: C.weekly.slice() };
  C.featured = ['winter', 'wintershoes', 'womenpick', 'menpick', 'weekly', 'household', 'newyear', 'perfume'];
  if (C.pages && C.pages.all) C.pages.all.collections = C.featured.slice();
  if (M) {
    var map = { winter: 'women', wintershoes: 'demo/bn-shoes2', womenpick: 'women-look', menpick: 'men-look', weekly: 'wardrobe', household: 'interior' };
    Object.keys(map).forEach(function (k) { M.collections[k] = map[k]; });
    M.collectionPhoto = function (cat, key) {
      var o = (this.collectionOverrides[cat] || {})[key], n = o || this.collections[key] || 'interior';
      return n.indexOf('/') > -1 ? n + '.jpg' : 'editorial/' + n + '.jpg';
    };
  }
})();

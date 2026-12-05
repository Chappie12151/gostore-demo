/* Downloaded editorial photography, not screenshots or exact product promises.
   Image provenance is recorded in img/editorial/sources.json. */
(function () {
  'use strict';
  var C = window.GO_CURATION;
  var pages = C.pages;
  C.collections.household = { n: 'Айл бүрт хэрэгтэй', d: 'Гэр ахуй, гал тогоо, тавилга, гэрийн чимэглэл', cats: ['home', 'kitchen', 'furniture', 'decor', 'appliances', 'lighting'] };
  C.collections.audio = { n: 'Дуу хөгжим', d: 'Чихэвчийн сонголт', ids: [8, 'feature'] };
  C.collections.wearables = { n: 'Ухаалаг хэрэгсэл', d: 'Өдөр тутмын жижиг технологи', ids: [13] };
  C.collections.basics = { n: 'Суурь хувцас', d: 'Өдөр бүр өмсөх эвтэйхэн загвар', ids: [46, 53, 54, 56, 58, 60] };
  C.collections.newyear = { n: 'Шинэ жилийн баярын сонголт', d: 'Гэр бүл, дотны хүмүүстээ баярын бэлэг', cats: ['toys', 'decor', 'lighting', 'accessories', 'beauty'] };
  C.collections.perfume = { n: 'Үнэртэй усны сонголт', d: 'Эрэгтэй, эмэгтэй үнэртэн', match: function (p) { return p.t === 'Үнэртэн'; } };
  pages.tech.collections = ['desk', 'phone', 'audio', 'wearables', 'gift'];
  pages.women.collections = ['winter', 'daily', 'sport', 'inner', 'basics'];
  pages.men.collections = ['winter', 'daily', 'sport', 'inner', 'basics'];
  var photo = function (name) { return 'editorial/' + name + '.jpg'; };
  var themes = {
    tech: ['laptop', 'phone', 'headphones'],
    women: ['women', 'wardrobe', 'women-look'],
    men: ['men', 'wardrobe', 'men-look'],
    all: ['workspace', 'women', 'interior']
  };
  Object.keys(themes).forEach(function (key) {
    var p = pages[key];
    if (!p) return;
    if (!p.slides || !p.slides.length) p.slides = [
      { title: 'Өдөр бүрийн шинэ сонголт', text: 'Өөрт хэрэгтэй бүхнээ нэг дороос.', go: {}, cta: 'Бараа үзэх' },
      { title: 'Өөрийн хэв маягийг ол', text: 'Өдөр тутмын хувцас, дагалдах хэрэгсэл.', go: {}, cta: 'Сонголт үзэх' },
      { title: 'Гэртээ тав тух нэм', text: 'Гэр ахуйн хэрэгцээт сонголтууд.', go: {}, cta: 'Бараа үзэх' }
    ];
    p.slides.forEach(function (slide, i) {
      slide.image = photo(themes[key][i % themes[key].length]);
      slide.imageAlt = key === 'tech' ? ['Ажлын ширээн дээрх зөөврийн компьютер', 'Утасны загварын зураг', 'Чихэвчийн загварын зураг'][i % 3]
        : key === 'women' ? 'Эмэгтэй хувцасны цуглуулгын зураг'
        : key === 'men' ? 'Эрэгтэй хувцасны цуглуулгын зураг' : 'GoStore цуглуулгын зураг';
      slide.position = key === 'men' ? '68% 35%' : key === 'women' ? '70% 40%' : '65% 55%';
    });
  });
  window.GO_CATEGORY_MEDIA = {
    collections: { winter: 'wardrobe', daily: 'women', sport: 'men', inner: 'wardrobe', desk: 'workspace', phone: 'phone', gift: 'watch', shoes: 'wardrobe', audio: 'headphones', wearables: 'watch', basics: 'wardrobe', newyear: 'newyear', perfume: 'perfume' },
    collectionOverrides: { men: { daily: 'men' }, tech: { gift: 'headphones' } },
    subPhoto: function (cat, name) {
      if (cat !== 'tech') return '';
      if (/Чихэвч/.test(name)) return photo('headphones');
      if (/Утас/.test(name)) return photo('phone');
      if (/бугуйвч|цаг/i.test(name)) return photo('watch');
      if (/Хулгана|Компьютер/.test(name)) return photo('workspace');
      return '';
    },
    collectionPhoto: function (cat, key) {
      var overrides = this.collectionOverrides[cat] || {};
      return photo(overrides[key] || this.collections[key] || (themes[cat] || ['interior'])[0]);
    }
  };
})();

/* Барааны хуудасны жишээ өгөгдөл: олон зураг, өнгө / хэмжээ / загварын хувилбар.
   Бодит нийлүүлэгчийн өгөгдөл биш. Хэлбэр нь хуучин gostore.mn-ийн supplier-product хариутай ойролцоо
   (variants: [{id, label, mnt, stock, img}]) тул дараа нь бодит эх үүсвэрээр сольж болно.
   Нэмэлт зураг нь ижил төрлийн бусад барааны зураг. store.js-ийн дараа ачаална. */
(function () {
  'use strict';
  var S = window.GoStore;
  if (!S) return;
  var CACHE = {};
  var COLORS = ['Хар', 'Цагаан', 'Саарал', 'Хөх', 'Шаргал', 'Улаан'];
  var SHOE_COLORS = ['Хар', 'Хүрэн', 'Цагаан', 'Саарал'];
  var STYLES = ['Сонгодог', 'Гялгар', 'Матт', 'Том', 'Дунд', 'Жижиг', 'Багц 2ш', 'Багц 3ш', 'Шинэ загвар', 'Бэлгийн хайрцагтай', 'Цайвар', 'Бараан', 'Хээтэй', 'Энгийн', 'Зузаан', 'Нимгэн', 'Дээд зэрэглэл', 'Хямд сонголт'];
  var COUNTS = [4, 6, 8, 12, 18, 35];

  function siblings(p) {
    var same = [], cat = [], seen = {};
    seen[p.img] = true;
    S.products.forEach(function (x) {
      if (x.hidden || x.id === p.id || x.c !== p.c || seen[x.img]) return;
      seen[x.img] = true;
      (p.t && x.t === p.t ? same : cat).push(x);
    });
    return same.concat(cat);
  }
  function detail(p) {
    if (CACHE[p.id]) return CACHE[p.id];
    var imgs = [{ src: p.img, alt: p.n }];
    siblings(p).slice(0, 7).forEach(function (x, i) { imgs.push({ src: x.img, alt: p.n + ' · ' + (i + 2) }); });
    var pic = function (i) { return imgs[i % imgs.length].src; };
    var dims, variants = [], id = p.id;
    var stockOf = function (i) { var s = (id * 7 + i * 13) % 23; return i === 0 ? 24 : s < 2 ? 0 : s * 4; };
    if (p.c === 'men' || p.c === 'women' || p.c === 'kids' || p.c === 'shoes' || p.c === 'women-shoes') {
      var shoe = p.c === 'shoes' || p.c === 'women-shoes';
      var colors = (shoe ? SHOE_COLORS : COLORS).slice(0, shoe ? 2 + id % 3 : 3 + id % 3);
      var sizes = shoe ? (p.c === 'shoes' ? ['39', '40', '41', '42', '43', '44'] : ['35', '36', '37', '38', '39', '40']) : p.c === 'kids' ? ['90', '100', '110', '120', '130'] : ['S', 'M', 'L', 'XL', '2XL'];
      dims = [
        { name: 'Өнгө', values: colors.map(function (v, i) { return { v: v, img: pic(i) }; }) },
        { name: shoe ? 'Размер' : 'Хэмжээ', values: sizes.map(function (v) { return { v: v }; }) }
      ];
      colors.forEach(function (c, ci) {
        sizes.forEach(function (z, zi) {
          var i = ci * sizes.length + zi;
          variants.push({ id: 'v' + i, opts: [c, z], label: c + ' / ' + z, mnt: p.mnt, stock: stockOf(i), img: pic(ci) });
        });
      });
    } else {
      var n = COUNTS[id % COUNTS.length], vals = [];
      for (var i = 0; i < n; i++) {
        var name = i < STYLES.length ? STYLES[i] : STYLES[i % STYLES.length] + ' ' + (Math.floor(i / STYLES.length) + 1);
        var mnt = i === 0 ? p.mnt : Math.max(100, Math.round(p.mnt * (1 + (((i * 37 + id) % 5) - 1) * 0.05) / 100) * 100);
        vals.push({ v: name, img: pic(i) });
        variants.push({ id: 'v' + i, opts: [name], label: name, mnt: mnt, stock: stockOf(i), img: pic(i) });
      }
      dims = [{ name: 'Загвар', values: vals }];
    }
    p.images = imgs;                                   // S.images(p) одоо бүх зургийг буцаана
    return (CACHE[p.id] = { images: imgs, dims: dims, variants: variants, from: 'Хятад, Гуанжоу', ship: '48 цагийн дотор илгээнэ' });
  }
  S.detail = detail;
})();

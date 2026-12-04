/* Каргоны тооцооны шалгалт. cargo-test.html-ийг browser-т нээхэд ажиллана (build хэрэгсэл шаардахгүй).
   Хэрэглэгчийн өгсөн жишээ, хил заагийн утгуудыг шалгана. */
(function (g) {
  'use strict';
  var C = g.GoCargo, calc = C.calculate, results = [];
  function eq(name, got, want) {
    var ok = typeof want === 'number' && typeof got === 'number' ? Math.abs(got - want) < 1e-9 : got === want;
    results.push({ name: name, ok: ok, got: got, want: want });
  }

  /* Жижиг илгээмж: эхэлсэн 0.5 кг тутам 1 000 ₮ */
  [[0.3, 1000], [0.5, 1000], [0.8, 2000], [1, 2000], [1.2, 3000], [2.2, 5000], [0.01, 1000], [69.9, 140000]].forEach(function (x) {
    var r = calc({ weightKg: x[0] });
    eq(x[0] + ' кг → ' + x[1] + ' ₮', r.mnt, x[1]);
    eq(x[0] + ' кг: жижиг', r.type, 'small');
  });
  eq('эзлэхүүнгүй жижиг: ойролцоо', calc({ weightKg: 1 }).provisional, true);
  eq('эзлэхүүнтэй жижиг: ойролцоо биш', calc({ weightKg: 1, volumeM3: 0.2 }).provisional, false);
  eq('бутархайн алдаа: 1.5 кг = 3 алхам', calc({ weightKg: 1.5 }).steps, 3);
  eq('бутархайн алдаа: 0.7+0.1+0.2 → 1.0 кг = 2 алхам', calc({ weightKg: 0.7 + 0.1 + 0.2 }).steps, 2);

  /* Том ачааны жишээ: 100 кг, 0.5 м³ */
  var big = calc({ weightKg: 100, volumeM3: 0.5, cnyRate: 500 });
  eq('100 кг/0.5 м³: том', big.type, 'large');
  eq('100 кг/0.5 м³: жингээр 130 ¥', big.byWeightCny, 130);
  eq('100 кг/0.5 м³: эзлэхүүнээр 195 ¥', big.byVolumeCny, 195);
  eq('100 кг/0.5 м³: төлбөр 195 ¥', big.cny, 195);
  eq('100 кг/0.5 м³: үндэслэл эзлэхүүн', big.basis, 'volume');
  eq('100 кг/0.5 м³ × ханш 500 = 97 500 ₮', big.mnt, 97500);
  var heavy = calc({ weightKg: 2000, volumeM3: 2, cnyRate: 500 });
  eq('2 т/2 м³: жингээр 2 600 ¥ их', heavy.cny, 2600);
  eq('2 т/2 м³: үндэслэл жин', heavy.basis, 'weight');

  /* Хил зааг */
  eq('69.9 кг, 1 м³ → жижиг', calc({ weightKg: 69.9, volumeM3: 1 }).type, 'small');
  eq('69.9 кг, 1 м³ → 140 000 ₮', calc({ weightKg: 69.9, volumeM3: 1 }).mnt, 140000);
  eq('70 кг, 0.1 м³ → том', calc({ weightKg: 70, volumeM3: 0.1 }).type, 'large');
  eq('70 кг, 0.1 м³ → 91 ¥ (жингээр)', calc({ weightKg: 70, volumeM3: 0.1 }).cny, 91);
  eq('1 кг, 1.01 м³ → том', calc({ weightKg: 1, volumeM3: 1.01 }).type, 'large');
  eq('1 кг, 1.01 м³ → 393.9 ¥', calc({ weightKg: 1, volumeM3: 1.01 }).cny, 393.9);
  eq('1 кг, 1 м³ → жижиг', calc({ weightKg: 1, volumeM3: 1 }).type, 'small');

  /* Дутуу мэдээлэл */
  var nv = calc({ weightKg: 80 });
  eq('том, эзлэхүүн хоосон → needsVolume', nv.needsVolume, true);
  eq('том, эзлэхүүн хоосон → эцсийн ₮ байхгүй', nv.mnt, null);
  eq('том, эзлэхүүн хоосон → эцсийн ¥ байхгүй', nv.cny, null);
  eq('том, эзлэхүүн хоосон → жингийн тооцоо 104 ¥', nv.byWeightCny, 104);
  eq('том, эзлэхүүн "" → needsVolume', calc({ weightKg: 80, volumeM3: '' }).needsVolume, true);
  var nr = calc({ weightKg: 100, volumeM3: 0.5 });
  eq('ханш хоосон → ¥ байна', nr.cny, 195);
  eq('ханш хоосон → ₮ зохиохгүй', nr.mnt, null);
  eq('ханш "" → ₮ зохиохгүй', calc({ weightKg: 100, volumeM3: 0.5, cnyRate: '' }).mnt, null);

  /* Буруу утга */
  ['', null, undefined, 0, -1, NaN, Infinity, 'abc'].forEach(function (w) { eq('жин ' + String(w) + ' → алдаа', !!calc({ weightKg: w }).error, true); });
  [0, -2, NaN, Infinity, 'x'].forEach(function (v) { eq('эзлэхүүн ' + String(v) + ' → алдаа', !!calc({ weightKg: 1, volumeM3: v }).error, true); });
  [0, -5, NaN, Infinity].forEach(function (r) { eq('ханш ' + String(r) + ' → алдаа', !!calc({ weightKg: 100, volumeM3: 2, cnyRate: r }).error, true); });

  /* Хэмжээс → м³ */
  eq('50×40×30 см = 0.06 м³', C.volumeFromDims({ length: 50, width: 40, height: 30, unit: 'cm' }).volumeM3, 0.06);
  eq('1.2×1×1 м = 1.2 м³', C.volumeFromDims({ length: 1.2, width: 1, height: 1, unit: 'm' }).volumeM3, 1.2);
  eq('100×100×100 см = 1 м³ → жижиг', calc({ weightKg: 5, volumeM3: C.volumeFromDims({ length: 100, width: 100, height: 100, unit: 'cm' }).volumeM3 }).type, 'small');
  eq('хэмжээс бүгд хоосон → null', C.volumeFromDims({ length: '', width: '', height: '', unit: 'cm' }).volumeM3, null);
  eq('хэмжээс дутуу → алдаа', !!C.volumeFromDims({ length: 10, width: '', height: 5, unit: 'cm' }).error, true);
  eq('хэмжээс 0 → алдаа', !!C.volumeFromDims({ length: 10, width: 0, height: 5, unit: 'cm' }).error, true);

  /* Оролтын задлалт */
  eq('parseNum "2,5" = 2.5', C.parseNum('2,5'), 2.5);
  eq('parseNum "" = null', C.parseNum(''), null);
  eq('parseNum "abc" = NaN', isNaN(C.parseNum('abc')), true);
  eq('parseNum "-3" = NaN', isNaN(C.parseNum('-3')), true);
  eq('тариф өөрчлөгдөхгүй (frozen)', Object.isFrozen(C.TARIFF), true);

  /* Дэлгүүрийн давхарга (store.js) мөн адил дүрмийг хэрэглэж байгааг шалгана */
  if (g.GoStore) {
    eq('store.cargo(0.8) = 2 000 ₮', g.GoStore.cargo(0.8).mnt, 2000);
    eq('store.cargo(2.2) = 5 000 ₮', g.GoStore.cargo(2.2).mnt, 5000);
    eq('store.cargo(80) → эцсийн дүнгүй', g.GoStore.cargo(80).mnt, null);
  }

  var failed = results.filter(function (r) { return !r.ok; });
  g.CARGO_TEST = { total: results.length, failed: failed, results: results };
  if (g.document) {
    var out = g.document.getElementById('out');
    if (out) out.textContent = (failed.length ? 'FAIL ' + failed.length + ' / ' : 'PASS ') + results.length + '\n' +
      results.map(function (r) { return (r.ok ? 'ok   ' : 'FAIL ') + r.name + (r.ok ? '' : '  (гарсан: ' + r.got + ', хүлээсэн: ' + r.want + ')'); }).join('\n');
  }
})(typeof window !== 'undefined' ? window : globalThis);

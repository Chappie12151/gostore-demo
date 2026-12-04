/* GoStore · Dark. Каргоны тариф ба тооцооны НЭГ эх сурвалж.
   Нүүрний тооцоолуур, «Карго үйлчилгээ» хуудас, барааны хуудас, сагс бүгд үүнийг хэрэглэнэ.
   Тариф өөрчлөгдвөл зөвхөн CARGO_TARIFF-ийг засна. DOM-оос хамааралгүй.

   Хамрах хүрээ: GoStore-ийн Эрээн агуулахаас Монгол дахь хүлээн авах агуулах хүртэл.
   Жижиг илгээмж: жин 70 кг-аас бага БӨГӨӨД эзлэхүүн 1 м³ хүртэл (1 м³ багтана) → эхэлсэн 0.5 кг тутамд 1 000 ₮.
   Том ачаа: жин 70 кг ба түүнээс дээш ЭСВЭЛ эзлэхүүн 1 м³-ээс их → 390 ¥/м³ ба 1 300 ¥/тонн-ын аль их нь.
   Мөнгөн дүнг тооцооны дундуур тоймлохгүй; тоймлолт зөвхөн дэлгэцэнд харуулахад. */
(function (g) {
  'use strict';
  var CARGO_TARIFF = Object.freeze({
    smallLimitKg: 70,     // энэ болон түүнээс дээш жин → том ачаа
    smallLimitM3: 1,      // үүнээс ИХ эзлэхүүн → том ачаа
    stepKg: 0.5,
    stepMnt: 1000,
    perM3Cny: 390,
    perTonneCny: 1300
  });

  var blank = function (v) { return v === '' || v === null || v === undefined; };

  /* Хэрэглэгчийн бичсэн утга → тоо. Хоосон бол null, тоо биш бол NaN. Таслалыг цэг гэж уншина. */
  function parseNum(v) {
    if (typeof v === 'number') return v;
    var s = String(blank(v) ? '' : v).trim().replace(/\s+/g, '').replace(',', '.');
    if (s === '') return null;
    return /^\d+(\.\d*)?$|^\.\d+$/.test(s) ? parseFloat(s) : NaN;
  }

  /* weightKg заавал; volumeM3, cnyRate хоосон байж болно (null / '' / undefined). */
  function calculateCargo(o) {
    o = o || {};
    var T = CARGO_TARIFF;
    if (blank(o.weightKg)) return { error: 'Жингээ оруулна уу.', field: 'weight' };
    var w = Number(o.weightKg);
    if (!isFinite(w) || w <= 0) return { error: 'Жин 0-ээс их тоо байх ёстой.', field: 'weight' };
    var hasVolume = !blank(o.volumeM3), v = hasVolume ? Number(o.volumeM3) : null;
    if (hasVolume && (!isFinite(v) || v <= 0)) return { error: 'Эзлэхүүн 0-ээс их тоо байх ёстой. Мэдэхгүй бол хоосон орхино уу.', field: 'volume' };
    var hasRate = !blank(o.cnyRate), rate = hasRate ? Number(o.cnyRate) : null;
    if (hasRate && (!isFinite(rate) || rate <= 0)) return { error: 'Ханш 0-ээс их тоо байх ёстой. Мэдэхгүй бол хоосон орхино уу.', field: 'rate' };

    var large = w >= T.smallLimitKg || (hasVolume && v > T.smallLimitM3);
    if (!large) {
      var steps = Math.max(1, Math.ceil(Number((w / T.stepKg).toFixed(10))));
      return {
        type: 'small', weightKg: w, volumeM3: v, steps: steps, mnt: steps * T.stepMnt,
        provisional: !hasVolume,
        note: hasVolume ? '' : 'Эзлэхүүн ' + T.smallLimitM3 + ' м³ хүртэл гэж үзсэн ойролцоо тооцоо.'
      };
    }
    var byWeightCny = (w / 1000) * T.perTonneCny;
    if (!hasVolume) {
      /* Том ачаа, эзлэхүүн мэдэгдээгүй: эцсийн дүн гаргахгүй. Жингийн тооцоо нь зөвхөн доод хязгаар. */
      return {
        type: 'large', weightKg: w, volumeM3: null, needsVolume: true, byWeightCny: byWeightCny, cny: null, mnt: null,
        byWeightMnt: hasRate ? byWeightCny * rate : null, rate: rate,
        note: 'Том ачааны эцсийн тооцоонд эзлэхүүн шаардлагатай.'
      };
    }
    var byVolumeCny = v * T.perM3Cny, cny = Math.max(byWeightCny, byVolumeCny);
    return {
      type: 'large', weightKg: w, volumeM3: v, byWeightCny: byWeightCny, byVolumeCny: byVolumeCny, cny: cny,
      basis: byVolumeCny >= byWeightCny ? 'volume' : 'weight',
      rate: rate, mnt: hasRate ? cny * rate : null
    };
  }

  /* Урт × өргөн × өндөр → м³. unit: 'cm' эсвэл 'm'. Бүгд хоосон бол null; дутуу/буруу бол error. */
  function volumeFromDims(o) {
    o = o || {};
    var vals = [o.length, o.width, o.height];
    if (vals.every(blank)) return { volumeM3: null };
    if (vals.some(blank)) return { error: 'Урт, өргөн, өндрийг гурвууланг нь оруулна уу.' };
    var n = vals.map(Number);
    if (n.some(function (x) { return !isFinite(x) || x <= 0; })) return { error: 'Хэмжээс бүр 0-ээс их тоо байх ёстой.' };
    var k = o.unit === 'cm' ? 0.01 : 1;
    return { volumeM3: (n[0] * k) * (n[1] * k) * (n[2] * k) };
  }

  g.GoCargo = { TARIFF: CARGO_TARIFF, calculate: calculateCargo, volumeFromDims: volumeFromDims, parseNum: parseNum };
})(typeof window !== 'undefined' ? window : globalThis);

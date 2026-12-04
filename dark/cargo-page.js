/* GoStore · Dark. «Карго үйлчилгээ» хуудас (#/cargo) ба тээврийн үнийн тооцоолуурын UI.
   Тооцооны дүрэм энд БАЙХГҮЙ: бүгд cargo.js (GoCargo)-оос. Тооцоолуур нь нүүр болон энэ хуудсанд ижил component. */
(function () {
  'use strict';
  var S = window.GoStore, U = window.GoUI, K = window.GoCargo, T = K.TARIFF;
  var $ = U.$, $$ = U.$$, esc = U.esc;
  var el = $('#cargopage'), built = false;

  /* ---------- Агуулга (тохиргоо) ---------- */
  /* Хаяг, утас, цаг: repo-ийн source/src/app.js дэх GoStore-ийн мэдээлэл. Координат repo-д байхгүй тул mapUrl хоосон.
     mapUrl-д баталгаатай байршлын холбоос оруулбал «Газрын зураг нээх» товч гарна. */
  var HOURS = 'Өдөр бүр 09:00–18:00', PHONE = '86079077', EMAIL = 'shop@gostore.mn';
  var LOCATIONS = [
    { kind: 'Эрээн дэх агуулах · БНХАУ', name: 'Эрээн агуулах', note: 'Өөрийн захиалсан илгээмжээ хүлээн авхуулах агуулах. Хаягийг карго ID-тай хамт GoStore-оос авна.', address: '', phone: '', mapUrl: '' },
    { kind: 'Монгол дахь хүлээн авах агуулах', name: 'Улаанбаатар агуулах', address: 'Сүхбаатар дүүрэг, 3-р хороо, 5-р хороолол, 14б байр, 4 тоот', phone: '86079077', mapUrl: '' },
    { kind: 'Салбар', name: 'Замын-Үүд салбар', address: '1-р баг, Захиргааны замын эсрэг талд, 117-р байр', phone: '91117189', mapUrl: '' },
    { kind: 'Салбар', name: 'Сайншанд салбар', address: 'Цахилгаан түгээхийн баруун талд, Билэг дугуй сервис', phone: '88563280', mapUrl: '' }
  ];
  /* Зааврын видео бэлэн болоход URL-ийг энд оруулна (mp4 эсвэл embed холбоос). */
  var VIDEO = { title: 'Карго ID болон агуулахын хаяг ашиглах заавар', url: '' };
  var SMALL_EXAMPLES = [0.3, 0.5, 0.8, 1, 1.2, 2.2];

  /* ---------- Харуулах хэлбэр (тоймлолт зөвхөн энд) ---------- */
  var num = function (n, d) { return Number(n.toFixed(d == null ? 2 : d)).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }).replace(/,/g, ' '); };
  var cny = function (n) { return num(n, 2) + ' ¥'; };
  var tel = function (p) { return p.replace(/(\d{4})(\d{4})/, '$1 $2'); };

  /* ---------- Тооцоолуур (нүүр болон карго хуудсанд mount хийнэ) ---------- */
  function calcHtml(id) {
    var f = function (name, label, ph, hint) {
      return '<label class="cf" for="' + id + '-' + name + '"><span>' + label + (hint ? ' <small>' + hint + '</small>' : '') + '</span><input id="' + id + '-' + name + '" name="' + name + '" type="text" inputmode="decimal" autocomplete="off" placeholder="' + ph + '" aria-describedby="' + id + '-out"></label>';
    };
    return '<form class="cform" novalidate data-calc="' + id + '">' +
      f('w', 'Жин (кг)', 'жишээ: 2.5') +
      '<fieldset class="cf-mode"><legend>Эзлэхүүн <small>заавал биш</small></legend><div class="seg" role="radiogroup" aria-label="Эзлэхүүн оруулах арга">' +
      '<label><input type="radio" name="mode" value="m3" checked><span>Шууд м³</span></label><label><input type="radio" name="mode" value="dims"><span>Хэмжээсээр</span></label></div>' +
      '<div class="cf-m3">' + f('v', 'Эзлэхүүн (м³)', 'жишээ: 0.2') + '</div>' +
      '<div class="cf-dims" hidden><div class="cf-row3">' + f('l', 'Урт', '0') + f('b', 'Өргөн', '0') + f('h', 'Өндөр', '0') + '</div>' +
      '<label class="cf cf-unit" for="' + id + '-unit"><span>Нэгж</span><select id="' + id + '-unit" name="unit"><option value="cm">см</option><option value="m">м</option></select></label>' +
      '<p class="cf-vol" data-vol aria-live="polite">Урт × өргөн × өндөр</p></div></fieldset>' +
      f('rate', 'Тооцоонд ашиглах юанийн ханш (₮)', 'жишээ: 1 ¥ = ? ₮', 'том ачаанд') +
      '<button class="btn btn-main" type="submit">Тооцоолох</button></form>' +
      '<div class="cout" id="' + id + '-out" role="status" aria-live="polite"><p class="cout-hint">Жингээ оруулаад «Тооцоолох» дарна уу.</p></div>' +
      '<p class="cnote">Эцсийн төлбөрийг агуулахад хэмжсэн бодит жин, эзлэхүүнээр бодно. Хятад дэлгүүрээс Эрээн агуулах хүртэлх хүргэлт болон Монгол дахь хот доторх хүргэлт энэ тарифт ороогүй.</p>';
  }
  function dimsVolume(form) {
    var g = function (n) { return K.parseNum(form.elements[n].value); };
    return K.volumeFromDims({ length: g('l'), width: g('b'), height: g('h'), unit: form.elements.unit.value });
  }
  function resultHtml(r) {
    if (r.type === 'small') {
      return '<p class="cout-sum">≈ ' + S.fmt(r.mnt) + '</p><dl class="cout-rows"><div><dt>Төрөл</dt><dd>Жижиг илгээмж</dd></div>' +
        '<div><dt>Тооцоо</dt><dd>' + r.steps + ' × ' + T.stepKg + ' кг × ' + S.fmt(T.stepMnt) + '</dd></div>' +
        (r.volumeM3 != null ? '<div><dt>Эзлэхүүн</dt><dd>' + num(r.volumeM3, 4) + ' м³</dd></div>' : '') + '</dl>' +
        (r.note ? '<p class="cout-warn">' + esc(r.note) + '</p>' : '');
    }
    var wLine = '<div><dt>Жингээр</dt><dd>' + num(r.weightKg, 3) + ' кг ÷ 1000 × ' + num(T.perTonneCny, 0) + ' = ' + cny(r.byWeightCny) + '</dd></div>';
    if (r.needsVolume) {
      return '<p class="cout-sum cout-open">Эцсийн дүн гараагүй</p><dl class="cout-rows"><div><dt>Төрөл</dt><dd>Том ачаа (' + T.smallLimitKg + ' кг ба түүнээс дээш)</dd></div>' + wLine +
        (r.byWeightMnt != null ? '<div><dt>Жингээр, төгрөгөөр</dt><dd>' + cny(r.byWeightCny) + ' × ' + num(r.rate, 2) + ' ≈ ' + S.fmt(r.byWeightMnt) + '</dd></div>' : '') + '</dl>' +
        '<p class="cout-warn">' + esc(r.note) + ' Жингээр бодсон дүн нь эцсийн төлбөр биш: эзлэхүүнээр бодсон дүн их гарвал түүгээр тооцно. Эзлэхүүнээ оруулна уу.</p>';
    }
    return '<p class="cout-sum">' + (r.mnt != null ? '≈ ' + S.fmt(r.mnt) : cny(r.cny)) + '</p><dl class="cout-rows"><div><dt>Төрөл</dt><dd>Том ачаа</dd></div>' + wLine +
      '<div><dt>Эзлэхүүнээр</dt><dd>' + num(r.volumeM3, 4) + ' м³ × ' + T.perM3Cny + ' = ' + cny(r.byVolumeCny) + '</dd></div>' +
      '<div><dt>Тээврийн төлбөр</dt><dd><b>' + cny(r.cny) + '</b> (' + (r.basis === 'volume' ? 'эзлэхүүнээр' : 'жингээр') + ' их гарсан)</dd></div>' +
      (r.mnt != null ? '<div><dt>Төгрөгөөр</dt><dd>' + cny(r.cny) + ' × ' + num(r.rate, 2) + ' ≈ <b>' + S.fmt(r.mnt) + '</b></dd></div>' : '') + '</dl>' +
      (r.mnt == null ? '<p class="cout-warn">Төгрөгийн дүнг харахын тулд тооцоонд ашиглах юанийн ханшаа оруулна уу. Ханшийг энэ хуудас автоматаар татдаггүй.</p>' : '<p class="cout-warn">Ханш нь таны оруулсан утга. Бодит төлбөрт тухайн үеийн ханшийг хэрэглэнэ.</p>');
  }
  function mount(box, id) {
    if (!box) return;
    box.innerHTML = calcHtml(id);
    var form = $('form', box), out = $('#' + id + '-out', box);
    var fields = { weight: 'w', volume: 'v', rate: 'rate' };
    function mode() { return form.elements.mode.value; }
    function paintMode() {
      var d = mode() === 'dims';
      $('.cf-m3', form).hidden = d; $('.cf-dims', form).hidden = !d;
      paintVol();
    }
    function paintVol() {
      var r = dimsVolume(form), p = $('[data-vol]', form);
      p.textContent = r.error ? 'Урт × өргөн × өндөр' : r.volumeM3 == null ? 'Урт × өргөн × өндөр' : 'Эзлэхүүн = ' + num(r.volumeM3, 4) + ' м³';
    }
    form.addEventListener('change', function (e) { if (e.target.name === 'mode') paintMode(); else if (e.target.name === 'unit') paintVol(); });
    form.addEventListener('input', function (e) { if (/^(l|b|h)$/.test(e.target.name)) paintVol(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      $$('[aria-invalid]', form).forEach(function (i) { i.removeAttribute('aria-invalid'); });
      function fail(msg, name) {
        out.innerHTML = '<p class="cout-err">' + esc(msg) + '</p>';
        var i = name && form.elements[name]; if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); }
      }
      var w = K.parseNum(form.elements.w.value), rate = K.parseNum(form.elements.rate.value), v = null;
      if (w !== null && isNaN(w)) return fail('Жинг тоогоор оруулна уу, жишээ нь 2.5.', 'w');
      if (rate !== null && isNaN(rate)) return fail('Ханшийг тоогоор оруулна уу, эсвэл хоосон орхино уу.', 'rate');
      /* Зөвхөн сонгосон горимын утгыг хэрэглэнэ: хоёр горимын утга зөрчилдөхгүй */
      if (mode() === 'dims') {
        var dv = dimsVolume(form);
        if (dv.error) return fail(dv.error, ['l', 'b', 'h'].filter(function (n) { var x = K.parseNum(form.elements[n].value); return x === null || isNaN(x) || x <= 0; })[0]);
        v = dv.volumeM3;
      } else {
        v = K.parseNum(form.elements.v.value);
        if (v !== null && isNaN(v)) return fail('Эзлэхүүнийг тоогоор оруулна уу, эсвэл хоосон орхино уу.', 'v');
      }
      var r = K.calculate({ weightKg: w, volumeM3: v, cnyRate: rate });
      if (r.error) return fail(r.error, r.field === 'volume' ? (mode() === 'dims' ? 'l' : 'v') : fields[r.field]);
      out.innerHTML = resultHtml(r);
    });
    paintMode();
  }

  /* ---------- Хуудас ---------- */
  function locHtml(l) {
    return '<li class="loc"><span class="loc-kind">' + esc(l.kind) + '</span><b>' + esc(l.name) + '</b>' +
      (l.note ? '<p>' + esc(l.note) + '</p>' : '') +
      (l.address ? '<p class="loc-addr">' + esc(l.address) + '</p>' : '') +
      '<div class="loc-act">' +
      (l.address ? '<button class="btn btn-line" type="button" data-copy="' + esc(l.name + ': ' + l.address) + '">Хаяг хуулах</button>' : '') +
      (l.phone ? '<a class="btn btn-line" href="tel:' + esc(l.phone) + '">' + tel(l.phone) + '</a>' : '') +
      (l.mapUrl ? '<a class="btn btn-line" href="' + esc(l.mapUrl) + '" target="_blank" rel="noopener">Газрын зураг нээх</a>' : '') + '</div>' +
      (l.mapUrl ? '' : '<span class="loc-map">Байршлын мэдээлэл нэмэгдэнэ</span>') + '</li>';
  }
  /* videoUrl өгөгдвөл тоглуулагч, үгүй бол цэгцтэй хоосон байрлал (хуурамч тоглуулах товчгүй) */
  function videoHtml(v) {
    if (v.url) {
      var file = /\.(mp4|webm)(\?|$)/i.test(v.url);
      return '<div class="vid">' + (file ? '<video controls preload="metadata" src="' + esc(v.url) + '"></video>' : '<iframe src="' + esc(v.url) + '" title="' + esc(v.title) + '" loading="lazy" allowfullscreen></iframe>') + '</div>';
    }
    return '<div class="vid vid-empty"><b>' + esc(v.title) + '</b><span>Видео удахгүй нэмэгдэнэ</span></div>';
  }
  function build() {
    var ex = SMALL_EXAMPLES.map(function (w) { return '<tr><td>' + w + ' кг</td><td>' + K.calculate({ weightKg: w }).steps + ' × ' + T.stepKg + ' кг</td><td>' + S.fmt(K.calculate({ weightKg: w }).mnt) + '</td></tr>'; }).join('');
    var big = K.calculate({ weightKg: 100, volumeM3: 0.5 });
    var edges = [[69.9, 1], [70, 0.1], [1, 1.01]].map(function (x) {
      var r = K.calculate({ weightKg: x[0], volumeM3: x[1] });
      return '<tr><td>' + x[0] + ' кг, ' + x[1] + ' м³</td><td>' + (r.type === 'small' ? 'Жижиг илгээмж' : 'Том ачаа') + '</td><td>' + (r.type === 'small' ? S.fmt(r.mnt) : cny(r.cny)) + '</td></tr>';
    }).join('');
    el.setAttribute('aria-labelledby', 'cg-h1');
    el.innerHTML =
      '<div class="cg-hero"><div class="wrap cg-hero-in"><div class="cg-hero-copy"><span class="eyebrow">Карго үйлчилгээ</span>' +
      '<h1 id="cg-h1">Өөрөө захиалаад, манай каргогоор татуул.</h1>' +
      '<p>GoStore-оос бараа авах шаардлагагүй. Өөрийн сонгосон дэлгүүрээс захиалаад, илгээмжээ манай Эрээн дэх агуулахад хүлээн авхуулж, Монгол руу тээвэрлүүлээрэй.</p>' +
      '<p class="cg-hero-note">Хүргэлт хийх боломжтой дэлгүүрийн захиалгад манай агуулахын хаяг болон өөрийн карго ID-г ашиглана.</p>' +
      '<div class="hero-act"><button class="btn btn-main" type="button" data-to="cg-contact">Карго ID, хаяг авах</button><button class="btn btn-ghost" type="button" data-to="cg-calc">Тээврийн үнэ тооцоолох</button></div></div>' +
      '<figure class="cg-hero-art"><img src="img/pack.webp" alt="GoStore-ийн хайрцаг, уут" width="900" height="600"></figure></div></div>' +
      '<div class="wrap">' +

      '<section class="cg-sec" aria-labelledby="cg-how"><h2 id="cg-how">Хэрхэн ашиглах вэ</h2><ol class="cg-steps">' +
      '<li><i>1</i><b>Карго ID болон агуулахын хаягаа авах</b><span>GoStore-той холбогдож өөрийн карго ID, Эрээн агуулахын хаягийг лавлана.</span></li>' +
      '<li><i>2</i><b>Дэлгүүрт хаяг, ID-гаа зөв бичих</b><span>Захиалгын хүргэлтийн мэдээлэлд агуулахын хаяг болон карго ID-гаа зөв, бүрэн бичнэ.</span></li>' +
      '<li><i>3</i><b>Илгээмжийн дугаараа мэдэгдэх</b><span>Дэлгүүрээс өгсөн илгээмжийн (tracking) дугаарыг GoStore-т бүртгүүлнэ.</span></li>' +
      '<li><i>4</i><b>Монголд ирэхэд хүлээн авах</b><span>Ачаа ирэхэд хүлээн авах агуулах, салбараас авч, тээврийн төлбөрөө хэмжсэн жин, эзлэхүүнээр төлнө.</span></li></ol></section>' +

      '<section class="cg-sec" aria-labelledby="cg-loc"><h2 id="cg-loc">Агуулах, хүлээн авах цэгүүд</h2><p class="cg-lead">' + HOURS + '. Очихоосоо өмнө утсаар лавлаарай.</p><ul class="cg-locs">' + LOCATIONS.map(locHtml).join('') + '</ul></section>' +

      '<section class="cg-sec" aria-labelledby="cg-vid"><h2 id="cg-vid">Зааврын видео</h2>' + videoHtml(VIDEO) + '</section>' +

      '<section class="cg-sec" aria-labelledby="cg-tariff"><h2 id="cg-tariff">Тээврийн тариф</h2><p class="cg-lead">Хамрах хүрээ: GoStore-ийн Эрээн агуулахаас Монгол дахь хүлээн авах агуулах хүртэл.</p>' +
      '<div class="cg-table-wrap"><table class="cg-table"><caption class="sr">Тээврийн тариф</caption><thead><tr><th scope="col">Төрөл</th><th scope="col">Нөхцөл</th><th scope="col">Тариф</th></tr></thead><tbody>' +
      '<tr><th scope="row">Жижиг илгээмж</th><td>Жин ' + T.smallLimitKg + ' кг-аас бага, эзлэхүүн ' + T.smallLimitM3 + ' м³ хүртэл (' + T.smallLimitM3 + ' м³ багтана)</td><td>Эхэлсэн ' + T.stepKg + ' кг тутамд ' + S.fmt(T.stepMnt) + '</td></tr>' +
      '<tr><th scope="row">Том ачаа</th><td>Жин ' + T.smallLimitKg + ' кг буюу түүнээс дээш, эсвэл эзлэхүүн ' + T.smallLimitM3 + ' м³-ээс их</td><td>' + T.perM3Cny + ' ¥/м³ ба ' + num(T.perTonneCny, 0) + ' ¥/тонн. Хоёр аргаар бодсон дүнгийн ихийг авна</td></tr></tbody></table></div>' +
      '<ul class="cg-notes"><li>Эзлэхүүн = урт × өргөн × өндөр, метрээр.</li><li>Том ачааны дүнг тухайн тооцоонд ашиглах юанийн ханшаар төгрөгт хөрвүүлнэ.</li></ul></section>' +

      '<section class="cg-sec" aria-labelledby="cg-calc-t" id="cg-calc"><h2 id="cg-calc-t">Тээврийн үнэ тооцоолох</h2><div class="calc-card" id="cg-calc-box"></div></section>' +

      '<section class="cg-sec" aria-labelledby="cg-ex"><h2 id="cg-ex">Жишээ тооцоо</h2><div class="cg-ex">' +
      '<div class="cg-table-wrap"><table class="cg-table"><caption>Жижиг илгээмж</caption><thead><tr><th scope="col">Жин</th><th scope="col">Тооцох алхам</th><th scope="col">Төлбөр</th></tr></thead><tbody>' + ex + '</tbody></table></div>' +
      '<div><div class="cg-table-wrap"><table class="cg-table"><caption>Том ачаа: 100 кг, 0.5 м³</caption><tbody>' +
      '<tr><th scope="row">Жингээр</th><td>100 ÷ 1000 × ' + num(T.perTonneCny, 0) + ' = ' + cny(big.byWeightCny) + '</td></tr>' +
      '<tr><th scope="row">Эзлэхүүнээр</th><td>0.5 × ' + T.perM3Cny + ' = ' + cny(big.byVolumeCny) + '</td></tr>' +
      '<tr><th scope="row">Тээврийн төлбөр</th><td><b>' + cny(big.cny) + '</b> (их нь)</td></tr>' +
      '<tr><th scope="row">Төгрөгөөр</th><td>' + cny(big.cny) + ' × ашигласан юанийн ханш</td></tr></tbody></table></div>' +
      '<div class="cg-table-wrap"><table class="cg-table"><caption>Хил заагийн жишээ</caption><thead><tr><th scope="col">Ачаа</th><th scope="col">Төрөл</th><th scope="col">Төлбөр</th></tr></thead><tbody>' + edges + '</tbody></table></div></div></div></section>' +

      '<section class="cg-sec cg-help" aria-labelledby="cg-care"><div><h2 id="cg-care">Анхаарах зүйл</h2><ul class="cg-notes">' +
      '<li>Эцсийн тээврийн төлбөрийг агуулахад хэмжсэн бодит жин, эзлэхүүнээр бодно.</li>' +
      '<li>Хятад дэлгүүрээс Эрээн агуулах хүртэлх хүргэлт тусдаа: түүнийг дэлгүүр, худалдагчийн нөхцөлөөр төлнө.</li>' +
      '<li>Монгол дахь хот доторх хүргэлт энэ тарифт ороогүй.</li>' +
      '<li>Карго ID болон агуулахын хаягаа захиалга бүрд зөв, бүрэн бичээрэй.</li></ul>' +
      '<div class="faq"><h2 id="cg-faq">Түгээмэл асуулт</h2>' +
      '<details><summary>GoStore-оос бараа авахгүйгээр карго ашиглаж болох уу?</summary><p>Болно. Өөрөө сонгосон дэлгүүрээсээ захиалаад, хүргэлтийн хаягт манай Эрээн агуулахын хаяг, карго ID-гаа бичнэ.</p></details>' +
      '<details><summary>Карго ID-гаа хаанаас авах вэ?</summary><p>Энэ хуудсанд ID олгох систем холбогдоогүй. GoStore-той утас, и-мэйлээр холбогдож лавлана уу.</p></details>' +
      '<details><summary>Жижиг илгээмж, том ачааг яаж ялгах вэ?</summary><p>Жин ' + T.smallLimitKg + ' кг-аас бага бөгөөд эзлэхүүн ' + T.smallLimitM3 + ' м³ хүртэл бол жижиг илгээмж. Жин ' + T.smallLimitKg + ' кг ба түүнээс дээш эсвэл эзлэхүүн ' + T.smallLimitM3 + ' м³-ээс их бол том ачаа.</p></details>' +
      '<details><summary>Тооцоолуурын дүн эцсийн төлбөр мөн үү?</summary><p>Үгүй. Таны оруулсан жин, эзлэхүүнээр гаргасан тооцоо. Эцсийн төлбөрийг агуулахад хэмжсэн утгаар тогтооно.</p></details></div></div>' +
      '<div class="contact" id="cg-contact" tabindex="-1" aria-labelledby="cg-contact-t"><h2 id="cg-contact-t">Карго ID, хаяг авах</h2>' +
      '<p class="cg-contact-note">Карго ID олгох болон бүртгэлийн систем энэ хуудсанд холбогдоогүй. ID болон Эрээн агуулахын хаягийг GoStore-оос лавлана уу.</p>' +
      '<p><b>Утас</b><a href="tel:' + PHONE + '">' + tel(PHONE) + '</a></p><p><b>И-мэйл</b><a href="mailto:' + EMAIL + '">' + EMAIL + '</a></p><p><b>Цагийн хуваарь</b><span>' + HOURS + '</span></p>' +
      '<a class="btn btn-main" href="tel:' + PHONE + '">' + tel(PHONE) + ' руу залгах</a></div></section></div>';
    mount($('#cg-calc-box'), 'cgc');
    built = true;
  }
  function copy(text, btn) {
    var ok = function () { U.toast('Хаяг хууллаа'); btn.textContent = 'Хууллаа ✓'; setTimeout(function () { btn.textContent = 'Хаяг хуулах'; }, 2000); };
    var fallback = function () {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;left:-999px';
      document.body.appendChild(ta); ta.select();
      var done = false; try { done = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      if (done) ok(); else U.toast('Хуулж чадсангүй. Хаягийг гараар тэмдэглэж хуулна уу.');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
  }
  el.addEventListener('click', function (e) {
    var t = e.target.closest('[data-to],[data-copy]'); if (!t) return;
    if (t.hasAttribute('data-copy')) return copy(t.getAttribute('data-copy'), t);
    var s = document.getElementById(t.getAttribute('data-to'));
    if (s) { s.scrollIntoView({ behavior: U.reduce ? 'auto' : 'smooth', block: 'start' }); if (s.hasAttribute('tabindex')) s.focus({ preventScroll: true }); }
  });

  window.GoCargoPage = {
    show: function () { if (!built) build(); document.title = 'Карго үйлчилгээ · GoStore'; },
    hide: function () {},
    count: function () { return 0; }
  };
  window.GoCargoUI = { mount: mount };
  /* Нүүрний тооцоолуур: ижил component */
  mount($('#home-calc'), 'hc');
})();

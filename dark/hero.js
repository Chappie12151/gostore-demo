/* Home editorial slides reuse the accessible, independent shared slider. */
(function () {
  'use strict';
  var U = window.GoUI, el = document.getElementById('hero-gallery');
  if (!U || !el) return;
  var slides = [
    { image: 'women', alt: 'Өвлийн пальтотой эмэгтэй', label: 'ӨВЛИЙН СОНГОЛТ', title: 'Өвлийн<br>шинэ төрх.', text: 'Дулаахан өдрүүдийг өөрийн хэв маягаар.', href: '#/c/all?col=winter', position: '72% 42%' },
    { image: 'headphones', alt: 'Шар дэвсгэр дээрх чихэвчийн загварын зураг', label: 'ӨДӨР ТУТМЫН ТЕХНОЛОГИ', title: 'Өөрийн хэмнэлээ<br>мэдэр.', text: 'Чихэвч, утас болон ширээний хэрэгслээ сонгоорой.', href: '#/c/tech', position: '70% 50%' },
    { image: 'interior', alt: 'Тав тухтай, гэрэлтэй зочны өрөө', label: 'ГЭРИЙН ТАВ ТУХ', title: 'Гэртээ тав<br>тух нэм.', text: 'Өдөр бүрийн жижиг зүйлс. Танд зориулсан сонголт.', href: '#/c/all?col=household', position: '65% 55%' },
    { image: 'newyear', alt: 'Гэрэлтэй гацуур модыг харж суугаа хүүхэд, ард нь гэр бүл', label: 'ШИНЭ ЖИЛИЙН СОНГОЛТ', title: 'Шинэ жилийн<br>баярын сонголт.', text: 'Гэр бүл, дотны хүмүүстээ баярын бэлэг.', href: '#/c/all?col=newyear', position: '50% 42%' },
    { image: 'perfume', alt: 'Ширээн дээр эгнүүлсэн үнэртэй усны шилнүүд', label: 'ҮНЭРТЭЙ УСНЫ СОНГОЛТ', title: 'Өөрийн үнэрээ<br>ол.', text: 'Эрэгтэй, эмэгтэй үнэртэй усны сонголт.', href: '#/c/all?col=perfume', position: '60% 55%' }
  ];
  U.heroSlides = slides.map(function (s, i) {
    return '<img class="hero-photo" src="img/editorial/' + s.image + '.jpg" alt="' + s.alt + '" width="1600" height="1067" style="object-position:' + s.position + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '>' +
      '<div class="hero-photo-shade" aria-hidden="true"></div><div class="hero-message"><span class="hero-label"><b class="hl-go">Go</b><b class="hl-store">store</b> · ' + s.label + '</span><h2>' + s.title + '</h2><p>' + s.text + '</p>' +
      '<a class="btn btn-main" href="' + s.href + '">Цуглуулга үзэх <span aria-hidden="true">↗</span></a></div>';
  });
  U.makeSlider(el, U.heroSlides, 'GoStore: өвөл, технологи, гэр, шинэ жил, үнэртэй усны цуглуулга', { interval: 3000, slide: true });
})();

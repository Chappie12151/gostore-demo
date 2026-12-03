/* Time-based, damped flight. PNG artwork is not a rigged 3D model. */
(function () {
  'use strict';
  var bot = document.getElementById('bot');
  var slot = document.getElementById('bot-slot');
  if (!bot || !slot) return;
  var body = bot.querySelector('.robot-body');
  var motion = matchMedia('(prefers-reduced-motion: reduce)');
  var x = 0, y = 0, vx = 0, vy = 0, tilt = 0, scale = 1;
  var target = { x: 0, y: 0, scale: 1 }, initialized = false;
  var last = 0, raf = 0, idleTimer, sleeping = false, free = false;
  var activeTime = 0, lastActivity = 0;

  function measure() {
    var r = slot.getBoundingClientRect();
    var w = document.documentElement.clientWidth;
    var h = innerHeight;
    // Fly only where the content has a real outside gutter; mobile stays docked.
    var content = document.querySelector('#grid .wrap') || document.querySelector('.hero-in');
    var edge = content ? content.getBoundingClientRect().right : w;
    var gutter = w - edge;
    free = !motion.matches && w >= 1000 && gutter >= 88 && scrollY > 220;
    target.scale = free ? 1.3 : 1;
    target.x = free ? w - 78 : r.left + (r.width - bot.offsetWidth) / 2;
    target.y = free ? Math.max(110, h * .68 - bot.offsetHeight / 2) : r.top + (r.height - bot.offsetHeight) / 2;
    target.x = Math.max(4, Math.min(w - bot.offsetWidth * target.scale - 4, target.x));
    target.y = Math.max(4, Math.min(h - bot.offsetHeight * target.scale - 12, target.y));
    if (!initialized || motion.matches) {
      x = target.x; y = target.y; vx = vy = 0; scale = target.scale; initialized = true;
    }
    bot.classList.add('ready');
    schedule();
  }

  function sleep() { sleeping = true; bot.classList.add('sleeping'); schedule(); }
  function wake() {
    lastActivity = Date.now();
    if (sleeping) { sleeping = false; bot.classList.remove('sleeping'); }
    clearTimeout(idleTimer); idleTimer = setTimeout(sleep, 18000);
    schedule();
  }
  function schedule() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    var dt = last ? Math.min((now - last) / 1000, .034) : 1 / 60;
    last = now; activeTime += dt;
    if (motion.matches) {
      bot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      body.style.transform = 'none'; return;
    }
    // Substeps keep spring integration stable across 30/60/120 Hz displays.
    var steps = Math.ceil(dt / .008), step = dt / steps;
    for (var i = 0; i < steps; i++) {
      vx += ((target.x - x) * 38 - vx * 12.4) * step;
      vy += ((target.y - y) * 38 - vy * 12.4) * step;
      x += vx * step; y += vy * step;
    }
    var blend = 1 - Math.exp(-5 * dt);
    var lean = sleeping ? -9 : Math.max(-12, Math.min(12, vx * .025 + vy * .009));
    tilt += (lean - tilt) * blend;
    scale += (target.scale - scale) * blend;
    var bob = Math.sin(activeTime * (sleeping ? 1.1 : 1.65)) * (sleeping ? 1 : 2.2);
    var roll = sleeping ? 0 : Math.sin(activeTime * .85) * 1.2;
    bot.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
    body.style.transform = 'translateY(' + bob.toFixed(2) + 'px) rotate(' + (tilt + roll).toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')';
    body.style.setProperty('--thrust', (sleeping ? .35 : .65 + Math.min(.8, Math.hypot(vx, vy) / 450)).toFixed(2));
    schedule();
  }
  addEventListener('scroll', function () { wake(); measure(); }, { passive: true });
  addEventListener('resize', measure, { passive: true });
  // Throttle activity tracking rather than reset a timeout on every pointer event.
  addEventListener('pointermove', function () { if (sleeping || Date.now() - lastActivity > 1000) wake(); }, { passive: true });
  addEventListener('pointerdown', wake, { passive: true });
  addEventListener('keydown', wake);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; last = 0; }
    else { wake(); measure(); }
  });
  motion.addEventListener('change', measure);
  addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(slot);
  measure(); wake();
})();

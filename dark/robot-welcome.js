/* Silent hero welcome, followed by the approved idle clip.
   Timings follow video.currentTime, so loading/buffering cannot outrun the arm.
   Scoped to data-robot-welcome; the static header mascot is untouched. */
(function () {
  'use strict';
  var played = false;   // хуудас ачаалах бүрд мэндчилгээ дахин эхэлнэ (session-д хадгалахгүй)
  var motion = matchMedia('(prefers-reduced-motion: reduce)');
  var TEXTS = ['GoStore-ийн гэр бүлд тавтай морил!', 'Танд таалагдах сонголтоо олоорой.'];
  // Opening eyes at ~2s; wave ~3.5-5.5s; arm settles ~6s.
  function cueAt(seconds) {
    if (seconds >= 2.15 && seconds < 5.65) return 0;
    if (seconds >= 6.05) return 1;
    return -1;
  }
  function ready(video) {
    return new Promise(function (resolve, reject) {
      if (video.readyState >= 2) return resolve();
      var timeout = setTimeout(function () { finish(new Error('Video load timed out')); }, 15000);
      function finish(error) {
        clearTimeout(timeout); video.removeEventListener('loadeddata', loaded); video.removeEventListener('error', failed);
        error ? reject(error) : resolve();
      }
      function loaded() { finish(); }
      function failed() { finish(new Error('Video unavailable')); }
      video.addEventListener('loadeddata', loaded); video.addEventListener('error', failed); video.load();
    });
  }
  function decodesAlpha(video) {
    // A real transparent corner test; canPlayType alone doesn't prove alpha.
    var canvas = document.createElement('canvas'); canvas.width = canvas.height = 4;
    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    try {
      ctx.clearRect(0, 0, 4, 4); ctx.drawImage(video, 0, 0, 4, 4, 0, 0, 4, 4);
      return ctx.getImageData(0, 0, 1, 1).data[3] < 16;
    } catch (error) {
      // file:// can taint a canvas even for adjacent local assets. These
      // supplied VP9-alpha clips work in desktop Chromium; Safari keeps the
      // static fallback rather than displaying an opaque rectangle.
      if (error.name === 'SecurityError' && location.protocol === 'file:') {
        var chromium = /Chrome\/|Chromium\/|Edg\//.test(navigator.userAgent) && !/iPhone|iPad|iPod/.test(navigator.userAgent);
        return chromium && !!video.canPlayType('video/webm; codecs="vp9"');
      }
      return false;
    }
  }
  function mount(root) {
    var intro = root.querySelector('[data-rw-intro]'), idle = root.querySelector('[data-rw-idle]');
    var bubble = root.querySelector('.rw-bubble');
    if (!intro || !idle || !bubble) return;
    var active = null, raf = 0, phase = 'poster', visible = true, cue = -1;
    var idleLoops = 0, lastIdleTime = 0, generation = 0, available = false, greetingAllowed = true;
    var demo = root.hasAttribute('data-rw-demo');
    [intro, idle].forEach(function (v) { v.muted = true; v.defaultMuted = true; v.playsInline = true; });
    function seen() { return played; }
    function showCue(next) {
      if (cue === next) return;
      cue = next;
      root.querySelectorAll('.rw-bubble').forEach(function (el, i) { el.classList.toggle('rw-show', i === next); });
    }
    // Two pre-laid-out bubbles crossfade without changing the live text node.
    bubble.textContent = TEXTS[0];
    var second = bubble.cloneNode(true); second.textContent = TEXTS[1]; root.appendChild(second);
    function stop() {
      generation++; intro.pause(); idle.pause(); cancelAnimationFrame(raf); raf = 0;
      intro.classList.remove('rw-active'); idle.classList.remove('rw-active');
      root.classList.remove('rw-playing'); phase = 'poster'; active = null; showCue(-1);
    }
    function runnable() { return available && visible && !document.hidden && !motion.matches; }
    function tick() {
      raf = 0;
      if (!active || !runnable()) return;
      if (phase === 'idle') {
        if (idle.currentTime + .5 < lastIdleTime) idleLoops++;
        lastIdleTime = idle.currentTime;
      }
      var seconds = phase === 'intro' ? intro.currentTime : intro.duration + idleLoops * idle.duration + idle.currentTime;
      showCue(greetingAllowed ? cueAt(seconds) : 1); raf = requestAnimationFrame(tick);
    }
    function schedule() { if (!raf && runnable()) raf = requestAnimationFrame(tick); }
    async function playIdle() {
      var token = generation;
      try {
        idle.currentTime = 0; idleLoops = 0; lastIdleTime = 0;
        phase = 'idle'; active = idle;
        await idle.play();
        if (token !== generation) return;
        idle.classList.add('rw-active'); intro.classList.remove('rw-active');
        root.classList.add('rw-playing');
        if (!demo) played = true;
        schedule();
      } catch (error) {
        if (token !== generation) return;
        if (document.hidden || !visible) return;
        root.dataset.rwStatus = 'playback-fallback'; stop(); showCue(1);
      }
    }
    async function start(force) {
      if (!runnable()) return;
      stop(); var token = generation;
      greetingAllowed = force || demo || !seen();
      if (!greetingAllowed) { await playIdle(); showCue(1); return; }
      intro.currentTime = 0;
      // Set the phase before awaiting play: pageshow/intersection callbacks
      // must resume this attempt rather than start a second competing one.
      phase = 'intro'; active = intro;
      try {
        await intro.play(); if (token !== generation) return;
        intro.classList.add('rw-active'); root.classList.add('rw-playing'); schedule();
      } catch (error) {
        if (token !== generation) return;
        if (document.hidden || !visible) return;
        root.dataset.rwStatus = 'playback-fallback'; stop(); showCue(1);
      }
    }
    intro.addEventListener('ended', function () { if (phase === 'intro') playIdle(); });
    [intro, idle].forEach(function (v) { v.addEventListener('error', stop); });
    function visibility() {
      if (!runnable()) { if (active) active.pause(); cancelAnimationFrame(raf); raf = 0; return; }
      if (phase === 'poster') start(false);
      else if (active) active.play().then(schedule).catch(stop);
    }
    document.addEventListener('visibilitychange', visibility);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting; visibility();
    }, { threshold: .1 }).observe(root);
    motion.addEventListener('change', function () {
      if (motion.matches) { stop(); showCue(1); }
      else visibility();
    });
    root.addEventListener('robot-replay', function () { start(true); });
    addEventListener('pagehide', function () { if (active) active.pause(); cancelAnimationFrame(raf); raf = 0; });
    addEventListener('pageshow', visibility);
    Promise.all([ready(intro), ready(idle)]).then(function () {
      if (!decodesAlpha(intro)) throw new Error('Alpha video unsupported');
      available = true; root.dataset.rwStatus = 'ready';
      if (motion.matches) showCue(1); else visibility();
    }).catch(function (error) { root.dataset.rwStatus = 'static-fallback'; console.info('GoStore welcome:', error.message); stop(); showCue(1); });
  }
  document.querySelectorAll('[data-robot-welcome]').forEach(mount);
})();

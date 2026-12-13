/* Christmas message add-on: a four-step card with settling snow.
   Only runs when the page is opened with ?christmas in the address, e.g.
   https://seaviewtherapy.com/?christmas  Normal visitors never see it.

   To remove: delete the christmas/ folder and the <script src="christmas/christmas.js">
   line in index.html. Nothing else in the site depends on it. */
(function () {
  if (!/[?&]christmas(=|&|$)/.test(location.search)) return;

  // Load this add-on's stylesheet from the same folder as this script
  var me = document.currentScript;
  // Until the card is up, hide the site behind the same night blue so it never flashes into view
  var hold = document.createElement('style');
  hold.textContent = 'html{background:#14364d}body{visibility:hidden}';
  document.head.appendChild(hold);
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = me.src.replace(/christmas\.js(\?.*)?$/, 'christmas.css?v=12');
  var cssReady = new Promise(function (done) { css.onload = css.onerror = done; });
  document.head.appendChild(css);

  var wrap = document.createElement('div');
  wrap.innerHTML =
    '<div class="xmas-overlay gated" id="xmas-overlay" role="dialog" aria-modal="true" aria-labelledby="xmas-title">' +
    '  <button type="button" class="xmas-gate" id="xmas-gate">' +
    '    <span class="xmas-gift" aria-hidden="true">🎁</span>' +
    '    <span class="xmas-gate-title">A Christmas surprise for you</span>' +
    '    <span class="xmas-gate-cta">Tap to open</span>' +
    '  </button>' +
    '  <button type="button" class="xmas-skip" id="xmas-skip">Skip</button>' +
    '  <button type="button" class="xmas-skip xmas-music" id="xmas-music" aria-pressed="true">♪ Music on</button>' +
    '  <div class="xmas-modal" id="xmas-modal">' +
    '    <button type="button" class="xmas-close" id="xmas-close" aria-label="Close">×</button>' +
    '    <div class="xmas-slides">' +
    '      <section class="xmas-slide"><h2 id="xmas-title">Ho ho ho,<br>my dear husband</h2></section>' +
    '      <section class="xmas-slide"><p>I love you very much, and wanted to give you something special</p></section>' +
    '      <section class="xmas-slide"><p>So, welcome to your very own website…</p>' +
    '        <a class="xmas-url" href="https://seaviewtherapy.com" target="_blank" rel="noopener">seaviewtherapy.com</a></section>' +
    '      <section class="xmas-slide"><h2>Happy Christmas, from your loving husband <span class="xmas-heart" aria-hidden="true">❤️</span></h2></section>' +
    '    </div>' +
    '    <div class="xmas-footer">' +
    '      <div class="xmas-dots" id="xmas-dots" aria-label="Progress"></div>' +
    '      <div class="xmas-nav">' +
    '        <button type="button" id="xmas-back" hidden>Back</button>' +
    '        <button type="button" id="xmas-next" class="xmas-primary">Next</button>' +
    '      </div>' +
    '    </div>' +
    '  </div>' +
    '</div>' +
    '<canvas class="xmas-snow" id="xmas-snow" aria-hidden="true"></canvas>';
  while (wrap.firstChild) document.body.appendChild(wrap.firstChild);

  /* ================= Card slides ================= */
  (function () {
    var overlay = document.getElementById('xmas-overlay');
    var slides = Array.prototype.slice.call(overlay.querySelectorAll('.xmas-slide'));
    var dotsEl = document.getElementById('xmas-dots');
    var backBtn = document.getElementById('xmas-back');
    var nextBtn = document.getElementById('xmas-next');
    var index = 0, busy = false, lastFocus = null;

    // Split each slide's text into per-letter spans so they fade in one by one
    slides.forEach(function (slide) {
      var n = 0;
      function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var frag = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach(function (tok) {
              if (!tok) return;
              if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
              var w = document.createElement('span'); w.className = 'xmas-word';
              Array.from(tok).forEach(function (chr) {
                var l = document.createElement('span'); l.className = 'xmas-ch'; l.textContent = chr;
                l.style.setProperty('--i', n++); w.appendChild(l);
              });
              frag.appendChild(w);
            });
            c.replaceWith(frag);
          } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
        });
      }
      walk(slide);
    });

    slides.forEach(function (_, i) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'xmas-dot'; d.setAttribute('aria-label', 'Go to step ' + (i + 1));
      d.addEventListener('click', function () { go(i); });
      dotsEl.appendChild(d);
    });
    var dots = Array.prototype.slice.call(dotsEl.children);

    function render() {
      dots.forEach(function (d, i) { d.classList.toggle('on', i === index); });
      backBtn.hidden = index === 0;
      nextBtn.textContent = index === slides.length - 1 ? 'Close' : 'Next';
    }

    var gated = true; // the "tap to open" screen is showing
    function go(to) {
      if (gated) return;
      if (busy || to === index || to < 0 || to >= slides.length) return;
      busy = true;
      var dir = to > index ? 'next' : 'prev';
      var from = slides[index], target = slides[to];
      from.classList.remove('enter-next', 'enter-prev');
      from.classList.add('leave-' + dir);
      target.classList.remove('leave-next', 'leave-prev');
      target.classList.add('active', 'enter-' + dir);
      index = to; render();
      setTimeout(function () {
        from.classList.remove('active', 'leave-next', 'leave-prev');
        target.classList.remove('enter-next', 'enter-prev');
        busy = false;
      }, 720);
    }

    function open() {
      slides.forEach(function (s) { s.classList.remove('active', 'enter-next', 'enter-prev', 'leave-next', 'leave-prev'); });
      index = 0; busy = false;
      if (!gated) slides[0].classList.add('active');
      render();
      lastFocus = document.activeElement;
      overlay.classList.add('open');
      document.body.classList.add('xmas-locked');
      window.dispatchEvent(new CustomEvent('xmas-open'));
      (gated ? gate : nextBtn).focus({ preventScroll: true });
    }
    function close() {
      if (!overlay.classList.contains('open')) return;
      overlay.classList.remove('open');
      document.body.classList.remove('xmas-locked');
      window.dispatchEvent(new CustomEvent('xmas-close'));
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    nextBtn.addEventListener('click', function () { index === slides.length - 1 ? close() : go(index + 1); });
    backBtn.addEventListener('click', function () { go(index - 1); });
    document.getElementById('xmas-close').addEventListener('click', close);
    document.getElementById('xmas-skip').addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (!overlay.classList.contains('open')) return;
      if (e.key === 'ArrowRight') go(index + 1);
      if (e.key === 'ArrowLeft') go(index - 1);
      if (e.key === 'Escape') close();
    });

    // Swipe on touch screens
    var sx = null;
    overlay.addEventListener('touchstart', function (e) {
      var t = e.touches[0];
      // touches that start down in the snow drift are for brushing it, not changing slides
      sx = t.clientY > window.innerHeight - 150 ? null : t.clientX;
    }, { passive: true });
    overlay.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
    });

    // Opens straight away, as soon as its styles have loaded
    // The tap on "Tap to open" is what lets the browser play the music,
    // so the card and Jingle Bells start together.
    var gate = document.getElementById('xmas-gate');
    gate.addEventListener('click', function () {
      gated = false;
      overlay.classList.remove('gated');
      slides[0].classList.add('active');
      window.dispatchEvent(new CustomEvent('xmas-start'));
      nextBtn.focus({ preventScroll: true });
    });

    cssReady.then(function () { open(); hold.remove(); });
  })();

  /* ================= Snow ================= */
  (function () {
    var canvas = document.getElementById('xmas-snow');
    var ctx = canvas.getContext('2d');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var STEP = 3;          // px per pile column
    var MAX_FLOOR = 120;   // max snow depth at the bottom of the window
    var BUILD = 1.6;       // how fast the drift builds (each flake's share of snow)
    var START = 14;        // depth of the light layer already on the ground at the start

    var W, H, dpr, flakes = [], puffs = [], floor = new Float32Array(0), running = true, stopTimer;
    var BRUSH = 34;        // brush radius in px

    /* ---- Brushing: rubbing the pointer or a finger over the drift sweeps snow away ---- */
    var lastP = null;
    function brush(x, y) {
      if (!running || !floor.length) return;
      var speed = lastP ? Math.hypot(x - lastP.x, y - lastP.y) : 0;
      var dir = lastP && x !== lastP.x ? Math.sign(x - lastP.x) : 0;
      lastP = { x: x, y: y };
      if (speed < 1) return;
      var c0 = Math.max(0, Math.floor((x - BRUSH) / STEP)), c1 = Math.min(floor.length - 1, Math.ceil((x + BRUSH) / STEP));
      for (var i = c0; i <= c1; i++) {
        var top = H - floor[i];
        if (y < top - 14) continue;                    // pointer is above the snow here
        var w = 1 - Math.abs(i * STEP - x) / BRUSH;    // strongest under the middle of the brush
        if (w <= 0) continue;
        var take = Math.min(floor[i], w * Math.min(speed, 40) * .35);
        if (take <= 0) continue;
        floor[i] -= take;
        // a little spray of snow flies off in the direction of the rub
        if (Math.random() < take * .25 && puffs.length < 400) {
          puffs.push({
            x: i * STEP, y: top + Math.random() * 6,
            vx: dir * (40 + Math.random() * 120) + (Math.random() - .5) * 60,
            vy: -(60 + Math.random() * 140),
            r: .8 + Math.random() * 2, life: 1
          });
        }
      }
    }
    window.addEventListener('pointermove', function (e) { brush(e.clientX, e.clientY); });
    window.addEventListener('pointerleave', function () { lastP = null; });
    window.addEventListener('touchmove', function (e) {
      var t = e.touches[0]; brush(t.clientX, t.clientY);
    }, { passive: true });
    window.addEventListener('touchend', function () { lastP = null; });

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cols = Math.ceil(W / STEP) + 1;
      var old = floor;
      floor = new Float32Array(cols);
      for (var i = 0; i < cols; i++) {
        // keep any snow already gathered; new columns start with a gently rolling base layer
        floor[i] = i < old.length ? old[i]
          : START * (0.75 + 0.25 * Math.sin(i * STEP / 90) + 0.12 * Math.sin(i * STEP / 23 + 1.3));
      }
      var n = Math.round(Math.min(220, Math.max(70, W / 8)));
      while (flakes.length < n) flakes.push(spawn(true));
      flakes.length = n;
    }

    function spawn(anywhere) {
      var r = 1.2 + Math.random() * 2.6;
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : -10 - Math.random() * 40,
        r: r, vy: 25 + r * 14 + Math.random() * 20,
        sway: Math.random() * Math.PI * 2, swaySpeed: .6 + Math.random() * 1.1,
        amp: 10 + Math.random() * 20, a: .55 + Math.random() * .45
      };
    }

    // Drop a soft, rounded bump of snow around column i so piles stay smooth, not spiky
    function deposit(arr, i, amount, max) {
      var R = 8, n = arr.length;
      for (var k = -R; k <= R; k++) {
        var j = i + k;
        if (j < 0 || j >= n) continue;
        var w = (1 + Math.cos(Math.PI * k / (R + 1))) / 2;
        arr[j] += amount * w * BUILD;
        if (arr[j] > max) arr[j] = max;
      }
    }

    // Gentle blur so drifts settle into smooth mounds over time
    function smooth(arr) {
      var prev = arr[0];
      for (var k = 1; k < arr.length - 1; k++) {
        var cur = arr[k];
        arr[k] = cur * .7 + (prev + arr[k + 1]) * .15;
        prev = cur;
      }
    }

    function drawPile(arr, baseY) {
      var n = arr.length;
      ctx.beginPath();
      ctx.moveTo(0, baseY + 2);
      ctx.lineTo(0, baseY - arr[0]);
      for (var i = 1; i < n; i++) {
        var px = i * STEP, py = baseY - arr[i];
        var mx = (i - .5) * STEP, my = baseY - (arr[i - 1] + arr[i]) / 2;
        ctx.quadraticCurveTo(mx, my, px, py);
      }
      ctx.lineTo((n - 1) * STEP, baseY + 2);
      ctx.closePath();
      ctx.fillStyle = '#fff';
      ctx.shadowColor = 'rgba(180, 210, 230, .8)';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    var last = performance.now(), frameN = 0;
    function frame(now) {
      if (!running) return;
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      if ((frameN++ & 1) === 0) smooth(floor);
      ctx.clearRect(0, 0, W, H);

      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        if (!reduce) { f.y += f.vy * dt; f.sway += f.swaySpeed * dt; }
        var x = f.x + Math.sin(f.sway) * f.amp;
        var ci = Math.min(floor.length - 1, Math.max(0, Math.round(x / STEP)));
        if (f.y + f.r >= H - floor[ci]) {
          deposit(floor, ci, f.r * 2.0, MAX_FLOOR);
          flakes[i] = spawn(false);
          continue;
        }
        ctx.globalAlpha = f.a;
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      drawPile(floor, H);

      // spray from brushing: arcs up, falls, fades away
      for (var p = puffs.length - 1; p >= 0; p--) {
        var q = puffs[p];
        q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt * 1.1;
        if (q.life <= 0 || q.y > H) { puffs.splice(p, 1); continue; }
        ctx.globalAlpha = Math.max(0, q.life) * .9;
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }

    function start() {
      clearTimeout(stopTimer);
      canvas.classList.remove('fading');
      if (!floor.length) resize();
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    }
    // After the card closes, the snow fades away so the site is clear to use
    function stop() {
      canvas.classList.add('fading');
      stopTimer = setTimeout(function () {
        running = false;
        floor = new Float32Array(0); // next open starts from a fresh base layer
        ctx.clearRect(0, 0, W, H);
      }, 1300);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('xmas-open', start);
    window.addEventListener('xmas-close', stop);

    resize();
    requestAnimationFrame(frame);
  })();
  /* ================= Music: Jingle Bells on a music box ================= */
  // Jingle Bells (James Lord Pierpont, 1857) is public domain. It's played by the
  // browser with the Web Audio API, so there's no audio file to download.
  (function () {
    var AC = window.AudioContext || window.webkitAudioContext;
    var btn = document.getElementById('xmas-music');
    if (!AC) { btn.remove(); return; }

    var BEAT = 0.3; // seconds per beat
    // Notes as [MIDI note, beats]. Chorus, twice.
    var E = 76, F = 77, G = 79, C = 72, D = 74, G5 = 79;
    var tune = [
      [E,1],[E,1],[E,2], [E,1],[E,1],[E,2], [E,1],[G,1],[C,1.5],[D,.5], [E,4],
      [F,1],[F,1],[F,1.5],[F,.5], [F,1],[E,1],[E,1],[E,.5],[E,.5], [E,1],[D,1],[D,1],[E,1], [D,2],[G5,2],
      [E,1],[E,1],[E,2], [E,1],[E,1],[E,2], [E,1],[G,1],[C,1.5],[D,.5], [E,4],
      [F,1],[F,1],[F,1.5],[F,.5], [F,1],[E,1],[E,1],[E,.5],[E,.5], [G,1],[G,1],[F,1],[D,1], [C,4]
    ];
    // One bass root per bar (4 beats), played on beats 1 and 3
    var bass = [48,48,48,48, 53,48,50,43, 48,48,48,48, 53,48,43,48];
    var BARS = bass.length, LOOP = BARS * 4 + 2; // 2 beats' rest before it repeats

    var ctx = new AC();
    var master = ctx.createGain();
    master.gain.value = 0.32;
    master.connect(ctx.destination);
    var on = true, started = false, ended = false, startAt = 0, loopN = 0, timer = null;

    function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

    // A music-box pluck: a bright tine (sine + soft overtone) that rings and fades
    function pluck(m, t, vol, len) {
      [[1, 1], [3, .18], [4.2, .06]].forEach(function (p) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = hz(m) * p[0];
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol * p[1], t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len / (p[0] > 1 ? 2.5 : 1));
        o.connect(g); g.connect(master);
        o.start(t); o.stop(t + len + 0.05);
      });
    }

    // A tiny sleigh-bell shimmer: a burst of high, filtered noise
    var noise = (function () {
      var b = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return b;
    })();
    function jingle(t, vol) {
      var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = noise; f.type = 'highpass'; f.frequency.value = 7000;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t); src.stop(t + 0.15);
    }

    // Schedule one pass of the tune starting at time t0
    function schedulePass(t0) {
      var t = t0;
      tune.forEach(function (n) { pluck(n[0], t, 0.22, 1.6); t += n[1] * BEAT; });
      bass.forEach(function (r, bar) {
        var b = t0 + bar * 4 * BEAT;
        pluck(r, b, 0.12, 1.2);
        pluck(r + 7, b + 2 * BEAT, 0.09, 1.0);
      });
      for (var k = 0; k < BARS * 2; k++) jingle(t0 + (k * 2 + 1) * BEAT, 0.05);
    }

    // Keep one pass queued ahead, so it loops for as long as the card is open
    function tick() {
      while (startAt + loopN * LOOP * BEAT < ctx.currentTime + 1) {
        schedulePass(startAt + loopN * LOOP * BEAT);
        loopN++;
      }
    }

    function begin() {
      if (started || ended || !on || ctx.state !== 'running') return;
      started = true;
      btn.textContent = '♪ Music on';
      startAt = ctx.currentTime + 0.1;
      tick();
      timer = setInterval(tick, 500);
    }

    // Try to play straight away. Most browsers block sound until the visitor
    // clicks, taps or presses a key, so in that case it starts on the first one.
    function unlock(e) {
      if (!opened || ended || !on || (e && e.target === btn)) return; // the music button handles its own clicks
      ctx.resume().then(begin);
    }
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
      window.addEventListener(ev, unlock, { capture: true, passive: true });
    });
    // Starts when the "Tap to open" screen is tapped
    var opened = false;
    window.addEventListener('xmas-start', function () {
      opened = true;
      unlock();
      // If the browser still holds the sound back, say so on the button
      setTimeout(function () { if (!started && on) btn.textContent = '♪ Tap for music'; }, 600);
    });

    btn.addEventListener('click', function () {
      if (!started && on) { btn.textContent = '♪ Music on'; unlock(); return; } // first press just starts it
      on = !on;
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? '♪ Music on' : '♪ Music off';
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(on ? 0.32 : 0, ctx.currentTime, 0.08);
      if (on) unlock();
    });

    // When the card closes, the music fades out with everything else
    window.addEventListener('xmas-close', function () {
      ended = true;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.35);
      setTimeout(function () { clearInterval(timer); ctx.close(); }, 1600);
    });
  })();
})();

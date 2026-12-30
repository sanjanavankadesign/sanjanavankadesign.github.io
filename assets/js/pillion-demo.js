/* Pillion mode sound prototype: hear a chime in one ear, tap the shoulder on that side. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var box = $('pd'); if (!box) return;
  var say = $('pd-say'), num = $('pd-m'), dot = $('pd-dot'), go = $('pd-go'), show = $('pd-show');
  var taps = { L: $('pd-L'), R: $('pd-R') }, pips = box.querySelectorAll('.pm-pd-pip');
  var FROM = 220, CHIME = 150, TICK = 20, SPEED = 26; // metres; about three times city speed
  var ac, raf = 0, last, st = null;

  function audio() {
    if (!ac) { var A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); }
    if (ac && ac.state === 'suspended') ac.resume();
  }
  function note(side, hz, at, len, vol) {
    if (!ac) return;
    var t = ac.currentTime + 0.03 + at, o = ac.createOscillator(), g = ac.createGain(), m = ac.createChannelMerger(2);
    o.type = 'triangle'; o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(m, 0, side === 'L' ? 0 : 1); m.connect(ac.destination); // one ear only, silent in the other
    o.start(t); o.stop(t + len + 0.05);
  }
  function chime(s) { note(s, 784, 0, 0.5, 0.4); note(s, 1175, 0.16, 0.8, 0.4); }
  function tick(s) { note(s, 1760, 0, 0.09, 0.45); note(s, 1760, 0.12, 0.09, 0.45); }
  function wave(s) { if (show.checked) flash(s, 'pm-snd', 1100); }
  function flash(s, c, ms) { var e = taps[s]; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(function () { e.classList.remove(c); }, ms); }
  function road(m) { num.textContent = Math.max(0, Math.ceil(m / 10) * 10); dot.style.left = (100 * (1 - Math.max(0, m) / FROM)) + '%'; }

  function start() {
    audio();
    var a = Math.random() < 0.5 ? 'L' : 'R', b = a === 'L' ? 'R' : 'L';
    st = { turns: [a, b, Math.random() < 0.5 ? a : b], i: -1, right: 0 };
    pips.forEach(function (p) { p.className = 'pm-pd-pip'; p.textContent = ''; });
    go.textContent = 'Stop';
    next();
  }
  function next() {
    st.i++; st.m = FROM; st.phase = 'ride'; st.first = null; last = 0;
    say.textContent = 'Turn ' + (st.i + 1) + ' of 3. Listen for the chime.';
    cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
  }
  function step(t) {
    if (!st) return;
    st.m -= SPEED * Math.min(0.1, last ? (t - last) / 1000 : 0); last = t;
    var s = st.turns[st.i];
    if (st.phase === 'ride' && st.m <= CHIME) { st.phase = 'chime'; chime(s); wave(s); say.textContent = 'Chime! Tap the shoulder on that side.'; }
    if (st.phase === 'chime' && st.m <= TICK) { st.phase = 'tick'; tick(s); wave(s); say.textContent = 'Tick, tick. That means now. Tap again.'; }
    road(st.m);
    if (st.m <= -12) return end();
    raf = requestAnimationFrame(step);
  }
  function end() {
    var s = st.turns[st.i], ok = st.first === s, p = pips[st.i];
    if (ok) st.right++;
    p.classList.add(ok ? 'pm-ok' : 'pm-no'); p.textContent = ok ? '✓' : '✕';
    st.phase = 'done';
    say.textContent = ok ? 'You got them there. No left, no right.' : st.first ? 'That was the other shoulder. This is when the rider would check their glow.' : 'Missed it. The rider still has the glow on their phone.';
    st.wait = setTimeout(function () { if (!st) return; st.i < 2 ? next() : finish(); }, 2200);
  }
  function finish() {
    var r = st.right; st = null; go.textContent = 'Ride again';
    say.textContent = r + ' out of 3 turns. ' + (r === 3 ? 'And you never had to say left or right.' : 'Want to try again?');
  }
  function stop() { cancelAnimationFrame(raf); clearTimeout(st && st.wait); st = null; go.textContent = 'Start the ride'; road(FROM); say.textContent = 'Put your earbuds in, then start.'; }
  function tap(s) {
    if (!st) { audio(); chime(s); wave(s); flash(s, 'pm-hit', 350); say.textContent = 'That’s the chime for this side.'; return; }
    if (st.phase === 'done') return;
    flash(s, 'pm-hit', 350);
    if (st.phase === 'ride') { say.textContent = 'Not yet. Wait for the chime.'; return; }
    if (!st.first) st.first = s;
    say.textContent = st.phase === 'chime' ? 'Tapped. Now wait for the tick.' : 'Tapped. Turning now.';
  }
  go.addEventListener('click', function () { st ? stop() : start(); });
  ['L', 'R'].forEach(function (s) { taps[s].addEventListener('click', function () { tap(s); }); });
  box.addEventListener('keydown', function (e) {
    var s = e.key === 'ArrowLeft' ? 'L' : e.key === 'ArrowRight' ? 'R' : 0;
    if (s) { e.preventDefault(); tap(s); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && st) stop(); });
  road(FROM);
})();

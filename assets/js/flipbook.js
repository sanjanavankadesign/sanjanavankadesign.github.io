(() => {
const D = 'assets/images/sketchbook/';
// ink: blends into the ruled paper. stuck: taped-in photo of a page.
// spread: the original crosses two pages; fold = where its own fold sits (0-1), pinned to our gutter.
const A = {
  hunched:{c:'April 2024',r:.714,k:'stuck',alt:'Marker drawing of a person bent forward in a chair, seen from above'},
  headphones:{c:'Headphones on',r:1.333,k:'stuck',fold:.427,w:1.46,alt:'Marker portrait across two pages: a person in round glasses and headphones, with a hand holding a phone in a cat-ear case'},
  shoes:{c:'Shoes of a Tube',r:.981,alt:'Blue marker drawing of passengers\' shoes and ankles'},
  hands:{c:'Hands of a Tube',r:1.339,v:.35,alt:'Purple line drawing of three hands holding on to a rail'},
  'boiler-room':{c:'Luke Vibert',r:1.447,k:'stuck',fold:.505,w:1.6,alt:'Pencil drawing of a DJ in headphones behind the decks, with a crowd around them'},
  morning:{c:'Sometime in the morning',d:'July 2023',r:1.383,v:.8,alt:'Blue marker drawing of the back of a person\'s head and shoulders'},
  cathedral:{c:'Cathedral',d:'July 2023',r:.75,alt:'Black ink drawing of cathedral spires with red windows and a blue clock'},
  'window-seat':{c:'Window seat',d:'May 2024',r:2.047,k:'stuck',fold:.5,w:1.72,alt:'Green and purple pen drawing of the back of an aeroplane seat beside the window'},
  braid:{c:'Braid and bow',r:.987,v:.7,alt:'Black marker drawing of a thick braid tied with a large bow'},
  buns:{c:'Two buns',r:1.494,v:.25,alt:'Black marker drawing of a head with two hair buns tied with ribbon'},
  'class':{c:'Visual identity class',r:.748,alt:'Fine ink drawing of a classroom'},
  laptop:{c:'Untitled',r:1.753,v:.6,alt:'Orange marker drawing of an open laptop with people on either side'},
  sattriya:{c:'Sattriya Gayan-Bayan',r:1.34,v:.2,alt:'Bold blue marker drawing of a performer with a raised hand beside a drum'},
  sleeve:{c:'Untitled',r:1.298,v:.75,alt:'Teal marker drawing of a person with long hair from behind'},
  tote:{c:'Tote bag',r:1.128,v:.6,alt:'Fine blue ink drawing of a fabric tote bag'},
  'ink-bottle':{c:'Notes',r:1.268,v:.3,alt:'Pen study of a Camlin ink bottle'},
  cane:{c:'Untitled',r:1.323,v:.2,alt:'Fine ink drawing of a stall stacked with cane baskets'},
  bench:{c:'At the table',d:'September 2023',r:1.652,v:.7,alt:'Lime green pen drawing of two people at a table'}
};
const order = [['#end','hunched'],['headphones'],['shoes','hands'],['boiler-room'],['morning','cathedral'],['window-seat'],['braid','buns'],['class','laptop'],['sattriya','sleeve'],['tote','ink-bottle'],['cane','bench'],['#you','#blank']];
const $ = s => document.querySelector(s), bk = $('#bk'), bed = $('.fb__bed');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const img = (n, alt) => `<img src="${D}${n}.webp" alt="${alt || ''}" draggable="false">`;
const pct = v => (v * 100).toFixed(3) + '%';

/* ---------- pages ---------- */
const pages = []; // {el, names}
function page(html, cls, names = []) {
  const i = pages.length, el = document.createElement('div');
  el.className = `pg ${i % 2 ? 'pg--l' : 'pg--r'} ${cls || ''}`; el.innerHTML = html; bk.append(el);
  pages.push({ el, names });
}
const folio = () => `<div class="pg__no">${pages.length}</div>`;
const cap = (a, l, t) => `<div class="pg__cap" style="left:${pct(l)};top:${pct(t)}">${a.c}${a.d ? `<small>${a.d}</small>` : ''}</div>`;
const tape = (l, t, rot, v) => `<i class="tape ${v ? 'tape--v' : ''}" style="left:${l};top:${t};transform:translate(-50%,-50%) rotate(${rot}deg)"></i>`;
const CLIP = '<svg class="clip" viewBox="0 0 24 60" aria-hidden="true"><path d="M7 16v28a5 5 0 0 0 10 0V11a7 7 0 0 0-14 0v34a9 9 0 0 0 18 0V18" fill="none" stroke="#7E1450" stroke-width="3.6" stroke-linecap="round"/><path d="M7 16v28a5 5 0 0 0 10 0V11a7 7 0 0 0-14 0v34a9 9 0 0 0 18 0V18" fill="none" stroke="#F27BBE" stroke-width="2" stroke-linecap="round"/></svg>';
const PR = 4 / 3; // page height / width
const FIX = ['tape', 'corners', 'clip', 'tape2'], TILT = [-1.1, .8, 0, 1.2, -.7]; let nth = 0;
function single(n) { // a print fixed to the page, caption tucked under it
  const a = A[n], ink = a.k === 'ink', bw = .8, bh = .75; let w = bw, h = w / a.r / PR;
  if (h > bh) { h = bh; w = h * PR * a.r; }
  const l = (1 - w) / 2, t = .07 + (bh - h) * .5, i = nth++, fix = ink ? '' : FIX[i % 4], rot = ink || fix === 'corners' ? 0 : TILT[i % 5];
  const bits = fix === 'tape' ? '<i class="tape tape--top"></i>' : fix === 'tape2' ? '<i class="tape tape--tl"></i><i class="tape tape--v tape--tr"></i>' : fix === 'clip' ? CLIP : fix === 'corners' ? '<i class="pc"></i><i class="pc"></i><i class="pc"></i><i class="pc"></i>' : '';
  return `<div class="dr ${ink ? 'dr--ink' : 'dr--print'}" data-n="${n}" style="left:${pct(l)};top:${pct(t)};width:${pct(w)};height:${pct(h)};transform:rotate(${rot}deg)">${img(n, a.alt)}${bits}</div>` + cap(a, l - (ink ? 0 : .018), t + h + .034) + folio();
}
function half(n, right) { // one side of a drawing that crosses the gutter
  const a = A[n], h = a.w / a.r / PR, t = .06 + (.79 - h) / 2, l = (right ? 0 : 1) - a.w * a.fold, edge = right ? l + a.w : l, o = right ? -.12 : .12;
  return `<div class="dr dr--print" data-n="${n}" style="left:${pct(l)};top:${pct(t)};width:${pct(a.w)};height:${pct(h)}">${img(n, right ? '' : a.alt)}</div>` +
    tape(pct(edge + o), pct(t - .008), right ? 4 : -5, right) + tape(pct(edge + o), pct(t + h + .008), right ? -5 : 4, !right) + (right ? '' : cap(a, l - .018, t + h + .034)) + folio();
}
page('<img src="assets/images/san-still-hq.webp" alt="SAN logo" draggable="false"><div class="lbl"><div class="lbl__tb"><i></i><i></i><i></i><i></i></div><b>Sketchbook</b><span>Sanjana Vanka</span></div><i class="band"></i>', 'pg--cover');
order.forEach(s => {
  if (s.length === 1) { page(half(s[0], 0), '', [s[0]]); page(half(s[0], 1), '', [s[0]]); return; }
  s.forEach(n => {
    if (n === '#end') page('<div class="lbl"><div class="lbl__tb"><i></i><i></i><i></i><i></i></div><span>This sketchbook belongs to</span><b>Sanjana Vanka</b></div>', 'pg--end');
    else if (n === '#you') page(folio() + '<div class="pg__ask">Your turn.<small>Pick a pen and draw something.</small></div>');
    else if (n === '#blank') page(folio());
    else page(single(n), '', [n]);
  });
});
page('<i class="band" style="right:auto;left:7.5%"></i>', 'pg--cover');
const LEAVES = pages.length / 2;

/* ---------- fixed parts ---------- */
bk.insertAdjacentHTML('afterbegin', '<div class="bk__shadow"></div><i class="bk__stack bk__stack--l"></i><i class="bk__stack bk__stack--r"></i>');
bk.insertAdjacentHTML('beforeend', '<i class="cast cast--l"></i><i class="cast cast--r"></i><button class="crn crn--l" type="button" aria-label="Previous page"></button><button class="crn crn--r" type="button" aria-label="Next page"></button>');
const shadow = $('.bk__shadow'), castL = $('.cast--l'), castR = $('.cast--r'), cL = $('.crn--l'), cR = $('.crn--r');
let k = 0, side = 'R', PW = 0, PH = 0, narrow = false, leaf = null, anim = 0, queue = 0;
const shiftFor = (n, s) => n === 0 ? -PW / 2 : n === LEAVES ? PW / 2 : narrow ? (s === 'L' ? PW / 2 : -PW / 2) : 0;
const setShift = v => bk.style.setProperty('--shift', v + 'px');
function show(l, r) { pages.forEach((p, i) => { const on = i === l || i === r; p.el.classList.toggle('is-on', on); p.el.inert = !on; }); }
function rest() {
  show(2 * k - 1, 2 * k); setShift(shiftFor(k, side));
  shadow.className = 'bk__shadow' + (k === 0 ? ' is-r' : k === LEAVES ? ' is-l' : '');
  bk.style.setProperty('--l', k / LEAVES * (k === LEAVES ? 0 : 1)); bk.style.setProperty('--r', k === 0 ? 0 : 1 - k / LEAVES);
  castL.style.opacity = castR.style.opacity = 0;
  bk.classList.toggle('is-shut', k === 0 || k === LEAVES); cL.hidden = k === 0 || (narrow && side === 'R' && k !== LEAVES); cR.hidden = k === LEAVES || (narrow && side === 'L' && k !== 0);
  const cap = i => { const p = pages[i]; if (!p || !p.names.length) return ''; const a = A[p.names[0]]; return a.c + (a.d && a.d !== a.c ? ', ' + a.d : ''); };
  const a = cap(2 * k - 1), b = cap(2 * k);
  $('#live').textContent = k === 0 ? 'Front cover' : k === LEAVES ? 'Back cover' : 'Pages ' + (2 * k - 1) + ' and ' + 2 * k + ': ' + [a, a === b ? '' : b].filter(Boolean).join(' and ');
  document.querySelectorAll('.fb__th').forEach(t => { const on = +t.dataset.k === k; t.classList.toggle('is-on', on); on ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current');
    if (on && narrow) t.parentNode.scrollTo({ left: t.offsetLeft - t.parentNode.clientWidth / 2, behavior: 'smooth' }); });
}
function size() {
  const w = bed.clientWidth, h = bed.clientHeight; narrow = w < 700; const wide = w >= 1160; bed.classList.toggle('is-wide', wide);
  const top = narrow ? 104 : wide ? 34 : 72, bot = narrow ? 118 : 98, ah = h - top - bot, aw = narrow ? w - 28 : (w - (wide ? 356 : 90)) / 2;
  PW = Math.floor(Math.min(aw, ah / PR) / 12) * 12; PH = Math.round(PW * PR);
  bk.style.setProperty('--pw', PW + 'px'); bk.style.setProperty('--ph', PH + 'px'); bk.style.setProperty('--sw', PW / 12 + 'px'); bk.style.setProperty('--dy', (top - bot) / 2 + 'px');
  if (leaf) end(leaf.p > .5); else rest();
}

/* ---------- the bending leaf ---------- */
const N = 12;
function clone(p) { const c = p.el.cloneNode(true); c.classList.add('is-on'); const s = p.el.querySelector('canvas'); if (s) c.querySelector('canvas').getContext('2d').drawImage(s, 0, 0); c.style.left = 0; return c; }
function begin(dir) {
  const i = dir > 0 ? k : k - 1; if (i < 0 || i >= LEAVES) return false;
  const el = document.createElement('div'), segs = []; el.className = 'lf'; el.setAttribute('aria-hidden', 'true');
  let parent = el; const sw = PW / N;
  for (let s = 0; s < N; s++) {
    const g = document.createElement('div'), f = document.createElement('div'), b = document.createElement('div');
    g.className = 'sg'; f.className = 'fc'; b.className = 'fc fc--b';
    const fp = clone(pages[2 * i]), bp = clone(pages[2 * i + 1]);
    fp.style.left = -s * sw + 'px'; bp.style.left = -(N - 1 - s) * sw + 'px';
    f.append(fp); b.append(bp); g.append(f, b); parent.append(g); parent = g; segs.push({ g, f, b });
  }
  bk.append(el);
  leaf = { el, segs, i, dir, p: dir > 0 ? 0 : 1, hard: i === 0 || i === LEAVES - 1, from: shiftFor(i, narrow ? 'R' : ''), to: shiftFor(i + 1, narrow ? 'L' : '') };
  show(2 * i - 1, 2 * i + 2); shadow.className = 'bk__shadow' + (i === 0 ? ' is-r' : i === LEAVES - 1 ? ' is-l' : '');
  bk.classList.remove('is-shut'); cL.hidden = cR.hidden = true; pose(leaf.p); $('.fb__hint').classList.add('is-off'); return true;
}
function pose(p) {
  const L = leaf; L.p = p; const up = Math.sin(Math.PI * p), bend = L.hard ? 0 : up * 6.2 * L.dir, root = -180 * p; let a = root;
  L.segs.forEach((s, i) => {
    const r = i ? bend : root; if (i) a += bend; s.g.style.transform = `rotateY(${r}deg)`;
    const sh = v => Math.abs(Math.sin(v * Math.PI / 180)), a0 = sh(a - bend / 2), a1 = sh(a + bend / 2);
    [[s.f, .26, a0, a1], [s.b, .16, a1, a0]].forEach(([el, m, x, y]) => { el.style.setProperty('--s0', (x * m).toFixed(3)); el.style.setProperty('--s1', (y * m).toFixed(3)); });
  });
  castR.style.opacity = up * (p < .5 ? .9 : .45); castL.style.opacity = up * (p > .5 ? .9 : .3);
  if (L.i === LEAVES - 1) castR.style.opacity = 0; if (L.i === 0) castL.style.opacity = 0;
  setShift(L.from + (L.to - L.from) * p);
}
function end(done) { cancelAnimationFrame(anim); const L = leaf; if (!L) return; k = done ? L.i + 1 : L.i; side = done ? 'L' : 'R'; if (k === 0) side = 'R'; if (k === LEAVES) side = 'L'; L.el.remove(); leaf = null; rest(); thud(L.hard); }
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function run(target, ms) {
  return new Promise(res => { const a = leaf.p, d = target - a, T = Math.max(120, ms * Math.abs(d)); let t0;
    if (reduce.matches || !d) { end(target === 1); return res(); }
    const my = leaf; const f = t => { if (leaf !== my) return res(); t0 ??= t; const u = Math.min(1, (t - t0) / T); pose(a + d * ease(u)); if (u < 1) anim = requestAnimationFrame(f); else { end(target === 1); res(); } };
    anim = requestAnimationFrame(f); });
}
function pan(to) { const a = shiftFor(k, side), b = shiftFor(k, to); side = to; let t0; const f = t => { t0 ??= t; const u = reduce.matches ? 1 : Math.min(1, (t - t0) / 260); setShift(a + (b - a) * ease(u)); u < 1 ? requestAnimationFrame(f) : rest(); }; requestAnimationFrame(f); }
async function turn(dir, ms = 850) {
  if (leaf) return; if (narrow && k > 0 && k < LEAVES && (dir > 0) === (side === 'L')) return pan(dir > 0 ? 'R' : 'L');
  if (begin(dir)) { rustle(); await run(dir > 0 ? 1 : 0, ms); }
}
async function go(to, s) {
  if (leaf) return; const my = ++queue, n = Math.abs(to - k);
  while (k !== to && my === queue) { if (!begin(to > k ? 1 : -1)) break; rustle(n > 1); await run(leaf.dir > 0 ? 1 : 0, n > 1 ? Math.max(150, 420 - n * 25) : 850); }
  if (narrow && s && s !== side && k > 0 && k < LEAVES) pan(s);
}

/* ---------- drag, tap, keys ---------- */
let mode = 'hand', color = '#C2257F', drag = null;
bk.addEventListener('pointerdown', e => {
  if (e.button || e.target.closest('.st, .crn')) return;
  if (mode !== 'hand') return penDown(e);
  if (leaf) return; queue++; drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, lx: e.clientX, v: 0, on: false, target: e.target }; bk.setPointerCapture(e.pointerId);
});
bk.addEventListener('pointermove', e => {
  if (pen) return penMove(e); if (!drag) return; const dx = e.clientX - drag.x;
  if (!drag.on && Math.abs(dx) > 8) {
    const dir = dx < 0 ? 1 : -1;
    if (narrow && k > 0 && k < LEAVES && (dir > 0) === (side === 'L')) { drag.pan = dir; return; }
    if (drag.pan) return; if (!begin(dir)) { drag = null; return; } drag.on = true; bk.classList.add('is-drag');
  }
  if (drag.on) { const q = -dx / (PW * (narrow ? 1 : 1.7)); drag.v = .7 * drag.v + .3 * (e.clientX - drag.lx); drag.lx = e.clientX; pose(Math.max(.001, Math.min(.999, leaf.dir > 0 ? q : 1 + q))); }
});
const up = e => {
  if (pen) { pen = null; return; } if (!drag) return; const d = drag; drag = null; bk.classList.remove('is-drag');
  if (d.pan) return void pan(d.pan > 0 ? 'R' : 'L');
  if (d.on) { const fwd = leaf.p + (-d.v / 60) > (leaf.dir > 0 ? .3 : .7); rustle(); return void run(fwd ? 1 : 0, 600); }
  if (e.type === 'pointercancel') return;
  const r = bk.getBoundingClientRect(), x = (e.clientX - r.left) / PW, dr = d.target.closest('.dr');
  if (dr && x > .1 && x < 1.9) return zoom(dr.dataset.n);
  turn(x > 1 ? 1 : -1);
};
bk.addEventListener('pointerup', up); bk.addEventListener('pointercancel', up);
cL.onclick = () => turn(-1); cR.onclick = () => turn(1);
addEventListener('keydown', e => {
  if (e.target.closest('dialog, input') || $('#fbz').open) return;
  if (e.key === 'ArrowRight') turn(1); else if (e.key === 'ArrowLeft') turn(-1); else if (e.key === 'Home') go(0); else if (e.key === 'End') go(LEAVES);
  else if (e.key === 'Escape') setMode('hand');
});

/* ---------- pens ---------- */
let pen = null; const CW = 900, CH = 1200;
function ctx(i) { const p = pages[i]; if (!p) return null; if (!p.ctx) { const c = document.createElement('canvas'); c.width = CW; c.height = CH; p.el.append(c); p.ctx = c.getContext('2d'); p.ctx.lineCap = p.ctx.lineJoin = 'round'; } return p.ctx; }
const at = e => { const r = bk.getBoundingClientRect(); return [(e.clientX - r.left) / PW, (e.clientY - r.top) / PH]; };
function stroke(a, b) {
  [[2 * k - 1, 0], [2 * k, 1]].forEach(([i, o]) => {
    if (!pages[i] || Math.max(a[0], b[0]) < o - .03 || Math.min(a[0], b[0]) > o + 1.03) return; const c = ctx(i);
    c.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over'; c.strokeStyle = color; c.lineWidth = mode === 'erase' ? 54 : 9;
    c.beginPath(); c.moveTo((a[0] - o) * CW, a[1] * CH); c.lineTo((b[0] - o) * CW, b[1] * CH + .01); c.stroke(); });
}
function penDown(e) { if (leaf) return; e.preventDefault(); bk.setPointerCapture(e.pointerId); pen = at(e); stroke(pen, pen); }
function penMove(e) { (e.getCoalescedEvents?.() || [e]).forEach(v => { const q = at(v); stroke(pen, q); pen = q; }); }
function setMode(m, c) { mode = m; if (c) color = c; bk.classList.toggle('is-pen', m !== 'hand');
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m && (!b.dataset.c || b.dataset.c === color))); }
document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => b.getAttribute('aria-pressed') === 'true' ? setMode('hand') : setMode(b.dataset.mode, b.dataset.c));

/* ---------- stickers ---------- */
function stickerDrag(node, e, old) {
  e.preventDefault(); e.stopPropagation(); if (leaf) return; const g = document.createElement('div'); g.className = 'fb__ghost'; g.append(node.firstElementChild.cloneNode(true)); document.body.append(g); if (old) old.style.opacity = 0;
  const sx = e.clientX, sy = e.clientY, mv = v => { g.style.left = v.clientX + 'px'; g.style.top = v.clientY + 'px'; }; mv(e);
  const fin = v => { removeEventListener('pointermove', mv); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); g.remove();
    if (v.type === 'pointercancel') { if (old) old.style.opacity = ''; return; }
    if (Math.hypot(v.clientX - sx, v.clientY - sy) < 6) { if (old) old.style.opacity = ''; return; }
    const [x, y] = at(v), i = x < 1 ? 2 * k - 1 : 2 * k, rot = old?.style.getPropertyValue('--rot'); old?.remove(); if (x < 0 || x > 2 || y < 0 || y > 1 || !pages[i]) return; place(node.firstElementChild, i, x % 1, y, rot); };
  addEventListener('pointermove', mv); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
}
function place(art, i, x, y, rot) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'st is-new'; b.setAttribute('aria-label', 'Sticker. Drag to move, press Delete to peel off'); b.append(art.cloneNode(true));
  b.style.cssText = `left:${pct(x)};top:${pct(y)}`; b.style.setProperty('--rot', rot || (Math.random() * 28 - 14).toFixed(1) + 'deg');
  b.onpointerdown = e => stickerDrag(b, e, b); b.onkeydown = e => { if (e.key === 'Delete' || e.key === 'Backspace') b.remove(); };
  pages[i].el.append(b); setTimeout(() => b.classList.remove('is-new'), 400);
}
document.querySelectorAll('.fb__stk').forEach(s => { s.onpointerdown = e => stickerDrag(s, e);
  s.onclick = () => { if (!leaf && s.dataset.moved !== '1') place(s.firstElementChild, k === LEAVES || (narrow && side === 'L') ? 2 * k - 1 : 2 * k, .25 + Math.random() * .5, .25 + Math.random() * .5); };
  s.addEventListener('pointerdown', e => { s.dataset.moved = '0'; const x = e.clientX, y = e.clientY; addEventListener('pointerup', v => { s.dataset.moved = Math.hypot(v.clientX - x, v.clientY - y) < 6 ? '0' : '1'; setTimeout(() => s.dataset.moved = '0', 50); }, { once: true }); }); });

/* ---------- close-up ---------- */
const z = $('#fbz'); function zoom(n) { z.querySelector('.tb__title').textContent = A[n].c; const i = z.querySelector('img'); i.src = D + n + '.webp'; i.alt = A[n].alt; z.showModal(); }
z.querySelector('.skv__x').onclick = () => z.close(); z.onclick = e => { if (e.target === z) z.close(); };

/* ---------- paper sound: made in code, starts with the visitor's first touch ---------- */
let ac = null, snd = true, swish = null, pat = null;
function paper(sr) { // a rising brush of noise with small crackles
  const n = Math.floor(sr * .42), d = new Float32Array(n); let lp = 0, hp = 0, last = 0, g = 0, peak = 0;
  for (let i = 0; i < n; i++) { const u = i / n, w = Math.random() * 2 - 1, cut = .18 + .5 * u; lp += cut * (w - lp); hp = .86 * (hp + lp - last); last = lp;
    if (Math.random() < 260 / sr) g = .5 + Math.random(); g *= .996; d[i] = hp * (Math.sin(Math.PI * Math.pow(u, .75)) ** 1.6 * .75 + g * Math.sin(Math.PI * u) * .8); peak = Math.max(peak, Math.abs(d[i])); }
  for (let i = 0; i < n; i++) d[i] *= .75 / peak; return d; }
function land(sr) { const n = Math.floor(sr * .12), d = new Float32Array(n); let lp = 0, peak = 0; for (let i = 0; i < n; i++) { const u = i / n; lp += .09 * (Math.random() * 2 - 1 - lp); d[i] = (lp + .12 * Math.sin(2 * Math.PI * 120 * i / sr)) * Math.exp(-u * 7) * Math.min(1, u * 30); peak = Math.max(peak, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] *= .5 / peak; return d; }
function wake() { if (!snd) return; if (!ac) { ac = new AudioContext(); const mk = d => { const b = ac.createBuffer(1, d.length, ac.sampleRate); b.copyToChannel(d, 0); return b; }; swish = mk(paper(ac.sampleRate)); pat = mk(land(ac.sampleRate)); } if (ac.state === 'suspended') ac.resume(); }
['pointerdown', 'pointerup', 'keydown'].forEach(t => addEventListener(t, wake, true));
function play(b, vol, rate) { if (!snd || !ac || ac.state === 'closed') return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(ac.destination); s.start(); }
function rustle(fast) { play(swish, fast ? .6 : .9, (fast ? 1.7 : .85) + Math.random() * .25); }
function thud(hard) { play(pat, hard ? 1 : .55, hard ? .8 : 1.2); }
const HUSH = $('#snd span'); $('#snd').onclick = e => { snd = !snd; if (snd) { wake(); rustle(); } e.currentTarget.setAttribute('aria-pressed', snd); HUSH.textContent = snd ? 'Sound on' : 'Sound off'; };

/* ---------- contact strip ---------- */
const strip = $('.fb__strip'); const th = (n, html, s, label, c = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fb__th ' + c; b.dataset.k = n; b.innerHTML = html; b.setAttribute('aria-label', label); b.title = label; b.onclick = () => go(n, s); strip.append(b); };
th(0, '<img src="assets/images/san-still-hq.webp" alt="">', 'R', 'Front cover', 'fb__th--cover');
order.forEach((s, i) => th(i + 1, `<img src="assets/images/sketchbook/spreads/${i + 1}.webp" alt="" draggable="false">`, 'L', s.filter(n => n[0] !== '#').map(n => A[n].c).join(' and ') || 'Your turn'));

setMode('hand'); size(); new ResizeObserver(size).observe(bed);
})();

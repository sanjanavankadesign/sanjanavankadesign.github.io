// MAKEOVER.EXE: Paint-style makeup app. Everything stays in the browser; nothing is saved or sent.
(function () {
    const $ = (id) => document.getElementById(id);
    const face = $('face');
    if (!face) return;
    const P = {
        eyeshadow: { n: 'Eyeshadow', v: 'eyeshadow-opacity', c: { 'Chrome silver': '#C9CCD6', 'Indigo': '#3B347E', 'Plum': '#7A3E6E', 'Teal': '#1D8A80', 'Gold': '#C79A3A' } },
        liner: { n: 'Liner', v: 'wing-opacity', c: { 'Black': '#120A08', 'Cobalt': '#2348C7', 'Teal': '#0E6E68' } },
        blush: { n: 'Blush', v: 'blush-opacity', c: { 'Rose': '#D9466F', 'Coral': '#EE6A4A', 'Berry': '#9E2A55' } },
        highlight: { n: 'Highlight', v: 'highlight-opacity' },
        lipstick: { n: 'Lipstick', v: 'lipstick-opacity', c: { 'Nude': '#A8644C', 'Brick': '#9A3B2C', 'Berry': '#8A1F45', 'Hot pink': '#D6337F', 'Plum': '#5E1F3D' } },
        gloss: { n: 'Gloss', v: 'gloss-opacity' }
    };
    const varName = { eyeshadow: 'eyeshadow', liner: 'liner', blush: 'blush', lipstick: 'lipstick' };
    // A task: use tool k (optionally a shade) until the amount is between min and max
    const T = (k, shade = null, min = .4, max = 1, how = null) => ({ k, shade, min, max, how });
    const ok = (t) => s[t.k].a >= t.min && s[t.k].a <= t.max + .001 && (!t.shade || s[t.k].c === t.shade);
    const how = (t) => { const h = t.how || t.shade || ({ highlight: 'A soft glow', gloss: 'A shiny finish' })[t.k] || 'Any shade'; return h[0].toUpperCase() + h.slice(1); };
    const B = [
        { f: 'layr_labs.look', n: 'Layr Labs', y: '2026 – now', img: 'layr', d: 'Fresh listing, good light. Soft and polished.',
          c: [T('lipstick','Nude'), T('highlight'), T('gloss')],
          u: 'At Layr Labs I design a property listing portal end to end, from user flows to high-fidelity screens.', l: ['Visit layrlabs.in ↗', 'https://layrlabs.in', true] },
        { f: 'leoforce.look', n: 'Leoforce', y: '2025 – 2026', img: 'leoforce', d: 'Recruiting, but make it a statement.',
          c: [T('eyeshadow','Indigo'), T('liner',null,.7,1,'full wing'), T('lipstick','Berry')],
          u: 'At Leoforce I redesigned Connect, a recruiting tool for freelance recruiters, after 22 interviews with recruiters and candidates.', l: ['Read the case study', 'case-studies/case-study-1.html'] },
        { f: 'tata_boeing.look', n: 'Tata Boeing', y: '2025', img: 'tataboeing', d: 'Aircraft chrome. Make the wing fly.',
          c: [T('eyeshadow','Chrome silver'), T('liner',null,.7,1,'full wing'), T('highlight')],
          u: 'At Tata Boeing I turned legacy aerospace drawings into 3D models in CATIA V5, applying GD&T.', l: ['Open my resume ↗', 'assets/docs/Sanjana_Vanka_Resume.pdf', true] },
        { f: 'deloitte.look', n: 'Deloitte', y: '2025', img: 'deloitte', d: '1:100 scale. Tiny details, big effect.',
          c: [T('blush',null,.25,.8,'a light flush'), T('eyeshadow','Teal',.3), T('liner',null,.2,.75,'thin wing')],
          u: 'At Deloitte I designed and built tiny 1:100 models for a diorama of a futuristic mall.', l: ['Open my resume ↗', 'assets/docs/Sanjana_Vanka_Resume.pdf', true] },
        { f: 'woxsen.look', n: 'Woxsen', y: '2022 – 2026', img: 'woxsen', d: 'Graduation day. Gold, glow and a little drama.',
          c: [T('eyeshadow','Gold'), T('highlight'), T('lipstick','Hot pink')],
          u: 'At Woxsen my design thesis was PATH, a platform for early-stage design founders in India.', l: ['Read about PATH', 'case-studies/case-study-2.html'] },
        { f: 'free_play.look', n: 'Free play', y: 'any time', img: null, d: 'No brief. Do whatever you want.', c: [],
          u: 'Fun fact: I collect can tabs. 217 and counting.', l: ['Back to the desktop', 'index.html'] }
    ];
    let s, b = null, pr = 'eyeshadow';
    const KEY = 'makeover-done';
    let done = [];
    try { done = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { done = []; }
    const markDone = (f) => { if (!done.includes(f)) done.push(f); try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} renderFiles(); };
    const briefs = () => B.filter((x) => x.c.length);
    const fresh = () => { s = {}; for (const k in P) s[k] = { c: P[k].c ? Object.keys(P[k].c)[0] : null, a: 0 }; };

    function paint(svg = face) {
        for (const k in P) {
            svg.style.setProperty('--' + P[k].v, s[k].a.toFixed(2));
            if (P[k].c) svg.style.setProperty('--' + varName[k], P[k].c[s[k].c]);
        }
        if (svg !== face) return;
        $('amt').style.width = s[pr].a * 100 + '%';
        { const pc = Math.round(s[pr].a * 100), tk0 = b && b.c.find((t) => t.k === pr);
          const aim = tk0 ? ` · aim ${Math.round(tk0.min * 100)}–${Math.round(Math.min(1, tk0.max) * 100)}%` : '';
          $('meter').setAttribute('aria-valuenow', pc); $('meter').setAttribute('aria-valuetext', pc + '%' + aim);
          $('amt-txt').textContent = pc + '%' + aim; }
        if (b) {
            const n = b.c.filter(ok).length, all = b.c.length && n === b.c.length;
            document.querySelectorAll('#todo .task').forEach((el, i) => {
                const t = b.c[i], d = ok(t);
                el.classList.toggle('is-done', d); el.classList.toggle('is-cur', t.k === pr);
                el.querySelector('.task__st').textContent = d ? 'Done ✓' : 'To do';
            });
            $('prog').textContent = b.c.length ? `${n} of ${b.c.length} done` : 'No brief, just play';
            $('progbar').style.width = (b.c.length ? n / b.c.length * 100 : 100) + '%';
            $('st-brief') && ($('st-brief').textContent = b.c.length ? `${n} of ${b.c.length} done` : 'Free play');
            document.querySelectorAll('[data-save].b98').forEach((e) => e.classList.toggle('is-ready', !!all));
            if (all && !b.won) { b.won = true; say(line('won')); }
            if (!all) b.won = false;
            const tk = b.c.find((t) => t.k === pr), z = $('zone');
            z.hidden = !tk; if (tk) { z.style.left = tk.min * 100 + '%'; z.style.width = (Math.min(1, tk.max) - tk.min) * 100 + '%'; }
        }
    }
    function ui() {
        document.querySelectorAll('.tool').forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.p === pr)));
        $('toolname').textContent = P[pr].n;
        const sw = $('swatches'); sw.replaceChildren();
        if (P[pr].c) {
            for (const [n, h] of Object.entries(P[pr].c)) {
                const e = document.createElement('button');
                e.type = 'button'; e.className = 'sw'; e.style.background = h; e.title = n;
                e.setAttribute('aria-label', n); e.setAttribute('aria-pressed', String(s[pr].c === n));
                e.onclick = () => { if (b) snap(); s[pr].c = n; ui(); say(line('shade', n.toLowerCase())); };
                sw.append(e);
            }
            $('cur').style.background = P[pr].c[s[pr].c];
            $('palhint').textContent = s[pr].c;
        } else {
            $('cur').style.background = 'linear-gradient(135deg,#fff,#F6E2C8)';
            $('palhint').textContent = 'No shade to pick for ' + P[pr].n.toLowerCase();
        }
        $('st-tool') && ($('st-tool').textContent = P[pr].n);
        drawGuides();
        paint();
    }
    let st;
    const rnd = (a) => a[Math.random() * a.length | 0];
    // her lines; {c} = current shade
    const L = {
        start: ['Okay, I trust you. Mostly.', 'Be gentle, I have a meeting after this.', 'Make me look like I shipped on time.', 'Brush ready? Let’s go.'],
        free: ['Go wild. I won’t look until you’re done.', 'No brief. No rules. Slightly scared.', 'Free play! Do your worst. Best. Do your best.'],
        first: ['Ooh, {c}.', '{c}? I like where this is going.', 'Oh, {c}. Bold choice.', '{c}. Very main character.'],
        blushMax: ['That’s… a lot of blush.', 'I look like I just ran a design sprint.', 'Blush level: just got complimented.'],
        linerMax: ['Okay, that wing is sharp ;)', 'That wing could cut a deadline.', 'Winged liner: fully deployed.'],
        glossMax: ['Glossy enough to see my reflection.', 'I am now 40% shine.'],
        hlMax: ['I’m glowing. Like, literally.', 'Somebody call the brightness slider.'],
        over: ['Whoa, too much! Erase a little?', 'Easy there, that’s past the brief.', 'Love the energy. Maybe dial it back?'],
        task: ['Nailed it ✦', 'One down!', 'Chef’s kiss.', 'Yes! Next task.', 'Pixel perfect.'],
        won: ['Brief complete! Save your look.', 'Client approved! Hit Save.', 'Shipped it. Save your look ✦'],
        shade: ['{c}? Bold.', 'Ooh, {c} it is.', '{c}. Iconic.', 'Switching to {c}. Love.'],
        tool: { eyeshadow: 'Eyes first. Smart.', liner: 'Steady hand, please.', blush: 'A little colour on the cheeks.', highlight: 'Time to glow.', lipstick: 'The lips! The best part.', gloss: 'Shine time.' },
        miss: ['That’s my forehead.', 'Close! Try {z}.', 'Hmm, try {z}.', 'Wrong spot, try {z}.'],
        erase: ['Erased. Clean slate.', 'Gone. Like it never happened.', 'Poof.'],
        undo: ['Undone.', 'Ctrl+Z, my favourite shortcut.', 'Back in time.'],
        surprise: ['I trust you. Kind of.', 'Chaos mode activated.', 'Surprise! Is it a good one?'],
        idle: ['Still there? My face is waiting.', 'Psst, drag on my face.', 'I promise I don’t bite.', 'Take your time, I’m not going anywhere.']
    };
    const line = (k, c) => rnd(L[k]).replace(/\{c\}/g, c || '').replace(/^./, (m) => m.toUpperCase());
    const say = (t) => { const e = $('balloon'); e.textContent = t; e.classList.add('is-on'); clearTimeout(st); st = setTimeout(() => e.classList.remove('is-on'), 1700); };
    function add(x) {
        if (!b) { nudge(); return; }
        const o = s[pr].a, wasWon = b.won; s[pr].a = Math.min(1, o + x); paint(); const n = s[pr].a;
        if (b.won && !wasWon) return;
        const tk = b.c.find((t) => t.k === pr), cn = (s[pr].c || P[pr].n).toLowerCase();
        if (tk && !(o >= tk.min && o <= tk.max + .001 && (!tk.shade || s[pr].c === tk.shade)) && ok(tk)) say(line('task'));
        else if (tk && o <= tk.max && n > tk.max + .001) say(line('over'));
        else if (pr === 'blush' && o < .85 && n >= .85) say(line('blushMax'));
        else if (pr === 'liner' && o < .9 && n >= .9) say(line('linerMax'));
        else if (pr === 'gloss' && o < .9 && n >= .9) say(line('glossMax'));
        else if (pr === 'highlight' && o < .9 && n >= .9) say(line('hlMax'));
        else if (o < .3 && n >= .3) say(line('first', cn));
    }

    // Where each product goes, as ellipses in the face's 600x800 drawing: [cx, cy, rx, ry]
    const Z = {
        eyeshadow: [[238, 312, 62, 34], [362, 312, 62, 34]],
        liner: [[232, 325, 70, 26], [368, 325, 70, 26]],
        blush: [[234, 396, 46, 32], [366, 396, 46, 32]],
        highlight: [[222, 366, 36, 20], [378, 366, 36, 20], [300, 380, 16, 40]],
        lipstick: [[300, 473, 50, 30]],
        gloss: [[300, 473, 50, 30]]
    };
    const paper = $('paper'), guides = $('guides');
    const VB = face.viewBox.baseVal; // the face is cropped to head and shoulders
    // No outlines: a soft glow fades in and out once, where the chosen product goes
    function drawGuides() {
        guides.replaceChildren(...Z[pr].map(([x, y, rx, ry]) => {
            const g = document.createElement('i');
            Object.assign(g.style, { left: (x - rx - VB.x) / VB.width * 100 + '%', top: (y - ry - VB.y) / VB.height * 100 + '%', width: rx * 2 / VB.width * 100 + '%', height: ry * 2 / VB.height * 100 + '%' });
            return g;
        }));
        guides.hidden = !b;
        guides.classList.remove('is-flash'); void guides.offsetWidth; guides.classList.add('is-flash');
    }
    const toSvg = (e) => { const r = face.getBoundingClientRect(); return [VB.x + (e.clientX - r.left) / r.width * VB.width, VB.y + (e.clientY - r.top) / r.height * VB.height]; };
    const inZone = ([x, y]) => Z[pr].some(([cx, cy, rx, ry]) => ((x - cx) / (rx * 1.15)) ** 2 + ((y - cy) / (ry * 1.25)) ** 2 <= 1);

    // Undo, like Paint
    const hist = [];
    const snap = () => { hist.push(JSON.stringify(s)); if (hist.length > 40) hist.shift(); $('undo').disabled = false; };
    function undo() { if (!hist.length || !b) return; s = JSON.parse(hist.pop()); $('undo').disabled = !hist.length; ui(); say(line('undo')); }
    $('undo').onclick = undo;
    document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !(e.target.closest && e.target.closest('input, textarea'))) { e.preventDefault(); undo(); } });

    // tools
    document.querySelectorAll('.tool').forEach((t) => t.addEventListener('click', () => { const was = pr; pr = t.dataset.p; ui(); if (b && was !== pr) say(L.tool[pr]); }));
    $('more').onclick = () => { if (b) snap(); const before = b ? b.c.filter(ok).length : 0; add(.34); if (b) { const r = paper.getBoundingClientRect(), z = Z[pr][0], x = (z[0] - VB.x) / VB.width * r.width, y = (z[1] - VB.y) / VB.height * r.height; for (let i = 0; i < 4; i++) star(x, y, false); if (b.c.filter(ok).length > before) { for (let i = 0; i < 6; i++) star(x, y, true); chime(); } } };
    $('wipe').onclick = () => { if (!b) { nudge(); return; } snap(); s[pr].a = 0; paint(); say(line('erase')); };

    // Brush feel: a tool-shaped cursor, a soft trail that follows the stroke, sparkles and optional sound
    const brush = $('brush'), trail = $('trail'), tctx = trail.getContext('2d');
    const colour = () => P[pr].c ? P[pr].c[s[pr].c] : '#FFF3D6';
    const BR = { eyeshadow: 26, liner: 8, blush: 40, highlight: 30, lipstick: 14, gloss: 18 }; // brush size in px at 360px wide
    const bsize = () => BR[pr] * paper.clientWidth / 360;
    function fitTrail() { const d = devicePixelRatio || 1; trail.width = paper.clientWidth * d; trail.height = paper.clientHeight * d; tctx.setTransform(d, 0, 0, d, 0, 0); }
    new ResizeObserver(fitTrail).observe(paper);
    let fading = false;
    function fade() {
        tctx.save(); tctx.globalCompositeOperation = 'destination-out'; tctx.fillStyle = 'rgba(0,0,0,.08)';
        tctx.fillRect(0, 0, trail.width, trail.height); tctx.restore();
        if (dn || fading) requestAnimationFrame(fade);
    }
    function stroke(x0, y0, x1, y1) {
        const w = bsize();
        tctx.strokeStyle = colour(); tctx.lineCap = 'round'; tctx.lineJoin = 'round';
        tctx.globalAlpha = pr === 'liner' ? .5 : .22; tctx.lineWidth = w; tctx.shadowColor = colour(); tctx.shadowBlur = pr === 'liner' ? 2 : w / 2;
        tctx.beginPath(); tctx.moveTo(x0, y0); tctx.lineTo(x1, y1); tctx.stroke(); tctx.globalAlpha = 1; tctx.shadowBlur = 0;
    }
    function star(x, y, big) {
        const d = document.createElement('i'); d.className = 'twinkle' + (big ? ' is-big' : ''); d.textContent = '✦';
        d.style.left = x + (Math.random() - .5) * 30 + 'px'; d.style.top = y + (Math.random() - .5) * 20 + 'px';
        paper.append(d); setTimeout(() => d.remove(), 900);
    }
    // Sound: off by default; soft brush swish and a chime when a task is done
    let ac = null, soundOn = false;
    $('sound').onclick = (e) => { soundOn = !soundOn; e.currentTarget.textContent = 'Sound: ' + (soundOn ? 'on' : 'off'); e.currentTarget.setAttribute('aria-pressed', String(soundOn)); if (soundOn && !ac) ac = new (window.AudioContext || window.webkitAudioContext)(); };
    function swish(v) {
        if (!soundOn || !ac) return;
        const n = ac.createBufferSource(), buf = ac.createBuffer(1, ac.sampleRate * .08, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
        const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = pr === 'liner' ? 3200 : 1400 + v * 1200; f.Q.value = .8;
        const g = ac.createGain(); g.gain.value = .05; n.buffer = buf; n.connect(f).connect(g).connect(ac.destination); n.start();
    }
    function chime() {
        if (!soundOn || !ac) return;
        [880, 1320].forEach((fr, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .09; o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .5); });
    }
    let dn = false, px, py, lx, ly, miss = 0, lastFx = 0, lastSound = 0;
    face.addEventListener('pointerdown', (e) => {
        if (!b) { nudge(); return; }
        snap(); dn = true; fading = false; miss = 0; px = e.clientX; py = e.clientY;
        const r = paper.getBoundingClientRect(); lx = e.clientX - r.left; ly = e.clientY - r.top;
        face.setPointerCapture(e.pointerId); brush.classList.add('is-down'); requestAnimationFrame(fade);
    });
    const up = () => {
        if (!dn) return; dn = false; fading = true; setTimeout(() => { fading = false; }, 900); brush.classList.remove('is-down');
        if (miss > 25) say(rnd(L.miss).replace('{z}', ({ eyeshadow: 'the eyelids', liner: 'the lash line', blush: 'the cheeks', highlight: 'the cheekbones', lipstick: 'the lips', gloss: 'the lips' })[pr]));
        miss = 0;
    };
    face.addEventListener('pointerup', up);
    face.addEventListener('pointercancel', up);
    face.addEventListener('pointerleave', () => { brush.hidden = true; });
    face.addEventListener('pointermove', (e) => {
        const pt = toSvg(e), r = paper.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        $('st-xy') && ($('st-xy').textContent = Math.round(pt[0]) + ', ' + Math.round(pt[1]) + 'px');
        if (b && e.pointerType === 'mouse') {
            const w = bsize(); brush.hidden = false; brush.dataset.tool = pr;
            Object.assign(brush.style, { width: w + 'px', height: w + 'px', transform: `translate(${x - w / 2}px, ${y - w / 2}px)`, '--c': colour() });
        }
        if (!dn) return;
        const dist = Math.hypot(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY;
        if (inZone(pt)) {
            stroke(lx, ly, x, y);
            const before = b.c.filter(ok).length;
            add(dist * .003);
            const now = performance.now();
            if (now - lastFx > 90) { star(x, y, false); lastFx = now; }
            if (now - lastSound > 70) { swish(s[pr].a); lastSound = now; }
            if (b.c.filter(ok).length > before) { for (let i = 0; i < 6; i++) star(x, y, true); chime(); }
        } else miss += dist / 10;
        lx = x; ly = y;
    });

    // New look dialog
    const dNew = $('d-new'), dSave = $('d-save'), dDone = $('d-done');
    function renderFiles() {
        const list = $('files'); list.replaceChildren();
        briefs().forEach((x) => {
            const li = document.createElement('li'), btn = document.createElement('button'), isDone = done.includes(x.f);
            btn.type = 'button'; if (isDone) btn.classList.add('is-done');
            btn.innerHTML = `<img src="assets/images/stickers/${x.img}.webp" alt="" width="52" height="52">`
                + `<span><span class="fn">${x.n}</span><span class="fd">${x.d}</span><span class="fm">${x.f} · ${x.y}</span></span>`
                + `<span class="ff">${isDone ? '✓ Done' : ''}</span>`;
            btn.setAttribute('aria-label', `${x.n}. ${x.d}${isDone ? ' Done.' : ''}`);
            btn.onclick = () => start(x);
            li.append(btn); list.append(li);
        });
        const n = briefs().filter((x) => done.includes(x.f)).length;
        $('pick-count').textContent = `${n} of ${briefs().length} looks done`;
        $('w-count').textContent = n ? `${n} of ${briefs().length} looks done` : `${briefs().length} looks`;
        $('w-start').textContent = n ? 'Keep playing' : 'Start';
    }
    $('free').onclick = () => start(B.find((x) => !x.c.length));
    let nt;
    function nudge() { const w = $('welcome'); if (w.hidden) { openNew(); return; } w.classList.remove('is-nudge'); void w.offsetWidth; w.classList.add('is-nudge'); clearTimeout(nt); nt = setTimeout(() => w.classList.remove('is-nudge'), 600); $('w-start').focus(); }
    $('w-start').onclick = () => openNew();
    function openNew() { if (!dNew.open) dNew.showModal(); }
    function start(x) {
        b = x; fresh(); pr = 'eyeshadow'; hist.length = 0; $('undo').disabled = true;
        $('brief-img').hidden = !x.img; if (x.img) $('brief-img').src = `assets/images/stickers/${x.img}.webp`;
        $('brief-name').textContent = x.n; $('brief-d').textContent = x.d;
        $('wintitle').textContent = x.f + ' - MAKEOVER.EXE';
        $('todo').innerHTML = x.c.map((t, i) => `<li><button type="button" class="task" data-i="${i}"><span class="task__n">${i + 1}</span>`
            + `<span class="task__ic" aria-hidden="true">${document.querySelector('.tool[data-p="' + t.k + '"] svg').outerHTML}</span>`
            + `<span class="task__t"><b>${P[t.k].n}</b><span>${how(t)}</span></span><span class="task__st">To do</span></button></li>`).join('');
        $('todo').querySelectorAll('.task').forEach((el) => el.addEventListener('click', () => { const t = x.c[el.dataset.i]; pr = t.k; if (t.shade) s[t.k].c = t.shade; ui(); }));
        $('brief-tasks').hidden = !x.c.length;
        if (x.c.length) { pr = x.c[0].k; if (x.c[0].shade) s[pr].c = x.c[0].shade; }
        $('paper').classList.remove('is-idle'); $('welcome').hidden = true;
        dNew.close(); ui(); say(x.c.length ? line('start') : line('free'));
    }
    document.querySelectorAll('[data-new]').forEach((e) => e.addEventListener('click', openNew));
    document.querySelectorAll('[data-close]').forEach((e) => e.addEventListener('click', () => e.closest('dialog').close()));

    // Surprise me
    const pick = (a) => a[Math.random() * a.length | 0];
    $('surprise').onclick = () => { if (!b) { nudge(); return; } snap(); for (const k in P) { if (P[k].c) s[k].c = pick(Object.keys(P[k].c)); s[k].a = .35 + Math.random() * .5; } ui(); say(line('surprise')); };

    // Save as: joke review + note
    document.querySelectorAll('[data-save]').forEach((e) => e.addEventListener('click', () => {
        if (!b) { nudge(); return; }
        const d = b.c.filter(ok).length, n = b.c.length;
        $('fname').value = b.f.replace('.look', '_by_you.look');
        $('rev').innerHTML = [
            ['Followed the brief', n ? `${d} of ${n}. ${d === n ? 'Exceeds expectations.' : 'Interprets feedback creatively.'}` : 'There was no brief. Bold.'],
            ['Blending', s.eyeshadow.a > .4 ? 'Strong collaboration between lid and brow.' : 'Could use more eyeshadow.'],
            ['Blush', s.blush.a > .85 ? 'Took full ownership. Maybe too much.' : s.blush.a > .2 ? 'Balanced and thoughtful.' : 'Shy. We love a quiet cheek.'],
            ['Liner', s.liner.a > .7 ? 'Sharp enough to cut a deadline.' : 'Room to grow.']
        ].map((r) => `<li><b>${r[0].toUpperCase()}</b>${r[1]}</li>`).join('');
        dSave.showModal();
    }));
    $('save-ok').onclick = () => {
        const c = face.cloneNode(true); c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true');
        $('card-face').replaceChildren(c); paint(c);
        $('card-name').textContent = $('fname').value || b.f;
        const note = $('note').value.trim();
        $('card-note').textContent = note ? '“' + note + '”' : '';
        $('done-title').textContent = b.n + ' unlocked';
        $('fact').textContent = b.u;
        const a = $('done-link'); a.textContent = b.l[0]; a.href = b.l[1];
        if (b.l[2]) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } else { a.removeAttribute('target'); a.removeAttribute('rel'); }
        dSave.close(); markDone(b.f); $('share').hidden = true; dDone.showModal();
        $('hired').hidden = !(b.f && briefs().every((x) => done.includes(x.f)));
        sendNote(note, $('card-name').textContent, b);
    };
    $('again').onclick = () => { dDone.close(); $('note').value = ''; openNew(); };

    // ---- notes reach Sanjana by email (Web3Forms; the key is meant to be public) ----
    const W3F = '5a8d4745-3a09-4822-9517-50706b89a4bb';
    async function sendNote(note, look, br) {
        const st = $('note-status'); st.textContent = '';
        if (!note) return;
        st.textContent = 'Sending your note…';
        const ref = window.svRef ? window.svRef() : '';
        try {
            const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({ access_key: W3F, subject: 'Makeover.exe note: ' + look, from_name: 'Makeover.exe', message: note,
                    look, brief: br && br.n ? br.n : 'Free play', ref: ref || 'none', page: location.href.split('#')[0] }) });
            const d = await r.json().catch(() => ({}));
            st.textContent = r.ok && d.success !== false ? 'Note sent to Sanjana ✓' : 'Your note couldn’t be sent. Try again later.';
        } catch (e) { st.textContent = 'Your note couldn’t be sent (offline?).'; }
    }

    // ---- share ----
    const SITE = 'https://sanjanavankadesign.github.io/makeover.html';
    const cap = () => {
        const nm = $('card-name').textContent;
        return $('plug').checked
            ? `I just did "${nm}" in MAKEOVER.EXE ✦ a tiny game by product designer Sanjana Vanka (linkedin.com/in/sanjana-vanka). She's open to new roles. Play it or open my look:`
            : `I just did "${nm}" in MAKEOVER.EXE ✦ Play it or open my look:`;
    };
    const KS = Object.keys(P);
    const lookUrl = () => {
        const code = KS.map((k) => (P[k].c ? Object.keys(P[k].c).indexOf(s[k].c) : 0) + '-' + Math.round(s[k].a * 100)).join('.');
        const r = window.svRef && window.svRef(); return SITE + (r ? '?ref=' + r : '') + '#look=' + code + '&n=' + encodeURIComponent(($('card-name').textContent || 'my look').slice(0, 40));
    };
    const msg = (t) => { $('sh-msg').textContent = t; };
    async function cardPng() {
        const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const g = cv.getContext('2d');
        const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#F6D9EC'); bg.addColorStop(1, '#D9D2F4');
        g.fillStyle = bg; g.fillRect(0, 0, W, H);
        const live = $('card-face').querySelector('svg'), s = live.cloneNode(true);
        const a1 = live.querySelectorAll('*'), a2 = s.querySelectorAll('*');
        a1.forEach((el, i) => { if (el.closest('defs') && el.tagName !== 'stop') return; const cs = getComputedStyle(el);
            a2[i].setAttribute('style', ['fill', 'stroke', 'opacity', 'fill-opacity', 'stroke-opacity', 'display', 'mix-blend-mode', 'stop-color', 'stop-opacity'].map((k) => k + ':' + cs.getPropertyValue(k).replace(/url\("[^"#]*#([^"]+)"\)/g, 'url(#$1)')).join(';')); });
        s.setAttribute('width', 685); s.setAttribute('height', 1060);
        const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)], { type: 'image/svg+xml' }));
        const im = new Image(); im.src = url; await im.decode().catch(() => new Promise((r) => { im.onload = r; }));
        g.drawImage(im, 197, 30, 685, 1060); URL.revokeObjectURL(url);
        g.fillStyle = 'rgba(255,255,255,.88)'; g.fillRect(0, H - 250, W, 250);
        g.fillStyle = '#C2257F'; g.font = '700 54px Michroma, sans-serif'; g.fillText($('card-name').textContent.slice(0, 26), 70, H - 160);
        g.fillStyle = '#2A1F33'; g.font = '34px Geist, sans-serif';
        g.fillText($('plug').checked ? 'Made in MAKEOVER.EXE · by Sanjana Vanka, product designer' : 'Made in MAKEOVER.EXE', 70, H - 95);
        g.fillStyle = '#7A6A86'; g.fillText($('plug').checked ? 'linkedin.com/in/sanjana-vanka' : 'sanjanavankadesign.github.io', 70, H - 45);
        return new Promise((r) => cv.toBlob(r, 'image/png'));
    }
    async function download() {
        const a = document.createElement('a'); a.href = URL.createObjectURL(await cardPng());
        a.download = ($('card-name').textContent || 'my-look').replace(/[^\w.-]+/g, '-') + '.png'; a.click();
    }
    const nat = document.querySelector('[data-sh="native"]'); if (navigator.share) nat.hidden = false;
    $('share-btn').onclick = () => { $('share').hidden = !$('share').hidden; msg(''); };
    $('share').addEventListener('click', async (e) => {
        const k = e.target.closest('[data-sh]')?.dataset.sh; if (!k) return;
        const t = cap(), open = (u) => window.open(u, '_blank', 'noopener'); window.svEvent && window.svEvent('share-' + k);
        try {
            if (k === 'x') open('https://x.com/intent/post?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(lookUrl()));
            if (k === 'li') { await navigator.clipboard.writeText(t + ' ' + lookUrl()).catch(() => {}); open('https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(lookUrl())); msg('Caption copied, paste it into your LinkedIn post.'); }
            if (k === 'ig') { await download(); await navigator.clipboard.writeText(t + ' ' + lookUrl()).catch(() => {}); msg('Image saved and caption copied. Post it to your story or feed from the Instagram app.'); }
            if (k === 'dl') { await download(); msg('Saved.'); }
            if (k === 'copy') { await navigator.clipboard.writeText(lookUrl()); msg('Link to your look copied.'); }
            if (k === 'native') { const f = new File([await cardPng()], 'my-look.png', { type: 'image/png' }); await navigator.share(navigator.canShare?.({ files: [f] }) ? { files: [f], text: t, url: lookUrl() } : { text: t, url: lookUrl() }); }
        } catch (err) { if (err.name !== 'AbortError') msg('Could not share, try Download.'); }
    });

    // keyboard: focus the face and press Enter or Space to apply a layer
    face.setAttribute('tabindex', '0'); face.setAttribute('role', 'button');
    face.setAttribute('aria-label', "Sanjana's face. Drag on it, or press Enter or Space, to apply the selected product.");
    face.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('more').click(); } });
    // gentle nudge if nobody paints for a while (at most 3 times)
    let idleT, idleN = 0;
    const poke = () => { clearTimeout(idleT); if (idleN >= 3) return; idleT = setTimeout(() => { if (b && !b.won && !document.querySelector('dialog[open]') && $('welcome').hidden) { idleN++; say(line('idle')); } poke(); }, 14000); };
    ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, poke)); poke();
    renderFiles(); fresh(); ui(); $('paper').classList.add('is-idle');
    // opened from someone's shared look
    const hp = new URLSearchParams(location.hash.slice(1)), lk = hp.get('look');
    if (lk) {
        lk.split('.').forEach((v, i) => { const k = KS[i]; if (!k) return; const [ci, a] = v.split('-').map(Number);
            if (P[k].c) { const cs = Object.keys(P[k].c); if (cs[ci]) s[k].c = cs[ci]; }
            if (a >= 0 && a <= 100) s[k].a = a / 100; });
        paint(); $('paper').classList.remove('is-idle');
        const w = $('welcome'); w.classList.add('is-shared');
        w.querySelector('.mk-welcome__k').textContent = 'A SHARED LOOK';
        w.querySelector('h2').textContent = (hp.get('n') || 'Someone’s look').slice(0, 40);
        w.querySelector('.mk-welcome__lead').textContent = 'Someone did my makeup and sent you this. Think you can do better?';
        $('w-start').textContent = 'Make your own';
        $('w-start').onclick = () => { history.replaceState(null, '', location.pathname); w.classList.remove('is-shared'); fresh(); paint(); openNew(); };
    }

    // ---- phone dock: current task, amount and Save pinned under the face ----
    (function () {
        const dock = $('dock'); if (!dock) return;
        const sync = () => {
            const on = document.querySelector('.mk-tasks .task.is-on b, .mk-tasks .task.is-on .task__n');
            const t = on ? on.textContent : $('brief-name').textContent;
            const set = (el, v) => { if (el.textContent !== v) el.textContent = v; };
            set($('dock-t'), t);
            const v = +($('meter').getAttribute('aria-valuenow') || 0);
            const wv = Math.min(100, v) + '%'; if ($('dock-bar').style.width !== wv) $('dock-bar').style.width = wv; set($('dock-n'), v + '%');
            const sv = document.querySelector('.mk-side .mk-save');
            const rdy = !!(sv && sv.classList.contains('is-ready')); if ($('dock-save').classList.contains('b98--pink') !== rdy) $('dock-save').classList.toggle('b98--pink', rdy);
            document.body.classList.toggle('mk-started', $('welcome').hidden || getComputedStyle($('welcome')).display === 'none');
        };
        let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; sync(); }); }).observe(document.querySelector('.mk-body'), { subtree: true, attributes: true, childList: true, characterData: true });
        $('dock-save').addEventListener('click', () => { const sv = document.querySelector('.mk-side .mk-save'); if (sv) sv.click(); });
        sync();
    })();
})();

// Seasonal desktop themes, switched by the visitor's own date.
//   Christmas  1 to 25 December
//   New Year   26 December to 5 January: fireworks build up to midnight on the 31st, then it says Happy New Year
// Preview any moment with ?on=2026-12-31T23:59:45 (the clock runs on from there).
(() => {
    const desk = document.getElementById('top'), tray = document.querySelector('.tray'), bar = document.querySelector('.taskbar');
    if (!desk || !tray || !bar) return;
    const asked = Date.parse(new URLSearchParams(location.search).get('on') || ''), shift = isNaN(asked) ? 0 : asked - Date.now();
    const now = () => new Date(Date.now() + shift);
    const season = (d) => { const m = d.getMonth(), n = d.getDate(); return m === 11 ? (n <= 25 ? 'xmas' : 'newyear') : m === 0 && n <= 5 ? 'newyear' : ''; };
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const store = { get(k) { try { return localStorage.getItem('festive-' + k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('festive-' + k, v); } catch (e) { /* private mode */ } } };
    const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
    const rnd = (a, b) => a + Math.random() * (b - a);
    const IMG = 'assets/images/festive/';
    let theme = '', on = false, parts = [];
    const put = (parent, el) => { parent.append(el); parts.push(el); return el; };

    // ---------- String of lights (both themes) ----------
    const COLORS = { xmas: ['#FF5FB0', '#A77BFF', '#6FB6FF', '#FFF3FB'], newyear: ['#FFE3A8', '#FFF3FB', '#FF9AD2', '#FFF3FB'] };
    let lights;
    const hang = () => {
        const C = COLORS[theme], w = desk.clientWidth, n = Math.max(3, Math.round(w / 210)), s = w / n;
        let d = 'M0 5', b = '', i = 0;
        for (let k = 0; k < n; k++) {
            d += ` Q${(k + .5) * s} 33 ${(k + 1) * s} 5`;
            for (const t of [.12, .37, .63, .88]) {
                const x = (k + t) * s, y = 5 + 56 * t * (1 - t);
                b += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((t - .5) * -26).toFixed(0)})"><rect x="-3" y="-1" width="6" height="6" rx="1.5" fill="#4A2B78"/><path class="fx-b" style="--c:${C[i % 4]};--i:${i % 4}" d="M-4 5h8c2.500 5-1 11-4 14-3-3-6.500-9-4-14z"/><path d="M-2 8c-1 3 0 5 1 7" fill="none" stroke="#fff" stroke-width="1.300" stroke-linecap="round" opacity=".8"/></g>`;
                i++;
            }
        }
        lights.innerHTML = `<svg width="${w}" height="60"><path d="${d}" fill="none" stroke="#4A2B78" stroke-width="2"/>${b}</svg>`;
    };

    // ---------- Sky: snow or fireworks on one canvas ----------
    let sky, g, W = 0, H = 0, bits = [], raf = 0, last = 0, next = 0, near = true;
    const flake = (y) => { const z = Math.random(); return { x: Math.random() * W, y, r: 1.2 + z * 2.6, v: 16 + z * 30, p: Math.random() * 6.3, a: .55 + z * .4 }; };
    const size = () => {
        const q = Math.min(2, devicePixelRatio || 1), n = desk.clientWidth, h = desk.clientHeight;
        if (!on || !n || (n === W && h === H)) return;
        if (n !== W) { W = n; hang(); }
        H = h; sky.width = W * q; sky.height = H * q; g.setTransform(q, 0, 0, q, 0, 0);
        bits = theme === 'xmas' ? Array.from({ length: Math.min(90, Math.round(W / 15)) }, () => flake(Math.random() * H)) : [];
        draw(0);
    };
    const snow = (dt) => {
        g.fillStyle = '#fff';
        bits = bits.filter((f) => {
            f.p += dt; f.y += f.v * dt; f.x += Math.sin(f.p) * 9 * dt + (f.vx || 0) * dt;
            if (f.vy) { f.y += f.vy * dt; f.vy += 420 * dt; if (f.vy > 0) f.vy = 0; f.vx *= .97; }
            if (f.y > H + 6) { if (f.extra) return false; f.y = -6; f.x = Math.random() * W; }
            g.globalAlpha = f.a; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); return true;
        });
    };
    const HUES = [['#FF6FBD', '#FFD3EC'], ['#B79BFF', '#F0E8FF'], ['#FFD98A', '#FFF6DC'], ['#8CC8FF', '#E6F4FF']];
    const burst = (x, y, big = 1) => {
        if (still.matches || bits.length > 1100) return;
        const c = HUES[Math.floor(Math.random() * 4)], n = Math.round(rnd(46, 62) * big), ring = Math.random() < .3, v = rnd(120, 180) * big;
        for (let i = 0; i < n; i++) { const a = i / n * 6.283, s = ring ? v : v * Math.sqrt(rnd(.08, 1)); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rnd(1.1, 1.9), c: c[i % 3 ? 0 : 1], w: rnd(2.2, 3.8) }); }
    };
    const rocket = () => { const top = Math.min(H, window.innerHeight); bits.push({ rocket: true, x: rnd(.08, .92) * W, y: top - 50, ty: rnd(.1, .5) * top, vy: -rnd(430, 560) }); };
    // seconds between rockets: calm, busier on the 31st, and a finale just after midnight
    const pace = () => { const d = now(), m = d.getMonth(), n = d.getDate(); if (m === 0) return n === 1 && d.getHours() === 0 && d.getMinutes() === 0 ? .22 : 2.6; return n === 31 ? 1.7 : 3.8; };
    const fireworks = (dt) => {
        g.lineCap = 'round';
        if (dt && (next -= dt) <= 0) { rocket(); next = pace() * rnd(.6, 1.4); }
        const alive = [], boom = [];
        for (const f of bits) {
            if (f.rocket) {
                f.y += f.vy * dt; g.globalAlpha = .9; g.strokeStyle = '#FFE9F6'; g.lineWidth = 2; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x, f.y + 20); g.stroke();
                if (f.y <= f.ty) boom.push(f); else alive.push(f);
                continue;
            }
            f.t += dt; if (f.t > f.life) continue;
            const drag = Math.pow(.32, dt); f.vx *= drag; f.vy = f.vy * drag + 46 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
            g.globalAlpha = Math.pow(1 - f.t / f.life, .5); g.strokeStyle = f.c; g.lineWidth = f.w; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x - f.vx * .14, f.y - f.vy * .14); g.stroke(); alive.push(f);
        }
        bits = alive; boom.forEach((f) => burst(f.x, f.y));
    };
    const draw = (dt) => { g.globalAlpha = 1; g.clearRect(0, 0, W, H); (theme === 'xmas' ? snow : fireworks)(dt); };
    const loop = (t) => { draw(Math.min(.05, Math.max(0, t - last) / 1000)); last = t; raf = requestAnimationFrame(loop); };
    const play = () => {
        cancelAnimationFrame(raf); raf = 0;
        if (on && near && !document.hidden && !still.matches) { last = performance.now(); raf = requestAnimationFrame(loop); }
    };

    // ---------- Christmas: hat, snow on the windows, a tree to shake ----------
    let tree = null;
    const cap = () => make('<i class="fx-cap" aria-hidden="true"></i>');
    const hat = (file, h) => make(`<img class="fx-hat" src="${IMG}${file}" alt="" width="200" height="${h}" draggable="false">`);
    const about = desk.querySelector('.w-about'), mk = desk.querySelector('.w-makeover');
    const christmas = () => {
        if (about) { put(about, cap()); put(about, hat('hat.webp', 158)); }
        if (mk) put(mk, cap());
        put(bar, cap());
        tree = put(desk, make(`<button class="fx-tree" type="button" aria-label="Shake the Christmas tree"><span class="fx-say" role="status"></span><img src="${IMG}tree.webp" alt="" width="340" height="437" draggable="false"></button>`));
        const say = tree.querySelector('.fx-say'), me = tree; let quiet;
        seen.observe(desk);
        me.addEventListener('click', () => {
            me.classList.remove('is-shake'); void me.offsetWidth; me.classList.add('is-shake'); lights.classList.toggle('is-chase');
            say.textContent = 'Merry Christmas!'; say.classList.add('is-on'); clearTimeout(quiet); quiet = setTimeout(() => say.classList.remove('is-on'), 3000);
            if (still.matches || bits.length > 400) return;
            const r = me.getBoundingClientRect(), d = desk.getBoundingClientRect(), x = r.left + r.width / 2 - d.left, y = r.top + 40 - d.top;
            for (let i = 0; i < 70; i++) bits.push({ ...flake(y), x, vx: rnd(-370, 250), vy: rnd(-540, -120), extra: true });
        });
    };
    const seen = new IntersectionObserver(([e]) => { if (tree) tree.classList.toggle('is-near', e.isIntersecting); }, { threshold: .75 });

    // ---------- New Year: dusk, party hat, disco ball, countdown ----------
    let count = null, ten = null, mode = '';
    const newyear = () => {
        put(desk, make('<div class="fx-dusk" aria-hidden="true"></div>'));
        if (about) put(about, hat('party-hat.webp', 245));
        const ball = put(desk, make(`<button class="fx-ball" type="button" aria-label="Set off fireworks"><img src="${IMG}disco.webp" alt="" width="300" height="350" draggable="false"><i></i><i></i><i></i></button>`));
        ball.addEventListener('click', () => { lights.classList.toggle('is-chase'); for (let i = 0; i < 4; i++) setTimeout(() => { if (on && theme === 'newyear') burst(rnd(.15, .85) * W, rnd(.1, .5) * Math.min(H, innerHeight), 1.15); }, i * 170); });
        count = put(desk, make('<section class="win fx-count" aria-label="New Year countdown"><div class="tb"><span class="tb__title">NEW_YEAR.EXE</span></div><div class="fx-count__in"></div></section>'));
        mode = ''; next = .4; tickNY();
    };
    const tickNY = () => {
        const d = now(), box = count.querySelector('.fx-count__in');
        if (d.getMonth() === 0) {
            if (mode !== 'done') {
                count.querySelector('.tb__title').textContent = 'NEW_YEAR.EXE'; box.innerHTML = `<h2>Happy ${d.getFullYear()}!</h2><p>Thanks for starting the year here.</p>`;
                if (mode === 'count') { for (let i = 0; i < 5; i++) burst(rnd(.12, .88) * W, rnd(.12, .5) * Math.min(H, innerHeight), 1.3); next = 0; }
                mode = 'done';
            }
            if (ten) { ten.remove(); ten = null; }
            return;
        }
        const y = d.getFullYear() + 1, left = Math.max(0, Math.ceil((new Date(y, 0, 1) - d) / 1000));
        if (mode !== 'count') { count.querySelector('.tb__title').textContent = `${y} LOADING...`; box.innerHTML = `<dl>${['days', 'hours', 'mins', 'secs'].map((l) => `<div><dt>${l}</dt><dd></dd></div>`).join('')}</dl>`; mode = 'count'; }
        const v = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
        box.querySelectorAll('dd').forEach((el, i) => { el.textContent = String(v[i]).padStart(2, '0'); });
        if (left <= 10 && left > 0) { if (!ten) ten = put(desk, make('<div class="fx-ten" aria-hidden="true"></div>')); ten.innerHTML = `<span>${left}</span>`; }
    };

    // ---------- Switching ----------
    const sw = make('<button class="fx-toggle" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M9 3.500l3 3 3-3M9 20.500l3-3 3 3"/></svg></button>');
    const STAR = '<path d="M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10z"/>', FLAKE = sw.querySelector('svg').innerHTML;
    const NAMES = { xmas: 'Christmas theme', newyear: 'New Year theme' };
    const clear = () => { seen.disconnect(); parts.forEach((p) => p.remove()); parts = []; bits = []; tree = count = ten = null; W = H = 0; on = false; document.body.classList.remove('festive', 'xmas', 'newyear'); };
    const show = (want) => {
        clear();
        sw.setAttribute('aria-pressed', String(want));
        if (want) {
            on = true; document.body.classList.add('festive', theme);
            sky = put(desk, make('<canvas class="fx-sky" aria-hidden="true"></canvas>')); g = sky.getContext('2d');
            lights = put(desk, make('<div class="fx-lights" aria-hidden="true"></div>'));
            (theme === 'xmas' ? christmas : newyear)(); size();
        }
        play();
    };
    const check = () => {
        const s = season(now());
        if (s !== theme) {
            clear(); theme = s;
            if (s) { sw.setAttribute('aria-label', NAMES[s]); sw.title = NAMES[s]; sw.querySelector('svg').innerHTML = s === 'xmas' ? FLAKE : STAR; tray.prepend(sw); show(store.get(s) !== 'off'); } else { sw.remove(); play(); }
        } else if (on && theme === 'newyear') tickNY();
    };
    sw.addEventListener('click', () => { const v = !on; store.set(theme, v ? 'on' : 'off'); show(v); });

    new ResizeObserver(size).observe(desk);
    new IntersectionObserver(([e]) => { near = e.isIntersecting; play(); }).observe(desk);
    document.addEventListener('visibilitychange', play); still.addEventListener('change', play);
    check(); setInterval(check, 1000);
})();

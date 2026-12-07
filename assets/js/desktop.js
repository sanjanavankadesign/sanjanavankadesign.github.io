// Y2K Desktop homepage interactions
(function () {
    // Show the crisp still first, then swap in the spinning logo once it has loaded
    const logo = document.querySelector('.logo3d img[data-spin]');
    if (logo && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const spin = new Image();
        spin.onload = () => { logo.src = spin.src; };
        spin.src = logo.dataset.spin;
    }

    // Clock
    const clock = document.getElementById('clock');
    const tick = () => { if (clock) clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
    tick();
    setInterval(tick, 30000);

    // Start menu
    const start = document.getElementById('start');
    const menu = document.getElementById('startmenu');
    const setMenu = (open) => {
        menu.classList.toggle('is-open', open);
        start.setAttribute('aria-expanded', String(open));
    };
    start.addEventListener('click', (e) => { e.stopPropagation(); setMenu(!menu.classList.contains('is-open')); });
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', (e) => { if (!menu.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

    // Draggable desktop windows (wide screens only)
    let z = 10;
    const wide = window.matchMedia('(min-width: 901px)');
    document.querySelectorAll('[data-drag]').forEach((win) => {
        const bar = win.querySelector('.tb');
        win.addEventListener('pointerdown', () => { win.style.zIndex = ++z; });
        bar.addEventListener('pointerdown', (e) => {
            if (!wide.matches || e.button !== 0) return;
            const desk = win.offsetParent.getBoundingClientRect();
            const r = win.getBoundingClientRect();
            const dx = e.clientX - r.left;
            const dy = e.clientY - r.top;
            bar.setPointerCapture(e.pointerId);
            const move = (ev) => {
                const x = Math.min(Math.max(ev.clientX - dx - desk.left, -r.width + 80), desk.width - 80);
                const y = Math.min(Math.max(ev.clientY - dy - desk.top, 0), desk.height - 40);
                Object.assign(win.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
            };
            const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); };
            bar.addEventListener('pointermove', move);
            bar.addEventListener('pointerup', up);
        });
    });

    // Case study cards (article with data-href)
    document.querySelectorAll('.proj[data-href]').forEach((card) => {
        const go = (newTab) => newTab ? window.open(card.dataset.href, '_blank') : (window.location.href = card.dataset.href);
        card.addEventListener('click', (e) => {
            if (e.target.closest('a, button')) return;
            const sel = window.getSelection();
            if (sel && sel.toString().length) return;
            go(e.metaKey || e.ctrlKey);
        });
        card.addEventListener('keydown', (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('a, button')) { e.preventDefault(); go(false); }
        });
    });

    // Copy email
    document.querySelectorAll('[data-copy]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const label = btn.querySelector('.copy-text');
            const original = label.textContent;
            navigator.clipboard.writeText(btn.dataset.copy).then(() => {
                label.textContent = 'COPIED ✓';
                btn.classList.add('is-done');
                setTimeout(() => { label.textContent = original; btn.classList.remove('is-done'); }, 2000);
            }).catch(() => { window.location.href = 'mailto:' + btn.dataset.copy; });
        });
    });

    // Highlight the taskbar tab of the section in view
    const tabs = document.querySelectorAll('.ttab');
    const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
            if (!en.isIntersecting) return;
            tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.sec === en.target.id));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['work', 'process', 'about', 'contact'].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    const desk = document.getElementById('top');
    if (desk) new IntersectionObserver(([en]) => { if (en.isIntersecting) tabs.forEach((t) => t.classList.remove('is-active')); }, { threshold: 0.5 }).observe(desk);

    // ---------- About window: minimize / restore from the taskbar ----------
    const about = document.querySelector('.w-about');
    const minBtn = about && about.querySelector('.tb__min');
    const restore = document.getElementById('about-restore');
    if (minBtn && restore) {
        minBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
        minBtn.addEventListener('click', () => { about.classList.add('is-min'); restore.hidden = false; restore.focus(); });
        restore.addEventListener('click', () => { about.classList.remove('is-min'); restore.hidden = true; minBtn.focus(); });
    }

    // ---------- App windows: my_stuff and career.exe ----------
    const apps = {};
    document.querySelectorAll('.w-app').forEach((win) => {
        const key = win.dataset.app;
        apps[key] = { win, task: document.querySelector('[data-task="' + key + '"]'), icon: document.querySelector('[data-open="' + key + '"]') };
    });
    const front = (win) => { win.style.zIndex = ++z; };
    const openApp = (key) => {
        const a = apps[key]; if (!a) return;
        a.win.hidden = false; a.win.classList.remove('is-min'); a.task.hidden = false; front(a.win);
        a.icon.setAttribute('aria-expanded', 'true');
        if (!wide.matches) a.win.scrollIntoView({ behavior: 'smooth', block: 'start' });
        (a.win.querySelector('[aria-pressed="true"], tbody th, button') || a.win).focus({ preventScroll: wide.matches });
    };
    const closeApp = (key) => {
        const a = apps[key]; a.win.hidden = true; a.task.hidden = true; a.icon.setAttribute('aria-expanded', 'false'); a.icon.focus();
    };
    Object.entries(apps).forEach(([key, a]) => {
        a.icon.setAttribute('aria-expanded', 'false');
        a.icon.addEventListener('click', () => openApp(key));
        a.task.addEventListener('click', () => {
            const showing = !a.win.hidden && !a.win.classList.contains('is-min');
            if (showing && Number(a.win.style.zIndex) === z) a.win.classList.add('is-min'); else openApp(key);
        });
        a.win.querySelectorAll('.tb__ctl button').forEach((b) => b.addEventListener('pointerdown', (e) => e.stopPropagation()));
        a.win.querySelector('[data-close]').addEventListener('click', () => closeApp(key));
        a.win.querySelector('[data-min]').addEventListener('click', () => { a.win.classList.add('is-min'); a.task.focus(); });
    });

    // my_stuff: pick an object to read its line
    const shelf = document.querySelector('.w-stuff');
    if (shelf) {
        const note = shelf.querySelector('.shelf__note');
        shelf.querySelectorAll('.obj').forEach((o) => o.addEventListener('click', () => {
            shelf.querySelectorAll('.obj').forEach((x) => x.setAttribute('aria-pressed', String(x === o)));
            note.querySelector('b').textContent = o.dataset.name;
            note.querySelector('span').textContent = o.dataset.line;
        }));
    }

    // ---------- Sketchbook viewer (links open the image directly if this can't run) ----------
    const skv = document.getElementById('skv');
    const sketches = [...document.querySelectorAll('.sk')];
    if (skv && skv.showModal && sketches.length) {
        const pic = skv.querySelector('.skv__stage img');
        let at = 0;
        const show = (i) => {
            at = (i + sketches.length) % sketches.length;
            const src = sketches[at].querySelector('img');
            pic.width = src.getAttribute('width');
            pic.height = src.getAttribute('height');
            pic.src = sketches[at].href;
            pic.alt = src.alt;
            document.getElementById('skv-title').textContent = sketches[at].querySelector('.sk__cap').textContent;
            skv.querySelector('.skv__n').textContent = (at + 1) + ' of ' + sketches.length;
        };
        sketches.forEach((a, i) => a.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            show(i);
            skv.showModal();
        }));
        skv.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => show(at + Number(b.dataset.step))));
        skv.querySelector('.skv__x').addEventListener('click', () => skv.close());
        skv.addEventListener('click', (e) => { if (e.target === skv) skv.close(); });
        skv.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') show(at - 1);
            if (e.key === 'ArrowRight') show(at + 1);
        });
        skv.addEventListener('close', () => sketches[at].focus());
    }
})();

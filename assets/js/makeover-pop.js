// makeover.exe teaser: "Maybe later" closes it, and it pops up once per visit on wide screens.
(function () {
    const win = document.getElementById('w-makeover');
    if (!win) return;
    const x = win.querySelector('.tb__x');
    win.querySelector('[data-close="makeover-later"]').addEventListener('click', () => x.click());
    let seen = false;
    try { seen = sessionStorage.getItem('mk-pop') === '1'; sessionStorage.setItem('mk-pop', '1'); } catch (e) {}
    if (seen || !window.matchMedia('(min-width: 901px)').matches) return;
    setTimeout(() => {
        if (!win.hidden) return;
        win.hidden = false; win.classList.add('is-pop'); win.style.zIndex = 60;
        const t = document.querySelector('[data-task="makeover"]'); if (t) t.hidden = false;
        const i = document.querySelector('[data-open="makeover"]'); if (i) i.setAttribute('aria-expanded', 'true');
    }, 2500);
})();

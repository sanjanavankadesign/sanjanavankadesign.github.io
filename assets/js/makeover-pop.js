// makeover.exe teaser: "Maybe later" closes it, and it is open from the start on wide screens.
(function () {
    const win = document.getElementById('w-makeover');
    if (!win) return;
    const x = win.querySelector('.tb__x');
    win.querySelector('[data-close="makeover-later"]').addEventListener('click', () => x.click());
    if (!window.matchMedia('(min-width: 901px)').matches) return;
    (() => {
        if (!win.hidden) return;
        win.hidden = false; win.classList.add('is-pop'); win.style.zIndex = 60;
        const t = document.querySelector('[data-task="makeover"]'); if (t) t.hidden = false;
        const i = document.querySelector('[data-open="makeover"]'); if (i) i.setAttribute('aria-expanded', 'true');
    })();
})();

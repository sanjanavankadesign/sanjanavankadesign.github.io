// Visitor counting with GoatCounter (free, no cookies). Paste your GoatCounter code below to turn it on.
// Remembers ?ref=name so you can see whose link brought each visitor, including people who arrive through a friend's share.
(function () {
    const GC_CODE = 'sanjanavanka'; // e.g. 'sanjana' for https://sanjana.goatcounter.com
    const q = new URLSearchParams(location.search), ref = (q.get('ref') || '').replace(/[^\w-]/g, '').slice(0, 30);
    try { if (ref) localStorage.setItem('sv-ref', ref); } catch (e) {}
    window.svRef = () => { try { return localStorage.getItem('sv-ref') || ''; } catch (e) { return ''; } };
    window.svEvent = (name) => { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name + (window.svRef() ? '-ref-' + window.svRef() : ''), event: true }); };
    if (!GC_CODE) return;
    window.goatcounter = { path: (p) => p + (window.svRef() ? (p.includes('?') ? '&' : '?') + 'ref=' + window.svRef() : '') };
    const s = document.createElement('script'); s.async = true; s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = 'https://' + GC_CODE + '.goatcounter.com/count'; document.head.append(s);
})();

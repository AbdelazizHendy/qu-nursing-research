/* Arabic / English switch for the Research Unit Hub.
   The page is written in English. When Arabic is chosen, i18n-ar.js (the dictionary) is loaded and the page is
   translated in place, right to left, including text the page adds later (FAQ, dashboard, results).
   - E: whole elements with links or bold inside, keyed by their English innerHTML (so Arabic word order is right)
   - T: plain text, keyed by the English text
   - P: patterns for text that carries numbers or names, [RegExp, replacement]
   The choice is kept in this browser (localStorage 'sru-lang'). Switching back to English reloads the page. */
(() => {
  const KEY = 'sru-lang';
  let lang = 'en';
  try { lang = localStorage.getItem(KEY) === 'ar' ? 'ar' : 'en'; } catch {}
  try { const q = new URLSearchParams(location.search).get('lang'); if (q === 'ar' || q === 'en') lang = q; } catch {}
  const root = document.documentElement;
  const SKIP = 'script,style,svg,code,pre,[translate=no],#pw tbody td:nth-child(2),#pw tbody td:nth-child(3),#pw tbody td:nth-child(8),#preg tbody td:nth-child(1),#preg tbody td:nth-child(8),#cl tbody td:nth-child(2),#cl tbody td:nth-child(3),#cl tbody td:nth-child(6),#pmt tbody td:first-child,.jc h3,#done pre,#sru-adm';
  const INLINE = new Set(['A', 'B', 'I', 'EM', 'STRONG', 'SPAN', 'BR', 'SMALL', 'SUP', 'SUB', 'BDI', 'ABBR', 'KBD', 'MARK', 'U', 'S', 'CODE']);
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const ws = s => String(s).replace(/\s+/g, ' ').trim();
  const tpl = document.createElement('template');
  const normHTML = h => { tpl.innerHTML = h; return ws(tpl.innerHTML); };
  let D = null;          // dictionary, once loaded
  const I = window.I18N = { on: false, lang, text: s => s, html: h => h };

  const trText = t => {
    if (!D) return null;
    const k = ws(t);
    if (!k || !/[A-Za-z]/.test(k)) return null;
    if (Object.prototype.hasOwnProperty.call(D.T, k)) return D.T[k];
    for (const [re, to] of D.P) { if (re.test(k)) { re.lastIndex = 0; return k.replace(re, to); } }
    return null;
  };
  const isUnit = el => {
    if (!el.firstElementChild) return false;
    let txt = false;
    for (const n of el.querySelectorAll('*')) if (!INLINE.has(n.tagName)) return false;
    for (const n of el.childNodes) if (n.nodeType === 3 && /[A-Za-z]/.test(n.nodeValue)) txt = true;
    return txt;
  };
  const visit = node => {
    if (node.nodeType === 3) {
      const ar = trText(node.nodeValue);
      if (ar != null) { const m = node.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/); node.nodeValue = m[1] + ar + m[2]; }
      return;
    }
    if (node.nodeType !== 1) return;
    const el = node;
    if (el.matches(SKIP)) return;
    for (const a of ATTRS) if (el.hasAttribute(a)) { const v = trText(el.getAttribute(a)); if (v != null) el.setAttribute(a, v); }
    if (el.tagName === 'OPTION' && !el.hasAttribute('value')) el.setAttribute('value', el.textContent);
    if (isUnit(el)) {
      const k = ws(el.innerHTML);
      if (Object.prototype.hasOwnProperty.call(D.E, k)) { el.innerHTML = D.E[k]; return; }
    }
    for (const c of [...el.childNodes]) visit(c);
  };
  let mo = null;
  const run = (nodes) => {
    if (mo) mo.disconnect();
    try { nodes.forEach(n => { if (n.isConnected) visit(n); }); }
    finally { if (mo) mo.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  };

  // the switch button
  const wire = () => {
    const b = document.getElementById('langb');
    if (!b) return;
    b.textContent = lang === 'ar' ? 'English' : 'العربية';
    b.lang = lang === 'ar' ? 'en' : 'ar';
    b.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
    b.onclick = () => { try { localStorage.setItem(KEY, lang === 'ar' ? 'en' : 'ar'); } catch {} const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.href); };
  };

  if (lang !== 'ar') { document.addEventListener('DOMContentLoaded', wire); if (document.readyState !== 'loading') wire(); return; }

  // Arabic: right to left at once, hide the English text until it is translated (at most 2.5 s)
  root.lang = 'ar'; root.dir = 'rtl'; root.classList.add('i18n-wait');
  const show = () => root.classList.remove('i18n-wait');
  setTimeout(show, 2500);
  const start = () => {
    wire();
    D = window.I18N_AR;
    if (!D) { show(); return; }
    D.P = (D.P || []).map(([re, to]) => [re instanceof RegExp ? re : new RegExp(re), to]);
    I.on = true;
    I.text = s => { const v = trText(s); return v == null ? s : v; };
    I.html = h => { const k = normHTML(h); return Object.prototype.hasOwnProperty.call(D.E, k) ? D.E[k] : h; };
    document.title = D.title || document.title;
    mo = new MutationObserver(list => {
      const add = new Set();
      for (const m of list) {
        if (m.type === 'characterData') add.add(m.target);
        else m.addedNodes.forEach(n => add.add(n));
      }
      run([...add]);
    });
    run([document.body]);
    show();
  };
  const load = () => {
    const s = document.createElement('script');
    s.src = 'i18n-ar.js?v=1';
    s.onload = () => { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start(); };
    s.onerror = show;
    document.head.appendChild(s);
  };
  load();
})();

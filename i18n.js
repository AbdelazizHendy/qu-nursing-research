/* Arabic / English switch for the Research Unit Hub.
   The page is written in English. When Arabic is chosen, i18n-ar.js (the dictionary) is loaded and the page is
   translated in place, right to left, including text the page adds later (FAQ, dashboard, results).
   Switching back to English puts every original text back in place, with no reload.
   - E: whole elements with links or bold inside, keyed by their English innerHTML (so Arabic word order is right)
   - T: plain text, keyed by the English text
   - P: patterns for text that carries numbers or names, [RegExp, replacement]
   The choice is kept in this browser (localStorage 'sru-lang'). */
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
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const tpl = document.createElement('template');
  const normHTML = h => { tpl.innerHTML = h; return ws(tpl.innerHTML); };
  let D = null, mo = null, loading = null, enTitle = '';
  const rec = [];        // what was changed, to put the English back: [kind, node, original, attribute]
  const I = window.I18N = { on: false, lang, text: s => s, html: h => h, set: l => setLang(l) };

  const trText = t => {
    if (!D) return null;
    const k = ws(t);
    if (!k || !/[A-Za-z]/.test(k)) return null;
    if (has(D.T, k)) return D.T[k];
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
      if (ar != null) { const m = node.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/); rec.push(['t', node, node.nodeValue]); node.nodeValue = m[1] + ar + m[2]; }
      return;
    }
    if (node.nodeType !== 1) return;
    const el = node;
    if (el.matches(SKIP)) return;
    for (const a of ATTRS) if (el.hasAttribute(a)) { const old = el.getAttribute(a), v = trText(old); if (v != null) { rec.push(['a', el, old, a]); el.setAttribute(a, v); } }
    if (el.tagName === 'OPTION' && !el.hasAttribute('value')) el.setAttribute('value', el.textContent);
    if (isUnit(el)) {
      const k = ws(el.innerHTML);
      if (has(D.E, k)) { rec.push(['h', el, el.innerHTML]); el.innerHTML = D.E[k]; return; }
    }
    for (const c of [...el.childNodes]) visit(c);
  };
  const watch = () => { if (mo && I.on) mo.observe(document.body, { childList: true, subtree: true, characterData: true }); };
  const run = nodes => {
    if (mo) mo.disconnect();
    try { nodes.forEach(n => { if (n.isConnected) visit(n); }); }
    finally { watch(); }
  };
  const loadDict = () => loading || (loading = new Promise((ok, fail) => {
    if (window.I18N_AR) return ok();
    const s = document.createElement('script');
    s.src = 'i18n-ar.js?v=2';
    s.onload = ok;
    s.onerror = () => { loading = null; fail(new Error('dictionary')); };
    document.head.appendChild(s);
  }));

  // the switch button: shows the other language
  const paint = () => {
    const b = document.getElementById('langb');
    if (!b) return;
    b.textContent = lang === 'ar' ? 'English' : 'العربية';
    b.lang = lang === 'ar' ? 'en' : 'ar';
    b.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
    b.onclick = () => setLang(lang === 'ar' ? 'en' : 'ar');
  };

  const toArabic = async () => {
    root.lang = 'ar'; root.dir = 'rtl';
    try { await loadDict(); } catch { toEnglish(); lang = 'en'; paint(); return; }
    if (lang !== 'ar') return;                      // switched back while loading
    D = window.I18N_AR;
    if (!D.__ready) { D.P = (D.P || []).map(([re, to]) => [re instanceof RegExp ? re : new RegExp(re), to]); D.__ready = true; }
    I.on = true;
    I.text = s => { const v = trText(s); return v == null ? s : v; };
    I.html = h => { const k = normHTML(h); return has(D.E, k) ? D.E[k] : h; };
    if (!enTitle) enTitle = document.title;
    document.title = D.title || document.title;
    if (!mo) mo = new MutationObserver(list => {
      if (!I.on) return;
      const add = new Set();
      for (const m of list) { if (m.type === 'characterData') add.add(m.target); else m.addedNodes.forEach(n => add.add(n)); }
      run([...add]);
    });
    run([document.body]);
  };
  const toEnglish = () => {
    if (mo) mo.disconnect();
    I.on = false; I.text = s => s; I.html = h => h;
    for (let i = rec.length - 1; i >= 0; i--) {
      const [k, n, v, a] = rec[i];
      if (!n.isConnected) continue;
      if (k === 't') n.nodeValue = v; else if (k === 'a') n.setAttribute(a, v); else n.innerHTML = v;
    }
    rec.length = 0;
    root.lang = 'en'; root.dir = 'ltr';
    if (enTitle) document.title = enTitle;
  };
  const setLang = async l => {
    l = l === 'ar' ? 'ar' : 'en';
    try { localStorage.setItem(KEY, l); } catch {}
    try { const u = new URL(location.href); if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(history.state, '', u.href); } } catch {}
    if (l === lang && (l === 'en' || I.on)) { paint(); return; }
    lang = I.lang = l;
    paint();
    if (l === 'ar') await toArabic(); else toEnglish();
    // the FAQ search box re-runs so its matches follow the language
    const q = document.getElementById('q'); if (q && q.value) q.dispatchEvent(new Event('input', { bubbles: true }));
  };

  const ready = f => { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f); else f(); };
  if (lang !== 'ar') { ready(paint); return; }
  // opened in Arabic: right to left at once, and the English is hidden until it is translated (at most 2.5 s)
  root.lang = 'ar'; root.dir = 'rtl'; root.classList.add('i18n-wait');
  const show = () => root.classList.remove('i18n-wait');
  setTimeout(show, 2500);
  loadDict().catch(() => {});
  ready(async () => { paint(); await toArabic(); show(); });
})();

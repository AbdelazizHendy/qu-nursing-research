/* Journal finder — Scientific Research Unit, College of Nursing, Qassim University.
   The member pastes a title (and optionally the abstract). The browser searches OpenAlex for similar papers
   published since 2019, groups them by journal, and shows each journal's Scopus / Web of Science quartile
   (data/journals.json, then refjournals.json) and whether College members have published there (data/works.json).
   English/Arabic by the page's dir; skipped by the page translator (translate="no"). */
(() => {
  const host = document.getElementById('jfd');
  if (!host) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lang = () => (document.documentElement.dir === 'rtl' ? 'ar' : 'en');
  const API = 'https://api.openalex.org/works', MAIL = 'Nurs.research@qu.edu.sa';

  const UI = {
    en: {
      title: 'Find the right journal', lead: 'Paste your title, and the abstract if you have it. We look for similar papers published since 2019 and suggest the journals that publish them, with their quartiles and whether College colleagues have published there.',
      tl: 'Title of your paper', ab: 'Abstract (optional, improves the suggestions)', go: 'Suggest journals', busy: 'Searching similar papers…',
      f_idx: 'Only journals in Scopus or Web of Science', f_q12: 'Only Q1–Q2', f_oa: 'Only open-access journals',
      need: 'Please type the title of your paper (at least 4 words).', fail: 'The search service could not be reached. Please try again in a minute.',
      none: 'No journals match these filters. Try removing a filter.', based: n => `Based on <b>${n}</b> similar papers.`,
      sim: n => `${n} similar paper${n === 1 ? '' : 's'}`, ex: 'Examples', college: (n, who) => `College colleagues published here: <b>${n}</b> paper${n === 1 ? '' : 's'} (${who})`,
      notlisted: 'Not in the Unit’s Scopus/WoS lists: check its indexing before you submit.', oa: 'Open access', check: 'Open in journal checker',
      note: 'Suggestions come from papers similar to yours. Always read the journal’s aims and scope and its author guidelines, and avoid journals that contact you with unsolicited invitations. For advice on a shortlist, <a href="#ask">ask the Unit</a>.',
      more: n => `Show ${n} more`, wos: 'Web of Science'
    },
    ar: {
      title: 'اقتراح المجلة المناسبة', lead: 'الصق عنوان بحثك، والملخص إن وُجد. نبحث عن أبحاث مشابهة منشورة منذ 2019 ونقترح المجلات التي نشرتها، مع تصنيفها، وهل نشر فيها زملاء من الكلية.',
      tl: 'عنوان البحث (بالإنجليزية)', ab: 'الملخص (اختياري، ويحسّن الاقتراحات)', go: 'اقترح مجلات', busy: 'جارٍ البحث عن أبحاث مشابهة…',
      f_idx: 'المجلات المفهرسة في Scopus أو Web of Science فقط', f_q12: 'Q1–Q2 فقط', f_oa: 'مجلات الوصول المفتوح فقط',
      need: 'اكتب عنوان البحث (4 كلمات على الأقل).', fail: 'تعذّر الوصول إلى خدمة البحث. حاول مرة أخرى بعد دقيقة.',
      none: 'لا توجد مجلات تطابق هذه الشروط. جرّب إلغاء أحد الشروط.', based: n => `بناءً على <b>${n}</b> بحثًا مشابهًا.`,
      sim: n => `أبحاث مشابهة: ${n}`, ex: 'أمثلة', college: (n, who) => `نشر فيها زملاء من الكلية: <b>${n}</b> (${who})`,
      notlisted: 'غير موجودة في قوائم Scopus/WoS لدى الوحدة: تحقّق من فهرستها قبل الإرسال.', oa: 'وصول مفتوح', check: 'افتحها في فاحص المجلات',
      note: 'الاقتراحات مبنية على أبحاث مشابهة لبحثك. اقرأ دائمًا أهداف المجلة ونطاقها وتعليمات المؤلفين، وتجنّب المجلات التي تراسلك بدعوات غير مطلوبة. لمراجعة قائمتك المختصرة <a href="#ask">اطلب استشارة من الوحدة</a>.',
      more: n => `اعرض ${n} أخرى`, wos: 'Web of Science'
    }
  };

  // ---------- reference data ----------
  let J = {}, REF = [], RIDX = new Map(), COL = new Map();
  const nI = s => String(s || '').replace(/[^0-9xX]/g, '').toUpperCase();
  const getJ = p => fetch(p, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).catch(() => null);
  Promise.all([getJ('data/journals.json'), getJ('refjournals.json'), getJ('data/members.json'), getJ('data/works.json')]).then(([j, r, m, w]) => {
    J = j && typeof j === 'object' ? j : {};
    REF = (r && r.j) || [];
    for (const e of REF) for (const i of e.i || []) RIDX.set(nI(i), e);
    const names = new Map((Array.isArray(m) ? m : []).map(p => [p.orcid, p.name]));
    const seen = new Set();
    for (const [o, a] of Object.entries((w && w.authors) || {})) for (const row of a.works || []) {
      const is = nI(row[7]); if (!is) continue;
      let c = COL.get(is); if (!c) { c = { ids: new Set(), who: new Set() }; COL.set(is, c); }
      c.ids.add(row[3] || row[0]); if (names.has(o)) c.who.add(names.get(o));
      seen.add(is);
    }
  });
  const quart = (issnL, issns) => {
    const keys = [issnL, ...(issns || [])].map(nI).filter(Boolean);
    for (const k of keys) { const hit = Object.entries(J).find(([x]) => nI(x) === k); if (hit) { const v = hit[1]; return { s: v.scopus || '', sp: v.scopusPct, w: v.wos || '', jif: null, src: 'unit' }; } }
    for (const k of keys) { const e = RIDX.get(k); if (e) return { s: e.s ? e.s[0] : '', sp: e.s ? e.s[1] : null, w: e.w ? e.w[0] : '', jif: e.w ? e.w[5] : null, src: 'ref' }; }
    return null;
  };
  const college = (issnL, issns) => { for (const k of [issnL, ...(issns || [])].map(nI)) { const c = COL.get(k); if (c) return c; } return null; };

  // ---------- query ----------
  const STOP = new Set(('a an the of and or in on for to with among at by from as is are was were be been this that these those their its it we our study studies using use used based between within during into than more most less also across through effect effects impact role associated association results conclusion conclusions methods method aim aims objective objectives background design data participants total sample significant significantly findings found showed show shows level levels high higher low lower two one three after before however whether which who may can could should would will has have had not no all each other both such well related relationship factors factor including include included versus vs new approach analysis review systematic cross sectional cross-sectional descriptive correlational quasi experimental randomized controlled trial').split(' '));
  const words = s => String(s || '').toLowerCase().replace(/[^a-z0-9\- ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w));
  const fetchQ = async q => {
    const u = `${API}?search=${encodeURIComponent(q)}&filter=type:article|review,from_publication_date:2019-01-01&per-page=200&select=id,doi,display_name,publication_year,relevance_score,primary_location&mailto=${MAIL}`;
    const r = await fetch(u); if (!r.ok) throw new Error('http ' + r.status); const j = await r.json(); return { n: (j.meta && j.meta.count) || 0, res: j.results || [] };
  };
  const findSimilar = async (title, abs) => {
    const tw = [...new Set(words(title))], f = new Map();
    for (const w of words(abs)) f.set(w, (f.get(w) || 0) + 1);
    for (const w of tw) f.set(w, (f.get(w) || 0) + 4);
    const top = [...f].sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const tries = [tw.slice(0, 10).join(' '), top.slice(0, 6).join(' '), top.slice(0, 4).join(' '), top.slice(0, 3).join(' '), top.slice(0, 8).join(' OR ')].filter((q, i, a) => q && a.indexOf(q) === i);
    let best = { n: 0, res: [] };
    for (const q of tries) { const r = await fetchQ(q); if (r.res.length > best.res.length) best = r; if (r.res.length >= 60) return r; }
    return best;
  };
  const group = res => {
    const max = Math.max(1, ...res.map(x => x.relevance_score || 0)), G = new Map();
    for (const x of res) {
      const s = (x.primary_location || {}).source; if (!s || s.type !== 'journal' || !s.display_name) continue;
      const k = s.issn_l || s.id; let g = G.get(k);
      if (!g) { g = { s, score: 0, n: 0, ex: [] }; G.set(k, g); }
      g.score += (x.relevance_score || 0) / max; g.n++; if (g.ex.length < 3) g.ex.push(x);
    }
    return [...G.values()].map(g => ({ ...g, q: quart(g.s.issn_l, g.s.issn), c: college(g.s.issn_l, g.s.issn) })).sort((a, b) => b.score - a.score);
  };

  // ---------- UI ----------
  const st = { title: '', abs: '', idx: true, q12: false, oa: false, busy: false, err: '', groups: null, n: 0, show: 10, openEx: new Set() };
  const css = document.createElement('style');
  css.textContent = `
#jfinder .jf-f{display:grid;gap:14px;max-width:820px;margin-top:18px}
#jfinder textarea{min-height:130px;resize:vertical;direction:ltr;text-align:left;font:15px/1.5 Inter,sans-serif}
#jfinder input[type=text]{direction:ltr;text-align:left}
#jfinder .flt{display:flex;flex-wrap:wrap;gap:8px 18px}
#jfinder .flt label{display:inline-flex;flex-direction:row;align-items:center;gap:8px;font-weight:500;font-size:14.5px}
#jfinder .flt input{width:18px;height:18px;min-height:0}
#jfinder .gob{justify-self:start;min-height:48px;padding:0 24px;border-radius:8px;border:0;background:var(--pru);color:#fff;font:600 16px Inter,"IBM Plex Sans Arabic",sans-serif;cursor:pointer}
#jfinder .gob[disabled]{opacity:.6;cursor:progress}
#jfinder .jf-msg{margin:14px 0 0}
#jfinder .jf-list{display:grid;gap:12px;margin-top:16px}
#jfinder .jf-r{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:14px;align-items:start;border:1px solid var(--line);border-radius:14px;padding:16px 18px;background:var(--bg)}
#jfinder .jf-r .jf-rk{font:700 22px/1 Literata,Georgia,serif;color:var(--pru);text-align:center;padding-top:4px}
#jfinder .jf-r h3{margin:0;font-size:17.5px;direction:ltr;text-align:left}
#jfinder .jf-r .jf-pub{font-size:13px;color:var(--mute);direction:ltr;text-align:left;margin-top:2px}
#jfinder .jf-r .jf-qs{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px;font-size:13.5px;align-items:center}
#jfinder .jf-r .jf-qs .jf-lbl{color:var(--mute)}
#jfinder .jf-r .jf-oa{display:inline-block;padding:2px 8px;border-radius:999px;background:#e5f4e8;color:#1e6b34;font-size:12.5px;font-weight:600}
#jfinder .jf-r .jf-warn{color:#9a5b00;font-size:13.5px}
#jfinder .jf-r .jf-col{margin-top:8px;font-size:13.5px;background:var(--panel);border-radius:8px;padding:6px 10px}
#jfinder .jf-ex{all:unset;cursor:pointer;margin-top:8px;display:inline-block;font-size:13.5px;color:var(--mute)}#jfinder .jf-ex:focus-visible{outline:2px solid var(--pru)}
#jfinder .jf-r ul{margin:6px 0 0;padding-inline-start:18px;direction:ltr;text-align:left}#jfinder .jf-r ul li{margin-bottom:4px}
#jfinder .jf-r .jf-sc{text-align:end;white-space:nowrap}
#jfinder .jf-r .jf-bar{width:110px;height:8px;border-radius:5px;background:var(--line);overflow:hidden;margin:6px 0 4px auto}
#jfinder .jf-r .jf-bar i{display:block;height:100%;background:var(--pru)}
#jfinder .jf-r .jf-sc small{font-size:12.5px;color:var(--mute)}
#jfinder .jf-r .jf-ck{margin-top:8px;min-height:32px;padding:0 10px;border-radius:6px;border:1.5px solid var(--line);background:transparent;color:var(--ink);font:500 12.5px Inter,"IBM Plex Sans Arabic",sans-serif;cursor:pointer}
[dir=rtl] #jfinder,[dir=rtl] #jfinder button{font-family:"IBM Plex Sans Arabic",Inter,sans-serif}
[dir=rtl] #jfinder h2{font-family:"Noto Kufi Arabic","IBM Plex Sans Arabic",sans-serif;letter-spacing:0}
@media(max-width:700px){#jfinder .jf-r{grid-template-columns:32px minmax(0,1fr)}#jfinder .jf-r .jf-sc{grid-column:2;text-align:start}#jfinder .jf-r .jf-bar{margin:6px 0 4px}}`;
  document.head.append(css);

  const qb = (q, extra) => q ? `<span class="qb ${esc(q)}">${esc(q)}</span>${extra || ''}` : '<span class="qb">—</span>';
  const listHTML = L => {
    const u = UI[L];
    if (st.err) return `<p class="jf-msg note">${st.err}</p>`;
    if (!st.groups) return '';
    const keep = st.groups.filter(g => (!st.idx || (g.q && ((g.q.s && g.q.s !== 'NI') || (g.q.w && g.q.w !== 'NI')))) && (!st.q12 || (g.q && (/^Q[12]$/.test(g.q.s) || /^Q[12]$/.test(g.q.w)))) && (!st.oa || g.s.is_oa));
    if (!keep.length) return `<p class="jf-msg note">${u.none}</p>`;
    const top = Math.max(...keep.map(g => g.score));
    const rows = keep.slice(0, st.show).map((g, i) => {
      const q = g.q, c = g.c;
      const who = c ? [...c.who].slice(0, 3).join(L === 'ar' ? '، ' : ', ') + (c.who.size > 3 ? '…' : '') : '';
      return `<div class="jf-r"><div class="jf-rk">${i + 1}</div><div>
        <h3>${esc(g.s.display_name)}</h3><div class="jf-pub">${esc(g.s.host_organization_name || '')}${g.s.issn_l ? ` · ISSN ${esc(g.s.issn_l)}` : ''}</div>
        <div class="jf-qs">${q ? `<span><span class="jf-lbl">Scopus</span> ${qb(q.s, q.sp != null && q.s && q.s !== 'NI' ? ` <small>${esc(q.sp)}%</small>` : '')}</span><span><span class="jf-lbl">${u.wos}</span> ${qb(q.w, q.jif ? ` <small>JIF ${esc(q.jif)}</small>` : '')}</span>` : `<span class="jf-warn">${u.notlisted}</span>`}${g.s.is_oa ? `<span class="jf-oa">${u.oa}</span>` : ''}</div>
        ${c ? `<div class="jf-col">${u.college(c.ids.size, esc(who))}</div>` : ''}
        <button type="button" class="jf-ex" data-ex="${i}" aria-expanded="${st.openEx.has(i)}">${st.openEx.has(i) ? '▾' : '▸'} ${u.ex}</button>${st.openEx.has(i) ? `<ul>${g.ex.map(x => `<li>${x.doi ? `<a href="${esc(x.doi)}" target="_blank" rel="noopener">${esc(x.display_name)}</a>` : esc(x.display_name)} <small>(${x.publication_year || ''})</small></li>`).join('')}</ul>` : ''}
        </div><div class="jf-sc"><div class="jf-bar"><i style="width:${Math.round(100 * g.score / top)}%"></i></div><small>${u.sim(g.n)}</small><br><button type="button" class="jf-ck" data-ck="${esc(g.s.issn_l || g.s.display_name)}">${u.check}</button></div></div>`;
    }).join('');
    return `<p class="jf-msg">${u.based(st.n)}</p><div class="jf-list">${rows}</div>${keep.length > st.show ? `<div style="margin-top:12px"><button type="button" class="btn2" data-more>${u.more(Math.min(10, keep.length - st.show))}</button></div>` : ''}`;
  };
  const render = () => {
    const L = lang(), u = UI[L];
    host.innerHTML = `<h2>${u.title}</h2><p class="lead" style="max-width:820px">${u.lead}</p>
      <form class="jf-f" novalidate>
        <label for="jf-t">${u.tl}<input id="jf-t" type="text" value="${esc(st.title)}" autocomplete="off"></label>
        <label for="jf-a">${u.ab}<textarea id="jf-a">${esc(st.abs)}</textarea></label>
        <div class="flt"><label><input type="checkbox" data-f="idx"${st.idx ? ' checked' : ''}>${u.f_idx}</label><label><input type="checkbox" data-f="q12"${st.q12 ? ' checked' : ''}>${u.f_q12}</label><label><input type="checkbox" data-f="oa"${st.oa ? ' checked' : ''}>${u.f_oa}</label></div>
        <button type="submit" class="gob"${st.busy ? ' disabled' : ''}>${st.busy ? u.busy : u.go}</button>
      </form>
      <div id="jf-res" aria-live="polite">${listHTML(L)}</div>
      <p class="note" style="margin-top:18px;max-width:820px">${u.note}</p>`;
  };
  const refresh = () => { const r = host.querySelector('#jf-res'); if (r) r.innerHTML = listHTML(lang()); };

  host.addEventListener('submit', async e => {
    e.preventDefault(); if (st.busy) return;
    st.title = host.querySelector('#jf-t').value.trim(); st.abs = host.querySelector('#jf-a').value.trim(); st.err = ''; st.show = 10; st.openEx.clear();
    if (words(st.title).length < 3 && st.title.split(/\s+/).length < 4) { st.groups = null; st.err = UI[lang()].need; render(); return; }
    st.busy = true; st.groups = null; render();
    try { const r = await findSimilar(st.title, st.abs); st.n = r.res.length; st.groups = group(r.res); }
    catch { st.err = UI[lang()].fail; }
    st.busy = false; render();
    const res = host.querySelector('#jf-res'); if (res) res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  host.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.f; if (!k) return; st[k] = e.target.checked; st.show = 10; st.openEx.clear(); refresh(); });
  host.addEventListener('input', e => { if (e.target.id === 'jf-t') st.title = e.target.value; if (e.target.id === 'jf-a') st.abs = e.target.value; });
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.more !== undefined) { st.show += 10; refresh(); return; }
    if (b.dataset.ex !== undefined) { const i = +b.dataset.ex; st.openEx.has(i) ? st.openEx.delete(i) : st.openEx.add(i); refresh(); return; }
    if (b.dataset.ck) {
      const inp = document.getElementById('jn'); if (!inp) return;
      inp.value = b.dataset.ck; inp.dispatchEvent(new Event('input', { bubbles: true }));
      const sec = document.getElementById('check'); if (sec) sec.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
  render();
  window.JFD = { st, group, findSimilar, quart, words };
})();

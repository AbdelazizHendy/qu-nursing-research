/* Collaboration with Qassim University Medical City (QUMC) — Scientific Research Unit, College of Nursing.
   A paper counts when any author lists QUMC in any of their affiliations (first, second or later), or the title names it.
   The daily refresh sets the flag in data/works.json (row[9] = 1). English/Arabic by the page's dir; translate="no". */
(() => {
  const host = document.getElementById('qmc');
  if (!host) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lang = () => (document.documentElement.dir === 'rtl' ? 'ar' : 'en');
  const fmt = n => Number(n || 0).toLocaleString('en-US');
  const UI = {
    en: {
      title: 'Collaboration with Qassim University Medical City (QUMC)',
      lead: 'Papers by College members where at least one author lists Qassim University Medical City (QUMC) in any of their affiliations (first, second or later), or where the title or abstract names it, for example as the study setting.',
      papers: 'Papers with QUMC', share: 'Of all College papers', cites: 'Citations to these papers', members: 'Members involved',
      byYear: 'Papers by year', byMember: 'Members with QUMC papers', list: 'The papers', member: 'Member', dept: 'Department', n: 'Papers', latest: 'Latest',
      all: 'All years', none: 'No papers with a QUMC affiliation were found yet.', pending: 'The QUMC flag is added at the next daily refresh. Run the refresh from GitHub Actions to see the numbers now.',
      loading: 'Loading…', show: n => `Show all ${n} papers`, less: 'Show fewer', filter: 'Year'
    },
    ar: {
      title: 'التعاون مع المدينة الطبية بجامعة القصيم (QUMC)',
      lead: 'أبحاث أعضاء الكلية التي ذكر فيها مؤلف واحد على الأقل المدينة الطبية بجامعة القصيم (QUMC) في أي من انتماءاته (الأول أو الثاني أو غيرهما)، أو ورد اسمها في العنوان أو الملخص، مثل مكان إجراء الدراسة.',
      papers: 'أبحاث بالتعاون مع المدينة الطبية', share: 'من إجمالي أبحاث الكلية', cites: 'الاستشهادات بهذه الأبحاث', members: 'الأعضاء المشاركون',
      byYear: 'الأبحاث حسب السنة', byMember: 'الأعضاء أصحاب أبحاث التعاون', list: 'الأبحاث', member: 'العضو', dept: 'القسم', n: 'الأبحاث', latest: 'الأحدث',
      all: 'كل السنوات', none: 'لم يُعثر بعد على أبحاث تذكر المدينة الطبية في الانتماء.', pending: 'تُضاف علامة التعاون مع المدينة الطبية في التحديث اليومي القادم. شغّل التحديث من GitHub Actions لترى الأرقام الآن.',
      loading: 'جارٍ التحميل…', show: n => `اعرض جميع الأبحاث (${n})`, less: 'عرض أقل', filter: 'السنة'
    }
  };
  const DEPT = { 'Department of Medical Surgical Nursing': 'الباطني الجراحي', 'Department of Community, Psychiatric and Mental Health Nursing': 'صحة المجتمع والصحة النفسية', 'Department of Maternity and Child Health Nursing': 'صحة الأم والطفل', 'Department of Nursing Education': 'تعليم التمريض' };
  const dName = (d, L) => L === 'ar' ? (DEPT[d] || d || '') : String(d || '').replace(/^Department of /, '');

  let P = null, ALL = 0, FLAGGED = false;
  const st = { year: '', all: false };
  const getJ = p => fetch(p, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).catch(() => null);
  Promise.all([getJ('data/members.json'), getJ('data/works.json'), getJ('data/excluded.json')]).then(([m, w, x]) => {
    const EX = x && typeof x === 'object' ? x : {};
    const isEx = (o, r) => (Array.isArray(EX[o]) ? EX[o] : []).some(v => { v = String(v).trim().toLowerCase(); return v === String(r[0]).toLowerCase() || (!!r[3] && v === r[3]); });
    const mem = new Map((Array.isArray(m) ? m : []).filter(p => p && p.orcid).map(p => [p.orcid, p]));
    const A = (w && w.authors) || {}, W = new Map(), allKeys = new Set();
    for (const [o, a] of Object.entries(A)) {
      if (!mem.has(o)) continue;
      for (const r of a.works || []) {
        if (!r || isEx(o, r)) continue;
        const k = r[3] ? 'doi:' + r[3] : 'id:' + r[0]; allKeys.add(k);
        if (r.length > 9) FLAGGED = true;
        if (r[9] !== 1) continue;
        let e = W.get(k); if (!e) { e = { r, o: new Set() }; W.set(k, e); } e.o.add(o);
      }
    }
    ALL = allKeys.size; P = { W, mem }; render();
  });

  const css = document.createElement('style');
  css.textContent = `
#qumc .q-kpi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:20px 0 6px}
#qumc .q-kpi div{border:1px solid var(--line);border-radius:14px;padding:14px 16px;background:var(--bg)}
#qumc .q-kpi b{display:block;font:700 clamp(26px,3vw,34px)/1.1 Literata,Georgia,serif;color:var(--pru)}
#qumc .q-kpi span{font-size:13.5px;color:var(--mute)}
#qumc .q-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:24px;margin-top:22px;align-items:start}
#qumc h3{font-size:18px;margin:0 0 10px}
#qumc .q-bars{display:grid;gap:7px}
#qumc .q-bars button{all:unset;cursor:pointer;display:grid;grid-template-columns:52px minmax(0,1fr) 34px;gap:10px;align-items:center;font-size:14px;border-radius:6px;padding:2px 4px}
#qumc .q-bars button[aria-pressed=true]{background:var(--panel);box-shadow:inset 0 0 0 1.5px var(--pru)}
#qumc .q-bars i{display:block;height:16px;border-radius:4px;background:var(--pru);min-width:3px}
#qumc .q-bars button.rec i{background:#f2b544}
#qumc .q-bars small{text-align:end;font-weight:600}
#qumc .q-bars button:focus-visible{outline:2px solid var(--pru)}
#qumc table{width:100%;border-collapse:collapse;font-size:14px}
#qumc th,#qumc td{padding:8px 6px;border-bottom:1px solid var(--line);text-align:start}
#qumc td.n,#qumc th.n{text-align:end;font-variant-numeric:tabular-nums}
#qumc td.nm{direction:ltr;text-align:left}[dir=rtl] #qumc td.nm{text-align:right}
#qumc .q-list{margin-top:26px}
#qumc .q-list ol{margin:0;padding-inline-start:20px;direction:ltr;text-align:left}
#qumc .q-list li{margin-bottom:8px;line-height:1.45;font-size:14.5px}
#qumc .q-list li a{color:var(--ink)}#qumc .q-list li small{color:var(--mute)}
#qumc .q-filt{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;font-size:14px;color:var(--mute)}
#qumc .q-filt button{min-height:32px;padding:0 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font:500 13.5px Inter,"IBM Plex Sans Arabic",sans-serif;cursor:pointer}
#qumc .q-filt button[aria-pressed=true]{background:var(--pru);border-color:var(--pru);color:#fff}
[dir=rtl] #qumc,[dir=rtl] #qumc button{font-family:"IBM Plex Sans Arabic",Inter,sans-serif}
[dir=rtl] #qumc h2{font-family:"Noto Kufi Arabic","IBM Plex Sans Arabic",sans-serif;letter-spacing:0}
@media(max-width:860px){#qumc .q-kpi{grid-template-columns:repeat(2,minmax(0,1fr))}#qumc .q-grid{grid-template-columns:1fr}}`;
  document.head.append(css);

  const render = () => {
    const L = lang(), u = UI[L];
    if (!P) { host.innerHTML = `<h2>${u.title}</h2><p class="note">${u.loading}</p>`; return; }
    const head = `<h2>${u.title}</h2><p class="lead" style="max-width:900px">${u.lead}</p>`;
    if (!FLAGGED) { host.innerHTML = head + `<p class="note">${u.pending}</p>`; return; }
    const list = [...P.W.values()];
    if (!list.length) { host.innerHTML = head + `<p class="note">${u.none}</p>`; return; }
    const cites = list.reduce((s, e) => s + (e.r[4] || 0), 0);
    const who = new Set(); list.forEach(e => e.o.forEach(o => who.add(o)));
    const years = new Map(); list.forEach(e => { const y = e.r[2] || 0; years.set(y, (years.get(y) || 0) + 1); });
    const ys = [...years.keys()].filter(Boolean).sort((a, b) => a - b), maxY = Math.max(...years.values());
    const thisYear = new Date().getFullYear();
    const sel = st.year ? list.filter(e => String(e.r[2]) === st.year) : list;
    const per = new Map(); sel.forEach(e => e.o.forEach(o => { const v = per.get(o) || { n: 0, y: 0 }; v.n++; v.y = Math.max(v.y, e.r[2] || 0); per.set(o, v); }));
    const rows = [...per].sort((a, b) => b[1].n - a[1].n || b[1].y - a[1].y);
    const papers = sel.slice().sort((a, b) => (b.r[2] || 0) - (a.r[2] || 0) || (b.r[4] || 0) - (a.r[4] || 0));
    const shown = st.all ? papers : papers.slice(0, 15);
    host.innerHTML = head + `
      <div class="q-kpi"><div><b>${fmt(list.length)}</b><span>${u.papers}</span></div><div><b>${ALL ? Math.round(100 * list.length / ALL) : 0}%</b><span>${u.share}</span></div><div><b>${fmt(cites)}</b><span>${u.cites}</span></div><div><b>${fmt(who.size)}</b><span>${u.members}</span></div></div>
      <div class="q-grid"><div><h3>${u.byYear}</h3><div class="q-bars" role="group" aria-label="${esc(u.byYear)}">
        ${ys.map(y => `<button type="button" data-y="${y}" aria-pressed="${st.year === String(y)}" class="${y >= thisYear - 3 ? 'rec' : ''}"><span>${y}</span><i style="width:${Math.round(100 * years.get(y) / maxY)}%"></i><small>${years.get(y)}</small></button>`).join('')}
      </div></div>
      <div><h3>${u.byMember}${st.year ? ` · ${st.year}` : ''}</h3><table><thead><tr><th>${u.member}</th><th>${u.dept}</th><th class="n">${u.n}</th><th class="n">${u.latest}</th></tr></thead><tbody>
        ${rows.map(([o, v]) => { const p = P.mem.get(o); return `<tr><td class="nm">${esc(p.name)}</td><td>${esc(dName(p.dept, L))}</td><td class="n">${v.n}</td><td class="n">${v.y || ''}</td></tr>`; }).join('')}
      </tbody></table></div></div>
      <div class="q-list"><h3>${u.list}</h3><div class="q-filt"><span>${u.filter}:</span><button type="button" data-y="" aria-pressed="${!st.year}">${u.all}</button>${ys.slice().reverse().map(y => `<button type="button" data-y="${y}" aria-pressed="${st.year === String(y)}">${y}</button>`).join('')}</div>
        <ol>${shown.map(e => `<li>${e.r[3] ? `<a href="https://doi.org/${esc(e.r[3])}" target="_blank" rel="noopener">${esc(e.r[1])}</a>` : esc(e.r[1])} <small>· ${esc(e.r[6] || '')} ${e.r[2] || ''} · ${[...e.o].map(o => esc(P.mem.get(o).name)).join(', ')}</small></li>`).join('')}</ol>
        ${papers.length > 15 ? `<button type="button" class="btn2" data-all style="margin-top:8px">${st.all ? u.less : u.show(papers.length)}</button>` : ''}</div>`;
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.y !== undefined) { st.year = st.year === b.dataset.y ? '' : b.dataset.y; st.all = false; render(); return; }
    if (b.dataset.all !== undefined) { st.all = !st.all; render(); }
  });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
  render();
  window.QMC = { st, get data() { return P; } };
})();

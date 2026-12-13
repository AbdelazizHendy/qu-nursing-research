/* Find a research partner + collaboration network — Scientific Research Unit, College of Nursing, Qassim University.
   Data: data/members.json, data/works.json (authors[orcid].works = [id,title,year,doi,cited,type,journal,issn,partners]),
   data/excluded.json. Topic search runs on paper titles. Two members are linked when they share a paper.
   English/Arabic by the page's dir; skipped by the page translator (translate="no"). */
(() => {
  const host = document.getElementById('clb');
  if (!host) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lang = () => (document.documentElement.dir === 'rtl' ? 'ar' : 'en');
  const NS = 'http://www.w3.org/2000/svg';

  const UI = {
    en: {
      title: 'Find a research partner', lead: 'Type a topic to see who in the College has published on it, how many papers, and in which journals. The map below shows who already writes with whom.',
      ph: 'Type a topic in English, e.g. patient safety', go: 'Search', popular: 'Popular topics in the College:',
      none: 'No papers in the College match this topic yet. Try a broader or different word.',
      found: (p, m, d) => `<b>${p}</b> paper${p === 1 ? '' : 's'} on this topic, by members from <b>${d}</b> department${d === 1 ? '' : 's'}.`,
      papers: n => `${n} paper${n === 1 ? '' : 's'}`, latest: 'latest', journals: 'Journals', show: 'Show papers', hide: 'Hide papers', onmap: 'Show on the map',
      with: 'Co-authors in the College on this topic',
      net: 'Collaboration map', netlead: 'Each circle is a faculty member; a line means they have published together. Thicker lines mean more shared papers. Tap a circle to see the details.',
      depts: 'Departments', all: 'All', shared: n => `${n} shared paper${n === 1 ? '' : 's'}`, pick: 'Tap a member on the map to see who they publish with.',
      links: (a, b) => `<b>${a}</b> pairs of colleagues have published together; <b>${b}</b> of these pairs are from different departments.`,
      collabs: 'Publishes with', nocollab: 'No shared papers with College colleagues yet.', clear: 'Clear', topicHit: 'Matches your topic',
      loading: 'Loading…', more: n => `Show all ${n} members`, less: 'Show fewer', mtotal: n => `${n} paper${n === 1 ? '' : 's'} in total`
    },
    ar: {
      title: 'ابحث عن شريك بحثي', lead: 'اكتب موضوعًا لتعرف من نشر فيه من أعضاء الكلية، وعدد أبحاثه، وفي أي المجلات. وتوضح الخريطة أدناه من يكتب مع من.',
      ph: 'اكتب الموضوع بالإنجليزية، مثل patient safety', go: 'بحث', popular: 'موضوعات شائعة في الكلية:',
      none: 'لا توجد أبحاث في الكلية بهذا الموضوع حتى الآن. جرّب كلمة أعم أو مختلفة.',
      found: (p, m, d) => `عدد الأبحاث في هذا الموضوع: <b>${p}</b>، من <b>${d}</b> ${d === 1 ? 'قسم' : d === 2 ? 'قسمين' : 'أقسام'}.`,
      papers: n => `${n} ${n >= 3 && n <= 10 ? 'أبحاث' : 'بحث'}`, latest: 'الأحدث', journals: 'المجلات', show: 'اعرض الأبحاث', hide: 'إخفاء الأبحاث', onmap: 'اعرضه على الخريطة',
      with: 'شركاؤه في الكلية في هذا الموضوع',
      net: 'خريطة التعاون البحثي', netlead: 'كل دائرة عضو هيئة تدريس، والخط يعني أنهما نشرا معًا. كلما زاد سُمك الخط زادت الأبحاث المشتركة. اضغط على أي دائرة لترى التفاصيل.',
      depts: 'الأقسام', all: 'الكل', shared: n => `أبحاث مشتركة: ${n}`, pick: 'اضغط على أي عضو في الخريطة لترى من ينشر معهم.',
      links: (a, b) => `عدد أزواج الزملاء الذين نشروا معًا: <b>${a}</b>، منها <b>${b}</b> بين أقسام مختلفة.`,
      collabs: 'ينشر مع', nocollab: 'لا توجد أبحاث مشتركة مع زملاء الكلية حتى الآن.', clear: 'مسح', topicHit: 'ينشر في موضوعك',
      loading: 'جارٍ التحميل…', more: n => `اعرض جميع الأعضاء (${n})`, less: 'عرض أقل', mtotal: n => `إجمالي الأبحاث: ${n}`
    }
  };
  const DEPT = {
    'Department of Medical Surgical Nursing': ['Medical Surgical', 'الباطني الجراحي', '#0b6c77'],
    'Department of Community, Psychiatric and Mental Health Nursing': ['Community & Mental Health', 'صحة المجتمع والصحة النفسية', '#7b4bb5'],
    'Department of Maternity and Child Health Nursing': ['Maternity & Child Health', 'صحة الأم والطفل', '#cc4f78'],
    'Department of Nursing Education': ['Nursing Education', 'تعليم التمريض', '#d9901f']
  };
  const dInfo = d => DEPT[d] || [String(d || 'Other').replace(/^Department of /, ''), String(d || 'أخرى'), '#6b7c85'];
  const dName = (d, L) => dInfo(d)[L === 'ar' ? 1 : 0];
  const dCol = d => dInfo(d)[2];

  // Topics offered as one-tap chips (shown only if the College has at least 3 papers on them).
  const SUGGEST = ['patient safety', 'nursing students', 'burnout', 'quality of life', 'mental health', 'COVID-19', 'diabetes', 'pain', 'artificial intelligence', 'simulation', 'pregnancy', 'breastfeeding', 'cancer', 'stroke', 'hypertension', 'older adults', 'infection', 'climate', 'sleep', 'anxiety', 'stress', 'education'];
  const SYN = {
    'covid': '(covid|coronavirus|sars-cov-2|pandemic)', 'covid-19': '(covid|coronavirus|sars-cov-2|pandemic)',
    'ai': '(\\bai\\b|artificial intelligence|machine learning|chatgpt|deep learning|large language)', 'artificial intelligence': '(\\bai\\b|artificial intelligence|machine learning|chatgpt|deep learning|large language)',
    'older adults': '(older adult|elderly|geriatric|older people|aged care|older patient)', 'elderly': '(older adult|elderly|geriatric|older people)',
    'burnout': '(burn-?out)', 'diabetes': '(diabet)', 'pregnancy': '(pregnan|antenatal|prenatal|gestation)',
    'climate': '(climate|eco-?anxiety|environmental)', 'cancer': '(cancer|oncolog|tumou?r|neoplasm)'
  };
  const STOP = new Set(['of', 'the', 'and', 'in', 'on', 'for', 'a', 'an', 'to', 'with', 'among', 'at', 'by', 'from']);
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matcher = q => {
    q = q.trim().toLowerCase(); if (!q) return null;
    if (SYN[q]) { const r = new RegExp(SYN[q], 'i'); return t => r.test(t); }
    const toks = q.split(/[\s,;]+/).filter(t => t && !STOP.has(t)).map(t => {
      if (SYN[t]) return new RegExp(SYN[t], 'i');
      let s = t.length > 4 ? t.replace(/(ies)$/, 'y').replace(/(es|s)$/, '') : t;
      return new RegExp('(^|[^a-z0-9])' + reEsc(s), 'i');
    });
    if (!toks.length) return null;
    return t => toks.every(r => r.test(t));
  };

  // ---------- data ----------
  let M = [], W = new Map(), BY = new Map(), EDGE = new Map(), READY = false;
  const getJ = p => fetch(p, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).catch(() => null);
  Promise.all([getJ('data/members.json'), getJ('data/works.json'), getJ('data/excluded.json')]).then(([m, w, x]) => {
    const EX = x && typeof x === 'object' ? x : {};
    const isEx = (o, r) => (Array.isArray(EX[o]) ? EX[o] : []).some(v => { v = String(v).trim().toLowerCase(); return v === String(r[0]).toLowerCase() || (!!r[3] && v === r[3]); });
    M = (Array.isArray(m) ? m : []).filter(p => p && p.orcid);
    const A = (w && w.authors) || {};
    const doiKey = new Map();
    for (const p of M) {
      const rows = ((A[p.orcid] || {}).works || []);
      for (const r of rows) {
        if (!r || isEx(p.orcid, r)) continue;
        let key = r[3] ? 'doi:' + r[3] : 'id:' + r[0];
        if (r[0] && doiKey.has('id:' + r[0])) key = doiKey.get('id:' + r[0]);
        if (r[0]) doiKey.set('id:' + r[0], key);
        let e = W.get(key);
        if (!e) { e = { r, o: new Set() }; W.set(key, e); }
        e.o.add(p.orcid);
      }
    }
    for (const p of M) BY.set(p.orcid, { p, n: 0 });
    for (const e of W.values()) {
      for (const o of e.o) BY.get(o).n++;
      const os = [...e.o].sort();
      for (let i = 0; i < os.length; i++) for (let j = i + 1; j < os.length; j++) { const k = os[i] + '|' + os[j]; EDGE.set(k, (EDGE.get(k) || 0) + 1); }
    }
    READY = true; layout(); render();
  });

  // ---------- network layout (deterministic force-directed) ----------
  const VW = 900, VH = 560;
  let NODES = [], LINKS = [];
  const layout = () => {
    const deg = new Map();
    for (const [k, v] of EDGE) for (const o of k.split('|')) deg.set(o, (deg.get(o) || 0) + v);
    NODES = M.filter(p => deg.has(p.orcid)).sort((a, b) => (a.dept || '').localeCompare(b.dept || '') || a.orcid.localeCompare(b.orcid))
      .map((p, i, arr) => { const a = 2 * Math.PI * i / arr.length; return { o: p.orcid, p, x: VW / 2 + 230 * Math.cos(a), y: VH / 2 + 190 * Math.sin(a), vx: 0, vy: 0, n: BY.get(p.orcid).n, d: deg.get(p.orcid) }; });
    const ix = new Map(NODES.map((n, i) => [n.o, i]));
    LINKS = [...EDGE].map(([k, v]) => { const [a, b] = k.split('|'); return { a: ix.get(a), b: ix.get(b), w: v }; }).filter(l => l.a != null && l.b != null);
    const N = NODES.length, kk = Math.sqrt(VW * VH / Math.max(N, 1)) * 0.62;
    for (let it = 0; it < 600; it++) {
      const t = 1 - it / 600, step = 9 * t + 0.4;
      const fx = new Float64Array(N), fy = new Float64Array(N);
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        let dx = NODES[i].x - NODES[j].x, dy = NODES[i].y - NODES[j].y, d2 = dx * dx + dy * dy || 0.01, d = Math.sqrt(d2);
        const f = kk * kk / d * 0.9; fx[i] += dx / d * f; fy[i] += dy / d * f; fx[j] -= dx / d * f; fy[j] -= dy / d * f;
      }
      for (const l of LINKS) {
        const A = NODES[l.a], B = NODES[l.b]; let dx = B.x - A.x, dy = B.y - A.y, d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const f = d * d / kk * (0.6 + 0.4 * Math.sqrt(l.w)) / 3; fx[l.a] += dx / d * f; fy[l.a] += dy / d * f; fx[l.b] -= dx / d * f; fy[l.b] -= dy / d * f;
      }
      for (let i = 0; i < N; i++) {
        fx[i] += (VW / 2 - NODES[i].x) * 0.02; fy[i] += (VH / 2 - NODES[i].y) * 0.03;
        const m = Math.sqrt(fx[i] * fx[i] + fy[i] * fy[i]) || 1, s = Math.min(step, m);
        NODES[i].x += fx[i] / m * s; NODES[i].y += fy[i] / m * s;
      }
    }
    // fit the drawing to the box
    if (N) {
      const xs = NODES.map(n => n.x), ys = NODES.map(n => n.y);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const sc = Math.min((VW - 140) / Math.max(x1 - x0, 1), (VH - 90) / Math.max(y1 - y0, 1));
      for (const n of NODES) { n.x = VW / 2 + (n.x - (x0 + x1) / 2) * sc; n.y = VH / 2 + 8 + (n.y - (y0 + y1) / 2) * sc; }
    }
  };

  // ---------- state & render ----------
  const st = { q: '', sel: '', dept: '', open: new Set(), all: false };
  let hits = null; // { list:[{orcid, works:[r]}], papers, depts, set:Set(orcid) }
  const short = n => { const t = String(n || '').trim().split(/\s+/); return t.length > 2 ? t[0] + ' ' + t[t.length - 1] : t.join(' '); };
  const search = () => {
    const f = matcher(st.q); if (!f) { hits = null; return; }
    const per = new Map(); let papers = 0;
    for (const e of W.values()) {
      if (!f(e.r[1] || '')) continue; papers++;
      for (const o of e.o) { if (!per.has(o)) per.set(o, []); per.get(o).push(e); }
    }
    const list = [...per].map(([o, ws]) => ({ o, p: BY.get(o).p, ws: ws.sort((a, b) => (b.r[2] || 0) - (a.r[2] || 0)) })).sort((a, b) => b.ws.length - a.ws.length || (b.ws[0].r[2] || 0) - (a.ws[0].r[2] || 0));
    hits = { list, papers, depts: new Set(list.map(x => x.p.dept)).size, set: new Set(list.map(x => x.o)) };
  };
  const countFor = q => { const f = matcher(q); let n = 0; if (!f) return 0; for (const e of W.values()) if (f(e.r[1] || '')) n++; return n; };

  const css = document.createElement('style');
  css.textContent = `
#collab .cl-top{max-width:760px}
#collab form.cl-f{display:flex;gap:10px;margin-top:18px;background:none;border:0;padding:0;box-shadow:none}
#collab form.cl-f input{flex:1;min-height:50px;font-size:17px;direction:ltr;text-align:left}
#collab form.cl-f button{min-height:50px;padding:0 22px;border-radius:8px;border:0;background:var(--pru);color:#fff;font:600 16px Inter,"IBM Plex Sans Arabic",sans-serif;cursor:pointer}
#collab .chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}
#collab .chips span{font-size:14px;color:var(--mute);margin-inline-end:4px}
#collab .chips button{min-height:36px;padding:0 14px;border-radius:999px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font:500 14px Inter,sans-serif;cursor:pointer;direction:ltr}
#collab .chips button small{color:var(--mute);margin-left:6px;font-size:12.5px}
#collab .chips button[aria-pressed=true]{background:var(--pru);border-color:var(--pru);color:#fff}#collab .chips button[aria-pressed=true] small{color:#dff1f2}
#collab .sum{margin:20px 0 10px;font-size:16px}
#collab .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
#collab .card{border:1px solid var(--line);border-radius:14px;padding:16px 18px;background:var(--bg);border-top:4px solid var(--dc)}
#collab .card h3{margin:0;font-size:18px;direction:ltr;text-align:start}
#collab .card .dp{display:inline-block;margin-top:4px;font-size:13px;color:var(--dc);font-weight:600}
#collab .card .ct{margin:10px 0 6px;font-size:15px}#collab .card .ct b{font:700 26px/1 Literata,Georgia,serif;color:var(--ink)}
#collab .card .jl{margin:6px 0 0;padding:0;list-style:none;font-size:13.5px;color:var(--mute);direction:ltr;text-align:left}
#collab .card .jl li{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#collab .card .co{margin-top:8px;font-size:13.5px;color:var(--mute)}#collab .card .co b{color:var(--ink);font-weight:600}
#collab .card .act{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
#collab .card .act button{min-height:36px;padding:0 12px;border-radius:6px;border:1.5px solid var(--line);background:transparent;color:var(--ink);font:500 13.5px Inter,"IBM Plex Sans Arabic",sans-serif;cursor:pointer}
#collab .card ol{margin:10px 0 0;padding-inline-start:18px;font-size:13.5px;direction:ltr;text-align:left}
#collab .card ol li{margin-bottom:6px;line-height:1.4}#collab .card ol a{color:var(--ink)}#collab .card ol small{color:var(--mute)}
#collab .netw{margin-top:40px;display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:18px;align-items:start}
#collab .netbox{border:1px solid var(--line);border-radius:16px;background:var(--bg);overflow:hidden;position:relative}
#collab svg{display:block;width:100%;height:auto;touch-action:manipulation}
#collab svg line{stroke:#9fb3b8;stroke-linecap:round;transition:opacity .2s}
#collab svg g.n{cursor:pointer}#collab svg g.n circle{stroke:#fff;stroke-width:2.5;transition:opacity .2s}
#collab svg g.n text{font:600 12.5px Inter,sans-serif;fill:var(--ink);paint-order:stroke;stroke:var(--bg);stroke-width:4px;stroke-linejoin:round;pointer-events:none;transition:opacity .2s}
#collab svg .dim{opacity:.12}#collab svg line.hl{stroke:var(--gold,#f2b544);opacity:1}
#collab svg circle.ring{fill:none;stroke:#f2b544;stroke-width:3.5}
#collab .leg{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0}
#collab .leg button{display:inline-flex;align-items:center;gap:8px;min-height:34px;padding:0 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font:500 13.5px Inter,"IBM Plex Sans Arabic",sans-serif;cursor:pointer}
#collab .leg button i{width:12px;height:12px;border-radius:50%;background:var(--dc)}
#collab .leg button[aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
#collab .side{border:1px solid var(--line);border-radius:16px;padding:16px;background:var(--bg);font-size:14.5px}
#collab .side h3{margin:0;font-size:18px;direction:ltr;text-align:start}
#collab .side .dp{font-size:13px;font-weight:600;color:var(--dc)}
#collab .side ul{list-style:none;padding:0;margin:10px 0 0}
#collab .side li button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;justify-content:space-between;gap:10px;width:100%;padding:7px 0;border-bottom:1px solid var(--line)}
#collab .side li button span:first-child{direction:ltr}#collab .side li small{color:var(--mute);white-space:nowrap}
#collab .side .clr{margin-top:12px;min-height:34px;padding:0 12px;border-radius:6px;border:1.5px solid var(--line);background:transparent;color:var(--ink);cursor:pointer;font:500 13.5px Inter,"IBM Plex Sans Arabic",sans-serif}
[dir=rtl] #collab,[dir=rtl] #collab button{font-family:"IBM Plex Sans Arabic",Inter,sans-serif}
[dir=rtl] #collab h2{font-family:"Noto Kufi Arabic","IBM Plex Sans Arabic",sans-serif;letter-spacing:0}
@media(max-width:860px){#collab .netw{grid-template-columns:1fr}#collab svg g.n text{font-size:15px}}`;
  document.head.append(css);

  const linkCount = () => { let a = 0, b = 0; for (const k of EDGE.keys()) { const [x, y] = k.split('|'); a++; if ((BY.get(x).p.dept || '') !== (BY.get(y).p.dept || '')) b++; } return [a, b]; };

  const cardsHTML = L => {
    const u = UI[L];
    if (!st.q.trim()) return '';
    if (!hits || !hits.list.length) return `<p class="sum">${u.none}</p>`;
    let h = `<p class="sum">${u.found(hits.papers, hits.list.length, hits.depts)}</p><div class="cards">`;
    const LIM = 6, shown = st.all ? hits.list : hits.list.slice(0, LIM);
    for (const x of shown) {
      const js = new Map(); for (const e of x.ws) { const j = e.r[6] || '—'; js.set(j, (js.get(j) || 0) + 1); }
      const top = [...js].sort((a, b) => b[1] - a[1]).slice(0, 3);
      const co = new Map(); for (const e of x.ws) for (const o of e.o) if (o !== x.o) co.set(o, (co.get(o) || 0) + 1);
      const open = st.open.has(x.o);
      h += `<div class="card" style="--dc:${dCol(x.p.dept)}"><h3>${esc(x.p.name)}</h3><span class="dp">${esc(dName(x.p.dept, L))}</span>
        <p class="ct"><b>${x.ws.length}</b> ${u.papers(x.ws.length).replace(/^\d+\s*/, '')} · ${u.latest} ${x.ws[0].r[2] || '—'}</p>
        <ul class="jl">${top.map(([j, n]) => `<li title="${esc(j)}">${esc(j)} <small>(${n})</small></li>`).join('')}</ul>
        ${co.size ? `<p class="co">${u.with}: ${[...co].sort((a, b) => b[1] - a[1]).map(([o]) => `<b>${esc(short(BY.get(o).p.name))}</b>`).join(L === 'ar' ? '، ' : ', ')}</p>` : ''}
        <div class="act"><button type="button" data-open="${esc(x.o)}" aria-expanded="${open}">${open ? u.hide : u.show}</button>${NODES.some(n => n.o === x.o) ? `<button type="button" data-map="${esc(x.o)}">${u.onmap}</button>` : ''}</div>
        ${open ? `<ol>${x.ws.map(e => `<li>${e.r[3] ? `<a href="https://doi.org/${esc(e.r[3])}" target="_blank" rel="noopener">${esc(e.r[1])}</a>` : esc(e.r[1])} <small>· ${esc(e.r[6] || '')} ${e.r[2] || ''}</small></li>`).join('')}</ol>` : ''}</div>`;
    }
    h += '</div>';
    if (hits.list.length > LIM) h += `<div style="margin-top:14px"><button type="button" class="btn2" data-more>${st.all ? u.less : u.more(hits.list.length)}</button></div>`;
    return h;
  };

  const sideHTML = L => {
    const u = UI[L];
    if (!st.sel) return `<p class="note" style="margin:0">${u.pick}</p>`;
    const b = BY.get(st.sel); if (!b) return '';
    const co = []; for (const [k, v] of EDGE) { const [x, y] = k.split('|'); if (x === st.sel) co.push([y, v]); else if (y === st.sel) co.push([x, v]); }
    co.sort((a, c) => c[1] - a[1]);
    return `<div style="--dc:${dCol(b.p.dept)}"><h3>${esc(b.p.name)}</h3><span class="dp">${esc(dName(b.p.dept, L))}</span>
      <p style="margin:6px 0 0;color:var(--mute)">${u.mtotal(b.n)}</p>
      <p style="margin:12px 0 0;font-weight:600">${u.collabs}</p>
      ${co.length ? `<ul>${co.map(([o, v]) => `<li><button type="button" data-sel="${esc(o)}"><span>${esc(BY.get(o).p.name)}</span><small>${u.shared(v)}</small></button></li>`).join('')}</ul>` : `<p class="note">${u.nocollab}</p>`}
      <button type="button" class="clr" data-clear>${u.clear}</button></div>`;
  };

  const drawNet = () => {
    const svg = host.querySelector('svg'); if (!svg) return;
    svg.innerHTML = '';
    const maxW = Math.max(1, ...LINKS.map(l => l.w));
    const nb = new Set(); if (st.sel) for (const l of LINKS) { if (NODES[l.a].o === st.sel) nb.add(NODES[l.b].o); if (NODES[l.b].o === st.sel) nb.add(NODES[l.a].o); }
    const active = n => (!st.dept || n.p.dept === st.dept) && (!st.sel || n.o === st.sel || nb.has(n.o));
    for (const l of LINKS) {
      const A = NODES[l.a], B = NODES[l.b], e = document.createElementNS(NS, 'line');
      e.setAttribute('x1', A.x); e.setAttribute('y1', A.y); e.setAttribute('x2', B.x); e.setAttribute('y2', B.y);
      e.setAttribute('stroke-width', (1.2 + 5 * Math.sqrt(l.w / maxW)).toFixed(1));
      const on = st.sel ? (A.o === st.sel || B.o === st.sel) : (!st.dept || A.p.dept === st.dept || B.p.dept === st.dept);
      if (st.sel && on) e.setAttribute('class', 'hl'); else if (!on) e.setAttribute('class', 'dim'); else e.setAttribute('opacity', '.55');
      svg.append(e);
    }
    for (const n of NODES) {
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'n' + (active(n) ? '' : ' dim')); g.dataset.sel = n.o;
      g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', n.p.name);
      const r = 7 + 2.2 * Math.sqrt(n.n);
      if (hits && hits.set.has(n.o)) { const ring = document.createElementNS(NS, 'circle'); ring.setAttribute('class', 'ring'); ring.setAttribute('cx', n.x); ring.setAttribute('cy', n.y); ring.setAttribute('r', r + 5); g.append(ring); }
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', n.x); c.setAttribute('cy', n.y); c.setAttribute('r', r); c.setAttribute('fill', dCol(n.p.dept));
      if (n.o === st.sel) { c.setAttribute('stroke', '#13324a'); c.setAttribute('stroke-width', '4'); }
      const t = document.createElementNS(NS, 'text'); t.setAttribute('x', n.x); t.setAttribute('y', n.y - r - 6); t.setAttribute('text-anchor', 'middle'); t.textContent = short(n.p.name);
      const tt = document.createElementNS(NS, 'title'); tt.textContent = n.p.name;
      g.append(c, t, tt); svg.append(g);
    }
  };

  const render = () => {
    const L = lang(), u = UI[L];
    if (!READY) { host.innerHTML = `<h2>${u.title}</h2><p class="note">${u.loading}</p>`; return; }
    search();
    const sugg = SUGGEST.map(s => [s, countFor(s)]).filter(x => x[1] >= 3).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const depts = [...new Set(NODES.map(n => n.p.dept))].sort();
    const [pairs, cross] = linkCount();
    host.innerHTML = `<div class="cl-top"><h2>${u.title}</h2><p class="lead">${u.lead}</p>
      <form class="cl-f" role="search"><input id="cl-q" type="search" placeholder="${esc(u.ph)}" value="${esc(st.q)}" aria-label="${esc(u.ph)}" autocomplete="off"><button type="submit">${u.go}</button></form>
      <div class="chips"><span>${u.popular}</span>${sugg.map(([s, n]) => `<button type="button" data-q="${esc(s)}" aria-pressed="${st.q.toLowerCase() === s.toLowerCase()}">${esc(s)}<small>${n}</small></button>`).join('')}</div></div>
      <div id="cl-res">${cardsHTML(L)}</div>
      <div class="netw"><div><h2 style="font-size:clamp(22px,2.6vw,28px)">${u.net}</h2><p class="note" style="margin:6px 0 0">${u.netlead}</p>
        <p style="margin:8px 0 0;font-size:15px">${u.links(pairs, cross)}</p>
        <div class="leg" role="group" aria-label="${esc(u.depts)}"><button type="button" data-dept="" aria-pressed="${!st.dept}" style="--dc:#9fb3b8"><i></i>${u.all}</button>${depts.map(d => `<button type="button" data-dept="${esc(d)}" aria-pressed="${st.dept === d}" style="--dc:${dCol(d)}"><i></i>${esc(dName(d, L))}</button>`).join('')}</div>
        <div class="netbox" style="margin-top:12px"><svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${esc(u.net)}"></svg></div></div>
        <aside class="side" id="cl-side" aria-live="polite">${sideHTML(L)}</aside></div>`;
    drawNet();
  };
  const refreshSide = () => { host.querySelector('#cl-side').innerHTML = sideHTML(lang()); drawNet(); };

  host.addEventListener('submit', e => { e.preventDefault(); st.q = host.querySelector('#cl-q').value; st.open.clear(); st.all = false; render(); const r = host.querySelector('#cl-res'); if (r && st.q.trim()) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  host.addEventListener('click', e => {
    const t = e.target.closest('button,g.n'); if (!t) return;
    if (t.dataset.q !== undefined && t.tagName === 'BUTTON' && t.closest('.chips')) { st.q = st.q.toLowerCase() === t.dataset.q.toLowerCase() ? '' : t.dataset.q; st.open.clear(); st.all = false; render(); return; }
    if (t.dataset.more !== undefined) { st.all = !st.all; host.querySelector('#cl-res').innerHTML = cardsHTML(lang()); return; }
    if (t.dataset.open) { st.open.has(t.dataset.open) ? st.open.delete(t.dataset.open) : st.open.add(t.dataset.open); host.querySelector('#cl-res').innerHTML = cardsHTML(lang()); return; }
    if (t.dataset.map) { st.sel = t.dataset.map; st.dept = ''; refreshSide(); host.querySelector('.netw').scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (t.dataset.dept !== undefined) { st.dept = t.dataset.dept; st.sel = ''; render(); return; }
    if (t.dataset.clear !== undefined) { st.sel = ''; refreshSide(); return; }
    if (t.dataset.sel) { st.sel = st.sel === t.dataset.sel && t.tagName !== 'BUTTON' ? '' : t.dataset.sel; refreshSide(); }
  });
  host.addEventListener('keydown', e => { const g = e.target.closest && e.target.closest('g.n'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); st.sel = g.dataset.sel; refreshSide(); } });
  new MutationObserver(() => { const q = host.querySelector('#cl-q'); if (q) st.q = q.value; render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
  render();
  window.CLB = { st, get hits() { return hits; }, nodes: () => NODES, links: () => LINKS, W, BY, matcher };
})();

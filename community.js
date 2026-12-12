/* Community partnership & social responsibility research.
   Reads data/members.json and data/works.json (works: [id,title,year,doi,cited,type,journal,issn,partners]),
   partners = [[type,name],...] for co-author institutions outside universities (from OpenAlex). */
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MAIN = new Set(['article', 'review']);
  const T = [
    ['health', 'Health awareness', 'الأبحاث بالتوعية الصحية', '#b4232c', /awareness|knowledge|literacy|attitude|practices?\b|perception|belief|screening|prevent|health[- ]promot|health behav|self-care|self-management|vaccin|educational (program|programme|intervention|guideline|session)|counsel|misuse|adherence/i],
    ['env', 'Environmental sustainability', 'الاستدامة البيئية وترشيد استهلاك الموارد', '#2e7d32', /climate|environment|sustainab|green|pollution|food (security|insecurity|utili)|nutrition security|heat ?wave|heat matter|flood|leftover|organic|eco-|global boiling/i],
    ['csr', 'Volunteering and social responsibility', 'التطوع والعمل غير الربحي والمسؤولية الاجتماعية', '#8e44ad', /volunteer|charit|non-?profit|social responsib|donat|altruis|philanthrop|civic|humanitarian|displaced|refugee|armed conflict|social support|stigma/i],
    ['edu', 'Education, community and skills', 'قضايا التعليم والمجتمع وتنمية المهارات', '#0b6c77', /student|educat|training|curricul|simulation|competenc|skill|learning|teacher|school|intern\b|interns|novice|academic|mentor/i],
    ['econ', 'Economic and social development', 'التنمية الاقتصادية والاجتماعية وريادة الأعمال', '#b26a00', /econom|entrepreneur|employ|income|poverty|cost|financ|labou?r|workforce|turnover|retention|job |work-life|career|empower|migration|absentee|productiv/i],
    ['tech', 'Technology and AI solutions', 'التحديات المجتمعية والحلول بالتقنيات الحديثة والذكاء الاصطناعي', '#00838f', /\bAI\b|\bAI-|artificial intelligence|digital|tele(health|medicine|nursing)|machine learning|deep (neural|learning)|smartphone|online|web-based|e-health|chatbot|whatsapp|social media|metaverse|cyber|nomophobia|internet|robot|electronic health|gamif|virtual|app\b|predictive/i],
    ['part', 'Partnerships across sectors', 'التعاون والشراكات بين الجامعات والقطاعين العام والخاص', '#5d4037', /partnership|collaborat|interprofessional|multi-?(center|centre|site|national|country|regional)|multicent|stakeholder|cross-country|across \d+|seven arab|eight mena|gulf cooperation|health cluster|ministry/i],
    ['care', 'Community health and patient care', 'صحة المجتمع ورعاية المرضى', '#455a64', null]
  ];
  const SETTING = /hospital|clinic|primary (health ?)?care|health ?care (center|centre|setting)|community|population|public|patient|mother|parent|caregiver|famil|older adult|elderly|geriatric|child|adolescen|youth|women|woman|pregnan|primigravid|resident|worker|employee|nurses|staff|school|rural|village|region|city|governorate|saudi|qassim|buraydah|egypt|nigeria|yemen|sudan|jordan|kuwait|oman|iraq|gulf|arab|mena|household|people|survivor|displaced|smokers|teachers|students|interns|men\b|adults/i;
  const GUIDE = /guideline|protocol|program|programme|intervention|training|\btool\b|scale|questionnaire|framework|recommendation|policy|checklist|instrument|validation|psychometric|scheme|bundle/i;
  const PT = { healthcare: 'Hospital / health', government: 'Government', company: 'Company / industry', nonprofit: 'Non-profit', facility: 'Facility', other: 'Other organisation' };

  const classify = w => {
    const t = w[1] || '', partners = Array.isArray(w[8]) ? w[8] : [];
    const why = [];
    if (partners.length) why.push('partner');
    if (SETTING.test(t)) why.push('community');
    if (GUIDE.test(t)) why.push('guide');
    if (!why.length) return null;
    const th = T.filter(x => x[4] && x[4].test(t)).map(x => x[0]);
    if (partners.length && !th.includes('part')) th.push('part');
    if (!th.length) th.push('care');
    return { why, th, partners };
  };

  const host = document.getElementById('pdt');
  if (!host) return;
  const anchor = [...document.querySelectorAll('#pubs h3')].find(h => /^Journal registry/.test(h.textContent)) || host.closest('.scroll').previousElementSibling.previousElementSibling; // before the Journal registry
  const sec = document.createElement('div');
  sec.id = 'community';
  sec.innerHTML = `
<style>
#community .cmt{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px;margin:10px 0 14px}
#community .cmt button{all:unset;display:flex;flex-direction:column;justify-content:flex-start;cursor:pointer;border:1px solid var(--line);border-top:4px solid var(--c);border-radius:10px;padding:12px 14px;background:var(--bg)}
#community .cmt button[aria-pressed="true"]{box-shadow:0 0 0 2px var(--c) inset}
#community .cmt button.zero{opacity:.55}
@media(max-width:600px){#community .cmt{grid-template-columns:repeat(2,minmax(0,1fr))}#community .cmt b{font-size:22px}#community .cmt span{font-size:13px}#community .cmt span[lang]{font-size:12.5px}}
#community .cmt b{display:block;font-size:26px}#community .cmt span{display:block;font-size:14px;color:var(--mute)}#community .cmt span[lang]{font-size:13.5px}
#community .cbig{display:flex;flex-wrap:wrap;gap:12px;align-items:baseline;margin:6px 0 4px}#community .cbig b{font-size:40px;line-height:1}
#community .chip{display:inline-block;font-size:12px;line-height:1.4;padding:1px 7px;border-radius:9px;color:#fff;margin:1px 3px 1px 0;white-space:nowrap}
#community .why{display:inline-block;font-size:12px;border:1px solid var(--line);border-radius:9px;padding:0 6px;margin:1px 3px 1px 0;white-space:nowrap}
</style>
<h3 style="margin:26px 0 6px">Community partnership and social responsibility <bdi lang="ar" dir="rtl" style="font-weight:400;display:block;text-align:left;font-size:.92em;margin-top:2px">الشراكة المجتمعية والمسؤولية المجتمعية</bdi></h3>
<p class="note">Research that serves the community. A paper counts if it has a co-author from a hospital, government body, company or non-profit; is set in or samples the community; or produces a guideline, programme, intervention or tool. A paper can fall under more than one theme.</p>
<div class="pctl"><label for="cy">Year<select id="cy"><option value="">All years</option></select></label><label for="cd">Department<select id="cd"><option value="">All departments</option></select></label></div>
<div class="cbig"><b id="cn">0</b><span id="cnl">community-engaged papers</span></div>
<p class="note" id="cwhy"></p>
<div class="cmt" id="cth"></div>
<div class="scroll"><table class="pt" id="cyt"></table></div>
<h3 style="margin:18px 0 6px" id="clh">Community-engaged papers</h3>
<details class="lst" id="cld"><summary><span class="so">Show the list</span><span class="sc">Hide the list</span></summary>
<div class="tw2"><table class="pt" id="cl"></table></div>
<p class="note" id="cln"></p>
</details>`;
  anchor.parentNode.insertBefore(sec, anchor);
  const $ = id => document.getElementById(id);
  let M = [], W = {}, sel = '';

  const rows = () => {
    const d = $('cd').value, seen = new Map();
    for (const m of M) {
      if (d && (m.dept || 'Department not set') !== d) continue;
      for (const w of ((W.authors || {})[m.orcid] || {}).works || []) {
        if (!MAIN.has(w[5])) continue;
        const e = seen.get(w[0]);
        if (e) { if (!e.by.includes(m.name)) e.by.push(m.name); continue; }
        const c = classify(w);
        if (c) seen.set(w[0], { w, c, by: [m.name] });
      }
    }
    return [...seen.values()];
  };

  const render = () => {
    const all = rows(), y = $('cy').value;
    const years = [...new Set(all.map(r => r.w[2]).filter(Boolean))].sort((a, b) => b - a);
    const cyv = $('cy').value; $('cy').innerHTML = '<option value="">All years</option>' + years.map(v => `<option${String(v) === cyv ? ' selected' : ''}>${esc(v)}</option>`).join('');
    const R = all.filter(r => !y || String(r.w[2]) === y);
    const cnt = k => R.filter(r => r.c.th.includes(k)).length;
    $('cn').textContent = R.length.toLocaleString();
    $('cnl').textContent = `community-engaged papers${y ? ' in ' + y : ' (all years)'}`;
    const wp = R.filter(r => r.c.why.includes('partner')).length, wc = R.filter(r => r.c.why.includes('community')).length, wg = R.filter(r => r.c.why.includes('guide')).length;
    $('cwhy').textContent = `${wp} with a co-author from a hospital, government body, company or non-profit · ${wc} set in or sampling the community · ${wg} producing guidelines, programmes, interventions or tools.`;
    $('cth').innerHTML = T.map(x => `<button type="button"${cnt(x[0]) ? '' : ' class="zero"'} style="--c:${x[3]}" data-k="${x[0]}" aria-pressed="${sel === x[0]}"><b>${cnt(x[0])}</b><span>${esc(x[1])}</span><span lang="ar" dir="rtl">${esc(x[2])}</span></button>`).join('');
    const ys = years.slice(0, 8);
    const inY = (v, k) => all.filter(r => r.w[2] === v && (!k || r.c.th.includes(k))).length;
    $('cyt').innerHTML = '<thead><tr><th>Theme</th>' + ys.map(v => `<th class="n">${esc(v)}</th>`).join('') + '</tr></thead><tbody>' +
      T.map(x => `<tr><td><span class="chip" style="background:${x[3]}">${esc(x[1])}</span> <span lang="ar" dir="rtl">${esc(x[2])}</span></td>` + ys.map(v => `<td class="n">${inY(v, x[0])}</td>`).join('') + '</tr>').join('') +
      `<tr><td><b>All community-engaged papers</b> (counted once)</td>${ys.map(v => `<td class="n"><b>${inY(v)}</b></td>`).join('')}</tr></tbody>`;
    const L = R.filter(r => !sel || r.c.th.includes(sel)).sort((a, b) => (b.w[2] || 0) - (a.w[2] || 0) || (b.w[4] || 0) - (a.w[4] || 0));
    const th = T.find(x => x[0] === sel);
    $('clh').textContent = (th ? th[1] + ' · ' : '') + `Community-engaged papers (${L.length})`;
    const TH = Object.fromEntries(T.map(x => [x[0], x]));
    $('cl').innerHTML = '<thead><tr><th class="n">Year</th><th>Title</th><th>Journal</th><th>Themes</th><th>Why it counts</th><th>Faculty authors</th></tr></thead><tbody>' +
      L.slice(0, 300).map(({ w, c, by }) => {
        const doi = String(w[3] || ''), href = /^10\.\S+$/.test(doi) ? 'https://doi.org/' + encodeURI(doi) : '';
        const why = [c.why.includes('partner') ? `<span class="why" title="${esc(c.partners.map(p => p[1]).join('; '))}">${esc([...new Set(c.partners.map(p => PT[p[0]] || p[0]))].join(', '))} partner</span>` : '',
          c.why.includes('community') ? '<span class="why">Community setting or sample</span>' : '', c.why.includes('guide') ? '<span class="why">Guidelines / programme / tool</span>' : ''].join('');
        return `<tr><td class="n">${esc(w[2])}</td><td>${href ? `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(w[1])}</a>` : esc(w[1])}</td><td>${esc(w[6])}</td><td>${c.th.map(k => `<span class="chip" style="background:${TH[k][3]}">${esc(TH[k][1])}</span>`).join('')}</td><td>${why}</td><td>${esc(by.join(', '))}</td></tr>`;
      }).join('') + '</tbody>';
    $('cln').textContent = (L.length > 300 ? `Showing the 300 most recent of ${L.length}. ` : '') + 'Themes are matched from paper titles; partner organisations come from the co-authors’ affiliations in OpenAlex. Click a theme to list its papers.';
  };

  $('cth').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; sel = sel === b.dataset.k ? '' : b.dataset.k; if (sel) $('cld').open = true; render(); });
  $('cy').addEventListener('change', render);
  $('cd').addEventListener('change', render);
  Promise.all([fetch('data/members.json', { cache: 'no-cache' }).then(r => r.json()), fetch('data/works.json', { cache: 'no-cache' }).then(r => r.json())])
    .then(([m, w]) => {
      M = Array.isArray(m) ? m : []; W = w && w.authors ? w : { authors: {} };
      const ds = [...new Set(M.map(x => x.dept || 'Department not set'))].sort();
      $('cd').innerHTML = '<option value="">All departments</option>' + ds.map(d => `<option>${esc(d)}</option>`).join('');
      render();
    })
    .catch(() => { $('cwhy').textContent = 'Community research could not be loaded. Reload the page.'; });
})();

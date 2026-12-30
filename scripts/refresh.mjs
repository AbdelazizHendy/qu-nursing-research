// Daily refresh: pulls each member's works and citations from OpenAlex into data/works.json,
// and classifies new journals from refjournals.json into data/journals.json.
// Runs in GitHub Actions (Node 20+). No Claude, no keys needed.
import { readFile, writeFile, unlink } from 'node:fs/promises';
import { pbkdf2Sync, randomBytes, createCipheriv, createDecipheriv } from 'node:crypto';

const API = 'https://api.openalex.org/';
const MAIL = 'Nurs.research@qu.edu.sa';
const KEY = process.env.OPENALEX_API_KEY ? `&api_key=${process.env.OPENALEX_API_KEY}` : '';
// Co-author institutions outside universities count as community partners.
const PARTNER = new Set(['healthcare', 'government', 'company', 'nonprofit', 'facility']);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sid = u => String(u || '').split('/').pop();
const tier = p => p >= 99 ? 'Top 1%' : p >= 95 ? 'Top 5%' : p >= 90 ? 'Top 10%' : '';
// Site data is stored encrypted in data/site.enc with the password in the SITE_PASSWORD secret.
const PW = process.env.SITE_PASSWORD || '';
if (!PW) { console.log('SITE_PASSWORD secret is missing; nothing written.'); process.exit(1); }
const ITER = 210000;
const encrypt = obj => {
  const salt = randomBytes(16), iv = randomBytes(12), key = pbkdf2Sync(PW, salt, ITER, 32, 'sha256');
  const c = createCipheriv('aes-256-gcm', key, iv), ct = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final(), c.getAuthTag()]);
  return { v: 1, iter: ITER, salt: salt.toString('base64'), iv: iv.toString('base64'), ct: ct.toString('base64') };
};
const decrypt = e => {
  const key = pbkdf2Sync(PW, Buffer.from(e.salt, 'base64'), e.iter, 32, 'sha256'), b = Buffer.from(e.ct, 'base64');
  const d = createDecipheriv('aes-256-gcm', key, Buffer.from(e.iv, 'base64')); d.setAuthTag(b.subarray(b.length - 16));
  return JSON.parse(Buffer.concat([d.update(b.subarray(0, b.length - 16)), d.final()]).toString('utf8'));
};
const readJSON = async (p, d) => { try { return JSON.parse(await readFile(p, 'utf8')); } catch { return d; } };

async function get(url) {
  for (let k = 0; k < 5; k++) {
    try {
      const r = await fetch(url + `&mailto=${MAIL}` + KEY);
      if (r.ok) return r.json();
      if (r.status !== 429 && r.status < 500) throw new Error('HTTP ' + r.status);
    } catch (e) { if (k === 4) throw e; }
    await sleep(2000 * (k + 1));
  }
  throw new Error('OpenAlex unreachable');
}

const members = (await readJSON('data/members.json', [])).filter(m => /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(m.orcid || ''));
// Papers the Unit removed from a member's list (written by the site's admin mode): { "<orcid>": ["<doi or OpenAlex W id>", ...] }.
const EXCL = await readJSON('data/excluded.json', {});
const isEx = (o, w) => (Array.isArray(EXCL[o]) ? EXCL[o] : []).some(x => { x = String(x).trim().toLowerCase(); return x === String(w[0]).toLowerCase() || (!!w[3] && x === w[3]); });
const encFile = await readJSON('data/site.enc', null);
let SITE = null;
if (encFile) { try { SITE = decrypt(encFile); } catch { console.log('data/site.enc could not be opened with SITE_PASSWORD (password changed?). Rebuilding from plain files if present.'); } }
const old = SITE ? SITE.works : await readJSON('data/works.json', { authors: {} });
const journals = SITE ? SITE.journals : await readJSON('data/journals.json', {});
const refObj = SITE ? SITE.ref : await readJSON('refjournals.json', { j: [] });
if (!SITE && !Object.keys(journals).length) { console.log('No journal data found (plain or encrypted); nothing written.'); process.exit(1); }
const ref = (refObj && refObj.j) || [];
// Journals the Unit classified by hand (from JCR and Scopus): merged once, then the plain file is deleted.
const additions = await readJSON('data/journal-additions.json', null);
if (additions) { Object.assign(journals, additions); console.log(`Merged ${Object.keys(additions).length} journals classified by the Unit.`); }
const out = { updated: new Date().toISOString(), authors: {} };
const blank = () => ({ citesTotal: 0, citesByYear: {}, works: [] });

const seenAuthor = new Set();
for (let i = 0; i < members.length; i += 40) {
  const part = members.slice(i, i + 40);
  const d = await get(`${API}authors?filter=orcid:${part.map(m => m.orcid).join('|')}&per-page=200&select=id,orcid,cited_by_count,counts_by_year`);
  for (const a of d.results || []) {
    seenAuthor.add(sid(a.id));
    const o = sid(a.orcid).toUpperCase();
    if (members.find(m => m.orcid === o && m.orcidOnly)) continue;
    const x = out.authors[o] ||= blank();
    x.citesTotal += a.cited_by_count || 0;
    for (const c of a.counts_by_year || []) x.citesByYear[c.year] = (x.citesByYear[c.year] || 0) + (c.cited_by_count || 0);
  }
}

// "orcidOnly": true uses only the DOIs listed on the member's ORCID record (for OpenAlex profiles mixed with other people).
// Members whose papers sit on an OpenAlex profile not linked to their ORCID: list its ids in "openalex".
// "dois": DOIs the Unit lists by hand for a member (papers sitting on an OpenAlex profile mixed with other people).
const manualDois = m => (Array.isArray(m.dois) ? m.dois : []).map(d => String(d).trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').toLowerCase()).filter(d => /^10\.\S+$/.test(d));
const oaIds = m => (Array.isArray(m.openalex) ? m.openalex : []).map(x => String(x).trim()).filter(x => /^A\d+$/.test(x));
for (const m of members) for (const id of oaIds(m)) {
  if (seenAuthor.has(id) && !m.orcidOnly) continue;
  try {
    const a = await get(`${API}authors/${id}?select=id,cited_by_count,counts_by_year`);
    const x = out.authors[m.orcid] ||= blank();
    x.citesTotal += a.cited_by_count || 0;
    for (const c of a.counts_by_year || []) x.citesByYear[c.year] = (x.citesByYear[c.year] || 0) + (c.cited_by_count || 0);
  } catch (e) { console.log(`${m.name}: OpenAlex profile ${id} failed (${e.message})`); }
}

// Qassim University Medical City (QUMC) counts as a collaboration when it appears in any author affiliation (first, second
// or later; QUMC, QMC, "Medical City, Qassim University", "Nursing Services Department, Qassim University Medical City"...),
// or when the title or abstract names it, for example as the study setting.
const OTHER_MC = /(king|prince|princess|security\s+forces|military|armed\s+forces|hamad|sheikh|shaikh|al[-\s]?noor|al[-\s]?madinah)\b[^,;]{0,40}medical\s+city/i;
const affQumc = s => String(s || '').split(';').some(seg => /\bQU?MC\b/.test(seg) || /qassim\s+university\s+medical\s+city/i.test(seg) || (/medical\s+city/i.test(seg) && !OTHER_MC.test(seg)));
const txtQumc = t => /qassim\s+university\s+medical\s+city/i.test(t) || (/\bQU?MC\b/.test(t) && /qassim|buraid|buraydah/i.test(t)) || /medical\s+city[^.]{0,80}(qassim|buraid|buraydah)|(qassim|buraid|buraydah)[^.]{0,80}medical\s+city/i.test(t);
const absText = inv => { if (!inv) return ''; const a = []; for (const [w, ps] of Object.entries(inv)) for (const p of ps) a[p] = w; return a.join(' '); };
const isQumc = w => {
  for (const au of w.authorships || []) {
    if ((au.raw_affiliation_strings || []).some(affQumc)) return 1;
    if ((au.institutions || []).some(ins => affQumc(ins.display_name))) return 1;
  }
  return txtQumc(w.display_name || '') || txtQumc(absText(w.abstract_inverted_index)) ? 1 : 0;
};
// Funding, from the funders and awards OpenAlex lists for the work (taken from the paper's funding statement and
// acknowledgements, and from Crossref). row[10] = [[funder name, funder id, award numbers]]; the funder's country is
// added after all works are fetched, giving [[name, country code, award numbers]].
const fundOf = w => {
  const A = new Map();
  for (const a of w.awards || []) { const f = sid(a.funder_id); if (f && a.funder_award_id) A.set(f, [...(A.get(f) || []), String(a.funder_award_id)]); }
  return (w.funders || []).filter(f => f && f.display_name).slice(0, 12).map(f => [f.display_name, sid(f.id), [...new Set(A.get(sid(f.id)) || [])].slice(0, 3).join('; ')]);
};
const row = w => {
  const s = (w.primary_location || {}).source || {};
  const P = new Map();
  for (const au of w.authorships || []) for (const ins of au.institutions || []) if (PARTNER.has(ins.type) && ins.display_name && !P.has(ins.display_name)) P.set(ins.display_name, ins.type);
  return [sid(w.id), w.display_name || '', w.publication_year || null, String(w.doi || '').replace(/^https?:\/\/doi\.org\//i, '').toLowerCase(), w.cited_by_count || 0, w.type || '', s.display_name || '', s.issn_l || '', [...P].slice(0, 4).map(([n, t]) => [t, n]), isQumc(w), fundOf(w)];
};
const SEL = 'id,display_name,publication_year,doi,cited_by_count,type,primary_location,authorships,abstract_inverted_index,funders,awards';
// DOIs the member listed on their ORCID record (catches papers OpenAlex has not linked to the ORCID yet).
async function orcidDois(o) {
  try {
    const r = await fetch(`https://pub.orcid.org/v3.0/${o}/works`, { headers: { Accept: 'application/json' } });
    if (!r.ok) return [];
    const j = await r.json(), out = new Set();
    for (const g of j.group || []) for (const id of ((g['external-ids'] || {})['external-id'] || [])) {
      if (String(id['external-id-type']).toLowerCase() === 'doi' && id['external-id-value']) out.add(String(id['external-id-value']).trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').toLowerCase());
    }
    return [...out].filter(d => /^10\.\S+$/.test(d));
  } catch { return []; }
}

let failed = 0;
for (const m of members) {
  try {
    const all = [];
    // Page numbers, not cursor: OpenAlex refuses cursor paging past page 1 without an API key (HTTP 401).
    for (let page = 1; !m.orcidOnly && page <= 50; page++) {
      const d = await get(`${API}works?filter=author.orcid:${m.orcid}&per-page=200&page=${page}&select=${SEL}`);
      for (const w of d.results || []) all.push(row(w));
      await sleep(150);
      if ((d.results || []).length < 200) break;
    }
    const ids = new Set(all.map(w => w[0]));
    for (const id of oaIds(m)) {
      for (let page = 1; page <= 50; page++) {
        const d = await get(`${API}works?filter=author.id:${id}&per-page=200&page=${page}&select=${SEL}`);
        for (const w of d.results || []) { const r = row(w); if (!ids.has(r[0])) { ids.add(r[0]); all.push(r); } }
        await sleep(150);
        if ((d.results || []).length < 200) break;
      }
    }
    const have = new Set(all.map(w => w[3]).filter(Boolean));
    const extra = [...new Set([...(await orcidDois(m.orcid)), ...manualDois(m)])].filter(d => !have.has(d));
    for (let i = 0; i < extra.length; i += 40) {
      const part = extra.slice(i, i + 40).map(d => encodeURIComponent(d)).join('|');
      try {
        const d = await get(`${API}works?filter=doi:${part}&per-page=50&select=${SEL}${m.orcidOnly ? ',counts_by_year' : ''}`);
        for (const w of d.results || []) {
          const r = row(w); if (ids.has(r[0])) continue; ids.add(r[0]); all.push(r);
          if (m.orcidOnly) { // citations from this member's own papers only
            const x = out.authors[m.orcid] ||= blank(); x.citesTotal += w.cited_by_count || 0;
            for (const c of w.counts_by_year || []) x.citesByYear[c.year] = (x.citesByYear[c.year] || 0) + (c.cited_by_count || 0);
          }
        }
      } catch (e) { console.log(`${m.name}: ORCID DOI lookup failed (${e.message})`); }
      await sleep(150);
    }
    for (let i = all.length - 1; i >= 0; i--) if (isEx(m.orcid, all[i])) all.splice(i, 1);
    const prev = (old.authors || {})[m.orcid];
    if (!all.length && prev && prev.works && prev.works.length) { out.authors[m.orcid] = prev; continue; } // keep data if OpenAlex returned nothing
    (out.authors[m.orcid] ||= blank()).works = all.sort((a, b) => b[4] - a[4]);
    console.log(`${m.name || m.orcid}: ${all.length} works (${extra.length} DOIs from ORCID not in OpenAlex profile)`);
  } catch (e) {
    failed++; console.log(`${m.name || m.orcid}: failed (${e.message}), kept last data`);
    if ((old.authors || {})[m.orcid]) out.authors[m.orcid] = old.authors[m.orcid];
  }
}

// Funders' countries (one lookup per funder), so each paper can show Qassim University, other Saudi or international funding.
{ const ids = new Set(); for (const a of Object.values(out.authors)) for (const r of a.works || []) for (const f of (Array.isArray(r[10]) ? r[10] : [])) if (/^F\d+$/.test(f[1] || '')) ids.add(f[1]);
  const cc = new Map(), L = [...ids];
  for (let i = 0; i < L.length; i += 50) {
    try { const d = await get(`${API}funders?filter=openalex:${L.slice(i, i + 50).join('|')}&per-page=50&select=id,country_code`); for (const f of d.results || []) cc.set(sid(f.id), f.country_code || ''); }
    catch (e) { console.log(`Funder lookup failed (${e.message})`); }
    await sleep(150);
  }
  let qu = 0;
  for (const a of Object.values(out.authors)) for (const r of a.works || []) if (Array.isArray(r[10])) {
    r[10] = r[10].map(f => (/^F\d+$/.test(f[1] || '') ? [f[0], cc.get(f[1]) || '', f[2] || ''] : f));
    if (r[10].some(f => /qassim/i.test(f[0]))) qu++;
  }
  console.log(`Funders: ${ids.size} found; ${qu} paper rows funded by Qassim University.`); }

// New journals: classify from the reference list when found there.
let added = 0;
for (const a of Object.values(out.authors)) for (const w of a.works) {
  const i = w[7];
  if (!i || journals[i] || !['article', 'review'].includes(w[5])) continue;
  const e = ref.find(r => (r.i || []).includes(i));
  if (!e) continue;
  const d = { name: e.n, scopus: '', wos: '' };
  if (e.s) Object.assign(d, { scopus: e.s[0], scopusPct: e.s[1], scopusSrc: `CiteScore 2025, ${e.s[1]}% (reference list)`, scopusTop: tier(e.s[1]) });
  if (e.w) Object.assign(d, { wos: e.w[0], wosCat: e.w[3], wosRank: e.w[2], wosPct: e.w[1], wosSrc: `JCR 2025, ${e.w[4]} (reference list)`, wosTop: tier(e.w[1]) });
  journals[i] = d; added++;
}

if (members.length && Object.keys(out.authors).length === 0) { console.log('Nothing fetched; leaving files unchanged.'); process.exit(1); }
await writeFile('data/site.enc', JSON.stringify(encrypt({ works: out, journals, ref: refObj })));
for (const f of ['data/works.json', 'data/journals.json', 'refjournals.json', 'data/journal-additions.json']) { try { await unlink(f); } catch {} } // no plain copies in the repository
{ const seen = new Map(); for (const a of Object.values(out.authors)) for (const r of a.works || []) if (r[9]) seen.set(r[3] || r[0], r[2]);
  const by = {}; for (const y of seen.values()) by[y || '?'] = (by[y || '?'] || 0) + 1;
  console.log(`QUMC collaboration papers: ${seen.size} (${Object.entries(by).sort().map(([y, n]) => `${y}: ${n}`).join(', ')})`); }
console.log(`Done: ${Object.keys(out.authors).length} members, ${failed} failed, ${added} new journals classified.`);

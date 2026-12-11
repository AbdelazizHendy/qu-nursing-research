/* Admin mode for the Research Unit Hub: remove a paper from a member's list, or put it back.
   Open the site with #admin at the end of the address. Sign in with a GitHub token that can write to this
   repository (only its owner has one). The token stays in this browser only and is sent to api.github.com only.
   Each removal is saved in data/excluded.json in the repository, so it holds for every visitor and every daily refresh. */
(() => {
  const OWNER = 'AbdelazizHendy', REPO = 'qu-nursing-research', FILE = 'data/excluded.json', KEY = 'sru-admin-token';
  const API = `https://api.github.com/repos/${OWNER}/${REPO}`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let token = '';
  try { token = localStorage.getItem(KEY) || ''; } catch {}
  if (!token && location.hash !== '#admin') return;

  const st = document.createElement('style');
  st.textContent = `#sru-adm{position:fixed;left:12px;right:12px;bottom:12px;z-index:900;max-width:760px;margin:0 auto;background:#13324a;color:#fff;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.25);padding:12px 14px;font:14px/1.45 Inter,system-ui,sans-serif}
#sru-adm b{font-weight:700}#sru-adm input{width:100%;margin:8px 0;padding:9px 10px;border-radius:8px;border:0;font:14px inherit}
#sru-adm button,.rmw{cursor:pointer;border-radius:7px;font:600 13px Inter,sans-serif;padding:6px 10px}
#sru-adm button{border:1px solid #9fd8db;background:transparent;color:#fff;margin:4px 6px 0 0}
.rmw{border:1.5px solid #c1121f;background:#fff;color:#c1121f}.rmw:disabled{opacity:.5;cursor:default}
#sru-adm .ls{max-height:220px;overflow:auto;margin-top:8px;background:rgba(255,255,255,.08);border-radius:8px;padding:6px 8px}
#sru-adm .ls div{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.1)}
#sru-adm .msg{margin-top:6px;color:#9fd8db}`;
  document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'sru-adm'; document.body.appendChild(box);
  const say = t => { const m = box.querySelector('.msg'); if (m) m.textContent = t; };
  const gh = async (path, opt = {}) => {
    const r = await fetch(API + path, { ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token, ...(opt.headers || {}) } });
    if (!r.ok && r.status !== 404) throw new Error('GitHub ' + r.status);
    return r.status === 404 ? null : r.json();
  };
  const b64d = s => decodeURIComponent(escape(atob(String(s).replace(/\s/g, ''))));
  const b64e = s => btoa(unescape(encodeURIComponent(s)));
  const nameOf = o => ((window.SRU ? SRU.members() : []).find(m => m.orcid === o) || {}).name || o;

  // Read, change and save data/excluded.json (retries once if someone else saved in between).
  async function change(fn, message) {
    for (let k = 0; k < 2; k++) {
      const f = await gh(`/contents/${FILE}?ref=main&t=${Date.now()}`);
      let data = {}; try { data = f ? JSON.parse(b64d(f.content)) : {}; } catch { data = {}; }
      fn(data);
      for (const o of Object.keys(data)) if (!data[o].length) delete data[o];
      const r = await fetch(API + `/contents/${FILE}`, { method: 'PUT', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ message, content: b64e(JSON.stringify(data, null, 1) + '\n'), branch: 'main', ...(f ? { sha: f.sha } : {}) }) });
      if (r.ok) { if (window.SRU) SRU.setExcl(data); return data; }
      if (r.status !== 409 && r.status !== 422) throw new Error('GitHub ' + r.status);
    }
    throw new Error('Could not save, please try again');
  }

  function signedOut(note) {
    window.SRU_ADMIN = false; if (window.SRU) SRU.rerender();
    box.innerHTML = `<b>Admin sign-in</b><div>Paste a GitHub token that can write to ${esc(REPO)}. It is kept in this browser only.</div>
      <input type="password" id="sru-tk" autocomplete="off" placeholder="GitHub token"><button type="button" id="sru-in">Sign in</button><button type="button" id="sru-x">Close</button><div class="msg">${esc(note || '')}</div>`;
    box.querySelector('#sru-in').onclick = async () => {
      token = box.querySelector('#sru-tk').value.trim(); if (!token) return;
      say('Checking…');
      try {
        const r = await gh('');
        if (!r || !r.permissions || !r.permissions.push) { token = ''; say('This token cannot write to the repository.'); return; }
        try { localStorage.setItem(KEY, token); } catch {}
        signedIn();
      } catch (e) { token = ''; say('Sign-in failed (' + e.message + ').'); }
    };
    box.querySelector('#sru-x').onclick = () => { box.remove(); };
  }

  function signedIn() {
    window.SRU_ADMIN = true; if (window.SRU) SRU.rerender();
    const ex = window.SRU ? SRU.excl() : {};
    const items = Object.entries(ex).flatMap(([o, l]) => l.map(id => [o, id]));
    box.innerHTML = `<b>Admin mode</b> · a <b>Remove</b> button is now next to each paper in the publications list. To remove a paper from one member only, choose that member in the Member filter first.
      <div><button type="button" id="sru-ls">Removed papers (${items.length})</button><button type="button" id="sru-out">Sign out</button></div>
      <div class="ls" hidden>${items.length ? items.map(([o, id]) => `<div><span>${esc(nameOf(o))} · ${esc(id)}</span><button type="button" data-o="${esc(o)}" data-id="${esc(id)}" class="rs">Put back</button></div>`).join('') : 'None yet.'}</div><div class="msg"></div>`;
    box.querySelector('#sru-ls').onclick = () => { const l = box.querySelector('.ls'); l.hidden = !l.hidden; };
    box.querySelector('#sru-out').onclick = () => { try { localStorage.removeItem(KEY); } catch {} token = ''; signedOut('Signed out.'); };
    box.querySelectorAll('.rs').forEach(b => b.onclick = async () => {
      b.disabled = true; say('Saving…');
      try {
        await change(d => { d[b.dataset.o] = (d[b.dataset.o] || []).filter(x => x !== b.dataset.id); }, `Admin: put back ${b.dataset.id} for ${nameOf(b.dataset.o)}`);
        signedIn(); say('Put back. It shows again now.');
      } catch (e) { b.disabled = false; say(e.message); }
    });
  }

  // Remove buttons in the publications table.
  document.addEventListener('click', async ev => {
    const b = ev.target.closest && ev.target.closest('.rmw'); if (!b || !window.SRU_ADMIN) return;
    const pm = (document.getElementById('pm') || {}).value || '';
    const owners = (b.dataset.o || '').split(' ').filter(Boolean);
    const targets = pm ? [pm] : owners;
    const names = targets.map(nameOf).join(', ');
    const note = !pm && owners.length > 1 ? `\n\nIt is listed under ${owners.length} members. To remove it from one of them only, cancel and choose that member in the Member filter first.` : '';
    if (!confirm(`Remove this paper from ${names}?\n\n“${b.dataset.t}”${note}`)) return;
    const id = b.dataset.doi || b.dataset.id;
    b.disabled = true; say('Saving…');
    try {
      await change(d => { for (const o of targets) { d[o] = d[o] || []; if (!d[o].includes(id)) d[o].push(id); } }, `Admin: remove ${id} from ${names}`);
      signedIn(); say('Removed. It is hidden now for everyone and stays out after each daily refresh.');
    } catch (e) { b.disabled = false; say(e.message); }
  });

  if (token) gh('').then(r => (r && r.permissions && r.permissions.push) ? signedIn() : signedOut('Please sign in again.')).catch(() => signedOut('Please sign in again.'));
  else signedOut();
})();

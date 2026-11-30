/* Password gate for the Research Unit Hub.
   The site's data (works, journal quartiles, reference list) is stored encrypted in data/site.enc
   (AES-256-GCM, key from the password with PBKDF2-SHA256). Nothing is shown until the password decrypts it.
   After unlocking, requests for the data files are answered from the decrypted copy. */
(() => {
  const FILES = { 'data/works.json': 'works', 'data/journals.json': 'journals', 'refjournals.json': 'ref' };
  const realFetch = window.fetch.bind(window);
  let resolveData; const ready = new Promise(r => { resolveData = r; });
  window.fetch = (input, init) => {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    let path = ''; try { path = new URL(url, location.href).pathname; } catch {}
    const key = Object.keys(FILES).find(f => path.endsWith('/' + f));
    if (!key) return realFetch(input, init);
    return ready.then(d => new Response(JSON.stringify(d[FILES[key]] ?? {}), { status: 200, headers: { 'Content-Type': 'application/json' } }));
  };
  const st = document.createElement('style');
  st.textContent = `html.locked body>*:not(#gate){display:none!important}
#gate{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:#0b4f8a;font:16px/1.5 Inter,system-ui,Segoe UI,Arial,sans-serif;color:#14202e;padding:16px}
#gate form{background:#fff;border-radius:14px;padding:28px 26px;width:min(100%,400px);box-shadow:0 20px 60px rgba(0,0,0,.25)}
#gate h1{font-size:22px;margin:0 0 4px;line-height:1.2}#gate p{margin:0 0 16px;color:#5b6676;font-size:14px}
#gate label{display:block;font-weight:600;font-size:14px;margin-bottom:6px}
#gate input[type=password]{width:100%;box-sizing:border-box;font-size:16px;font-family:inherit;padding:11px 12px;border:1px solid #c9d2dd;border-radius:8px}
#gate input[type=password]:focus{outline:3px solid #9cc3ec;border-color:#0b4f8a}
#gate .row{display:flex;align-items:center;justify-content:flex-start;gap:8px;margin:12px 0 16px;font-size:14px;color:#5b6676}
#gate .row input{width:18px!important;height:18px!important;min-height:0!important;margin:0!important;padding:0!important;flex:none}#gate .row label{display:inline!important;width:auto!important;margin:0!important;font-weight:400}
#gate button{width:100%;min-height:46px;border:0;border-radius:8px;background:#c1121f;color:#fff;font-family:inherit;font-size:16px;font-weight:600;cursor:pointer}
#gate button:disabled{opacity:.6}#gate .err{color:#c1121f;font-size:14px;min-height:20px;margin:10px 0 0}`;
  document.documentElement.classList.add('locked');
  document.head ? document.head.appendChild(st) : document.documentElement.appendChild(st);

  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function decrypt(pw, enc) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(enc.salt), iterations: enc.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(enc.iv) }, key, b64(enc.ct));
    return JSON.parse(new TextDecoder().decode(plain));
  }
  let ENC = null;
  const loadEnc = async () => ENC || (ENC = await (await realFetch('data/site.enc?' + Date.now(), { cache: 'no-cache' })).json());
  const unlock = data => { resolveData(data); document.documentElement.classList.remove('locked'); const g = document.getElementById('gate'); if (g) g.remove(); };
  const saved = (() => { try { return localStorage.getItem('qu-hub-pw') || sessionStorage.getItem('qu-hub-pw'); } catch { return null; } })();

  const show = () => {
    const g = document.createElement('div'); g.id = 'gate';
    g.innerHTML = `<form autocomplete="on"><h1>Research Unit Hub</h1><p>Scientific Research Unit, College of Nursing, Qassim University. Enter the password the Unit shared with you.</p>
<label for="gpw">Password</label><input id="gpw" type="password" autocomplete="current-password" required>
<div class="row"><input id="grem" type="checkbox"><label for="grem" style="margin:0;font-weight:400">Remember on this device</label></div>
<button type="submit">Open</button><p class="err" id="gerr" role="alert"></p></form>`;
    document.body.appendChild(g);
    const f = g.querySelector('form'), btn = g.querySelector('button'), err = g.querySelector('#gerr');
    g.querySelector('#gpw').focus();
    f.addEventListener('submit', async e => {
      e.preventDefault(); btn.disabled = true; err.textContent = '';
      const pw = g.querySelector('#gpw').value;
      try {
        const data = await decrypt(pw, await loadEnc());
        try { (g.querySelector('#grem').checked ? localStorage : sessionStorage).setItem('qu-hub-pw', pw); } catch {}
        unlock(data);
      } catch (x) { err.textContent = ENC ? 'Wrong password. Try again.' : 'The site could not be loaded. Check your connection.'; btn.disabled = false; }
    });
  };
  const start = async () => {
    if (saved) {
      try { unlock(await decrypt(saved, await loadEnc())); return; }
      catch { try { localStorage.removeItem('qu-hub-pw'); sessionStorage.removeItem('qu-hub-pw'); } catch {} }
    }
    show();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.quHubLogout = () => { try { localStorage.removeItem('qu-hub-pw'); sessionStorage.removeItem('qu-hub-pw'); } catch {} location.reload(); };
})();

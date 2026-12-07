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
  st.textContent = `html.locked body>*:not(#gate){display:none!important}html.locked,html.locked body{overflow:hidden}
#gate{position:fixed;inset:0;z-index:9999;overflow-y:auto;-webkit-overflow-scrolling:touch;background:linear-gradient(180deg,#f3f9fa 0%,#e3f1f3 55%,#d6ecee 100%);font:16px/1.5 Inter,system-ui,"Segoe UI",Tahoma,Arial,sans-serif;color:#13324a}
#gate *{box-sizing:border-box}
#gate .gh{position:relative;width:100%;aspect-ratio:1010/470;max-height:46vh;overflow:hidden}
@media(min-width:700px){#gate .gh{aspect-ratio:auto;height:min(46vh,470px)}#gate .gh img{width:auto!important;max-width:100%;height:100%!important;margin:0 auto;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 12%,#000 88%,transparent),linear-gradient(180deg,#000 72%,transparent)!important;-webkit-mask-composite:source-in!important;mask-image:linear-gradient(90deg,transparent 0,#000 12%,#000 88%,transparent),linear-gradient(180deg,#000 72%,transparent)!important;mask-composite:intersect!important}}
#gate .gh img{width:100%;height:100%;object-fit:cover;object-position:center top;display:block}
#gate .gh img{-webkit-mask-image:linear-gradient(180deg,#000 72%,transparent);mask-image:linear-gradient(180deg,#000 72%,transparent)}
#gate .gc{position:relative;width:min(calc(100% - 28px),520px);margin:-28px auto 32px;background:rgba(255,255,255,.93);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid #fff;border-radius:28px;box-shadow:0 24px 60px rgba(15,90,100,.18);padding:26px clamp(18px,5vw,34px) 30px;text-align:center}
#gate .gi{width:84px;height:66px;margin:0 auto 8px;display:block}
#gate h1{margin:0;font-size:clamp(22px,6vw,30px);line-height:1.35;font-weight:800;color:#13324a;font-family:"Segoe UI",Tahoma,"Geeza Pro",Arial,sans-serif}
#gate h2{margin:4px 0 0;font-size:clamp(16px,4.4vw,20px);font-weight:600;color:#0e7f88;line-height:1.3;font-family:Inter,system-ui,"Segoe UI",Arial,sans-serif;letter-spacing:0}
#gate .gd{width:60px;height:3px;border-radius:3px;background:#0e7f88;margin:14px auto}
#gate p.gt{margin:0 auto 18px;max-width:420px;color:#4a5b68;font-size:15px}
#gate .pw{position:relative;margin:0 0 14px}
#gate .pw svg.lk{position:absolute;left:16px;top:50%;transform:translateY(-50%);width:22px;height:22px;color:#13324a;pointer-events:none}
#gate .pw input{display:block!important;width:100%!important;height:56px!important;min-height:0!important;margin:0!important;padding:0 52px!important;font:16px/1 inherit!important;color:#13324a!important;background:#fff!important;border:1.5px solid #cfe0e4!important;border-radius:14px!important;box-shadow:none!important}
#gate .pw input:focus{outline:none!important;border-color:#0e7f88!important;box-shadow:0 0 0 4px rgba(14,127,136,.15)!important}
#gate .pw button.eye{all:unset;position:absolute;right:10px;top:50%;transform:translateY(-50%);width:36px;height:36px;display:grid;place-items:center;cursor:pointer;color:#4a5b68;border-radius:8px}
#gate .pw button.eye:focus-visible{outline:3px solid rgba(14,127,136,.35)}
#gate .pw button.eye svg{width:22px;height:22px}
#gate .rm{display:flex!important;align-items:center;gap:10px;justify-content:flex-start;margin:0 0 20px;padding:0 2px;font-size:15px;color:#33495a;cursor:pointer;font-weight:400;text-align:left}
#gate .rm input{width:20px!important;height:20px!important;min-height:0!important;margin:0!important;accent-color:#0e7f88;flex:none}
#gate button.go{all:unset;box-sizing:border-box;width:100%;height:56px;display:flex;align-items:center;justify-content:center;gap:12px;border-radius:14px;background:linear-gradient(90deg,#0b6c77,#15a3aa);color:#fff;font-size:18px;font-weight:700;cursor:pointer;box-shadow:0 10px 24px rgba(14,127,136,.28)}
#gate button.go:focus-visible{outline:3px solid #9fd8db;outline-offset:2px}
#gate button.go:disabled{opacity:.65;cursor:default}
#gate button.go svg{width:22px;height:22px}
#gate .err{color:#b4232c;font-size:14px;min-height:20px;margin:12px 0 0}
#gate .gf{margin:22px 0 0;font-size:12.5px;color:#6b7c88}
#gate .gc2{margin:14px 0 0;padding-top:14px;border-top:1px solid #e1eef0;font-size:13px;line-height:1.6;color:#4a5b68}#gate .gc2 b{color:#13324a;font-weight:700}#gate .gc2 a{color:#0e7f88;text-decoration:none;font-weight:600}#gate .gc2 a:hover,#gate .gc2 a:focus-visible{text-decoration:underline}`;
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
    g.innerHTML = `<div class="gh"><img src="img/gate-hero.webp" alt="College of Nursing building, Qassim University" onerror="this.parentNode.remove();document.querySelector('#gate .gc').style.marginTop='40px'"></div>
<form class="gc" autocomplete="on">
<svg class="gi" viewBox="0 0 92 72" fill="none" stroke="#0e8a92" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 14v42c12-3 24-2 36 4V18C32 12 20 11 8 14z"/><path d="M84 14v42c-12-3-24-2-36 4"/><path d="M48 18c12-6 24-7 36-4"/><path d="M4 20v40c14-3 28-2 42 4 6-3 12-4 18-4"/><circle cx="62" cy="40" r="14" fill="#fff"/><path d="M72 50l11 11"/><path d="M56 46v-5M62 46v-10M68 46v-7" stroke-width="3.6"/></svg>
<h1 dir="rtl" lang="ar">منصة البحث العلمي لكلية التمريض</h1>
<h2>College of Nursing Research Platform</h2>
<div class="gd"></div>
<p class="gt">Scientific Research Unit, College of Nursing, Qassim University. Enter the password the Unit shared with you.</p>
<div class="pw"><svg class="lk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10.5" width="16" height="11" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>
<input id="gpw" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password" required>
<button type="button" class="eye" aria-label="Show password" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="sl" d="M3 3l18 18"/></svg></button></div>
<label class="rm" for="grem"><input id="grem" type="checkbox"> Remember on this device</label>
<button type="submit" class="go">Open <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
<p class="err" id="gerr" role="alert"></p>
<p class="gf">Scientific Research Unit · College of Nursing · Qassim University</p>
<p class="gc2">Developed and designed by <b>Dr. Abdelaziz Hendy</b><br><a href="mailto:a.hendy@qu.edu.sa">a.hendy@qu.edu.sa</a></p></form>`;
    document.body.appendChild(g);
    const f = g.querySelector('form'), btn = g.querySelector('button.go'), err = g.querySelector('#gerr'), pwi = g.querySelector('#gpw'), eye = g.querySelector('button.eye');
    eye.addEventListener('click', () => { const on = pwi.type === 'password'; pwi.type = on ? 'text' : 'password'; eye.setAttribute('aria-pressed', on); eye.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); eye.querySelector('.sl').style.display = on ? 'none' : ''; pwi.focus(); });
    if (matchMedia('(min-width:700px)').matches) pwi.focus();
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

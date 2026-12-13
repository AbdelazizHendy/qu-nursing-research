/* Sample size calculator — Scientific Research Unit, College of Nursing, Qassim University.
   Self-contained: builds its own section in #ssz, works in English and Arabic (follows the page's dir),
   and is skipped by the page translator (translate="no" on the section).
   Formulas
   - One proportion: n0 = z² p(1−p) / d²; finite population: n = n0 / (1 + (n0−1)/N)
   - One mean:       n0 = (z σ / E)²; same finite population correction
   - Two independent means (Cohen's d): n/group = 2(zα+zβ)²/d² + zα²/4
   - Paired / pre-post (dz):             n = (zα+zβ)²/dz² + zα²/2
   - Two independent proportions:        n/group = [zα√(2p̄q̄) + zβ√(p1q1+p2q2)]² / (p1−p2)²
   - Correlation (Fisher z):             n = ((zα+zβ)/C)² + 3, C = ½ ln((1+r)/(1−r))
   - Drop-out: recruit = ceil(n / (1 − dropout))  */
(() => {
  const host = document.getElementById('ssz');
  if (!host) return;

  // Inverse standard normal (Acklam's algorithm, |error| < 1.2e-9)
  const qnorm = p => {
    const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    const pl = 0.02425;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
    if (p > 1 - pl) { const q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
    const q = p - 0.5, r = q * q;
    return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
  };
  const up = x => Math.ceil(x - 1e-9);

  const S = {
    en: {
      title: 'Sample size calculator',
      lead: 'Work out how many participants your study needs, with a plain explanation of the result and a sentence ready for your methods section.',
      pick: 'What is your study trying to do?',
      t_desc: 'Describe or estimate', t_desc_s: 'A survey of how common something is, or an average level (e.g. prevalence of burnout, mean knowledge score).',
      t_comp: 'Compare groups', t_comp_s: 'Intervention vs control, two groups, or the same group before and after.',
      t_corr: 'Find a relationship', t_corr_s: 'How strongly two measures move together (e.g. stress and sleep quality).',
      other: 'More than two groups, regression, cluster sampling or another design? <a href="#ask">Ask the Unit</a> for a consultation.',
      outcome: 'Main result you will report', o_prop: 'A percentage', o_mean: 'An average (mean)',
      p_exp: 'Expected percentage (%)', p_exp_h: 'From a previous study. If unknown, keep 50%: it gives the largest, safest sample.',
      margin: 'Margin of error (%)', margin_h: 'How close to the true value you need to be. 5% is the usual choice.',
      sd: 'Expected standard deviation', sd_h: 'From a previous study or a pilot, in the units of your scale.',
      emargin: 'Margin of error (same units)', emargin_h: 'How close to the true mean you need to be.',
      conf: 'Confidence level', popn: 'Population size (optional)', popn_h: 'Total number of people you could survey, e.g. all nurses in the hospital. Leave empty if large or unknown.',
      design: 'Design', d_ind: 'Two separate groups, comparing averages', d_pair: 'The same people before and after', d_prop: 'Two separate groups, comparing percentages',
      es: 'Expected effect size (Cohen’s d)', es_h: 'How big a difference you expect. Use a previous study if you can; otherwise medium (0.5) is common.',
      small: 'Small', medium: 'Medium', large: 'Large',
      from_means: 'Or work it out from a previous study:', diff: 'Expected difference in means', sdp: 'Standard deviation',
      p1: 'Expected % in group 1', p2: 'Expected % in group 2', p_h: 'e.g. 50% of the control group and 30% of the intervention group with the outcome.',
      r: 'Expected correlation (r)', r_h: 'Use a previous study if you can; otherwise 0.3 (moderate) is common.',
      alpha: 'Significance level (α)', power: 'Power', dropout: 'Expected drop-out or non-response (%)', dropout_h: 'Extra people to invite so you still reach the minimum.',
      res: 'Your result', recruit: 'Recruit', people: 'participants', perg: 'per group', total: 'in total',
      min_an: 'Minimum needed for the analysis', inv: 'Please check the highlighted values.',
      methods: 'Sentence for your methods section', copy: 'Copy', copied: 'Copied',
      check: 'Calculated with standard formulas; you can confirm it in G*Power. For a thesis or grant, the Unit can review your calculation.'
    },
    ar: {
      title: 'حاسبة حجم العينة',
      lead: 'احسب عدد المشاركين الذي تحتاجه دراستك، مع شرح مبسّط للنتيجة وجملة جاهزة لقسم المنهجية.',
      pick: 'ما هدف دراستك؟',
      t_desc: 'الوصف أو التقدير', t_desc_s: 'مسح لمعرفة مدى انتشار أمر ما أو متوسط مستوى معين (مثل نسبة الاحتراق الوظيفي أو متوسط درجة المعرفة).',
      t_comp: 'المقارنة بين مجموعات', t_comp_s: 'تدخّل مقابل مجموعة ضابطة، أو مجموعتان، أو المجموعة نفسها قبل وبعد.',
      t_corr: 'إيجاد علاقة', t_corr_s: 'قوة ارتباط مقياسين ببعضهما (مثل الضغط النفسي وجودة النوم).',
      other: 'أكثر من مجموعتين، أو انحدار، أو معاينة عنقودية، أو تصميم آخر؟ <a href="#ask">اطلب استشارة من الوحدة</a>.',
      outcome: 'النتيجة الرئيسية التي ستعرضها', o_prop: 'نسبة مئوية', o_mean: 'متوسط',
      p_exp: 'النسبة المتوقعة (%)', p_exp_h: 'من دراسة سابقة. إن لم تكن معروفة فاترك 50%، فهي تعطي أكبر عينة وأكثرها أمانًا.',
      margin: 'هامش الخطأ (%)', margin_h: 'مدى القرب المطلوب من القيمة الحقيقية. 5% هو الاختيار المعتاد.',
      sd: 'الانحراف المعياري المتوقع', sd_h: 'من دراسة سابقة أو دراسة استطلاعية، بوحدات المقياس نفسه.',
      emargin: 'هامش الخطأ (بنفس الوحدات)', emargin_h: 'مدى القرب المطلوب من المتوسط الحقيقي.',
      conf: 'مستوى الثقة', popn: 'حجم المجتمع (اختياري)', popn_h: 'العدد الكلي لمن يمكن دراستهم، مثل جميع ممرضي المستشفى. اتركه فارغًا إن كان كبيرًا أو غير معروف.',
      design: 'التصميم', d_ind: 'مجموعتان منفصلتان، مقارنة المتوسطات', d_pair: 'الأشخاص أنفسهم قبل وبعد', d_prop: 'مجموعتان منفصلتان، مقارنة النسب',
      es: 'حجم الأثر المتوقع (Cohen’s d)', es_h: 'حجم الفرق الذي تتوقعه. استخدم دراسة سابقة إن أمكن، وإلا فالمتوسط (0.5) شائع.',
      small: 'صغير', medium: 'متوسط', large: 'كبير',
      from_means: 'أو احسبه من دراسة سابقة:', diff: 'الفرق المتوقع بين المتوسطين', sdp: 'الانحراف المعياري',
      p1: 'النسبة المتوقعة في المجموعة 1 (%)', p2: 'النسبة المتوقعة في المجموعة 2 (%)', p_h: 'مثال: 50% من المجموعة الضابطة و30% من مجموعة التدخّل لديهم النتيجة.',
      r: 'معامل الارتباط المتوقع (r)', r_h: 'استخدم دراسة سابقة إن أمكن، وإلا فـ 0.3 (متوسط) شائع.',
      alpha: 'مستوى الدلالة (α)', power: 'القوة الإحصائية', dropout: 'نسبة الانسحاب أو عدم الاستجابة المتوقعة (%)', dropout_h: 'عدد إضافي تدعوه حتى تصل إلى الحد الأدنى.',
      res: 'النتيجة', recruit: 'اجمع', people: 'مشاركًا', perg: 'لكل مجموعة', total: 'إجمالًا',
      min_an: 'الحد الأدنى اللازم للتحليل', inv: 'يرجى مراجعة القيم المظللة.',
      methods: 'جملة جاهزة لقسم المنهجية (بالإنجليزية)', copy: 'نسخ', copied: 'تم النسخ',
      check: 'محسوبة بالمعادلات المعيارية، ويمكنك التأكد منها في G*Power. للرسائل العلمية والمنح يمكن للوحدة مراجعة حسابك.'
    }
  };

  const st = { type: 'desc', outcome: 'prop', p: 50, m: 5, sd: '', em: '', conf: 95, N: '', design: 'ind', d: 0.5, diff: '', sdp: '', p1: 50, p2: 30, r: 0.3, alpha: 0.05, power: 80, drop: 10 };
  const lang = () => (document.documentElement.dir === 'rtl' ? 'ar' : 'en');
  const fmt = n => Number(n).toLocaleString('en-US');
  const num = v => (v === '' || v === null || v === undefined ? NaN : Number(v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const css = document.createElement('style');
  css.textContent = `
#samplesize .ssz{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(24px,4vw,56px);align-items:start}
#samplesize .ssz-types{display:grid;gap:10px;margin:18px 0 14px}
#samplesize .ssz-types button{all:unset;cursor:pointer;display:block;border:1.5px solid var(--line);border-radius:12px;padding:14px 16px;background:var(--bg)}
#samplesize .ssz-types button b{display:block;font-size:16px;color:var(--ink)}
#samplesize .ssz-types button span{display:block;font-size:14px;color:var(--mute);margin-top:2px;line-height:1.45}
#samplesize .ssz-types button[aria-pressed=true]{border-color:var(--pru);box-shadow:inset 4px 0 0 var(--pru);background:var(--panel)}
[dir=rtl] #samplesize .ssz-types button[aria-pressed=true]{box-shadow:inset -4px 0 0 var(--pru)}
#samplesize .ssz-types button:focus-visible{outline:2px solid var(--pru);outline-offset:2px}
#samplesize form{gap:16px}
#samplesize .row{align-items:start}
#samplesize label{align-content:start}
#samplesize select{height:44px}
#samplesize .hint{font-weight:400;font-size:13px;color:var(--mute);line-height:1.45}
#samplesize .seg{display:flex;flex-wrap:wrap;gap:6px}
#samplesize .seg button{min-height:40px;padding:0 14px;border-radius:999px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font:500 14.5px Inter,"IBM Plex Sans Arabic",sans-serif;cursor:pointer}
#samplesize .seg button[aria-pressed=true]{background:var(--pru);border-color:var(--pru);color:#fff}
#samplesize .seg input{width:96px;min-height:40px;padding:6px 10px}
#samplesize .sub{border-top:1px dashed var(--line);padding-top:12px;display:grid;gap:10px}
#samplesize .sub p{margin:0;font-size:13.5px;color:var(--mute)}
#samplesize input.bad{border-color:var(--car);outline-color:var(--car)}
#samplesize .ssz-res{margin-top:18px;border-radius:14px;padding:clamp(18px,3vw,26px);background:var(--heroBg);background-color:#0b5a64;color:#fff}
#samplesize .ssz-res .k{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#a9dadd;margin:0}
#samplesize .ssz-res .big{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;font:700 clamp(34px,5vw,48px)/1.1 Literata,Georgia,serif;margin:6px 0 2px}
#samplesize .ssz-res .big small{font:500 17px Inter,"IBM Plex Sans Arabic",sans-serif;color:#dff1f2}
#samplesize .ssz-res .min{color:#dff1f2;margin:0 0 12px;font-size:15px}
#samplesize .ssz-res .ex{margin:0;color:#fff;font-size:15.5px;line-height:1.6}
#samplesize .ssz-res .err{margin:0;color:#ffd6d6}
#samplesize .meth{margin-top:14px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.25);border-radius:10px;padding:12px 14px}
#samplesize .meth p{margin:0;font-size:14.5px;line-height:1.6;direction:ltr;text-align:left}
#samplesize .meth .mh{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px;font-size:13px;color:#a9dadd;direction:inherit;text-align:start}
#samplesize .meth button{min-height:34px;padding:0 12px;border-radius:6px;border:1.5px solid #fff;background:transparent;color:#fff;font:600 13.5px Inter,"IBM Plex Sans Arabic",sans-serif;cursor:pointer}
#samplesize .ssz-res .fine{margin:12px 0 0;font-size:12.5px;color:#a9dadd}
[dir=rtl] #samplesize,[dir=rtl] #samplesize input,[dir=rtl] #samplesize select,[dir=rtl] #samplesize button{font-family:"IBM Plex Sans Arabic",Inter,sans-serif}
[dir=rtl] #samplesize h2{font-family:"Noto Kufi Arabic","IBM Plex Sans Arabic",sans-serif;letter-spacing:0}
@media(max-width:860px){#samplesize .ssz{grid-template-columns:1fr}}`;
  document.head.append(css);

  const field = (id, label, hint, attrs = '') => `<label for="sz-${id}">${label}<input id="sz-${id}" data-k="${id}" type="number" inputmode="decimal" ${attrs} value="${esc(st[id])}">${hint ? `<span class="hint">${hint}</span>` : ''}</label>`;
  const select = (id, label, opts) => `<label for="sz-${id}">${label}<select id="sz-${id}" data-k="${id}">${opts.map(([v, t]) => `<option value="${v}"${String(st[id]) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const seg = (k, opts, label, extra = '') => `<div><span style="font-size:14px;font-weight:500;display:block;margin-bottom:6px">${label}</span><div class="seg" role="group" aria-label="${esc(label)}">${opts.map(([v, t]) => `<button type="button" data-seg="${k}" data-v="${v}" aria-pressed="${String(st[k]) === String(v)}">${t}</button>`).join('')}${extra}</div></div>`;

  const formHTML = L => {
    const s = S[L], confSel = select('conf', s.conf, [[90, '90%'], [95, '95%'], [99, '99%']]);
    const aSel = select('alpha', s.alpha, [[0.05, '0.05'], [0.01, '0.01']]), pSel = select('power', s.power, [[80, '80%'], [90, '90%']]);
    let h = '';
    if (st.type === 'desc') {
      h += seg('outcome', [['prop', s.o_prop], ['mean', s.o_mean]], s.outcome);
      if (st.outcome === 'prop') h += `<div class="row">${field('p', s.p_exp, s.p_exp_h, 'min="1" max="99" step="1"')}${field('m', s.margin, s.margin_h, 'min="0.5" max="30" step="0.5"')}</div>`;
      else h += `<div class="row">${field('sd', s.sd, s.sd_h, 'min="0" step="any"')}${field('em', s.emargin, s.emargin_h, 'min="0" step="any"')}</div>`;
      h += `<div class="row">${confSel}${field('N', s.popn, s.popn_h, 'min="1" step="1" placeholder="—"')}</div>`;
    } else if (st.type === 'comp') {
      h += select('design', s.design, [['ind', s.d_ind], ['pair', s.d_pair], ['prop', s.d_prop]]);
      if (st.design === 'prop') h += `<div class="row">${field('p1', s.p1, '', 'min="1" max="99" step="1"')}${field('p2', s.p2, '', 'min="1" max="99" step="1"')}</div><p class="hint" style="margin:-8px 0 0">${s.p_h}</p>`;
      else h += seg('d', [[0.2, `${s.small} 0.2`], [0.5, `${s.medium} 0.5`], [0.8, `${s.large} 0.8`]], s.es, `<input id="sz-d" data-k="d" type="number" inputmode="decimal" min="0.05" max="3" step="0.05" value="${esc(st.d)}" aria-label="d">`)
        + `<span class="hint" style="margin-top:-8px">${s.es_h}</span><div class="sub"><p>${s.from_means}</p><div class="row">${field('diff', s.diff, '', 'step="any"')}${field('sdp', s.sdp, '', 'min="0" step="any"')}</div></div>`;
      h += `<div class="row">${aSel}${pSel}</div>`;
    } else {
      h += seg('r', [[0.1, `${s.small} 0.1`], [0.3, `${s.medium} 0.3`], [0.5, `${s.large} 0.5`]], s.r, `<input id="sz-r" data-k="r" type="number" inputmode="decimal" min="0.05" max="0.95" step="0.05" value="${esc(st.r)}" aria-label="r">`)
        + `<span class="hint" style="margin-top:-8px">${s.r_h}</span><div class="row">${aSel}${pSel}</div>`;
    }
    h += field('drop', s.dropout, s.dropout_h, 'min="0" max="60" step="1"');
    return h;
  };

  // Returns {n (analysed, total), g (groups), per (per group), sent(en methods), ex(explanation in L)} or {bad:[keys]}
  const calc = L => {
    const s = S[L], bad = [], chk = (k, ok) => { if (!ok) bad.push(k); };
    const drop = num(st.drop); chk('drop', drop >= 0 && drop < 90);
    const za2 = qnorm(1 - num(st.alpha) / 2), zb = qnorm(num(st.power) / 100);
    let per = 0, g = 1, n = 0, en = '', ar = '';
    const pct = x => `${fmt(x)}%`;
    if (st.type === 'desc') {
      const conf = num(st.conf), z = qnorm(1 - (1 - conf / 100) / 2), N = num(st.N);
      chk('N', st.N === '' || (N >= 2 && Number.isInteger(N)));
      let n0;
      if (st.outcome === 'prop') {
        const p = num(st.p) / 100, d = num(st.m) / 100; chk('p', p > 0 && p < 1); chk('m', d > 0 && d < 0.5);
        if (bad.length) return { bad };
        n0 = z * z * p * (1 - p) / (d * d);
        en = `using the single-proportion formula with an expected proportion of ${pct(st.p)}, a ${conf}% confidence level and a ${pct(st.m)} margin of error`;
        ar = `لتقدير نسبة متوقعة قدرها ${pct(st.p)} بهامش خطأ ±${pct(st.m)} وبمستوى ثقة ${conf}%`;
      } else {
        const sd = num(st.sd), e = num(st.em); chk('sd', sd > 0); chk('em', e > 0);
        if (bad.length) return { bad };
        n0 = Math.pow(z * sd / e, 2);
        en = `for estimating a mean with an expected standard deviation of ${fmt(sd)}, a margin of error of ${fmt(e)} and a ${conf}% confidence level`;
        ar = `لتقدير متوسط بانحراف معياري متوقع ${fmt(sd)} وهامش خطأ ±${fmt(e)} وبمستوى ثقة ${conf}%`;
      }
      const fpc = st.N !== '' && N >= 2;
      n = up(fpc ? n0 / (1 + (n0 - 1) / N) : n0);
      if (fpc) { n = Math.min(n, N); en += `, corrected for a finite population of ${fmt(N)}`; ar += `، بعد التصحيح لمجتمع حجمه ${fmt(N)}`; }
      per = n;
    } else if (st.type === 'comp') {
      const aTxt = `a two-sided α of ${st.alpha} and ${st.power}% power`;
      if (st.design === 'prop') {
        const p1 = num(st.p1) / 100, p2 = num(st.p2) / 100; chk('p1', p1 > 0 && p1 < 1); chk('p2', p2 > 0 && p2 < 1 && p2 !== p1);
        if (bad.length) return { bad };
        const pb = (p1 + p2) / 2;
        per = up(Math.pow(za2 * Math.sqrt(2 * pb * (1 - pb)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)), 2) / Math.pow(p1 - p2, 2));
        g = 2; n = per * 2;
        en = `for comparing two independent proportions (expected ${pct(st.p1)} vs ${pct(st.p2)}), with ${aTxt}`;
        ar = `لاكتشاف فرق بين نسبة ${pct(st.p1)} ونسبة ${pct(st.p2)} في مجموعتين منفصلتين`;
      } else {
        const d = num(st.d); chk('d', d > 0 && d <= 5);
        if (bad.length) return { bad };
        const size = d < 0.35 ? 'small' : d < 0.65 ? 'medium' : 'large', sizeAr = { small: 'صغير', medium: 'متوسط', large: 'كبير' }[size];
        const eS = `${d === 0.2 || d === 0.5 || d === 0.8 ? `a ${size} effect size` : 'an effect size'} (Cohen’s d = ${d})`;
        if (st.design === 'pair') {
          per = up(Math.pow(za2 + zb, 2) / (d * d) + za2 * za2 / 2); g = 1; n = per;
          en = `for a paired (pre–post) comparison, assuming ${eS}, ${aTxt}`;
          ar = `لاكتشاف أثر ${sizeAr} (d = ${d}) عند قياس المشاركين أنفسهم قبل التدخل وبعده`;
        } else {
          per = up(2 * Math.pow(za2 + zb, 2) / (d * d) + za2 * za2 / 4); g = 2; n = per * 2;
          en = `for comparing the means of two independent groups, assuming ${eS}, ${aTxt}`;
          ar = `لاكتشاف أثر ${sizeAr} (d = ${d}) بين مجموعتين منفصلتين`;
        }
      }
      ar += `، بمستوى دلالة ${st.alpha} وقوة إحصائية ${st.power}%`;
    } else {
      const r = num(st.r); chk('r', r > 0 && r < 1);
      if (bad.length) return { bad };
      const C = 0.5 * Math.log((1 + r) / (1 - r));
      n = up(Math.pow((za2 + zb) / C, 2) + 3); per = n;
      en = `for detecting a correlation of r = ${r} with a two-sided α of ${st.alpha} and ${st.power}% power`;
      ar = `لاكتشاف ارتباط قدره r = ${r} بمستوى دلالة ${st.alpha} وقوة إحصائية ${st.power}%`;
    }
    if (bad.length) return { bad };
    const df = drop / 100, rPer = up(per / (1 - df)), rTot = rPer * g;
    const unit = g === 2 ? ` per group (${fmt(n)} in total)` : '';
    const runit = g === 2 ? ` per group (${fmt(rTot)} in total)` : '';
    const who = st.type === 'desc' ? 'participants' : 'participants';
    let sent = `The minimum sample size was calculated ${en}, giving ${fmt(per)} ${who}${unit}.`;
    if (drop > 0) sent += ` Allowing for ${fmt(drop)}% ${st.type === 'desc' ? 'non-response' : 'attrition'}, ${fmt(rPer)} ${who}${runit} will be recruited.`;
    // Explanation
    let ex;
    if (L === 'en') {
      const what = st.type === 'desc' ? (st.outcome === 'prop' ? `estimate a percentage close to ${pct(st.p)} to within ±${pct(st.m)}` : `estimate the mean to within ±${fmt(num(st.em))}`) :
        st.type === 'corr' ? `detect a correlation of about ${st.r} if it really exists` :
        st.design === 'prop' ? `detect a difference between ${pct(st.p1)} and ${pct(st.p2)} if it really exists` : `detect a difference of the size you expect (d = ${st.d}) if it really exists`;
      ex = `You need at least <b>${fmt(per)}</b> ${g === 2 ? 'participants in each group' : 'participants who complete the study'} to ${what}`
        + (st.type === 'desc' ? `, with ${st.conf}% confidence.` : `, with a ${st.power}% chance of finding it and a ${Number(st.alpha) * 100}% risk of a false alarm.`)
        + (drop > 0 ? ` Because about ${fmt(drop)}% may not respond or may drop out, invite <b>${fmt(rPer)}</b>${g === 2 ? ' per group' : ''}.` : '')
        + (st.type === 'desc' && st.outcome === 'prop' && Number(st.p) === 50 ? ' Using 50% gives the safest (largest) sample when the true percentage is unknown.' : '')
        + (st.type !== 'desc' ? ' A smaller expected effect needs a larger sample.' : '');
    } else {
      ex = `تحتاج إلى <b>${fmt(per)}</b> ${g === 2 ? 'مشاركًا على الأقل في كل مجموعة' : 'مشاركًا على الأقل ممن يُكملون الدراسة'} ${ar}`
        + (st.type === 'desc' ? '.' : '، أي بفرصة ' + st.power + '% لاكتشاف الفرق أو العلاقة إن كانت موجودة فعلًا.')
        + (drop > 0 ? ` ولأن حوالي ${fmt(drop)}% قد لا يستجيبون أو ينسحبون، ادعُ <b>${fmt(rPer)}</b>${g === 2 ? ' لكل مجموعة' : ''}.` : '')
        + (st.type === 'desc' && st.outcome === 'prop' && Number(st.p) === 50 ? ' اختيار 50% يعطي العينة الأكثر أمانًا عندما تكون النسبة الحقيقية غير معروفة.' : '')
        + (st.type !== 'desc' ? ' كلما كان الأثر المتوقع أصغر احتجت إلى عينة أكبر.' : '');
    }
    return { n, per, g, rPer, rTot, sent, ex };
  };

  const resultHTML = L => {
    const s = S[L], r = calc(L);
    if (r.bad) return { html: `<p class="k">${s.res}</p><p class="err">${s.inv}</p>`, bad: r.bad };
    const big = r.g === 2 ? `${fmt(r.rPer)} <small>${s.perg} · ${fmt(r.rTot)} ${s.total}</small>` : `${fmt(r.rPer)} <small>${s.people}</small>`;
    const min = r.g === 2 ? `${fmt(r.per)} ${s.perg} (${fmt(r.n)} ${s.total})` : fmt(r.per);
    return { bad: [], html: `<p class="k">${s.res}</p><p class="big"><span style="font-size:.5em;font-weight:500;font-family:Inter,'IBM Plex Sans Arabic',sans-serif">${s.recruit}</span> ${big}</p>`
      + `<p class="min">${s.min_an}: <b>${min}</b></p><p class="ex">${r.ex}</p>`
      + `<div class="meth"><div class="mh"><span>${s.methods}</span><button type="button" id="sz-copy">${s.copy}</button></div><p id="sz-sent">${esc(r.sent)}</p></div>`
      + `<p class="fine">${s.check}</p>` };
  };

  const render = () => {
    const L = lang(), s = S[L];
    const types = [['desc', s.t_desc, s.t_desc_s], ['comp', s.t_comp, s.t_comp_s], ['corr', s.t_corr, s.t_corr_s]];
    host.innerHTML = `<div class="ssz"><div><h2>${s.title}</h2><p class="lead">${s.lead}</p>
      <p style="margin:18px 0 0;font-weight:600">${s.pick}</p>
      <div class="ssz-types" role="group" aria-label="${esc(s.pick)}">${types.map(([v, t, d]) => `<button type="button" data-type="${v}" aria-pressed="${st.type === v}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>
      <p class="note">${s.other}</p></div>
      <div><form id="sz-form" novalidate>${formHTML(L)}</form><div class="ssz-res" id="sz-res" aria-live="polite"></div></div></div>`;
    update();
  };
  const update = () => {
    const L = lang(), r = resultHTML(L), box = host.querySelector('#sz-res');
    box.innerHTML = r.html;
    host.querySelectorAll('input[data-k]').forEach(i => i.classList.toggle('bad', r.bad.includes(i.dataset.k)));
  };

  host.addEventListener('click', e => {
    const t = e.target.closest('[data-type]');
    if (t) { st.type = t.dataset.type; render(); host.querySelector(`[data-type="${st.type}"]`).focus(); return; }
    const sg = e.target.closest('[data-seg]');
    if (sg) {
      const k = sg.dataset.seg; st[k] = k === 'outcome' ? sg.dataset.v : Number(sg.dataset.v);
      if (k === 'd') { st.diff = ''; st.sdp = ''; }
      const f = host.querySelector('#sz-form'); f.innerHTML = formHTML(lang()); update();
      const b = host.querySelector(`[data-seg="${k}"][data-v="${sg.dataset.v}"]`); if (b) b.focus();
      return;
    }
    if (e.target.id === 'sz-copy') {
      const txt = host.querySelector('#sz-sent').textContent, b = e.target;
      const done = () => { b.textContent = S[lang()].copied; setTimeout(() => { b.textContent = S[lang()].copy; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, () => {}); else done();
    }
  });
  host.addEventListener('input', e => {
    const k = e.target.dataset && e.target.dataset.k; if (!k) return;
    st[k] = e.target.tagName === 'SELECT' ? (isNaN(Number(e.target.value)) ? e.target.value : Number(e.target.value)) : e.target.value;
    if (k === 'design') { host.querySelector('#sz-form').innerHTML = formHTML(lang()); update(); host.querySelector('#sz-design').focus(); return; }
    if (k === 'diff' || k === 'sdp') {
      const df = Math.abs(num(st.diff)), sd = num(st.sdp);
      if (df > 0 && sd > 0) { st.d = Math.round(df / sd * 100) / 100; const di = host.querySelector('#sz-d'); if (di) di.value = st.d; }
    }
    if (k === 'd' || k === 'r') host.querySelectorAll(`[data-seg="${k}"]`).forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === num(st[k]))));
    if (k === 'diff' || k === 'sdp') host.querySelectorAll('[data-seg="d"]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === num(st.d))));
    update();
  });
  host.addEventListener('submit', e => e.preventDefault());
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
  render();
  window.SSZ = { calc: L => calc(L || 'en'), st };
})();

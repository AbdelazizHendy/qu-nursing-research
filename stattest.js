/* Statistical test chooser — Scientific Research Unit, College of Nursing, Qassim University.
   Self-contained like samplesize.js: builds its section in #stc, English/Arabic by the page's dir,
   skipped by the page translator (translate="no"). Menu paths stay in English, as in the software. */
(() => {
  const host = document.getElementById('stc');
  if (!host) return;
  const lang = () => (document.documentElement.dir === 'rtl' ? 'ar' : 'en');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const UI = {
    en: {
      title: 'Which statistical test should I use?',
      lead: 'Answer a few questions about your data. You get the right test, what to check first, how to run it in SPSS and JASP, and how to report it.',
      restart: 'Start again', res: 'Your test', why: 'Why this test', check: 'Check first', es: 'Effect size to report',
      spss: 'In SPSS', jasp: 'In JASP', report: 'How to report it', alt: 'If the check fails, use', see: 'Show me',
      pick: 'Answer the questions to see the test.', other: 'Several outcomes, mixed designs, survival or multilevel data? <a href="#ask">Ask the Unit</a> for a consultation.',
      copy: 'Copy', copied: 'Copied',
      q: {
        aim: ['What do you want to do?', [['compare', 'Compare groups', 'e.g. intervention vs control, males vs females, before vs after'], ['relate', 'Find a relationship', 'e.g. is stress related to sleep quality?'], ['predict', 'Predict an outcome from several factors', 'e.g. which factors predict burnout?']]],
        otype: ['What kind of outcome are you comparing?', [['cont', 'A score or measurement', 'e.g. knowledge score, blood pressure, age'], ['ord', 'Ranks or a single Likert item', 'e.g. pain 0–10, agree…disagree'], ['cat', 'Categories', 'e.g. yes/no, satisfied/not, complication or not']]],
        groups: ['How many groups or time points?', [['2', 'Two', ''], ['3', 'Three or more', '']]],
        design: ['Are the groups different people or the same people?', [['ind', 'Different people', 'e.g. intervention group and control group'], ['pair', 'The same people measured again', 'e.g. before and after a training']]],
        normal: ['Is your data roughly normally distributed?', [['yes', 'Yes, roughly normal', 'With 30 or more per group, small departures are usually fine'], ['no', 'No, it is clearly skewed', 'Or there are extreme outliers'], ['unsure', 'Not sure', 'You will see how to check']]],
        vars: ['What kind are the two variables?', [['cc', 'Both are scores or measurements', 'e.g. age and knowledge score'], ['ord', 'At least one is ranks or Likert', 'e.g. pain level and satisfaction'], ['catcat', 'Both are categories', 'e.g. gender and smoking yes/no'], ['catcont', 'One is categories, one is a score', 'e.g. gender and stress score']]],
        pout: ['What kind of outcome do you want to predict?', [['cont', 'A score or measurement', 'e.g. burnout score'], ['bin', 'Two categories', 'e.g. adherent / not adherent'], ['ord', 'Ordered categories', 'e.g. low / moderate / high']]]
      },
      catcont: 'A relationship between a category and a score is tested by comparing the groups. Continue with “Compare groups”.',
      unsure: 'Not sure about normality? Run the check below first. Until then, this is the usual test; if the check fails, switch to the alternative.'
    },
    ar: {
      title: 'ما الاختبار الإحصائي المناسب؟',
      lead: 'أجب عن بضعة أسئلة عن بياناتك، لتعرف الاختبار المناسب، وما يجب التحقق منه أولًا، وطريقة تنفيذه في SPSS وJASP، وطريقة كتابة النتيجة.',
      restart: 'ابدأ من جديد', res: 'الاختبار المناسب', why: 'لماذا هذا الاختبار', check: 'تحقّق أولًا', es: 'حجم الأثر المطلوب ذكره',
      spss: 'في SPSS', jasp: 'في JASP', report: 'طريقة كتابة النتيجة', alt: 'إذا لم يتحقق الشرط استخدم', see: 'اعرضه',
      pick: 'أجب عن الأسئلة لترى الاختبار.', other: 'عدة نتائج، أو تصاميم مختلطة، أو تحليل البقاء، أو بيانات متعددة المستويات؟ <a href="#ask">اطلب استشارة من الوحدة</a>.',
      copy: 'نسخ', copied: 'تم النسخ',
      q: {
        aim: ['ماذا تريد أن تفعل؟', [['compare', 'المقارنة بين مجموعات', 'مثل: تدخّل مقابل ضابطة، ذكور مقابل إناث، قبل مقابل بعد'], ['relate', 'إيجاد علاقة', 'مثل: هل يرتبط الضغط النفسي بجودة النوم؟'], ['predict', 'التنبؤ بنتيجة من عدة عوامل', 'مثل: ما العوامل التي تتنبأ بالاحتراق الوظيفي؟']]],
        otype: ['ما نوع النتيجة التي تقارنها؟', [['cont', 'درجة أو قياس', 'مثل: درجة المعرفة، ضغط الدم، العمر'], ['ord', 'رُتب أو بند ليكرت واحد', 'مثل: الألم من 0 إلى 10، موافق…غير موافق'], ['cat', 'فئات', 'مثل: نعم/لا، راضٍ/غير راضٍ، حدوث مضاعفة أم لا']]],
        groups: ['كم عدد المجموعات أو مرات القياس؟', [['2', 'اثنتان', ''], ['3', 'ثلاث أو أكثر', '']]],
        design: ['هل المجموعات أشخاص مختلفون أم الأشخاص أنفسهم؟', [['ind', 'أشخاص مختلفون', 'مثل: مجموعة التدخّل والمجموعة الضابطة'], ['pair', 'الأشخاص أنفسهم قيسوا مرة أخرى', 'مثل: قبل التدريب وبعده']]],
        normal: ['هل تتوزع بياناتك توزيعًا طبيعيًا تقريبًا؟', [['yes', 'نعم، قريبة من الطبيعي', 'مع 30 فأكثر في كل مجموعة تكون الانحرافات البسيطة مقبولة عادة'], ['no', 'لا، ملتوية بوضوح', 'أو توجد قيم متطرفة شديدة'], ['unsure', 'لست متأكدًا', 'ستعرف طريقة التحقق']]],
        vars: ['ما نوع المتغيرين؟', [['cc', 'كلاهما درجة أو قياس', 'مثل: العمر ودرجة المعرفة'], ['ord', 'أحدهما على الأقل رُتب أو ليكرت', 'مثل: مستوى الألم والرضا'], ['catcat', 'كلاهما فئات', 'مثل: الجنس والتدخين نعم/لا'], ['catcont', 'أحدهما فئات والآخر درجة', 'مثل: الجنس ودرجة الضغط النفسي']]],
        pout: ['ما نوع النتيجة التي تريد التنبؤ بها؟', [['cont', 'درجة أو قياس', 'مثل: درجة الاحتراق الوظيفي'], ['bin', 'فئتان', 'مثل: ملتزم / غير ملتزم'], ['ord', 'فئات مرتبة', 'مثل: منخفض / متوسط / مرتفع']]]
      },
      catcont: 'العلاقة بين فئة ودرجة تُختبر بمقارنة المجموعات. أكمل باختيار «المقارنة بين مجموعات».',
      unsure: 'لست متأكدًا من التوزيع الطبيعي؟ نفّذ التحقق الموضح أدناه أولًا. حتى ذلك الحين هذا هو الاختبار المعتاد، وإن لم يتحقق الشرط فانتقل إلى البديل.'
    }
  };

  const NORM = {
    en: 'Normality: Shapiro–Wilk p > .05 in each group (best under 50 per group), skewness and kurtosis between −2 and +2, and a roughly bell-shaped histogram. SPSS: Analyze → Descriptive Statistics → Explore → Plots → “Normality plots with tests”. JASP: Descriptives → tick Shapiro–Wilk, Skewness and Kurtosis, Distribution plots.',
    ar: 'التوزيع الطبيعي: قيمة p لاختبار Shapiro–Wilk أكبر من 0.05 في كل مجموعة (الأنسب لأقل من 50 في المجموعة)، والالتواء والتفرطح بين −2 و+2، ومدرج تكراري قريب من شكل الجرس. في SPSS: <span dir="ltr">Analyze → Descriptive Statistics → Explore → Plots → “Normality plots with tests”</span>. في JASP: <span dir="ltr">Descriptives</span> ثم اختر <span dir="ltr">Shapiro–Wilk</span> و<span dir="ltr">Skewness</span> و<span dir="ltr">Kurtosis</span> و<span dir="ltr">Distribution plots</span>.'
  };

  // Tests. name/why/check in en+ar; es, spss, jasp, report in English (software and papers are in English).
  const T = {
    tind: { n: ['Independent-samples t-test', 'اختبار t للعينات المستقلة'],
      w: ['Compares the means of two separate groups on a score.', 'يقارن متوسطي مجموعتين منفصلتين في درجة أو قياس.'],
      c: [`${NORM.en} Equal variances: Levene’s test; if p < .05, read the “equal variances not assumed” (Welch) row.`, `${NORM.ar} تجانس التباين: اختبار Levene؛ إذا كانت p أقل من 0.05 فاقرأ صف <span dir="ltr">“equal variances not assumed” (Welch)</span>.`],
      es: 'Cohen’s d (0.2 small, 0.5 medium, 0.8 large)',
      spss: 'Analyze → Compare Means → Independent-Samples T Test. Put the score in Test Variable and the group in Grouping Variable → Define Groups (e.g. 1 and 2). Tick “Estimate effect sizes” (SPSS 27+).',
      jasp: 'T-Tests → Independent Samples T-Test. Score to Dependent Variables, group to Grouping Variable. Tick Student and Welch, Effect size, Descriptives, and Assumption checks (Normality, Equality of variances).',
      rep: 'Knowledge scores were higher in the intervention group (M = 78.4, SD = 9.1) than in the control group (M = 71.2, SD = 10.3), t(118) = 4.06, p < .001, d = 0.74.',
      alt: 'mw' },
    mw: { n: ['Mann–Whitney U test', 'اختبار Mann–Whitney U'],
      w: ['Compares two separate groups when the outcome is skewed or ordinal. It compares ranks, so report medians.', 'يقارن مجموعتين منفصلتين عندما تكون النتيجة ملتوية أو ترتيبية. يعتمد على الرتب، لذا اذكر الوسيط.'],
      c: ['Each person is in one group only, and the outcome is at least ordinal.', 'كل شخص في مجموعة واحدة فقط، والنتيجة ترتيبية على الأقل.'],
      es: 'r = z / √N (0.1 small, 0.3 medium, 0.5 large)',
      spss: 'Analyze → Nonparametric Tests → Legacy Dialogs → 2 Independent Samples. Tick Mann-Whitney U. Get medians and IQR from Analyze → Descriptive Statistics → Explore.',
      jasp: 'T-Tests → Independent Samples T-Test. Untick Student, tick Mann-Whitney, and tick Effect size (rank-biserial correlation).',
      rep: 'Pain scores were lower in the intervention group (Mdn = 3, IQR 2–4) than in the control group (Mdn = 5, IQR 4–6), U = 1,024, z = −3.41, p = .001, r = .31.' },
    tpair: { n: ['Paired-samples t-test', 'اختبار t للعينات المرتبطة (المزدوجة)'],
      w: ['Compares two measurements of the same people, such as before and after an intervention.', 'يقارن قياسين للأشخاص أنفسهم، مثل قبل التدخل وبعده.'],
      c: [`The differences (after − before) should be roughly normal. ${NORM.en}`, `يجب أن تكون الفروق (بعد − قبل) قريبة من التوزيع الطبيعي. ${NORM.ar}`],
      es: 'Cohen’s dz (0.2 small, 0.5 medium, 0.8 large)',
      spss: 'Analyze → Compare Means → Paired-Samples T Test. Put the before and after variables as one pair. Tick “Estimate effect sizes” (SPSS 27+).',
      jasp: 'T-Tests → Paired Samples T-Test. Move both variables in as a pair. Tick Student, Effect size, Descriptives, and Assumption checks → Normality.',
      rep: 'Mean knowledge increased from 62.5 (SD = 11.2) before the training to 74.8 (SD = 9.6) after it, t(44) = 7.12, p < .001, dz = 1.06.',
      alt: 'wil' },
    wil: { n: ['Wilcoxon signed-rank test', 'اختبار Wilcoxon للرتب ذات الإشارة'],
      w: ['Compares two measurements of the same people when the differences are skewed or the outcome is ordinal.', 'يقارن قياسين للأشخاص أنفسهم عندما تكون الفروق ملتوية أو النتيجة ترتيبية.'],
      c: ['The same people are measured twice, and the outcome is at least ordinal.', 'الأشخاص أنفسهم قيسوا مرتين، والنتيجة ترتيبية على الأقل.'],
      es: 'r = z / √N',
      spss: 'Analyze → Nonparametric Tests → Legacy Dialogs → 2 Related Samples. Put the before and after variables as one pair and tick Wilcoxon.',
      jasp: 'T-Tests → Paired Samples T-Test. Untick Student, tick Wilcoxon signed-rank, and tick Effect size.',
      rep: 'Anxiety scores fell from a median of 14 (IQR 11–17) before the session to 9 (IQR 7–12) after it, z = −4.27, p < .001, r = .52.' },
    anova: { n: ['One-way ANOVA', 'تحليل التباين الأحادي (One-way ANOVA)'],
      w: ['Compares the means of three or more separate groups. If it is significant, a post hoc test shows which groups differ.', 'يقارن متوسطات ثلاث مجموعات منفصلة أو أكثر. إذا كان دالًا فإن اختبار المقارنات البعدية يوضح أي المجموعات تختلف.'],
      c: [`${NORM.en} Equal variances: Levene’s test; if p < .05, use Welch’s ANOVA with Games–Howell post hoc.`, `${NORM.ar} تجانس التباين: اختبار Levene؛ إذا كانت p أقل من 0.05 فاستخدم Welch ANOVA مع المقارنات البعدية Games–Howell.`],
      es: 'η² (eta squared: 0.01 small, 0.06 medium, 0.14 large)',
      spss: 'Analyze → Compare Means → One-Way ANOVA. Score to Dependent List, group to Factor. Post Hoc → Tukey (or Games-Howell). Options → Descriptive, Homogeneity of variance test, Welch. Tick “Estimate effect size” (SPSS 27+).',
      jasp: 'ANOVA → ANOVA. Score to Dependent Variable, group to Fixed Factors. Tick η² under Display, Assumption checks (Homogeneity, Q-Q plot), and Post Hoc Tests → Tukey. Welch is under Assumption checks → Homogeneity corrections.',
      rep: 'Stress scores differed between the three units, F(2, 147) = 6.84, p = .001, η² = .09. Tukey tests showed higher stress in the ICU than in the medical ward (p = .001).',
      alt: 'kw' },
    kw: { n: ['Kruskal–Wallis H test', 'اختبار Kruskal–Wallis H'],
      w: ['Compares three or more separate groups when the outcome is skewed or ordinal. Follow a significant result with Dunn’s pairwise tests (Bonferroni-adjusted).', 'يقارن ثلاث مجموعات منفصلة أو أكثر عندما تكون النتيجة ملتوية أو ترتيبية. إذا كان دالًا فأتبعه باختبارات Dunn الثنائية (مع تصحيح Bonferroni).'],
      c: ['Each person is in one group only, and the outcome is at least ordinal.', 'كل شخص في مجموعة واحدة فقط، والنتيجة ترتيبية على الأقل.'],
      es: 'ε² (epsilon squared) = H / (N − 1)',
      spss: 'Analyze → Nonparametric Tests → Independent Samples. On Fields, set the score and the group; on Settings choose Kruskal-Wallis 1-way ANOVA with “All pairwise” multiple comparisons. (Legacy: Legacy Dialogs → K Independent Samples.)',
      jasp: 'ANOVA → ANOVA. Score and group as usual, then open Nonparametrics and move the group across for Kruskal-Wallis. Tick Dunn’s post hoc test.',
      rep: 'Satisfaction differed between the three wards, H(2) = 11.6, p = .003, ε² = .08. Dunn’s tests (Bonferroni) showed lower satisfaction in Ward C than in Ward A (p = .002).' },
    rm: { n: ['Repeated-measures ANOVA', 'تحليل التباين للقياسات المتكررة'],
      w: ['Compares three or more measurements of the same people, such as baseline, 1 month and 3 months.', 'يقارن ثلاثة قياسات أو أكثر للأشخاص أنفسهم، مثل البداية وبعد شهر وبعد ثلاثة أشهر.'],
      c: [`${NORM.en} Sphericity: Mauchly’s test; if p < .05, report the Greenhouse–Geisser correction.`, `${NORM.ar} الكروية: اختبار Mauchly؛ إذا كانت p أقل من 0.05 فاذكر تصحيح Greenhouse–Geisser.`],
      es: 'Partial η²',
      spss: 'Analyze → General Linear Model → Repeated Measures. Name the factor (e.g. time), enter the number of levels, Add → Define, then move the measurements in order. EM Means → compare main effects (Bonferroni). Options → Estimates of effect size.',
      jasp: 'ANOVA → Repeated Measures ANOVA. Name the factor and its levels, move the measurements in. Tick Estimates of effect size (partial η²), Assumption checks → Sphericity tests and corrections, and Post Hoc Tests.',
      rep: 'Knowledge changed over time, F(1.6, 70.4) = 24.3, p < .001, partial η² = .36 (Greenhouse–Geisser). Scores rose from baseline to 1 month (p < .001) and stayed stable at 3 months (p = .41).',
      alt: 'fr' },
    fr: { n: ['Friedman test', 'اختبار Friedman'],
      w: ['Compares three or more measurements of the same people when the outcome is skewed or ordinal.', 'يقارن ثلاثة قياسات أو أكثر للأشخاص أنفسهم عندما تكون النتيجة ملتوية أو ترتيبية.'],
      c: ['The same people are measured at every time point, and the outcome is at least ordinal.', 'الأشخاص أنفسهم قيسوا في كل مرة، والنتيجة ترتيبية على الأقل.'],
      es: 'Kendall’s W (0.1 small, 0.3 medium, 0.5 large)',
      spss: 'Analyze → Nonparametric Tests → Legacy Dialogs → K Related Samples. Move the measurements in, tick Friedman and, under Statistics, Kendall’s W. Follow up with Wilcoxon tests between pairs (Bonferroni).',
      jasp: 'ANOVA → Repeated Measures ANOVA. Set up the measurements, then open Nonparametrics and move the factor across for Friedman. Tick Conover’s post hoc tests.',
      rep: 'Pain differed across the three time points, χ²(2) = 18.4, p < .001, W = .23.' },
    chi: { n: ['Chi-square test of independence', 'اختبار مربع كاي للاستقلال'],
      w: ['Tests whether the percentage with an outcome differs between groups (two or more categories each).', 'يختبر ما إذا كانت نسبة حدوث النتيجة تختلف بين المجموعات (لكل متغير فئتان أو أكثر).'],
      c: ['Each person counts once, and no more than 20% of cells have an expected count below 5. Otherwise use Fisher’s exact test (in SPSS it appears automatically for 2 × 2 tables).', 'كل شخص يُحسب مرة واحدة، ولا تزيد الخلايا التي يقل تكرارها المتوقع عن 5 على 20%. وإلا فاستخدم Fisher’s exact test (يظهر تلقائيًا في SPSS لجداول 2 × 2).'],
      es: 'Phi (2 × 2) or Cramér’s V (0.1 small, 0.3 medium, 0.5 large)',
      spss: 'Analyze → Descriptive Statistics → Crosstabs. Group in Rows, outcome in Columns. Statistics → Chi-square, Phi and Cramer’s V. Cells → Observed, Expected, Row percentages.',
      jasp: 'Frequencies → Contingency Tables. Group to Rows, outcome to Columns. Statistics → χ², Phi and Cramer’s V (and Fisher’s exact for 2 × 2). Cells → Expected counts, Row percentages.',
      rep: 'Hand-hygiene compliance was higher after the campaign (82.5%) than before it (64.0%), χ²(1, N = 300) = 13.2, p < .001, φ = .21.' },
    mcn: { n: ['McNemar test', 'اختبار McNemar'],
      w: ['Compares a yes/no outcome in the same people measured twice, such as correct/incorrect before and after training.', 'يقارن نتيجة من نوع نعم/لا للأشخاص أنفسهم قيسوا مرتين، مثل صحيح/خطأ قبل التدريب وبعده.'],
      c: ['The same people at both times, and a two-category outcome.', 'الأشخاص أنفسهم في المرتين، والنتيجة من فئتين.'],
      es: 'Odds ratio of the discordant pairs',
      spss: 'Analyze → Descriptive Statistics → Crosstabs. Before in Rows, after in Columns. Statistics → McNemar.',
      jasp: 'Not available as a menu item in JASP: use SPSS, or ask the Unit.',
      rep: 'The proportion answering correctly rose from 41% before to 73% after the training (McNemar, p < .001).' },
    coch: { n: ['Cochran’s Q test', 'اختبار Cochran’s Q'],
      w: ['Compares a yes/no outcome in the same people at three or more time points.', 'يقارن نتيجة من نوع نعم/لا للأشخاص أنفسهم في ثلاث مرات أو أكثر.'],
      c: ['The same people at every time, and a two-category outcome. Follow up with McNemar tests between pairs (Bonferroni).', 'الأشخاص أنفسهم في كل مرة، والنتيجة من فئتين. أتبعه باختبارات McNemar الثنائية (مع تصحيح Bonferroni).'],
      es: 'Kendall’s W can be reported',
      spss: 'Analyze → Nonparametric Tests → Legacy Dialogs → K Related Samples. Move the measurements in and tick Cochran’s Q.',
      jasp: 'Not available as a menu item in JASP: use SPSS, or ask the Unit.',
      rep: 'Correct practice changed across the three audits, Q(2) = 15.8, p < .001.' },
    pear: { n: ['Pearson correlation', 'معامل ارتباط Pearson'],
      w: ['Measures how strongly two scores move together in a straight line, from −1 to +1.', 'يقيس قوة ارتباط درجتين واتجاهه في علاقة خطية، من −1 إلى +1.'],
      c: [`Both variables roughly normal, a straight-line pattern on a scatter plot, and no extreme outliers. ${NORM.en}`, `كلا المتغيرين قريب من التوزيع الطبيعي، ونمط خطي في شكل الانتشار، ولا توجد قيم متطرفة شديدة. ${NORM.ar}`],
      es: 'r itself (0.1 small, 0.3 moderate, 0.5 strong)',
      spss: 'Analyze → Correlate → Bivariate. Move both variables in and tick Pearson. Check the pattern first with Graphs → Chart Builder → Scatter/Dot.',
      jasp: 'Regression → Correlation. Move both variables in and tick Pearson’s r, Report significance, and Plots → Scatter plots.',
      rep: 'Perceived stress was negatively correlated with sleep quality, r(148) = −.42, p < .001.',
      alt: 'spear' },
    spear: { n: ['Spearman’s rank correlation', 'معامل ارتباط Spearman للرتب'],
      w: ['Measures how strongly two variables move together when either is skewed, ordinal or Likert, or the pattern is curved but steady.', 'يقيس قوة ارتباط متغيرين عندما يكون أحدهما ملتويًا أو ترتيبيًا أو ليكرت، أو تكون العلاقة منحنية لكنها ثابتة الاتجاه.'],
      c: ['Both variables are at least ordinal, and the relationship goes steadily in one direction.', 'كلا المتغيرين ترتيبي على الأقل، والعلاقة تسير في اتجاه واحد بثبات.'],
      es: 'rs itself (0.1 small, 0.3 moderate, 0.5 strong)',
      spss: 'Analyze → Correlate → Bivariate. Move both variables in, untick Pearson and tick Spearman.',
      jasp: 'Regression → Correlation. Move both variables in, untick Pearson’s r and tick Spearman’s rho.',
      rep: 'Pain intensity was positively correlated with anxiety, rs(98) = .37, p < .001.' },
    lin: { n: ['Multiple linear regression', 'الانحدار الخطي المتعدد'],
      w: ['Shows which factors predict a score, and how much each adds while holding the others constant.', 'يوضح أي العوامل تتنبأ بدرجة ما، ومقدار إسهام كل عامل مع تثبيت العوامل الأخرى.'],
      c: ['About 10–15 participants per predictor; residuals roughly normal (histogram, P-P plot); no multicollinearity (VIF below 5); no extreme outliers (Cook’s distance below 1). Enter categorical predictors as dummy variables.', 'حوالي 10 إلى 15 مشاركًا لكل متغير متنبئ؛ البواقي قريبة من التوزيع الطبيعي (المدرج التكراري وP-P plot)؛ لا يوجد تداخل خطي (VIF أقل من 5)؛ لا توجد قيم متطرفة شديدة (Cook’s distance أقل من 1). أدخل المتنبئات الفئوية كمتغيرات وهمية (dummy).'],
      es: 'R² and adjusted R²; standardised β for each predictor',
      spss: 'Analyze → Regression → Linear. Outcome to Dependent, predictors to Independent(s). Statistics → Estimates, Confidence intervals, Model fit, Collinearity diagnostics. Plots → ZRESID on Y, ZPRED on X, and Normal probability plot.',
      jasp: 'Regression → Linear Regression. Outcome to Dependent Variable, scores to Covariates, categories to Factors. Statistics → Estimates, Confidence intervals, R squared change, Collinearity diagnostics. Plots → Residuals vs predicted, Q-Q plot.',
      rep: 'The model explained 34% of the variance in burnout, F(4, 195) = 25.1, p < .001, adjusted R² = .33. Workload (β = .41, p < .001) and night shifts (β = .18, p = .004) predicted higher burnout; social support predicted lower burnout (β = −.27, p < .001).' },
    log: { n: ['Binary logistic regression', 'الانحدار اللوجستي الثنائي'],
      w: ['Shows which factors predict a yes/no outcome, as odds ratios.', 'يوضح أي العوامل تتنبأ بنتيجة من نوع نعم/لا، في صورة نسب أرجحية (odds ratios).'],
      c: ['At least 10 events (people in the smaller outcome group) per predictor; no multicollinearity (VIF below 5); good model fit (Hosmer–Lemeshow p > .05).', 'على الأقل 10 حالات (من المجموعة الأصغر في النتيجة) لكل متغير متنبئ؛ لا يوجد تداخل خطي (VIF أقل من 5)؛ ملاءمة جيدة للنموذج (Hosmer–Lemeshow p أكبر من 0.05).'],
      es: 'Odds ratio (Exp(B)) with 95% CI; Nagelkerke R²',
      spss: 'Analyze → Regression → Binary Logistic. Outcome to Dependent, predictors to Covariates; mark categorical ones under Categorical. Options → Hosmer-Lemeshow goodness-of-fit, CI for exp(B) 95%.',
      jasp: 'Regression → Logistic Regression. Outcome to Dependent Variable, scores to Covariates, categories to Factors. Statistics → Odds ratios, Confidence intervals; Performance diagnostics → Confusion matrix.',
      rep: 'Nurses with more than 5 years’ experience were more likely to adhere to the protocol (OR = 2.41, 95% CI 1.38–4.20, p = .002), adjusting for age, unit and training (Nagelkerke R² = .21).' },
    ordr: { n: ['Ordinal logistic regression', 'الانحدار اللوجستي الترتيبي'],
      w: ['Shows which factors predict an ordered outcome such as low / moderate / high.', 'يوضح أي العوامل تتنبأ بنتيجة مرتبة مثل منخفض / متوسط / مرتفع.'],
      c: ['Proportional odds: the test of parallel lines should be non-significant (p > .05). At least 10 people per predictor in each outcome level.', 'افتراض الأرجحية المتناسبة: يجب ألا يكون test of parallel lines دالًا (p أكبر من 0.05). على الأقل 10 أشخاص لكل متغير متنبئ في كل مستوى من النتيجة.'],
      es: 'Odds ratio with 95% CI',
      spss: 'Analyze → Regression → Ordinal. Outcome to Dependent, categories to Factor(s), scores to Covariate(s). Output → Test of parallel lines.',
      jasp: 'Not built into JASP’s standard menus: use SPSS, or ask the Unit.',
      rep: 'Higher workload was associated with higher burnout level (OR = 1.84, 95% CI 1.32–2.56, p < .001); the test of parallel lines was not significant (p = .38).' }
  };

  const st = { aim: '', otype: '', groups: '', design: '', normal: '', vars: '', pout: '' };
  const ORDER = { compare: ['aim', 'otype', 'groups', 'design', 'normal'], relate: ['aim', 'vars', 'normal'], predict: ['aim', 'pout'] };

  const steps = () => {
    const out = ['aim'];
    if (!st.aim) return out;
    if (st.aim === 'compare') {
      out.push('otype'); if (!st.otype) return out;
      out.push('groups'); if (!st.groups) return out;
      out.push('design'); if (!st.design) return out;
      if (st.otype === 'cont') out.push('normal');
    } else if (st.aim === 'relate') {
      out.push('vars'); if (!st.vars) return out;
      if (st.vars === 'cc') out.push('normal');
    } else out.push('pout');
    return out;
  };

  const result = () => {
    if (st.aim === 'compare') {
      if (!st.otype || !st.groups || !st.design) return null;
      const two = st.groups === '2', ind = st.design === 'ind';
      if (st.otype === 'cat') return two ? (ind ? 'chi' : 'mcn') : (ind ? 'chi' : 'coch');
      if (st.otype === 'ord') return two ? (ind ? 'mw' : 'wil') : (ind ? 'kw' : 'fr');
      if (!st.normal) return null;
      const par = st.normal !== 'no';
      return two ? (ind ? (par ? 'tind' : 'mw') : (par ? 'tpair' : 'wil')) : (ind ? (par ? 'anova' : 'kw') : (par ? 'rm' : 'fr'));
    }
    if (st.aim === 'relate') {
      if (!st.vars) return null;
      if (st.vars === 'catcat') return 'chi';
      if (st.vars === 'ord') return 'spear';
      if (st.vars === 'catcont') return 'catcont';
      if (!st.normal) return null;
      return st.normal === 'no' ? 'spear' : 'pear';
    }
    if (st.aim === 'predict') return st.pout ? { cont: 'lin', bin: 'log', ord: 'ordr' }[st.pout] : null;
    return null;
  };

  const css = document.createElement('style');
  css.textContent = `
#stattest .stc{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(24px,4vw,56px);align-items:start}
#stattest .q{margin-top:18px}
#stattest .q>p{margin:0 0 8px;font-weight:600}
#stattest .opts{display:grid;gap:8px}
#stattest .opts button{all:unset;cursor:pointer;display:block;border:1.5px solid var(--line);border-radius:10px;padding:10px 14px;background:var(--bg)}
#stattest .opts button b{display:block;font-size:15px;font-weight:600;color:var(--ink)}
#stattest .opts button span{display:block;font-size:13.5px;color:var(--mute);margin-top:1px;line-height:1.4}
#stattest .opts button[aria-pressed=true]{border-color:var(--pru);background:var(--panel);box-shadow:inset 4px 0 0 var(--pru)}
[dir=rtl] #stattest .opts button[aria-pressed=true]{box-shadow:inset -4px 0 0 var(--pru)}
#stattest .opts button:focus-visible{outline:2px solid var(--pru);outline-offset:2px}
#stattest .opts.row2{grid-template-columns:1fr 1fr}
#stattest .rst{margin-top:16px;min-height:40px;padding:0 14px;border-radius:6px;border:1.5px solid var(--line);background:transparent;color:var(--ink);font:500 14px Inter,"IBM Plex Sans Arabic",sans-serif;cursor:pointer}
#stattest .st-res{border-radius:14px;padding:clamp(18px,3vw,26px);background:var(--heroBg);background-color:#0b5a64;color:#fff;position:sticky;top:90px}
#stattest .st-res .k{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#a9dadd;margin:0}
#stattest .st-res h3{font:700 clamp(24px,3vw,32px)/1.15 Literata,Georgia,serif;color:#fff;margin:6px 0 10px}
#stattest .st-res .en{display:block;font:500 14px Inter,sans-serif;color:#a9dadd;margin-top:4px}
#stattest .st-res p{margin:0}
#stattest .st-res .why{font-size:15.5px;line-height:1.6;color:#fff}
#stattest .st-res .note{color:#ffe3a3;font-size:14px;margin-top:10px}
#stattest .st-blk{margin-top:14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:12px 14px}
#stattest .st-blk h4{margin:0 0 6px;font:600 13px Inter,"IBM Plex Sans Arabic",sans-serif;color:#a9dadd;letter-spacing:.02em;display:flex;justify-content:space-between;align-items:center;gap:10px}
#stattest .st-blk p{font-size:14.5px;line-height:1.6;color:#fff}
#stattest .st-blk .ltr{direction:ltr;text-align:left}
#stattest .st-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#stattest .st-blk button{min-height:32px;padding:0 12px;border-radius:6px;border:1.5px solid #fff;background:transparent;color:#fff;font:600 13px Inter,"IBM Plex Sans Arabic",sans-serif;cursor:pointer}
#stattest .st-altb{margin-top:14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:14.5px}
#stattest .st-altb button{min-height:36px;padding:0 14px;border-radius:6px;border:0;background:#f2b544;color:#13324a;font:600 14px Inter,"IBM Plex Sans Arabic",sans-serif;cursor:pointer}
#stattest .empty{border:1.5px dashed var(--line);border-radius:14px;padding:28px;color:var(--mute);text-align:center}
[dir=rtl] #stattest,[dir=rtl] #stattest button{font-family:"IBM Plex Sans Arabic",Inter,sans-serif}
[dir=rtl] #stattest h2{font-family:"Noto Kufi Arabic","IBM Plex Sans Arabic",sans-serif;letter-spacing:0}
@media(max-width:860px){#stattest .stc{grid-template-columns:1fr}#stattest .st-res{position:static}#stattest .st-two{grid-template-columns:1fr}}`;
  document.head.append(css);

  let forced = null; // when the user clicks "Show me" on the alternative
  const qHTML = (k, L) => {
    const [label, opts] = UI[L].q[k];
    const small = opts.every(o => !o[2]);
    return `<div class="q"><p>${label}</p><div class="opts${small ? ' row2' : ''}" role="group" aria-label="${esc(label)}">${opts.map(([v, t, s]) =>
      `<button type="button" data-q="${k}" data-v="${v}" aria-pressed="${st[k] === v}"><b>${t}</b>${s ? `<span>${s}</span>` : ''}</button>`).join('')}</div></div>`;
  };
  const resHTML = L => {
    const u = UI[L], i = L === 'ar' ? 1 : 0;
    let id = forced || result();
    if (!id) return `<div class="empty">${u.pick}</div>`;
    if (id === 'catcont') return `<div class="st-res"><p class="k">${u.res}</p><p class="why" style="margin-top:8px">${u.catcont}</p><div class="st-altb"><button type="button" data-go="compare">${u.q.aim[1][0][1]}</button></div></div>`;
    const t = T[id];
    const unsure = !forced && st.normal === 'unsure' && t.alt;
    const alt = t.alt ? T[t.alt] : null;
    return `<div class="st-res"><p class="k">${u.res}</p><h3>${t.n[i]}${L === 'ar' ? `<span class="en">${t.n[0]}</span>` : ''}</h3>
      <p class="why">${t.w[i]}</p>${unsure ? `<p class="note">${u.unsure}</p>` : ''}
      ${t.c[i] ? `<div class="st-blk"><h4>${u.check}</h4><p>${t.c[i]}</p></div>` : ''}
      ${t.es ? `<div class="st-blk"><h4>${u.es}</h4><p class="ltr">${t.es}</p></div>` : ''}
      ${t.spss ? `<div class="st-two"><div class="st-blk"><h4>${u.spss}</h4><p class="ltr">${t.spss}</p></div><div class="st-blk"><h4>${u.jasp}</h4><p class="ltr">${t.jasp}</p></div></div>` : ''}
      ${t.rep ? `<div class="st-blk"><h4><span>${u.report}</span><button type="button" data-copy>${u.copy}</button></h4><p class="ltr" data-rep>${t.rep}</p></div>` : ''}
      ${alt ? `<div class="st-altb"><span>${u.alt}: <b>${alt.n[i]}</b></span><button type="button" data-alt="${t.alt}">${u.see}</button></div>` : ''}
      ${forced ? `<div class="st-altb"><button type="button" data-back>← ${T[result()] ? T[result()].n[i] : ''}</button></div>` : ''}</div>`;
  };

  const render = () => {
    const L = lang(), u = UI[L];
    const qs = steps().map(k => qHTML(k, L)).join('');
    host.innerHTML = `<div class="stc"><div><h2>${u.title}</h2><p class="lead">${u.lead}</p>${qs}
      ${st.aim ? `<button type="button" class="rst" data-reset>${u.restart}</button>` : ''}
      <p class="note" style="margin-top:16px">${u.other}</p></div>
      <div id="stc-res" aria-live="polite">${resHTML(L)}</div></div>`;
  };

  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.q) {
      const k = b.dataset.q, seq = ORDER[k === 'aim' ? b.dataset.v : st.aim] || ['aim'];
      st[k] = b.dataset.v; forced = null;
      // clear the answers that come after this one
      const all = ['otype', 'groups', 'design', 'normal', 'vars', 'pout'];
      if (k === 'aim') all.forEach(x => { st[x] = ''; });
      else { const pos = seq.indexOf(k); seq.slice(pos + 1).forEach(x => { st[x] = ''; }); }
      render();
      const nb = host.querySelector(`[data-q="${k}"][data-v="${b.dataset.v}"]`); if (nb) nb.focus();
      if (result() && window.matchMedia('(max-width:860px)').matches) host.querySelector('#stc-res').scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }
    if (b.dataset.reset !== undefined) { Object.keys(st).forEach(x => { st[x] = ''; }); forced = null; render(); return; }
    if (b.dataset.alt) { forced = b.dataset.alt; render(); host.querySelector('#stc-res').scrollIntoView({ block: 'nearest' }); return; }
    if (b.dataset.back !== undefined) { forced = null; render(); return; }
    if (b.dataset.go) { st.aim = b.dataset.go; ['otype', 'groups', 'design', 'normal', 'vars', 'pout'].forEach(x => { st[x] = ''; }); render(); return; }
    if (b.dataset.copy !== undefined) {
      const txt = host.querySelector('[data-rep]').textContent;
      const done = () => { b.textContent = UI[lang()].copied; setTimeout(() => { b.textContent = UI[lang()].copy; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, () => {}); else done();
    }
  });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
  render();
  window.STC = { st, result, T };
})();

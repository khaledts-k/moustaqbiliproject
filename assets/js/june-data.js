/**
 * moustaqbili | مستقبلي
 * "Applying in June" page (apply-june.html): what to do before and during the Ministry's
 * scholarship registration month, the IELTS to Qudrat English converter, and what comes after.
 *
 * Sources (checked 2026-11-29; re-checked 2026-12-13: no 2027/2028 plan yet, reg2 still shows 2026/2027;
 * MoHE news 29 Nov 2026 (NewsDetails/192): a new Higher Education platform rolls out Dec 2026 - May 2027):
 * - Ministry of Higher Education: Plan 2026/2027 conditions page and registration guide (pages 35-39).
 * - Kuwait University: IELTS to English aptitude test table (english-ielts.pdf) and the CEM FAQ.
 * - Ministry statements reported by Al-Jarida (14 June and 11 July 2026), Al-Rai (11 and 20 August 2026)
 *   and Al-Seyassah (4 December 2025, scholarship weights).
 * The 2027/2028 plan has not been announced: dates below are last year's, and say so.
 *
 * Each step: titleEn/Ar, summaryEn/Ar (shown when closed), points [{ en, ar, flag? }], links.
 * A point with tip: true is our advice, not a Ministry rule, and is labelled "Tip".
 * Data text can carry {{unconfirmed}} / {{unverified}} where a status label belongs.
 */

const JUNE_GUIDE = {
  lastVerified: "2026-12-13",

  statusEn: "The Ministry has not announced the 2027/2028 plan or its dates yet. Last year, registration ran from 14 June to 7 July 2026. This page follows last year's rules until the new plan is out.",
  statusAr: "لم تعلن الوزارة بعد خطة 2027/2028 ولا مواعيدها. في العام الماضي كان التسجيل من 14 يونيو إلى 7 يوليو 2026. تتبع هذه الصفحة شروط العام الماضي حتى تصدر الخطة الجديدة.",

  // Two ticked lists: before June, and during the registration window
  groups: [
    {
      id: "before",
      titleEn: "Before June: get these ready",
      titleAr: "قبل يونيو: جهّز هذه الأمور",
      introEn: "Most of these take weeks. You cannot register without them.",
      introAr: "معظمها يحتاج أسابيع، ولا يمكنك التسجيل من دونها.",
      steps: [
        {
          id: "jb-english",
          titleEn: "Take IELTS or TOEFL in Kuwait",
          titleAr: "أدِّ اختبار الآيلتس أو التوفل داخل الكويت",
          summaryEn: "IELTS Academic 5.5 in every part, or TOEFL 47. You need the result on the day you register.",
          summaryAr: "الآيلتس الأكاديمي 5.5 في كل قسم، أو التوفل 47. تحتاج النتيجة يوم تسجيلك.",
          points: [
            { en: "IELTS Academic (not General) with 5.5 overall and 5.5 in every part, or TOEFL with at least 47.", ar: "الآيلتس الأكاديمي (وليس العام) بدرجة 5.5 كمعدل عام و5.5 في كل قسم، أو التوفل بدرجة 47 على الأقل." },
            { en: "Take it at an approved centre inside Kuwait. A test from abroad only counts if you finished high school in that same country.", ar: "أدِّه في أحد المراكز المعتمدة داخل الكويت. لا يُقبل اختبار من الخارج إلا إذا أنهيت الثانوية في الدولة نفسها." },
            { en: "You upload the original result when you register, so book early: results take time.", ar: "ترفع النتيجة الأصلية عند التسجيل، فاحجز مبكراً لأن صدور النتيجة يحتاج وقتاً." },
            { en: "Applying for medicine, pharmacy or engineering? Your IELTS also becomes the English part of your equivalent average, so a higher score helps. Try the converter below.", ar: "تقدّم على الطب أو الصيدلة أو الهندسة؟ تدخل درجة الآيلتس أيضاً كجزء الإنجليزي في معدلك المكافئ، فالدرجة الأعلى تفيدك. جرّب المحوّل في الأسفل." }
          ],
          links: [
            { labelEn: "Converter", labelAr: "المحوّل", url: "#ielts" },
            { labelEn: "Book IELTS", labelAr: "احجز الآيلتس", url: "https://takeielts.britishcouncil.org" }
          ]
        },
        {
          id: "jb-qudrat",
          titleEn: "Take Qudrat, if you want medicine, pharmacy or engineering",
          titleAr: "أدِّ اختبارات القدرات إذا أردت الطب أو الصيدلة أو الهندسة",
          summaryEn: "Medicine, dentistry, veterinary medicine, pharmacy and every engineering major need Kuwait University's Qudrat tests.",
          summaryAr: "يحتاج الطب وطب الأسنان والطب البيطري والصيدلة وكل تخصصات الهندسة إلى اختبارات القدرات في جامعة الكويت.",
          points: [
            { en: "Other majors do not need Qudrat. They rank you by your high school % only.", ar: "التخصصات الأخرى لا تحتاج القدرات، ويكون الترتيب فيها حسب نسبة الثانوية فقط." },
            { en: "You can sit each test up to 3 times in one academic year. Your highest score in each subject counts.", ar: "يمكنك أداء كل اختبار حتى 3 مرات في السنة الأكاديمية، وتُحتسب أعلى درجة في كل مادة." },
            { en: "A Qudrat score stays valid for 2 years from the test date.", ar: "تبقى درجة القدرات صالحة لمدة سنتين من تاريخ الاختبار." },
            { en: "Registration for each test closes before the test date, so plan around the dates on our Qudrat page.", ar: "يُغلق التسجيل لكل اختبار قبل موعده، فخطط حسب المواعيد في صفحة القدرات." }
          ],
          links: [
            { labelEn: "Qudrat dates", labelAr: "مواعيد القدرات", url: "qudrat.html" }
          ]
        },
        {
          id: "jb-id",
          titleEn: "Make sure you can log in with Hawyti",
          titleAr: "تأكد أنك تستطيع الدخول عبر تطبيق هويتي",
          summaryEn: "The registration system uses your Civil ID and the Kuwait Mobile ID (Hawyti) app.",
          summaryAr: "يعمل نظام التسجيل بالرقم المدني وتطبيق هويتي (الهوية المدنية على الهاتف).",
          points: [
            { en: "Install Hawyti and check that it confirms your log-ins before June.", ar: "ثبّت تطبيق هويتي وتأكد أنه يؤكد دخولك قبل يونيو." },
            { en: "Your guardian will need the Sahel app later, to approve your pledge and medical form after you are accepted.", ar: "سيحتاج ولي أمرك لاحقاً تطبيق سهل للمصادقة على التعهد والفحص الطبي بعد قبولك." }
          ],
          links: [
            { labelEn: "Sahel app", labelAr: "تطبيق سهل", url: "https://sahel.paci.gov.kw" }
          ]
        },
        {
          id: "jb-docs",
          titleEn: "Collect your documents",
          titleAr: "اجمع مستنداتك",
          summaryEn: "Clear scans or photos, ready to upload.",
          summaryAr: "صور أو نسخ واضحة جاهزة للرفع.",
          points: [
            { en: "Your Civil ID and your guardian's Civil ID.", ar: "بطاقتك المدنية وبطاقة ولي أمرك المدنية." },
            { en: "Your passport (the page with your details).", ar: "جواز سفرك (صفحة البيانات)." },
            { en: "Your original, certified IELTS or TOEFL result.", ar: "نتيجة الآيلتس أو التوفل الأصلية والمعتمدة." },
            { en: "Studied at a private, international or foreign school? An equivalency letter from the Private Education Department at the Ministry of Education.", ar: "درست في مدرسة خاصة أو دولية أو أجنبية؟ كتاب معادلة من إدارة التعليم الخاص بوزارة التربية." },
            { en: "Saudi high school certificate? Your Saudi Qudrat and Tahsili certificates too.", ar: "شهادتك ثانوية سعودية؟ أضف شهادتي القدرات والتحصيلي السعوديتين." }
          ],
          links: []
        }
      ]
    },
    {
      id: "during",
      titleEn: "In June: register, step by step",
      titleAr: "في يونيو: سجّل خطوة بخطوة",
      introEn: "Registration opens after the school year ends. Tick each step as you do it.",
      introAr: "يُفتح التسجيل بعد نهاية العام الدراسي. ضع علامة على كل خطوة عند إنجازها.",
      steps: [
        {
          id: "jd-watch",
          titleEn: "Watch for the Ministry's announcement",
          titleAr: "تابع إعلان الوزارة",
          summaryEn: "The plan, its majors and the dates are published on mohe.edu.kw.",
          summaryAr: "تُنشر الخطة وتخصصاتها ومواعيدها على موقع mohe.edu.kw.",
          points: [
            { en: "On mohe.edu.kw, open E-services, then scholarship registration. The Ministry also posts updates on Instagram (@mohe_kw).", ar: "في موقع mohe.edu.kw افتح الخدمات الإلكترونية ثم التسجيل في البعثات. وتنشر الوزارة التحديثات أيضاً على إنستغرام (@mohe_kw)." },
            { en: "British (IGCSE, A-Level) and IB certificate holders had their own, later window in 2026: 11 to 18 August.", ar: "كان لحملة الشهادة البريطانية (IGCSE وA-Level) والبكالوريا الدولية موعد مستقل لاحق في 2026: من 11 إلى 18 أغسطس." }
          ],
          links: [
            { labelEn: "Plan conditions (Ministry)", labelAr: "شروط الخطة (الوزارة)", url: "https://www.mohe.edu.kw/site/ar/eServices/ServiceDetails/1?PageID=3" }
          ]
        },
        {
          id: "jd-transcript",
          titleEn: "Get your final school transcript",
          titleAr: "احصل على كشف درجاتك النهائي",
          summaryEn: "It must show every secondary school year, with no gaps.",
          summaryAr: "يجب أن يشمل كل سنوات المرحلة الثانوية دون انقطاع.",
          points: [
            { en: "Your certificate must be from the last two school years (for 2026/2027: 2024/2025 or 2025/2026), and you must be 16 to 23 years old.", ar: "يجب أن تكون شهادتك من آخر سنتين دراسيتين (لخطة 2026/2027: 2024/2025 أو 2025/2026)، وأن يكون عمرك من 16 إلى 23 سنة." },
            { en: "Your percentage is the one written on your high school certificate.", ar: "نسبتك هي المذكورة في شهادة الثانوية العامة." }
          ],
          links: []
        },
        {
          id: "jd-majors",
          titleEn: "Check the majors and minimum % for each country",
          titleAr: "راجع التخصصات والحد الأدنى للنسبة في كل دولة",
          summaryEn: "Each major has its own minimum % in each country.",
          summaryAr: "لكل تخصص حد أدنى للنسبة يختلف من دولة لأخرى.",
          points: [
            { en: "Read what each major is and what its universities ask for, not only the %.", ar: "اقرأ وصف كل تخصص وشروط جامعاته، وليس النسبة فقط." },
            { en: "Most majors are for the science stream. Arts-stream students can only choose majors open to both streams.", ar: "معظم التخصصات للقسم العلمي، ولا يختار طالب القسم الأدبي إلا التخصصات المفتوحة للقسمين." }
          ],
          links: [
            { labelEn: "Search majors", labelAr: "ابحث في التخصصات", url: "results.html" },
            { labelEn: "Check my score", labelAr: "تحقق من نسبتي", url: "score.html" }
          ]
        },
        {
          id: "jd-score",
          titleEn: "Work out the score you will be ranked by",
          titleAr: "احسب الدرجة التي ستُرتب بها",
          summaryEn: "Medicine, pharmacy and engineering: your equivalent average. Other majors: your high school %.",
          summaryAr: "الطب والصيدلة والهندسة: معدلك المكافئ. التخصصات الأخرى: نسبة الثانوية.",
          points: [
            { en: "Places are given by rank, not by who registers first.", ar: "تُمنح المقاعد حسب الترتيب، وليس حسب أسبقية التسجيل." },
            { en: "Use the calculator below to see your equivalent average with your IELTS converted.", ar: "استخدم الحاسبة في الأسفل لترى معدلك المكافئ مع تحويل درجة الآيلتس." }
          ],
          links: [
            { labelEn: "Calculator", labelAr: "الحاسبة", url: "#ielts" }
          ]
        },
        {
          id: "jd-choices",
          titleEn: "Choose up to 8 choices, in order",
          titleAr: "اختر حتى 8 رغبات بالترتيب",
          summaryEn: "Each choice is a major in a country. Your first choice is the one you want most.",
          summaryAr: "كل رغبة تخصص في دولة، ورغبتك الأولى هي الأهم لديك.",
          points: [
            { en: "The Ministry looks at your rank, the order of your choices and the seats in each major.", ar: "تنظر الوزارة إلى ترتيبك وترتيب رغباتك والمقاعد المتاحة في كل تخصص." },
            { en: "Put the choices you want most first, and also include some choices that your % is well above. This is our advice, not a Ministry rule.", ar: "ضع الرغبات التي تريدها أكثر أولاً، وأضف أيضاً رغبات تزيد نسبتك عن حدها بوضوح. هذه نصيحة منا وليست قاعدة من الوزارة.", tip: true },
            { en: "After you are accepted, you apply to the university yourself. The Ministry only pays for universities and programmes that NBAQ recommends.", ar: "بعد قبولك تتقدم بنفسك إلى الجامعة، ولا تتكفل الوزارة إلا بالجامعات والبرامج التي يوصي بها الجهاز الوطني للاعتماد الأكاديمي." }
          ],
          links: [
            { labelEn: "NBAQ university search", labelAr: "بحث الجامعات في الجهاز الوطني", url: "https://nbaq.edu.kw/search/" }
          ]
        },
        {
          id: "jd-register",
          titleEn: "Register on the Ministry's portal",
          titleAr: "سجّل في بوابة الوزارة",
          summaryEn: "Log in with your Civil ID and confirm in Hawyti. Enter your details and choices, and upload your documents.",
          summaryAr: "ادخل بالرقم المدني وأكّد عبر هويتي، ثم أدخل بياناتك ورغباتك وارفع مستنداتك.",
          points: [
            { en: "Check every detail before you send. Applications with wrong details or missing documents are excluded.", ar: "راجع كل البيانات قبل الإرسال، فالطلبات ذات البيانات الخاطئة أو المستندات الناقصة تُستبعد." },
            { en: "From December 2026 the Ministry is moving its services to a new Higher Education platform, in stages until May 2027. The June 2027 registration may use it instead of this portal.", ar: "منذ ديسمبر 2026 تنقل الوزارة خدماتها إلى منصة التعليم العالي الجديدة على مراحل حتى مايو 2027، وقد يتم تسجيل يونيو 2027 من خلالها بدلاً من هذه البوابة.", flag: "unconfirmed" },
            { en: "Registering on the first day gives no advantage, but do not leave it to the last day either.", ar: "التسجيل في أول يوم لا يعطيك أفضلية، لكن لا تؤجله إلى آخر يوم." },
            { en: "Need help? Email reg_support@mohe.edu.kw, or contact the Ministry's information centre through the Skiplino app on its website.", ar: "تحتاج مساعدة؟ راسل reg_support@mohe.edu.kw، أو تواصل مع مركز نظم المعلومات عبر تطبيق Skiplino من موقع الوزارة." }
          ],
          links: [
            { labelEn: "Registration portal", labelAr: "بوابة التسجيل", url: "https://reg2.mohe.edu.kw/Account/Login" }
          ]
        }
      ]
    }
  ],

  // IELTS band -> Kuwait University's English aptitude test score (%), official table (english-ielts.pdf)
  ieltsTable: [
    [0, 0], [1, 10], [1.5, 15], [2, 20], [2.5, 23], [3, 28], [3.5, 35], [4, 43], [4.5, 50],
    [5, 60], [5.5, 66], [6, 73], [6.5, 81], [7, 89], [7.5, 96], [8, 100], [8.5, 100], [9, 100]
  ],
  ieltsTitleEn: "IELTS to Qudrat English",
  ieltsTitleAr: "تحويل الآيلتس إلى درجة القدرات في الإنجليزي",
  ieltsIntroEn: "Pick your overall IELTS score to see the Qudrat English score it counts as. Then add your other scores to see your equivalent average for a scholarship.",
  ieltsIntroAr: "اختر درجتك الكلية في الآيلتس لترى ما تعادله في اختبار القدرات للغة الإنجليزية، ثم أضف درجاتك الأخرى لترى معدلك المكافئ للبعثة.",
  ieltsNoteEn: "Conversion table: Kuwait University's official table for its English aptitude test. The Ministry says it converts IELTS or TOEFL into an English test score for the equivalent average, but it has not published its own table, so we assume it uses this one. {{unconfirmed}} We could not find an official TOEFL table.",
  ieltsNoteAr: "جدول التحويل: الجدول الرسمي لجامعة الكويت لاختبار القدرات في الإنجليزي. تذكر الوزارة أنها تعادل درجة الآيلتس أو التوفل باختبار الإنجليزي ضمن المعدل المكافئ، لكنها لم تنشر جدولها الخاص، لذا نفترض أنها تعتمد هذا الجدول. {{unconfirmed}} ولم نجد جدولاً رسمياً للتوفل.",

  // What happens after registration closes
  afterTitleEn: "In July and after: what happens next",
  afterTitleAr: "في يوليو وما بعده: ماذا يحدث بعد ذلك",
  after: [
    { en: "Results come out after registration closes. In 2026 they were announced on 11 July, with 2,704 students accepted.", ar: "تظهر النتائج بعد إغلاق التسجيل. في 2026 أُعلنت يوم 11 يوليو، وقُبل 2,704 طلاب." },
    { en: "Within 60 days of the results, take your original high school certificate to the Ministry to be matched, or the scholarship is cancelled.", ar: "خلال 60 يوماً من إعلان النتائج راجع الوزارة لمطابقة شهادة الثانوية الأصلية، وإلا تُلغى البعثة." },
    { en: "Your guardian approves the financial and academic pledge and your medical form in the Sahel app. No visit is needed for these.", ar: "يصادق ولي أمرك على التعهد المالي والأكاديمي ونموذج الفحص الطبي عبر تطبيق سهل، دون الحاجة لمراجعة الوزارة." },
    { en: "You then have one full calendar year from your acceptance to reach the IELTS or TOEFL score your university asks for, before you travel.", ar: "بعدها لديك عام ميلادي كامل من تاريخ قبولك لتحقيق درجة الآيلتس أو التوفل التي تطلبها جامعتك قبل السفر." },
    { en: "Not accepted? You still have options, including the merit programme, which stayed open until 24 February 2027 {{unconfirmed}} for students with an offer from a merit-list university.", ar: "لم تُقبل؟ ما زالت أمامك خيارات، منها برنامج التميز الذي بقي مفتوحاً حتى 24 فبراير 2027 {{unconfirmed}} لمن لديه قبول من جامعة في قائمة التميز." }
  ],
  afterLinks: [
    { labelEn: "If I am not accepted", labelAr: "إذا لم أُقبل", url: "clarifications.html#not-accepted" },
    { labelEn: "Everything after acceptance", labelAr: "كل ما بعد القبول", url: "suggestions.html#scholarship-steps" }
  ],

  sources: [
    { label: "Ministry of Higher Education: Plan 2026/2027 conditions", url: "https://www.mohe.edu.kw/site/ar/eServices/ServiceDetails/1?PageID=3" },
    { label: "Ministry of Higher Education: Plan 2026/2027 registration guide, pages 35-39 (PDF, Arabic)", url: "https://www.mohe.edu.kw/site/assets/images/Uploads/202661485248.pdf" },
    { label: "Kuwait University: IELTS to English aptitude test table (PDF)", url: "https://www.ku.edu.kw/sites/default/files/2025-06/english-ielts.pdf" },
    { label: "Kuwait University, Center for Evaluation & Measurement: FAQ", url: "https://cem.ku.edu.kw/faqs" },
    { label: "Al-Seyassah, 4 December 2025: the Ministry's equivalent-average weights (Arabic, news report)", url: "https://alseyassah.com/article/454152/" }
  ]
};

if (typeof window !== 'undefined') {
  window.JUNE_GUIDE = JUNE_GUIDE;
}

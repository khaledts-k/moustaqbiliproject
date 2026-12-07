/**
 * moustaqbili | مستقبلي
 * The "What do you want to see?" list on the Tailor page (tailor.html).
 *
 * Each feature opens into its sub-features. A student picks the sub-features they want;
 * the picks are kept in this browser (localStorage "moustaqbili_tailor") and the home page
 * shows them as shortcuts (renderMyPicks in app.js).
 *
 * ONLY the picked parts show up on the site (require-tailor.js does the hiding):
 *   - a page appears (menus, footer, side panel) only if at least one pick points to it;
 *     a page nobody picked shows "This isn't on your site yet" with an "Add it" button
 *   - url "page.html#section": that section (and links to it) shows only if it is picked
 *   - ids: [...]: more sections on the same page that this pick controls
 *   - in the HTML, data-tailor="id1 id2" on an element shows it only if one of those is picked
 * Pages no pick points to (About, Why no results?) are always there.
 *
 * needs: [...]: other sub-features this one cannot work without (for example the home-page
 * filters send you to the programme list). Picking it on the Tailor page picks those too;
 * unpicking it unpicks them again (unless the student picked them on purpose), and
 * unpicking a needed one unpicks everything that needs it. Old saved picks get them as well.
 *
 * To add a sub-feature: give it a new id (never reuse or rename an old one: saved picks
 * use it), a title and a short line in both languages, and the page (and #section) it opens.
 * To add a whole feature: copy one block below and change it.
 */
window.TAILOR_FEATURES = [
  {
    id: "qudrat",
    titleEn: "Qudrat", titleAr: "القدرات",
    descEn: "Kuwait University's aptitude tests.", descAr: "اختبارات القدرات في جامعة الكويت.",
    subs: [
      { id: "q-calc", url: "qudrat.html#equivalent", titleEn: "Calculators", titleAr: "الحاسبات", descEn: "Work out your equivalent score for each college.", descAr: "احسب نسبتك المكافئة لكل كلية." },
      { id: "q-dates", url: "qudrat.html#current-cycle", titleEn: "Test dates", titleAr: "مواعيد الاختبار", descEn: "When the next tests and registration are.", descAr: "مواعيد الاختبارات والتسجيل القادمة." },
      { id: "q-rules", url: "qudrat.html#rules", titleEn: "Guidelines", titleAr: "الإرشادات", descEn: "Test-day rules and what to bring.", descAr: "قواعد يوم الاختبار وما تحضره معك." },
      { id: "q-register", url: "qudrat.html#register", titleEn: "How to register", titleAr: "طريقة التسجيل", descEn: "A checklist from sign-up to test day.", descAr: "قائمة خطوات من التسجيل إلى يوم الاختبار." },
      { id: "q-req", url: "qudrat.html#requirements", titleEn: "Requirements", titleAr: "الشروط", descEn: "Who can sit the tests.", descAr: "من يحق له دخول الاختبارات." },
      { id: "q-subjects", url: "qudrat.html#subjects", titleEn: "Subjects tested", titleAr: "مواد الاختبار", descEn: "English, maths and Arabic: what each covers.", descAr: "الإنجليزي والرياضيات والعربي: ماذا يشمل كل منها." },
      { id: "q-help", url: "qudrat.html#help", titleEn: "Help and contacts", titleAr: "المساعدة والتواصل", descEn: "Who to ask about Qudrat.", descAr: "بمن تتواصل بخصوص القدرات." }
    ]
  },
  {
    id: "scholarships",
    titleEn: "Scholarships", titleAr: "البعثات",
    descEn: "The Ministry of Higher Education's scholarship plan.", descAr: "خطة بعثات وزارة التعليم العالي.",
    subs: [
      { id: "s-find", url: "results.html", titleEn: "Find programmes", titleAr: "ابحث عن البرامج", descEn: "Every major and country in the plan.", descAr: "كل التخصصات والدول في الخطة." },
      { id: "s-filters", url: "index.html#home-filters", needs: ["s-find"], titleEn: "Filter by country and grade", titleAr: "تصفية حسب الدولة والنسبة", descEn: "Pick a country, % and major on the home page.", descAr: "اختر الدولة والنسبة والتخصص من الصفحة الرئيسية." },
      { id: "s-majors", url: "results.html#plan-majors-section", titleEn: "Majors in the plan", titleAr: "تخصصات الخطة", descEn: "The lowest % each major takes.", descAr: "أقل نسبة يقبلها كل تخصص." },
      { id: "s-score", url: "score.html", needs: ["s-find"], titleEn: "Check my score", titleAr: "افحص درجتي", descEn: "See which majors your grades reach.", descAr: "اعرف التخصصات التي تصلها درجاتك." },
      { id: "s-merit", url: "more-info.html#merit", titleEn: "Merit programme", titleAr: "برنامج التميز", descEn: "Top universities and their extra rules.", descAr: "أفضل الجامعات وشروطها الإضافية." }
    ]
  },
  {
    id: "apply",
    titleEn: "How to apply", titleAr: "طريقة التقديم",
    descEn: "Step-by-step help with your application.", descAr: "مساعدة خطوة بخطوة في طلبك.",
    subs: [
      { id: "a-steps", url: "suggestions.html#scholarship-steps", titleEn: "Step-by-step guide", titleAr: "دليل خطوة بخطوة", descEn: "Everything to do, in order.", descAr: "كل ما عليك فعله بالترتيب." },
      { id: "a-websites", url: "suggestions.html#apply-websites", titleEn: "Websites you will use", titleAr: "المواقع التي ستستخدمها", descEn: "Where each part of the application happens.", descAr: "أين يتم كل جزء من التقديم." },
      { id: "a-tests", url: "suggestions.html#apply-tests", titleEn: "Tests you need", titleAr: "الاختبارات المطلوبة", descEn: "English and other tests to book.", descAr: "اختبارات اللغة وغيرها التي تحجزها." },
      { id: "a-gov", url: "suggestions.html#apply-gov", titleEn: "Government paperwork", titleAr: "المعاملات الحكومية", descEn: "Papers and apps you will need.", descAr: "الأوراق والتطبيقات التي ستحتاجها." },
      { id: "a-june", url: "apply-june.html", titleEn: "Applying in June", titleAr: "التقديم في يونيو", descEn: "What happens when the plan opens.", descAr: "ماذا يحدث عند فتح الخطة." },
      { id: "a-timeline", url: "more-info.html#timeline", titleEn: "Your year, step by step", titleAr: "سنتك خطوة بخطوة", descEn: "The scholarship year from start to finish.", descAr: "سنة البعثة من بدايتها إلى نهايتها." }
    ]
  },
  {
    id: "kuwait",
    titleEn: "Study in Kuwait", titleAr: "الدراسة في الكويت",
    descEn: "Public and private universities at home.", descAr: "الجامعات الحكومية والخاصة في الكويت.",
    subs: [
      { id: "k-unis", url: "local-universities.html#local-unis-container", titleEn: "Universities in Kuwait", titleAr: "الجامعات في الكويت", descEn: "Every university and what it offers.", descAr: "كل جامعة وما تقدمه." },
      { id: "k-types", url: "local-universities.html#local-orientation", titleEn: "Public or private?", titleAr: "حكومية أم خاصة؟", descEn: "How the two kinds differ.", descAr: "الفرق بين النوعين." },
      { id: "k-links", url: "resources.html#kuwait", titleEn: "University websites", titleAr: "مواقع الجامعات", descEn: "Official links for each university.", descAr: "الروابط الرسمية لكل جامعة." }
    ]
  },
  {
    id: "money",
    titleEn: "Money, rules and visas", titleAr: "المال والقوانين والتأشيرات",
    descEn: "What the Ministry pays and the rules that come with it.", descAr: "ما تدفعه الوزارة والقوانين المرتبطة به.",
    subs: [
      { id: "m-money", url: "more-info.html#money", titleEn: "What the Ministry pays", titleAr: "ما تدفعه الوزارة", descEn: "Monthly allowance, tuition and tickets.", descAr: "المكافأة الشهرية والرسوم والتذاكر." },
      { id: "m-rules", url: "more-info.html#plan", titleEn: "Scholarship rules", titleAr: "قوانين البعثة", descEn: "The 2026/2027 plan rules.", descAr: "قوانين خطة 2026/2027." },
      { id: "m-english", url: "more-info.html#english", titleEn: "English tests", titleAr: "اختبارات اللغة الإنجليزية", descEn: "IELTS and TOEFL scores you need.", descAr: "درجات IELTS وTOEFL المطلوبة." },
      { id: "m-entry", url: "more-info.html#entry", titleEn: "Foundation year or direct entry", titleAr: "سنة تأسيسية أم قبول مباشر", descEn: "Which way into your degree.", descAr: "أي طريق يوصلك إلى شهادتك." },
      { id: "m-visa", url: "more-info.html#visa", titleEn: "Student visas", titleAr: "تأشيرات الطلاب", descEn: "Papers for each country.", descAr: "الأوراق المطلوبة لكل دولة." },
      { id: "m-certs", url: "more-info.html#certificates", titleEn: "Certificates and approval", titleAr: "الشهادات والاعتماد", descEn: "Checks that protect your degree.", descAr: "خطوات تحمي شهادتك." },
      { id: "m-after", url: "more-info.html#after", titleEn: "After you are accepted", titleAr: "بعد القبول", descEn: "Rules once you have a scholarship.", descAr: "القوانين بعد حصولك على البعثة." }
    ]
  },
  {
    id: "calculators",
    titleEn: "Calculators", titleAr: "الحاسبات",
    descEn: "Quick tools for your grades.", descAr: "أدوات سريعة لدرجاتك.",
    subs: [
      { id: "c-gpa", url: "index.html#home-gpa", titleEn: "GPA to percentage", titleAr: "تحويل المعدل إلى نسبة", descEn: "Turn an American GPA into a Kuwaiti %.", descAr: "حوّل المعدل الأمريكي إلى نسبة كويتية." },
      { id: "c-score", url: "score.html", needs: ["s-find"], titleEn: "Scholarship score", titleAr: "درجة البعثة", descEn: "Your score for each major.", descAr: "درجتك لكل تخصص." },
      { id: "c-qudrat", url: "qudrat.html#equivalent", titleEn: "Qudrat equivalent score", titleAr: "النسبة المكافئة للقدرات", descEn: "Kuwait University's admission formula.", descAr: "معادلة القبول في جامعة الكويت." }
    ]
  },
  {
    id: "help",
    titleEn: "Questions and help", titleAr: "الأسئلة والمساعدة",
    descEn: "Answers, contacts and useful links.", descAr: "إجابات وجهات تواصل وروابط مفيدة.",
    subs: [
      { id: "h-faq", url: "clarifications.html", titleEn: "Common questions", titleAr: "الأسئلة الشائعة", descEn: "Answers to what students ask most.", descAr: "إجابات أكثر ما يسأل عنه الطلاب." },
      { id: "h-contact", url: "contact.html", titleEn: "Contact the Ministry", titleAr: "تواصل مع الوزارة", descEn: "Phone numbers and offices.", descAr: "أرقام الهواتف والمكاتب." },
      { id: "h-ask", url: "ask.html", titleEn: "Ask us", titleAr: "اسألنا", descEn: "Send the team a question.", descAr: "أرسل سؤالك إلى الفريق." },
      { id: "h-links", url: "resources.html", ids: ["ministry", "qudrat", "kuwait", "nbaq", "abroad", "apps"], titleEn: "Useful links", titleAr: "روابط مفيدة", descEn: "Official websites in one place.", descAr: "المواقع الرسمية في مكان واحد." },
      { id: "h-guide", url: "navigate.html", titleEn: "How this site works", titleAr: "كيف يعمل هذا الموقع", descEn: "A short guide to Moustaqbili.", descAr: "دليل قصير لموقع مستقبلي." }
    ]
  }
];

/**
 * moustaqbili | مستقبلي
 * Kuwait University Academic Aptitude Tests (اختبارات القدرات الأكاديمية / Qudrat)
 * Current cycle: First Opportunity, academic year 2026/2027.
 *
 * Collected 2026-10-11 from Kuwait University's official pages and PDFs
 * (ku.edu.kw, cem.ku.edu.kw). Re-checked 2026-11-17 (no Second Opportunity
 * announcement yet). See `sources` below. Update this file when KU
 * announces the next cycle (expected in January for the Second Opportunity).
 */

const KUWAIT_QUDRAT = {
  lastVerified: "2026-11-17",

  currentCycle: {
    nameEn: "Academic Aptitude Tests - First Opportunity 2026/2027",
    nameAr: "اختبارات القدرات الأكاديمية - الفرصة الأولى 2026/2027",
    termEn: "Also called the Unified National Test. For grade 12 students and high school graduates applying to Kuwait University, Abdullah Al-Salem University, and medicine or engineering scholarships.",
    termAr: "ويُسمى أيضاً الاختبار الوطني الموحد. لطلبة الصف الثاني عشر وخريجي الثانوية المتقدمين لجامعة الكويت وجامعة عبد الله السالم وبعثات الطب والهندسة.",

    // Overall window (first opening phase -> last registration deadline)
    registration: { start: "2026-10-06", end: "2026-11-25" },
    tests: { start: "2026-11-07", end: "2026-12-05" },
    results: null,
    resultsNoteEn: "About 2 weeks after each test, in the Sahel app (KU's results page, cemapp.ku.edu.kw/results, now asks you to sign in)",
    resultsNoteAr: "خلال أسبوعين تقريباً من كل اختبار، في تطبيق سهل (صفحة النتائج في الجامعة cemapp.ku.edu.kw/results تطلب الآن تسجيل الدخول)",

    // Each test date has its own registration deadline
    sessions: [
      { test: "2026-11-07", regClose: "2026-10-26" },
      { test: "2026-11-21", regClose: "2026-11-11" },
      { test: "2026-12-05", regClose: "2026-11-25" }
    ],

    openingPhases: [
      { date: "2026-10-06", whoEn: "Kuwaiti students registering for the first time (from 10:00 am)", whoAr: "الطلبة الكويتيون الذين يسجلون لأول مرة (من الساعة 10 صباحاً)" },
      { date: "2026-10-08", whoEn: "All Kuwaiti students (from 9:00 am)", whoAr: "جميع الطلبة الكويتيين (من الساعة 9 صباحاً)" },
      { date: "2026-10-12", whoEn: "All categories, including non-Kuwaitis (from 9:00 am)", whoAr: "جميع الفئات بما فيهم غير الكويتيين (من الساعة 9 صباحاً)" }
    ],

    registerUrl: "https://portal.ku.edu.kw/placement",

    // "The basics" cards on the Qudrat page: a short answer on the front; behind it one main fact
    // and a link to the official document it comes from (`source`, a key of OFFICIAL in app.js).
    // The "last day to register" card is built from `sessions` in app.js.
    basics: [
      {
        id: "cost",
        questionEn: "How much does it cost?", questionAr: "كم الرسوم؟",
        answerEn: "10 KWD", answerAr: "10 د.ك",
        subEn: "per test, paid by K-Net", subAr: "لكل اختبار، تُدفع عبر كي-نت",
        factEn: "Not refundable: you cannot cancel after paying.",
        factAr: "غير مستردة، ولا يمكن الإلغاء بعد الدفع.", source: "ku_guide"
      },
      {
        id: "who",
        questionEn: "Who can register?", questionAr: "من يمكنه التسجيل؟",
        answerEn: "Grade 12", answerAr: "الصف الثاني عشر",
        subEn: "and high-school graduates", subAr: "وخريجو الثانوية العامة",
        factEn: "Current Kuwait University students cannot register (except the French test for a French major).",
        factAr: "لا يحق لطلبة جامعة الكويت الحاليين التسجيل (باستثناء اختبار الفرنسية لتخصص الفرنسية).", source: "ku_faq"
      },
      {
        id: "need",
        questionEn: "What do I need?", questionAr: "ماذا أحتاج؟",
        answerEn: "Civil ID", answerAr: "البطاقة المدنية",
        subEn: "and a K-Net bank card", subAr: "وبطاقة بنكية تعمل بكي-نت",
        factEn: "Your username is your Civil ID number, and your first password is its last 5 digits.",
        factAr: "اسم المستخدم هو رقمك المدني، وكلمة المرور الأولى هي آخر 5 أرقام منه.", source: "ku_portal"
      }
    ],

    // How to register, grouped by when you do each step. Ticks are saved on the device (app.js).
    registerPhases: [
      {
        id: "before", titleEn: "Before you start", titleAr: "قبل أن تبدأ",
        steps: [
          { id: "q-date", textEn: "Pick your test date and note its registration deadline", textAr: "اختر موعد الاختبار ودوّن آخر موعد للتسجيل فيه",
            hintEn: "Registration for each date closes about 10 days before it. There is no late registration.", hintAr: "يُغلق التسجيل لكل موعد قبل الاختبار بنحو 10 أيام، ولا يوجد تسجيل متأخر." }
        ]
      },
      {
        id: "portal", titleEn: "On the registration website", titleAr: "على موقع التسجيل",
        steps: [
          { id: "q-login", textEn: "Log in at portal.ku.edu.kw/placement", textAr: "سجّل الدخول إلى portal.ku.edu.kw/placement",
            hintEn: "Username: your Civil ID number. Password: its last 5 digits. First time? Use \"Create New User\".", hintAr: "اسم المستخدم: رقمك المدني. كلمة المرور: آخر 5 أرقام منه. أول مرة؟ اختر \"إنشاء مستخدم جديد\"." },
          { id: "q-details", textEn: "Check your phone, email, education system and school", textAr: "تأكد من رقم الهاتف والبريد الإلكتروني والنظام التعليمي والمدرسة" },
          { id: "q-choose", textEn: "Choose your test(s), the Math language and a test date", textAr: "اختر الاختبار/الاختبارات ولغة الرياضيات وموعد الاختبار",
            hintEn: "Math can be taken in Arabic or English.", hintAr: "يمكن أداء اختبار الرياضيات بالعربية أو الإنجليزية." },
          { id: "q-pay", textEn: "Pay 10 KWD per test by K-Net", textAr: "ادفع 10 دنانير لكل اختبار عن طريق كي-نت",
            hintEn: "Not refundable. You cannot cancel after paying.", hintAr: "غير مستردة، ولا يمكن الإلغاء بعد الدفع." }
        ]
      },
      {
        id: "after", titleEn: "After you pay", titleAr: "بعد الدفع",
        steps: [
          { id: "q-ticket", textEn: "Print your admission ticket", textAr: "اطبع بطاقة الدخول",
            hintEn: "It shows the date, time, building and room. The place cannot be changed.", hintAr: "تتضمن التاريخ والوقت والمبنى والقاعة، ولا يمكن تغيير المكان." }
        ]
      },
      {
        id: "day", titleEn: "On test day", titleAr: "يوم الاختبار",
        steps: [
          { id: "q-id", textEn: "Bring an official photo ID", textAr: "أحضر إثبات شخصية رسمياً بصورة",
            hintEn: "Civil ID, passport, driving licence or Kuwait Mobile ID.", hintAr: "البطاقة المدنية أو الجواز أو رخصة القيادة أو تطبيق هويتي." },
          { id: "q-ontime", textEn: "Arrive on time", textAr: "احضر في الموعد",
            hintEn: "Come one hour before the test starts. If you are absent or late, the test cannot be moved to another date.", hintAr: "احضر قبل بدء الاختبار بساعة. لا يمكن تعويض الغياب أو التأخر بموعد آخر." }
        ]
      }
    ]
  },

  subjectsIntroEn: "Scores count toward the equivalent percentage only for colleges that list them.",
  subjectsIntroAr: "تُحتسب الدرجات في المعدل المكافئ للكليات التي تشترطها فقط.",

  // Each test is a card: name and pass mark on the front, the colleges that ask for it behind.
  subjects: [
    { code: "eng", nameEn: "English", nameAr: "اللغة الإنجليزية", passEn: "60% to pass", passAr: "النجاح 60%",
      collegesEn: ["Medicine", "Dentistry", "Pharmacy", "Public Health", "Allied Health", "Engineering & Petroleum", "Architecture", "Life Sciences", "Business", "Education", "Arts (English dept)"],
      collegesAr: ["الطب", "طب الأسنان", "الصيدلة", "الصحة العامة", "العلوم الطبية المساعدة", "الهندسة والبترول", "العمارة", "علوم الحياة", "العلوم الإدارية", "التربية", "الآداب (قسم اللغة الإنجليزية)"] },
    { code: "math", nameEn: "Mathematics", nameAr: "الرياضيات", passEn: "50% to pass", passAr: "النجاح 50%",
      collegesEn: ["Medicine", "Dentistry", "Pharmacy", "Public Health", "Allied Health", "Engineering & Petroleum", "Architecture", "Life Sciences", "Business", "Education (Science)"],
      collegesAr: ["الطب", "طب الأسنان", "الصيدلة", "الصحة العامة", "العلوم الطبية المساعدة", "الهندسة والبترول", "العمارة", "علوم الحياة", "العلوم الإدارية", "التربية (علمي)"],
      noteEn: "Taken in Arabic or English.", noteAr: "باللغة العربية أو الإنجليزية." },
    { code: "arb", nameEn: "Arabic", nameAr: "اللغة العربية", passEn: "50% to pass", passAr: "النجاح 50%",
      collegesEn: ["Arts", "Sharia & Islamic Studies", "Social Sciences", "Education"],
      collegesAr: ["الآداب", "الشريعة والدراسات الإسلامية", "العلوم الاجتماعية", "التربية"] },
    { code: "fr", nameEn: "French", nameAr: "اللغة الفرنسية", passEn: "50% to pass", passAr: "النجاح 50%",
      collegesEn: ["French department (College of Arts)"],
      collegesAr: ["قسم اللغة الفرنسية (كلية الآداب)"],
      noteEn: "Offered twice a year.", noteAr: "يُطرح مرتين في السنة." },
    { code: "chem", nameEn: "Chemistry", nameAr: "الكيمياء", passEn: "Placement only", passAr: "تحديد مستوى فقط",
      collegesEn: ["Allied Health", "Engineering & Petroleum", "Science", "Education (Science)"],
      collegesAr: ["العلوم الطبية المساعدة", "الهندسة والبترول", "العلوم", "التربية (علمي)"],
      noteEn: "For students already admitted. Not counted in the equivalent %.", noteAr: "للمقبولين فقط، ولا يدخل في المعدل المكافئ." }
  ],

  // Official "Required Academic Aptitude Tests for KU Colleges 2026/2027" (weights sum to 1)
  formulaNoteEn: "Weights from Kuwait University's 2026/2027 college requirements. Meeting the minimum does not guarantee admission: seats are filled by rank.",
  formulaNoteAr: "الأوزان من متطلبات كليات جامعة الكويت للعام 2026/2027. تحقيق الحد الأدنى لا يضمن القبول، إذ يتم القبول حسب الترتيب التنافسي.",
  formulas: [
    { collegeEn: "Medicine", collegeAr: "الطب", tagEn: "not abroad scholarship", tagAr: "ليس لبعثات الخارج", weights: { hs: 0.75, eng: 0.15, math: 0.10 }, conditionEn: "High school 85% or more", conditionAr: "الثانوية 85% فأكثر" },
    { collegeEn: "Dentistry", collegeAr: "طب الأسنان", weights: { hs: 0.75, eng: 0.15, math: 0.10 }, conditionEn: "High school 85% or more", conditionAr: "الثانوية 85% فأكثر" },
    { collegeEn: "Pharmacy", collegeAr: "الصيدلة", weights: { hs: 0.70, eng: 0.15, math: 0.15 }, conditionEn: "High school 80% or more", conditionAr: "الثانوية 80% فأكثر" },
    { collegeEn: "Public Health", collegeAr: "الصحة العامة", weights: { hs: 0.70, eng: 0.15, math: 0.15 }, conditionEn: "High school 80% or more", conditionAr: "الثانوية 80% فأكثر" },
    { collegeEn: "Allied Health Sciences", collegeAr: "العلوم الطبية المساعدة", weights: { hs: 0.70, eng: 0.20, math: 0.10 }, conditionEn: "High school 80% or more; Chemistry placement test", conditionAr: "الثانوية 80% فأكثر؛ واختبار تحديد مستوى الكيمياء" },
    { collegeEn: "Engineering & Petroleum", collegeAr: "الهندسة والبترول", weights: { hs: 0.65, eng: 0.15, math: 0.20 }, conditionEn: "High school 80% or more; Chemistry placement test", conditionAr: "الثانوية 80% فأكثر؛ واختبار تحديد مستوى الكيمياء" },
    { collegeEn: "Architecture", collegeAr: "العمارة", weights: { hs: 0.70, eng: 0.15, math: 0.15 } },
    { collegeEn: "Life Sciences", collegeAr: "علوم الحياة", weights: { hs: 0.70, eng: 0.15, math: 0.15 }, conditionEn: "Interview after admission", conditionAr: "مقابلة بعد القبول" },
    { collegeEn: "Business Administration", collegeAr: "العلوم الإدارية", weights: { hs: 0.70, eng: 0.15, math: 0.15 }, conditionEn: "English test 40% or more", conditionAr: "اختبار الإنجليزي 40% فأكثر" },
    { collegeEn: "Education (Science)", collegeAr: "التربية (علمي)", weights: { hs: 0.80, eng: 0.075, math: 0.075, arb: 0.05 }, conditionEn: "Chemistry placement test; interview", conditionAr: "اختبار تحديد مستوى الكيمياء؛ ومقابلة" },
    { collegeEn: "Education (Arts)", collegeAr: "التربية (أدبي)", weights: { hs: 0.80, eng: 0.10, arb: 0.10 }, conditionEn: "Interview", conditionAr: "مقابلة" },
    { collegeEn: "Arts", collegeAr: "الآداب", weights: { hs: 0.85, arb: 0.15 }, conditionEn: "French department also needs the French test (50%+)", conditionAr: "قسم الفرنسية يتطلب اختبار الفرنسية (50% فأكثر)" },
    { collegeEn: "Arts - English Department", collegeAr: "الآداب - قسم اللغة الإنجليزية", weights: { hs: 0.85, eng: 0.15 } },
    { collegeEn: "Sharia & Islamic Studies", collegeAr: "الشريعة والدراسات الإسلامية", weights: { hs: 0.85, arb: 0.15 } },
    { collegeEn: "Social Sciences", collegeAr: "العلوم الاجتماعية", weights: { hs: 0.90, arb: 0.10 }, conditionEn: "Interview for the Social Service major", conditionAr: "مقابلة لتخصص الخدمة الاجتماعية" }
  ],

  // Ministry of Higher Education scholarships abroad, in the same calculator (checked 2026-11-29).
  // Saudi Arabia: Plan 2026/2027 registration guide, page 37 ("شروط حملة الثانوية السعودية", item 2).
  // Saudi Qudrat and Tahsili are Saudi Arabia's own tests, not Kuwait University's Qudrat.
  // Medicine, dentistry, veterinary medicine, pharmacy and engineering: the Ministry ranks by an equivalent
  // average (guide page 35, item 9; plan conditions page, item 11). Its own documents give no weights; the
  // weights below are the Ministry's announcement as reported by Al-Seyassah on 4 December 2025, so they
  // carry a "Not confirmed" label until an official Ministry page or post confirms them.
  // Each scholarship has its own note (shown under the result), with any status label.
  scholarshipTests: [
    { code: "sgat", nameEn: "Saudi Qudrat (GAT)", nameAr: "القدرات (السعودية)" },
    { code: "stah", nameEn: "Saudi Tahsili", nameAr: "التحصيلي (السعودية)" }
  ],
  scholarshipFormulas: [
    { collegeEn: "Medicine, dentistry & veterinary medicine (scholarship)", collegeAr: "الطب البشري وطب الأسنان والطب البيطري (بعثة)", weights: { hs: 0.90, eng: 0.05, math: 0.05 },
      checked: "2026-11-29", source: "seyassah", sourceQuote: "90% وزن شهادة الثانوية العامة",
      changeEn: "Al-Seyassah calls these new criteria for 2026/2027, with more weight on the high school certificate for the medical majors. Kuwait University's own College of Medicine still counts 75% high school, 15% English and 10% Math.",
      changeAr: "تصفها جريدة السياسة بأنها معايير جديدة لعام 2026/2027 تعطي وزناً أكبر لشهادة الثانوية في التخصصات الطبية. أما كلية الطب في جامعة الكويت فما زالت تحتسب 75% للثانوية و15% للإنجليزي و10% للرياضيات.",
      conditionEn: "Kuwait University's Qudrat English and Math tests (the Ministry also converts IELTS or TOEFL into an English test score)", conditionAr: "اختبارا القدرات في الإنجليزي والرياضيات بجامعة الكويت (وتعادل الوزارة أيضاً درجة الآيلتس أو التوفل باختبار الإنجليزي)",
      noteEn: "Weights from the Ministry's announcement for Plan 2026/2027, as reported by Al-Seyassah (4 December 2025). The Ministry's own documents do not show them yet, so check before you rely on them: reg_support@mohe.edu.kw. {{unconfirmed}}",
      noteAr: "الأوزان من إعلان الوزارة لخطة 2026/2027 كما نشرته جريدة السياسة (4 ديسمبر 2025). لا تظهر بعد في وثائق الوزارة نفسها، فتحقق منها قبل الاعتماد عليها: reg_support@mohe.edu.kw. {{unconfirmed}}" },
    { collegeEn: "Pharmacy (scholarship)", collegeAr: "الصيدلة (بعثة)", weights: { hs: 0.70, eng: 0.15, math: 0.15 },
      checked: "2026-11-29", source: "seyassah", sourceQuote: "وزن الثانوية العامة يبلغ 70%",
      conditionEn: "Kuwait University's Qudrat English and Math tests (the Ministry also converts IELTS or TOEFL into an English test score)", conditionAr: "اختبارا القدرات في الإنجليزي والرياضيات بجامعة الكويت (وتعادل الوزارة أيضاً درجة الآيلتس أو التوفل باختبار الإنجليزي)",
      noteEn: "Weights from the Ministry's announcement for Plan 2026/2027, as reported by Al-Seyassah (4 December 2025). The Ministry's own documents do not show them yet, so check before you rely on them: reg_support@mohe.edu.kw. {{unconfirmed}}",
      noteAr: "الأوزان من إعلان الوزارة لخطة 2026/2027 كما نشرته جريدة السياسة (4 ديسمبر 2025). لا تظهر بعد في وثائق الوزارة نفسها، فتحقق منها قبل الاعتماد عليها: reg_support@mohe.edu.kw. {{unconfirmed}}" },
    { collegeEn: "Engineering, all branches (scholarship)", collegeAr: "الهندسة بجميع تخصصاتها (بعثة)", weights: { hs: 0.65, eng: 0.15, math: 0.20 },
      checked: "2026-11-29", source: "seyassah", sourceQuote: "65% وزن شهادة الثانوية العامة",
      conditionEn: "Kuwait University's Qudrat English and Math tests (the Ministry also converts IELTS or TOEFL into an English test score)", conditionAr: "اختبارا القدرات في الإنجليزي والرياضيات بجامعة الكويت (وتعادل الوزارة أيضاً درجة الآيلتس أو التوفل باختبار الإنجليزي)",
      noteEn: "Weights from the Ministry's announcement for Plan 2026/2027, as reported by Al-Seyassah (4 December 2025). The Ministry's own documents do not show them yet, so check before you rely on them: reg_support@mohe.edu.kw. {{unconfirmed}}",
      noteAr: "الأوزان من إعلان الوزارة لخطة 2026/2027 كما نشرته جريدة السياسة (4 ديسمبر 2025). لا تظهر بعد في وثائق الوزارة نفسها، فتحقق منها قبل الاعتماد عليها: reg_support@mohe.edu.kw. {{unconfirmed}}" },
    { collegeEn: "Saudi Arabia: science stream", collegeAr: "السعودية: القسم العلمي", weights: { hs: 0.30, sgat: 0.30, stah: 0.40 },
      source: "mohe_guide", sourcePage: 3, sourcePageLabel: 37, sourceLook: "النسبة الموزونة", checked: "2026-11-29",
      conditionEn: "A Saudi high school certificate, and the Qudrat and Tahsili tests of Saudi Arabia's National Center for Assessment", conditionAr: "شهادة الثانوية السعودية، واختبارا القدرات والتحصيلي من المركز الوطني للقياس في السعودية",
      noteEn: "Weights from the Ministry's Plan 2026/2027 registration guide (page 37), for students with a Saudi high school certificate who want to study in Saudi Arabia.",
      noteAr: "الأوزان من إرشادات التسجيل في خطة البعثات 2026/2027 لدى الوزارة (صفحة 37)، لحملة الثانوية السعودية الراغبين بالدراسة في السعودية." },
    { collegeEn: "Saudi Arabia: arts stream", collegeAr: "السعودية: القسم الأدبي", weights: { hs: 0.60, sgat: 0.40 },
      source: "mohe_guide", sourcePage: 3, sourcePageLabel: 37, sourceLook: "النسبة الموزونة", checked: "2026-11-29",
      conditionEn: "A Saudi high school certificate, and the Qudrat test of Saudi Arabia's National Center for Assessment", conditionAr: "شهادة الثانوية السعودية، واختبار القدرات من المركز الوطني للقياس في السعودية",
      noteEn: "Weights from the Ministry's Plan 2026/2027 registration guide (page 37), for students with a Saudi high school certificate who want to study in Saudi Arabia.",
      noteAr: "الأوزان من إرشادات التسجيل في خطة البعثات 2026/2027 لدى الوزارة (صفحة 37)، لحملة الثانوية السعودية الراغبين بالدراسة في السعودية." }
  ],

  // "Good to know" cards: a short answer on the front, details behind it
  goodToKnow: [
    { id: "prep", questionEn: "Are there prep courses?", questionAr: "هل توجد دورات تقوية؟",
      answerEn: "Yes, optional", answerAr: "نعم، اختيارية", subEn: "Last Math round: 19 November, 50 KWD", subAr: "آخر دورة رياضيات: 19 نوفمبر، 50 د.ك",
      factEn: "Math (15 hours, in Arabic or English): the last round is 19-23 November 2026, 5:00 - 9:00 pm (the last day ends at 8:00 pm). The fee is not refundable. Register by WhatsApp on 24983724.",
      factAr: "الرياضيات (15 ساعة بالعربية أو الإنجليزية): آخر دورة من 19 إلى 23 نوفمبر 2026، من 5:00 إلى 9:00 مساءً (وينتهي اليوم الأخير الساعة 8:00 مساءً). الرسوم غير مستردة، والتسجيل عبر واتساب على 24983724.", source: "ku_prep",
      // Other known prep courses (each website checked 17 November 2026). Not ranked or endorsed;
      // dates and prices are not listed because they change and were not confirmed.
      coursesNoteEn: "Other places students use. Not ranked or endorsed, and not checked by Kuwait University: confirm dates and prices with them.",
      coursesNoteAr: "أماكن أخرى يستخدمها الطلبة. ليست مرتبة ولا نوصي بها، ولم تتحقق منها جامعة الكويت: تأكد من المواعيد والأسعار معهم.",
      courses: [
        { nameEn: "Kuwait University Centre for Community Service and Continuing Education", nameAr: "مركز خدمة المجتمع والتعليم المستمر - جامعة الكويت",
          descEn: "Kuwait University's own centre. Its Graduate Preparation Section ran Qudrat and national test courses in Math (Arabic or English) and English in summer 2026, at Sabah Al-Salem University City.",
          descAr: "مركز تابع لجامعة الكويت. نظّم قسم تهيئة الخريجين فيه دورات للقدرات والاختبار الوطني في الرياضيات (بالعربية أو الإنجليزية) واللغة الإنجليزية في صيف 2026 بمدينة صباح السالم الجامعية.",
          url: "https://dcsce.ku.edu.kw/ar" },
        { nameEn: "Wazzan Math Learning Lab", nameAr: "مختبر وزان لتعلم الرياضيات",
          descEn: "A math centre with prep for the KU aptitude and national Math tests: an intensive 5-day course, then reviews.",
          descAr: "مركز رياضيات يجهّز لاختبار القدرات والاختبار الوطني في الرياضيات: دورة مكثفة لخمسة أيام ثم مراجعات.",
          url: "https://courses.wazzanmath.com/" },
        { nameEn: "Smart Mind Educational Group", nameAr: "مجموعة سمارت مايند التعليمية",
          descEn: "A private institute with Qudrat courses in English, Math (in English or Arabic) and Chemistry.",
          descAr: "معهد خاص يقدّم دورات القدرات في اللغة الإنجليزية والرياضيات (بالإنجليزية أو العربية) والكيمياء.",
          url: "https://smartmindkw.com/" },
        { nameEn: "Smart Study Campus (online)", nameAr: "سمارت ستادي كامبس (عبر الإنترنت)",
          descEn: "An online Math revision course for the Kuwait aptitude test.",
          descAr: "دورة مراجعة رياضيات عبر الإنترنت لاختبار القدرات في الكويت.",
          url: "https://smartstudycampus.com/products/kuwait-aptitude-test-revision-1-2-bundle-math" },
        { nameEn: "Forsa course listing", nameAr: "دورة على منصة فرصة",
          descEn: "A listed prep course for the KU aptitude Math test, in English and Arabic.",
          descAr: "دورة تحضيرية مدرجة لاختبار القدرات في الرياضيات، بالإنجليزية والعربية.",
          url: "https://www.for9a.com/en/courses/kuwait-university-academic-aptitude-test-mathematics-preparation-course" }
      ] },
    { id: "ielts", questionEn: "Can IELTS replace the English test?", questionAr: "هل يغني IELTS عن اختبار الإنجليزي؟",
      answerEn: "Yes", answerAr: "نعم", subEn: "KU converts your IELTS score", subAr: "تعادل الجامعة درجة IELTS",
      factEn: "IELTS 6.5 = 81%, 7.0 = 89%, 8.0 or more = 100%.",
      factAr: "IELTS 6.5 = 81%، و7.0 = 89%، و8.0 فأكثر = 100%.", source: "ku_ielts" },
    { id: "appeal", questionEn: "How long to appeal a score?", questionAr: "ما مدة التظلم على الدرجة؟",
      answerEn: "1 week", answerAr: "أسبوع واحد", subEn: "after results are published", subAr: "بعد إعلان النتائج",
      factEn: "Appeals on a score are accepted for one week after results are published.",
      factAr: "تُقبل التظلمات على الدرجة خلال أسبوع من إعلان النتائج.", source: "ku_faq" },
    { id: "no-test", questionEn: "Which colleges need no Qudrat?", questionAr: "ما الكليات التي لا تشترط القدرات؟",
      answerEn: "Law", answerAr: "الحقوق", subEn: "Science uses it for placement only", subAr: "العلوم تستخدمها لتحديد المستوى فقط",
      factEn: "The College of Law needs no aptitude test; the College of Science uses the tests for placement only.",
      factAr: "لا تشترط كلية الحقوق اختبارات القدرات، وتستخدمها كلية العلوم لتحديد المستوى فقط.", source: "ku_colleges" }
  ],
  // Always shown under the cards: it can cost a student their score
  warningEn: "Cheating cancels the score.",
  warningAr: "الغش يؤدي إلى إلغاء الدرجة.",

  nextCycleEn: "The Second Opportunity has not been announced yet. Last year it ran from late January to May (the April test was moved to 23 May), with registration opening in early January.",
  nextCycleAr: "لم يُعلن بعد عن الفرصة الثانية. في العام الماضي أُقيمت من أواخر يناير حتى مايو (أُجّل اختبار أبريل إلى 23 مايو)، وبدأ التسجيل في أوائل يناير.",

  contact: {
    phones: ["24983166", "24985178"],
    email: "cem.meas@ku.edu.kw",
    hoursEn: "Sunday - Thursday, 8:00 am - 1:00 pm",
    hoursAr: "الأحد - الخميس، 8:00 صباحاً - 1:00 ظهراً",
    helpUrl: "https://cemapp.ku.edu.kw/helpme",
    instagram: "https://www.instagram.com/cemvpaa/"
  },

  sources: [
    { label: "Kuwait University news: Qudrat registration dates for grade 12 (Arabic)", url: "https://www.ku.edu.kw/ar/media-center/news/jamt-alkwyt-tln-mwayd-altsjyl-lakhtbar-alqdrat-alakadymyt-ltlbt-alsf-althany-shr", date: "2026-09-29" },
    { label: "Center for Evaluation & Measurement: First Opportunity test dates", url: "https://cem.ku.edu.kw/ar/at", date: "2026-09-29" },
    { label: "Center for Evaluation & Measurement: test dates and which registrations are still open", url: "https://cemapp.ku.edu.kw/site", date: "2026-11-17" },
    { label: "Kuwait University news: first First Opportunity test held on 7 November 2026 with 5,995 students (Arabic)", url: "https://www.ku.edu.kw/ar/media-center/news/jamt-alkwyt-tqd-alakhtbar-alawl-llfrst-alawly-lakhtbarat-alqdrat-alakadymyt", date: "2026-11-07" },
    { label: "Aptitude Tests Student Guide 2026 (PDF)", url: "https://www.ku.edu.kw/sites/default/files/2026-09/2026APTE.pdf", date: "2026-09-01" },
    { label: "Required aptitude tests for KU colleges 2026/2027 (PDF)", url: "https://www.ku.edu.kw/sites/default/files/2026-06/ku_colleges_rules%20%D8%A7%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A.pdf", date: "2026-06-01" },
    { label: "Kuwait University: third Qudrat session held on 23 May 2026", url: "https://www.ku.edu.kw/media-center/news/jamt-alkwyt-tqd-akhtbar-alqdrat-alakadymyt-llfrst-althaltht-bmsharkt-8898-talbana", date: "2026-05-23" },
    { label: "Kuwait University: Qudrat prep courses (Arabic)", url: "https://www.ku.edu.kw/ar/media-center/announcements/jamt-alkwyt-tln-n-qd-dwrat-altqwyt-lakhtbarat-alqdrat-alfrst-alawly", date: "2026-10-01" },
    { label: "CEM frequently asked questions", url: "https://cem.ku.edu.kw/faqs", date: "2026-04-05" },
    { label: "IELTS to KU English test conversion (PDF)", url: "https://www.ku.edu.kw/sites/default/files/2025-06/english-ielts.pdf", date: "2025-06-01" },
    { label: "Ministry of Higher Education: Plan 2026/2027 registration guide, pages 35-39 (PDF, Arabic), for the Saudi Arabia scholarship weights", url: "https://www.mohe.edu.kw/site/assets/images/Uploads/202661485248.pdf" },
    { label: "Al-Seyassah: the Ministry's equivalent-average weights for medicine, pharmacy and engineering scholarships, Plan 2026/2027 (Arabic, news report)", url: "https://alseyassah.com/article/454152/", date: "2025-12-04" }
  ]
};

if (typeof window !== 'undefined') {
  window.KUWAIT_QUDRAT = KUWAIT_QUDRAT;
}

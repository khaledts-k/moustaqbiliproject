// The search test list. Open search-test.html (same folder) to see the score.
//
// Each line:  [ "what a student types", "a right answer", "another right answer", ... ]
//   major:ID     a major          (IDs are in assets/js/plan-majors-data.js)
//   question:ID  a Questions item (IDs are in assets/js/clarifications-data.js)
//   page:ADDRESS any other place  (for example qudrat.html#current-cycle)
//   none         the site has no answer, and should say so
//
// These are STARTER questions written by Claude, not collected from students.
// Replace them with real ones from classmates. Never put names or Civil IDs here.
// Decide the right answer before looking at what the search shows.

window.SEARCH_TESTS = [
  // English: majors
  ["medicine in ireland", "page:results.html?country=Ireland&major=medicine"],
  ["medcine", "major:medicine"],
  ["abi adrus tib", "major:medicine"],
  ["I want to make video games", "major:computer-game-development"],
  ["I like building robots", "major:mechatronics-engineering"],
  ["I'm good with numbers but hate physics", "major:mathematics", "major:statistics", "major:data-science", "major:actuarial-science", "major:actuarial-financial-studies"],
  ["I hate blood but like biology", "major:biology", "major:marine-science", "major:microbiology", "major:biochemistry"],
  ["I want to help kids who can't talk", "major:speech-pathology", "major:speech-hearing"],

  // English: rules and student life
  ["how much money do I get in uk", "page:results.html?country=United Kingdom", "page:more-info.html#money"],
  ["how much does qudrat cost", "question:qudrat-fee-refund", "page:qudrat.html", "page:qudrat.html#current-cycle"],
  ["can I do ielts after I register", "question:ielts-before-registration"],
  ["I want to be a pilot", "question:aviation-overview"],
  ["can I get a part time job in ireland", "question:ie-work"],
  ["is it freezing in new zealand", "question:nz-climate", "question:nz-cold-houses"],
  ["can my mum come with me I'm 17", "question:under-18-companion"],
  ["what if I flunk a year abroad", "question:repeat-failed-year", "question:credits-per-year-summer"],
  ["do I owe money if I drop out", "question:repay-if-dismissed-or-withdraws"],
  ["is my uni legit", "question:nbaq-check-university", "page:resources.html#nbaq"],
  ["I didn't get in, now what", "question:not-accepted"],
  ["can I bring my cat", "none"],

  // Arabic
  ["ابي اسوي العاب فيديو", "major:computer-game-development"],
  ["ابي شي فيه كمبيوتر", "major:computer-science", "major:computer-engineering", "major:software-engineering"],
  ["ما احب الدم بس احب العلوم", "major:physics", "major:chemistry", "major:biology", "major:marine-science", "major:food-science"],
  ["احب الرسم والتصميم", "major:graphic-design", "major:product-design", "major:architecture"],
  ["متى تطلع نتايج القدرات", "question:qudrat-results-when"],
  ["نسيت باسورد القدرات", "question:qudrat-forgot-password"],
  ["اقدر اغير تخصصي قبل السفر", "question:change-major-before-travel"],
  ["شلون الجو في مالطا", "question:mt-climate"],
  ["امي حاضنتي تقدر توقع التعهد", "question:custody-mother-court-ruling"],
  ["منو فاز في مباراة امس", "none"],

  // TODO(student): add a real question from a classmate on the next line, in the same shape as the lines above
];

export type Language = "en" | "bn";

export interface ScaleMeta {
  code: string;
  en: {
    category: string;
    title: string;
    subtitle: string;
    tagline: string;
    diagramLabels: string[];
    diagramCenterText: string;
    participantCard: {
      preparedForLabel: string;
      fields: { label: string; key: string }[];
    };
    about: {
      headerLeft: string;
      heading: string;
      leadQuote: string;
      paragraphs: string[];
      atAGlanceTitle: string;
      atAGlanceItems: { value: string; label: string }[];
      tocTitle: string;
      tocItems: string[];
      guideTitle: string;
      guideText: string;
      privacyText: string;
      sources: string;
    };
  };
  bn: {
    category: string;
    title: string;
    subtitle: string;
    tagline: string;
    diagramLabels: string[];
    diagramCenterText: string;
    participantCard: {
      preparedForLabel: string;
      fields: { label: string; key: string }[];
    };
    about: {
      headerLeft: string;
      heading: string;
      leadQuote: string;
      paragraphs: string[];
      atAGlanceTitle: string;
      atAGlanceItems: { value: string; label: string }[];
      tocTitle: string;
      tocItems: string[];
      guideTitle: string;
      guideText: string;
      privacyText: string;
      sources: string;
    };
  };
  diagramType: "hexagon" | "donut-4" | "donut-6" | "donut-7" | "venn";
  sampleData: {
    participant_name: { en: string; bn: string };
    report_id: string;
    date: { en: string; bn: string };
    reference: { en: string; bn: string };
    age?: { en: string; bn: string };
    sex?: { en: string; bn: string };
    role?: { en: string; bn: string };
    children_info?: { en: string; bn: string };
    form_type?: { en: string; bn: string };
    marriage_duration?: { en: string; bn: string };
    age_range?: { en: string; bn: string };
    language_label?: { en: string; bn: string };
  };
}

export const toBengaliDigits = (num: string | number): string => {
  const bengaliDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/[0-9]/g, (w) => bengaliDigits[+w]);
};

export const ASSESSMENT_INTRO_CONFIG: Record<string, ScaleMeta> = {
  cfi: {
    code: "CFI-BD",
    diagramType: "hexagon",
    sampleData: {
      participant_name: { en: "Nusrat Jahan", bn: "নুসরাত জাহান" },
      report_id: "CFI-260918-0007",
      date: { en: "18 September 2026", bn: "১৮ সেপ্টেম্বর ২০২৬" },
      reference: { en: "Dhaka College Career Club", bn: "ঢাকা কলেজ ক্যারিয়ার ক্লাব" },
      age: { en: "18", bn: "১৮" },
    },
    en: {
      category: "PERSONAL CAREER REPORT",
      title: "Career Fit Inventory",
      subtitle: "Bangladesh",
      tagline: "Finding the work that fits who you are",
      diagramCenterText: "RIASEC",
      diagramLabels: [
        "1 Realistic",
        "2 Investigative",
        "3 Artistic",
        "4 Social",
        "5 Enterprising",
        "6 Conventional",
      ],
      participantCard: {
        preparedForLabel: "PREPARED FOR",
        fields: [
          { label: "Age", key: "age" },
          { label: "Report ID", key: "report_id" },
          { label: "Date", key: "date" },
          { label: "Reference", key: "reference" },
        ],
      },
      about: {
        headerLeft: "CFI-BD · PERSONAL CAREER REPORT",
        heading: "01 About this assessment",
        leadQuote:
          "Choosing a career shapes the next forty years of a life, yet the choice is often made on a relative’s advice, a friend’s plan or a single exam result.",
        paragraphs: [
          "The questionnaire you completed rests on the theory of vocational personality developed by the American psychologist John Holland. It sorts interests into six types and matches people with work environments of the same kind. The O*NET occupational database of the United States Department of Labor describes every occupation it lists by these six types.",
          "The Career Fit Inventory — Bangladesh applies that method to conditions here. Your profile is compared with 85 Bangladeshi occupations, each with its real entry route, the institutions that train for it and the authority that regulates it. Each occupation is scored on three things: what you enjoy (45%), what you believe you can learn (30%) and what you want from work (25%).",
          "The costliest mistake at your stage is rarely the wrong job. It is choosing a direction for reasons that have little to do with you and finding out three or four years later. A report built from 100 of your own answers gives you something firmer than a preference to bring into that family discussion.",
        ],
        atAGlanceTitle: "AT A GLANCE",
        atAGlanceItems: [
          { value: "100", label: "questions" },
          { value: "6", label: "interest types" },
          { value: "85", label: "Bangladeshi occupations" },
          { value: "25–40", label: "minutes" },
        ],
        tocTitle: "WHAT YOU WILL FIND IN THIS REPORT",
        tocItems: [
          "The work fields and occupations that suit you best",
          "The route into each: institution and examination",
          "What to study, from HSC group to degree",
          "Training and skills that build competence",
          "Online courses and YouTube channels that help",
          "Extracurricular activities that suit your type",
          "Study and work abroad, and how to verify offers",
          "What to do in the next 30 days",
        ],
        guideTitle: "HOW TO GET THE MOST FROM THIS REPORT",
        guideText:
          "Keep this report. Read it with your parents, discuss it with a counsellor, and take it to people who already do the work you are considering. It describes your interests, not your ability, and it does not decide your future. It is the start of a better informed conversation.",
        privacyText:
          "Your privacy: your answers are used only to prepare this report. Under the Why Not You data protection policy, individual responses are not stored; the report itself is kept for one year so that you can ask for a copy.",
        sources:
          "SOURCES Holland, J. L. (1997). Making vocational choices (3rd ed.). Psychological Assessment Resources. National Center for O*NET Development. O*NET Interest Profiler, onetcenter.org",
      },
    },
    bn: {
      category: "ব্যক্তিগত ক্যারিয়ার প্রতিবেদন",
      title: "ক্যারিয়ার ফিট ইনভেন্টরি",
      subtitle: "বাংলাদেশ",
      tagline: "আপনি যেমন, তেমন কাজের খোঁজে",
      diagramCenterText: "RIASEC",
      diagramLabels: [
        "1 বাস্তবধর্মী",
        "2 অনুসন্ধানী",
        "3 শিল্পমনস্ক",
        "4 সামাজিক",
        "5 উদ্যোগী",
        "6 সুশৃঙ্খল",
      ],
      participantCard: {
        preparedForLabel: "যাঁর জন্য প্রস্তুত",
        fields: [
          { label: "বয়স", key: "age" },
          { label: "রিপোর্ট আইডি", key: "report_id" },
          { label: "তারিখ", key: "date" },
          { label: "রেফারেন্স", key: "reference" },
        ],
      },
      about: {
        headerLeft: "CFI-BD · ব্যক্তিগত ক্যারিয়ার প্রতিবেদন",
        heading: "01 এই মূল্যায়ন সম্পর্কে",
        leadQuote:
          "ক্যারিয়ার বেছে নেওয়ার সিদ্ধান্ত পরের চল্লিশ বছরের জীবন গড়ে দেয়, অথচ এই সিদ্ধান্ত প্রায়ই নেওয়া হয় কোনো আত্মীয়ের পরামর্শে, বন্ধুর দেখাদেখি বা একটি পরীক্ষার ফলের ভিত্তিতে।",
        paragraphs: [
          "আপনি যে প্রশ্নমালাটি পূরণ করেছেন, তার ভিত্তি মার্কিন মনোবিজ্ঞানী জন হল্যান্ডের বৃত্তিমূলক ব্যক্তিত্ব তত্ত্ব। এই তত্ত্ব মানুষের আগ্রহকে ছয়টি ধরনে ভাগ করে এবং প্রত্যেককে একই ধরনের কর্মপরিবেশের সঙ্গে মেলায়। যুক্তরাষ্ট্রের শ্রম বিভাগের পেশা-তথ্যভাণ্ডার O*NET তার তালিকার প্রতিটি পেশাকে এই ছয় ধরন দিয়েই বর্ণনা করে।",
          "ক্যারিয়ার ফিট ইনভেন্টরি – বাংলাদেশ এই পদ্ধতিকে আমাদের বাস্তবতায় বসিয়েছে। আপনার প্রোফাইল মেলানো হয়েছে বাংলাদেশের ৮৫টি পেশার সঙ্গে, প্রতিটির প্রকৃত প্রবেশপথ, প্রশিক্ষণ প্রতিষ্ঠান ও নিয়ন্ত্রক কর্তৃপক্ষসহ। প্রতিটি পেশার স্কোর তিনটি বিষয় থেকে আসে: আপনি কী উপভোগ করেন (৪৫%), কী শিখতে পারবেন বলে বিশ্বাস করেন (৩০%) এবং কাজ থেকে কী চান (২৫%)।",
          "এই বয়সে সবচেয়ে ব্যয়বহুল ভুলটি সাধারণত ভুল চাকরি নয়। ভুলটি হলো এমন কারণে একটি পথ বেছে নেওয়া, যার সঙ্গে আপনার নিজের সম্পর্ক কম, এবং তিন-চার বছর পর তা টের পাওয়া। আপনার নিজের ১০০টি উত্তর থেকে তৈরি এই প্রতিবেদন পরিবারের আলোচনায় শুধু পছন্দের চেয়ে মজবুত একটি ভিত্তি দেবে।",
        ],
        atAGlanceTitle: "এক নজরে",
        atAGlanceItems: [
          { value: "১০০", label: "প্রশ্ন" },
          { value: "৬", label: "আগ্রহের ধরন" },
          { value: "৮৫", label: "বাংলাদেশি পেশা" },
          { value: "২৫–৪০", label: "মিনিট" },
        ],
        tocTitle: "এই প্রতিবেদনে আপনি যা পাবেন",
        tocItems: [
          "আপনার জন্য সবচেয়ে উপযুক্ত কর্মক্ষেত্র ও পেশা",
          "প্রতিটি পেশায় ঢোকার পথ: প্রতিষ্ঠান ও পরীক্ষা",
          "এইচএসসি বিভাগ থেকে ডিগ্রি পর্যন্ত কী পড়বেন",
          "দক্ষ হতে কোন প্রশিক্ষণ ও দক্ষতা লাগবে",
          "সহায়ক অনলাইন কোর্স ও ইউটিউব চ্যানেল",
          "আপনার ধরনের সঙ্গে মানানসই সহশিক্ষা কার্যক্রম",
          "বিদেশে পড়া ও কাজের সুযোগ, এবং যাচাইয়ের উপায়",
          "আগামী ৩০ দিনে যা করবেন",
        ],
        guideTitle: "প্রতিবেদনটি যেভাবে সবচেয়ে বেশি কাজে লাগাবেন",
        guideText:
          "প্রতিবেদনটি রেখে দিন। মা-বাবার সঙ্গে পড়ুন, একজন কাউন্সেলরের সঙ্গে আলোচনা করুন, এবং যে কাজের কথা ভাবছেন তা যাঁরা ইতিমধ্যে করেন তাঁদের দেখান। এটি আপনার আগ্রহ বর্ণনা করে, যোগ্যতা মাপে না, এবং আপনার ভবিষ্যৎ ঠিক করে দেয় না। এটি আরও তথ্যনির্ভর একটি আলোচনার শুরু।",
        privacyText:
          "আপনার গোপনীয়তা: আপনার উত্তর শুধু এই প্রতিবেদন তৈরিতে ব্যবহার করা হয়। হোয়াই নট ইউ-এর তথ্য সুরক্ষা নীতি অনুযায়ী ব্যক্তিগত উত্তর সংরক্ষণ করা হয় না; প্রতিবেদনটি এক বছর রাখা হয়, যাতে প্রয়োজনে আপনি এর একটি কপি চাইতে পারেন।",
        sources:
          "তথ্যসূত্র Holland, J. L. (1997). Making vocational choices (3rd ed.). Psychological Assessment Resources. National Center for O*NET Development. O*NET Interest Profiler, onetcenter.org",
      },
    },
  },

  fadss: {
    code: "FADSS",
    diagramType: "donut-4",
    sampleData: {
      participant_name: { en: "Rehnuma Akter", bn: "রেহনুমা আক্তার" },
      report_id: "FADSS-261108-0001",
      date: { en: "08 November 2026", bn: "০৮ নভেম্বর ২০২৬" },
      reference: { en: "Why Not You (WNY)", bn: "হোয়াই নট ইউ (WNY)" },
      age: { en: "27", bn: "২৭" },
      sex: { en: "Female", bn: "নারী" },
    },
    en: {
      category: "EMOTIONAL STATE ASSESSMENT REPORT",
      title: "Frustration, Anxiety, Depression & Stress Scale",
      subtitle: "FADSS",
      tagline: "Four strains that are easy to confuse, measured separately",
      diagramCenterText: "FADSS",
      diagramLabels: ["1 Frustration", "2 Anxiety", "3 Depression", "4 Stress"],
      participantCard: {
        preparedForLabel: "PREPARED FOR",
        fields: [
          { label: "Age / Sex", key: "ageSex" },
          { label: "Report ID", key: "report_id" },
          { label: "Date", key: "date" },
          { label: "Reference", key: "reference" },
        ],
      },
      about: {
        headerLeft: "FADSS · EMOTIONAL STATE ASSESSMENT REPORT",
        heading: "01 About this assessment",
        leadQuote:
          "When life becomes hard, people often say they feel “down” or “under pressure”. Behind those words are four different strains, and each one calls for a different kind of help.",
        paragraphs: [
          "Frustration is the reaction to being blocked again and again on the way to a goal: effort that does not pay off. Anxiety is worry about what might happen, often with a racing heart or restlessness. Depression is the loss of interest, pleasure and hope. Stress is the feeling of being overloaded by demands. The FADSS gives each its own score, so you can see which one is weighing on you most.",
          "The scale follows the well-tested model behind the Depression Anxiety Stress Scales (DASS), which separates depression, anxiety and stress, and adds frustration, a reaction studied in psychology since 1939. It was written originally in Bangla. Each area has six questions about the past two weeks, scored from 0 to 18 and placed in one of five bands from normal to extremely severe. The scale also checks whether your answers were consistent.",
          "In Bangladesh about 17 of every 100 adults have a mental health condition, and more than 92 of every 100 of them receive no treatment. A short, private check like this one is often the first step toward help.",
        ],
        atAGlanceTitle: "AT A GLANCE",
        atAGlanceItems: [
          { value: "24", label: "questions" },
          { value: "4", label: "areas, six questions each" },
          { value: "2", label: "weeks recall period" },
          { value: "7–10", label: "minutes" },
        ],
        tocTitle: "WHAT YOU WILL FIND IN THIS REPORT",
        tocItems: [
          "Your overall emotional state in one colour-coded line",
          "Your four area scores side by side",
          "The area affecting you most",
          "What each score means, in plain words",
          "Practical steps for each area at your level",
          "When to see a counsellor or psychiatrist",
          "Helplines and places to get help in Bangladesh",
        ],
        guideTitle: "HOW TO GET THE MOST FROM THIS REPORT",
        guideText:
          "Read the four areas separately; the total is only for tracking change over time. Take the scale again after a few weeks to see whether things are moving. This is a screening report, not a diagnosis, and its cut-off points are provisional until Bangladeshi norms are complete. If any area is severe, please contact a professional soon.",
        privacyText:
          "Your privacy: your answers are used only to prepare this report. Under the Why Not You data protection policy, individual responses are not stored; the report itself is kept for one year so that you can ask for a copy.",
        sources:
          "SOURCES Lovibond, S. H., & Lovibond, P. F. (1995). Manual for the Depression Anxiety Stress Scales (2nd ed.). Psychology Foundation. Dollard, J., Doob, L. W., Miller, N. E., Mowrer, O. H., & Sears, R. R. (1939). Frustration and aggression. Yale University Press. Berkowitz, L. (1989). Frustration-aggression hypothesis: Examination and reformulation. Psychological Bulletin, 106(1), 59–73. NIMH Bangladesh & WHO (2019). National Mental Health Survey of Bangladesh 2018–19.",
      },
    },
    bn: {
      category: "মানসিক অবস্থা মূল্যায়ন প্রতিবেদন",
      title: "হতাশা, উদ্বেগ, বিষণ্ণতা ও মানসিক চাপ পরিমাপক স্কেল",
      subtitle: "FADSS",
      tagline: "সহজে গুলিয়ে যায় এমন চারটি চাপ, আলাদা করে মাপা",
      diagramCenterText: "FADSS",
      diagramLabels: ["1 হতাশা", "2 উদ্বেগ", "3 বিষণ্ণতা", "4 মানসিক চাপ"],
      participantCard: {
        preparedForLabel: "যাঁর জন্য প্রস্তুত",
        fields: [
          { label: "বয়স / লিঙ্গ", key: "ageSex" },
          { label: "রিপোর্ট আইডি", key: "report_id" },
          { label: "তারিখ", key: "date" },
          { label: "রেফারেন্স", key: "reference" },
        ],
      },
      about: {
        headerLeft: "FADSS · মানসিক অবস্থা মূল্যায়ন প্রতিবেদন",
        heading: "01 এই মূল্যায়ন সম্পর্কে",
        leadQuote:
          "জীবন কঠিন হয়ে উঠলে আমরা প্রায়ই বলি “মন ভালো নেই” বা “খুব চাপে আছি”। এই কথাগুলোর পেছনে থাকে চারটি আলাদা চাপ, এবং প্রতিটির জন্য দরকার আলাদা ধরনের সাহায্য।",
        paragraphs: [
          "হতাশা হলো লক্ষ্যের পথে বারবার বাধা পাওয়ার প্রতিক্রিয়া: চেষ্টা করেও ফল না মেলা। উদ্বেগ হলো সামনে কী ঘটতে পারে তা নিয়ে দুশ্চিন্তা, প্রায়ই বুক ধড়ফড় বা অস্থিরতার সঙ্গে। বিষণ্ণতা হলো আগ্রহ, আনন্দ ও আশা হারিয়ে ফেলা। মানসিক চাপ হলো দায়িত্ব ও চাহিদার ভারে নুয়ে পড়ার অনুভূতি। FADSS প্রতিটিকেই আলাদা স্কোর দেয়, যাতে আপনি দেখতে পান কোনটি আপনাকে সবচেয়ে বেশি ভারাক্রান্ত করছে।",
          "স্কেলটি ডিপ্রেশন অ্যাংজাইটি স্ট্রেস স্কেলস (DASS)-এর বহুল পরীক্ষিত কাঠামো অনুসরণ করে, যা বিষণ্ণতা, উদ্বেগ ও মানসিক চাপকে আলাদা করে। এর সঙ্গে যুক্ত হয়েছে হতাশা, যা মনোবিজ্ঞানে ১৯৩৯ সাল থেকে গবেষণার বিষয়। স্কেলটি মূলত বাংলায় লেখা। প্রতিটি ক্ষেত্রে গত দুই সপ্তাহ নিয়ে ছয়টি প্রশ্ন আছে; স্কোর ০ থেকে ১৮, যা স্বাভাবিক থেকে অত্যন্ত তীব্র পর্যন্ত পাঁচটি স্তরের একটিতে পড়ে। আপনার উত্তরগুলো সামঞ্জস্যপূর্ণ কি না, স্কেলটি তাও যাচাই করে।",
          "বাংলাদেশে প্রতি ১০০ জন প্রাপ্তবয়স্কের প্রায় ১৭ জনের মানসিক স্বাস্থ্য সমস্যা আছে, এবং তাঁদের প্রতি ১০০ জনের ৯২ জনের বেশি কোনো চিকিৎসা পান না। এমন একটি ছোট, গোপন যাচাইই প্রায়ই সাহায্যের দিকে প্রথম পদক্ষেপ।",
        ],
        atAGlanceTitle: "এক নজরে",
        atAGlanceItems: [
          { value: "২৪", label: "প্রশ্ন" },
          { value: "৪", label: "ক্ষেত্র, প্রতিটিতে ছয়টি প্রশ্ন" },
          { value: "২", label: "সপ্তাহের অভিজ্ঞতা" },
          { value: "৭–১০", label: "মিনিট" },
        ],
        tocTitle: "এই প্রতিবেদনে আপনি যা পাবেন",
        tocItems: [
          "রঙ দিয়ে চিহ্নিত এক লাইনে আপনার সার্বিক মানসিক অবস্থা",
          "চারটি ক্ষেত্রের স্কোর পাশাপাশি",
          "যে ক্ষেত্রটি আপনাকে সবচেয়ে বেশি প্রভাবিত করছে",
          "প্রতিটি স্কোরের অর্থ, সহজ ভাষায়",
          "আপনার স্তর অনুযায়ী প্রতিটি ক্ষেত্রে করণীয়",
          "কখন কাউন্সেলর বা মনোরোগ বিশেষজ্ঞের কাছে যাবেন",
          "বাংলাদেশে হেল্পলাইন ও সাহায্যের ঠিকানা",
        ],
        guideTitle: "প্রতিবেদনটি যেভাবে সবচেয়ে বেশি কাজে লাগাবেন",
        guideText:
          "চারটি ক্ষেত্র আলাদাভাবে পড়ুন; মোট স্কোর শুধু সময়ের সঙ্গে পরিবর্তন দেখার জন্য। কয়েক সপ্তাহ পর স্কেলটি আবার পূরণ করে দেখুন অবস্থা বদলাচ্ছে কি না। এটি একটি স্ক্রিনিং রিপোর্ট, রোগনির্ণয় নয়, এবং বাংলাদেশি মান (norm) তৈরি না হওয়া পর্যন্ত এর কাট-অফগুলো অস্থায়ী। কোনো ক্ষেত্র তীব্র হলে অনুগ্রহ করে দ্রুত একজন পেশাজীবীর সঙ্গে যোগাযোগ করুন।",
        privacyText:
          "আপনার গোপনীয়তা: আপনার উত্তর শুধু এই প্রতিবেদন তৈরিতে ব্যবহার করা হয়। হোয়াই নট ইউ-এর তথ্য সুরক্ষা নীতি অনুযায়ী ব্যক্তিগত উত্তর সংরক্ষণ করা হয় না; প্রতিবেদনটি এক বছর রাখা হয়, যাতে প্রয়োজনে আপনি এর একটি কপি চাইতে পারেন।",
        sources:
          "তথ্যসূত্র Lovibond, S. H., & Lovibond, P. F. (1995). Manual for the Depression Anxiety Stress Scales (2nd ed.). Psychology Foundation. Dollard, J., Doob, L. W., Miller, N. E., Mowrer, O. H., & Sears, R. R. (1939). Frustration and aggression. Yale University Press. Berkowitz, L. (1989). Frustration-aggression hypothesis: Examination and reformulation. Psychological Bulletin, 106(1), 59–73. NIMH Bangladesh & WHO (2019). National Mental Health Survey of Bangladesh 2018–19.",
      },
    },
  },

  mcrrs: {
    code: "MCRRS-BD",
    diagramType: "donut-6",
    sampleData: {
      participant_name: { en: "Reference MC-2026-0926-4192", bn: "রেফারেন্স MC-2026-0926-4192" },
      report_id: "MC-2026-0926-4192",
      date: { en: "26 September 2026", bn: "২৬ সেপ্টেম্বর ২০২৬" },
      reference: { en: "Why Not You Psychometric Services", bn: "হোয়াই নট ইউ সাইকোমেট্রিক সার্ভিসেস" },
      form_type: { en: "Form M · Married", bn: "ফর্ম M · বিবাহিত" },
      marriage_duration: { en: "3 years", bn: "৩ বছর" },
      age_range: { en: "25–29", bn: "২৫–২৯" },
    },
    en: {
      category: "YOUR RELATIONSHIP REPORT",
      title: "Marital Compatibility & Relationship-Readiness Scale",
      subtitle: "Bangladesh",
      tagline: "Six areas, read together",
      diagramCenterText: "MCRRS",
      diagramLabels: [
        "1 Communication & Conflict Resolution",
        "2 Emotional Connection & Trust",
        "3 Values & Life Goals",
        "4 Family Integration & Boundaries",
        "5 Handling Social Pressure",
        "6 Personal Readiness & Self-Regulation",
      ],
      participantCard: {
        preparedForLabel: "PREPARED FOR",
        fields: [
          { label: "Questionnaire", key: "form_type" },
          { label: "Age Range", key: "age_range" },
          { label: "Duration of Marriage", key: "marriage_duration" },
          { label: "Date", key: "date" },
        ],
      },
      about: {
        headerLeft: "MCRRS-BD · YOUR RELATIONSHIP REPORT",
        heading: "01 About this assessment",
        leadQuote:
          "Most conventional marital questionnaires were built in societies where couples set up separate households after marriage and elders play a limited role. In Bangladesh, family lives inside the relationship.",
        paragraphs: [
          "This scale was built for that reality. It examines your relationship across six areas: how the two of you communicate and resolve conflict, how much emotional intimacy and trust exist, how well your values and life goals align, what boundaries look like with extended family, how you handle external pressure, and how ready you are personally. A relationship cannot be understood in a single number, so you receive six separate readings. The shape those six form together usually speaks loudest.",
          "Studies that have followed couples over many years show that how two people behave during conflict predicts whether a marriage will break down, and how soon. Pre-marital research says the same: communication, shared values, and support from both families predict later marital quality. These are habits, and habits can be changed. That is why this report ends with a plan, not a verdict.",
          "This is not a diagnosis. It does not tell you whether your marriage will survive; it does not grade your partner; nor does it decide who is right.",
        ],
        atAGlanceTitle: "AT A GLANCE",
        atAGlanceItems: [
          { value: "24", label: "scored questions" },
          { value: "6", label: "relationship areas" },
          { value: "3", label: "forms: married, engaged, unmarried" },
          { value: "8", label: "minutes, approx." },
        ],
        tocTitle: "WHAT YOU WILL FIND IN THIS REPORT",
        tocItems: [
          "Where your relationship stands right now",
          "Strengths and gaps across the six areas",
          "How those gaps affect you, your partner, and children",
          "What usually happens if patterns stay unchanged",
          "A step-by-step four-week plan",
          "How other family members can help",
          "The psychology behind it, in plain words",
          "Where to get help if needed",
        ],
        guideTitle: "HOW TO GET THE MOST FROM THIS REPORT",
        guideText:
          "Read the entire report once, then set it aside for a day or two. Come back and read only the four-week plan. Relationships change through small habits, not grand decisions; so the most useful pages are toward the end, not in the opening numbers.",
        privacyText:
          "Your privacy: your answers are used only to prepare this report. Under the Why Not You data protection policy, individual responses are not stored; the report itself is kept for one year so that you can ask for a copy.",
        sources:
          "SOURCES Gottman, J. M., & Levenson, R. W. (2000). The timing of divorce: Predicting when a couple will divorce over a 14-year period. Journal of Marriage and Family, 62(3), 737–745. Larson, J. H., & Holman, T. B. (1994). Premarital predictors of marital quality and stability. Family Relations, 43(2), 228–237.",
      },
    },
    bn: {
      category: "আপনার সম্পর্ক প্রতিবেদন",
      title: "বৈবাহিক সামঞ্জস্য ও সম্পর্ক-প্রস্তুতি স্কেল",
      subtitle: "বাংলাদেশ",
      tagline: "ছয়টি ক্ষেত্র, একসঙ্গে পড়া",
      diagramCenterText: "MCRRS",
      diagramLabels: [
        "1 যোগাযোগ ও দ্বন্দ্ব নিরসন",
        "2 আবেগীয় সংযোগ ও আস্থা",
        "3 মূল্যবোধ ও জীবনলক্ষ্য",
        "4 পরিবার-সংযুক্তি ও সীমারেখা",
        "5 সামাজিক চাপ মোকাবিলা",
        "6 ব্যক্তিগত প্রস্তুতি ও আত্মনিয়ন্ত্রণ",
      ],
      participantCard: {
        preparedForLabel: "যাঁর জন্য প্রস্তুত",
        fields: [
          { label: "প্রশ্নমালা", key: "form_type" },
          { label: "বয়সসীমা", key: "age_range" },
          { label: "বিয়ের সময়কাল", key: "marriage_duration" },
          { label: "তারিখ", key: "date" },
        ],
      },
      about: {
        headerLeft: "MCRRS-BD · আপনার সম্পর্ক প্রতিবেদন",
        heading: "01 এই মূল্যায়ন সম্পর্কে",
        leadQuote:
          "প্রচলিত দাম্পত্য প্রশ্নমালাগুলোর বেশিরভাগ তৈরি হয়েছে এমন সমাজে, যেখানে বিয়ের পর দম্পতি আলাদা সংসার গড়েন এবং বড়দের ভূমিকা সীমিত। বাংলাদেশে পরিবার থাকে সম্পর্কের ভেতরেই।",
        paragraphs: [
          "এই স্কেল সেই বাস্তবতার জন্যই তৈরি। এটি ছয়টি ক্ষেত্রে আপনার সম্পর্ক দেখে: আপনারা দুজন কীভাবে কথা বলেন ও মতবিরোধ মেটান, কতটা আবেগীয় ঘনিষ্ঠতা ও আস্থা আছে, মূল্যবোধ ও জীবনের লক্ষ্য কতটা মেলে, বৃহত্তর পরিবারের সঙ্গে সীমারেখা কেমন, বাইরের চাপ কীভাবে সামলান, এবং আপনি নিজে কতটা প্রস্তুত। একটি সংখ্যায় সম্পর্ক বোঝা যায় না, তাই আপনি ছয়টি আলাদা পাঠ পাবেন। এই ছয়টি মিলে যে আকার তৈরি করে, সাধারণত সেটিই সবচেয়ে বেশি কথা বলে।",
          "যেসব গবেষণা বহু বছর ধরে দম্পতিদের অনুসরণ করেছে, সেগুলো দেখায়: মতবিরোধের সময় দুজন কেমন আচরণ করেন, তা থেকেই আগাম বোঝা যায় দাম্পত্য ভাঙবে কি না, এবং কত দ্রুত। বিয়ের আগের গবেষণাও একই কথা বলে: যোগাযোগ, মূল্যবোধের মিল এবং দুই পরিবারের সমর্থন পরবর্তী দাম্পত্যের মান আগাম বলে দেয়। এগুলো অভ্যাস, আর অভ্যাস বদলানো যায়। তাই এই প্রতিবেদন শেষ হয় একটি পরিকল্পনায়, কোনো রায়ে নয়।",
          "এটি কোনো রোগনির্ণয় নয়। আপনার বিয়ে টিকবে কি না, তা এটি বলে না; আপনার সঙ্গীকে নম্বর দেয় না; কে ঠিক, তাও নির্ধারণ করে না।",
        ],
        atAGlanceTitle: "এক নজরে",
        atAGlanceItems: [
          { value: "২৪", label: "স্কোরযুক্ত প্রশ্ন" },
          { value: "৬", label: "সম্পর্কের ক্ষেত্র" },
          { value: "৩", label: "ফর্ম: বিবাহিত, বাগদত্ত, অবিবাহিত" },
          { value: "৮", label: "মিনিট, প্রায়" },
        ],
        tocTitle: "এই প্রতিবেদনে আপনি যা পাবেন",
        tocItems: [
          "আপনার সম্পর্ক এখন কোথায় দাঁড়িয়ে",
          "ছয়টি ক্ষেত্রে শক্তি ও ঘাটতি",
          "ঘাটতিগুলো আপনার, সঙ্গীর ও সন্তানদের ওপর কী প্রভাব ফেলছে",
          "ধারা অপরিবর্তিত থাকলে সাধারণত কী ঘটে",
          "চার সপ্তাহের ধাপে ধাপে পরিকল্পনা",
          "পরিবারের অন্যরা কীভাবে সাহায্য করতে পারেন",
          "এর পেছনের মনোবিজ্ঞান, সহজ ভাষায়",
          "প্রয়োজনে কোথায় সাহায্য পাবেন",
        ],
        guideTitle: "প্রতিবেদনটি যেভাবে সবচেয়ে বেশি কাজে লাগাবেন",
        guideText:
          "পুরো প্রতিবেদনটি একবার পড়ুন, তারপর এক-দুই দিন রেখে দিন। এরপর ফিরে এসে শুধু চার সপ্তাহের পরিকল্পনাটি পড়ুন। সম্পর্ক বদলায় ছোট ছোট অভ্যাসে, বড় সিদ্ধান্তে নয়; তাই সবচেয়ে কাজের পৃষ্ঠাগুলো শেষের দিকে, শুরুর সংখ্যাগুলোতে নয়।",
        privacyText:
          "আপনার গোপনীয়তা: আপনার উত্তর শুধু এই প্রতিবেদন তৈরিতে ব্যবহার করা হয়। হোয়াই নট ইউ-এর তথ্য সুরক্ষা নীতি অনুযায়ী ব্যক্তিগত উত্তর সংরক্ষণ করা হয় না; প্রতিবেদনটি এক বছর রাখা হয়, যাতে প্রয়োজনে আপনি এর একটি কপি চাইতে পারেন।",
        sources:
          "তথ্যসূত্র Gottman, J. M., & Levenson, R. W. (2000). The timing of divorce: Predicting when a couple will divorce over a 14-year period. Journal of Marriage and Family, 62(3), 737–745. Larson, J. H., & Holman, T. B. (1994). Premarital predictors of marital quality and stability. Family Relations, 43(2), 228–237.",
      },
    },
  },

  pcs: {
    code: "PCS-BD",
    diagramType: "donut-7",
    sampleData: {
      participant_name: { en: "Rahima Akter", bn: "রহিমা আক্তার" },
      report_id: "PCS-260924-0012",
      date: { en: "24 September 2026", bn: "২৪ সেপ্টেম্বর ২০২৬" },
      reference: { en: "Why Not You Psychometric Services", bn: "হোয়াই নট ইউ সাইকোমেট্রিক সার্ভিসেস" },
      role: { en: "Mother", bn: "মা" },
      children_info: { en: "2 children (ages 9 & 14)", bn: "২ জন (বয়স ৯ ও ১৪)" },
    },
    en: {
      category: "PERSONAL FEEDBACK REPORT",
      title: "Parenting Competence Scale",
      subtitle: "Bangladesh",
      tagline: "What actually happens at home, area by area",
      diagramCenterText: "PCS",
      diagramLabels: [
        "1 Time & Presence",
        "2 Role Modeling & Self-Regulation",
        "3 Moral & Character Guidance",
        "4 Learning & Development Support",
        "5 Knowing Your Child",
        "6 Communication & Emotional Openness",
        "7 Supervision, Safety & Digital Awareness",
      ],
      participantCard: {
        preparedForLabel: "PREPARED FOR",
        fields: [
          { label: "Role", key: "role" },
          { label: "Children", key: "children_info" },
          { label: "Report ID", key: "report_id" },
          { label: "Date", key: "date" },
        ],
      },
      about: {
        headerLeft: "PCS-BD · PERSONAL FEEDBACK REPORT",
        heading: "01 About this assessment",
        leadQuote:
          "Most parents never get an honest, structured picture of their own parenting. Advice pours in from relatives, neighbours and the internet, yet that advice assumes someone already knows what goes on inside your home.",
        paragraphs: [
          "The Parenting Competence Scale asks about behaviour, not opinions: how often specific things happened between you and your child over roughly the past three months. Behaviour is measured because behaviour can be changed. No one can decide to love their child more; anyone can decide to leave their phone in another room for twenty minutes.",
          "The seven areas come from six decades of developmental research: attachment and time spent together, what children learn by watching adults, how values are passed on, support with learning, how well parents know their child, whether the child can talk openly with parents, and supervision and safety including online. Research on supervision shows that most of what parents know about their child's life comes from what the child volunteers. Communication matters just as much as rules.",
          "This report will not call you a good or bad parent. It will show which practices are steady in your home, which happen inconsistently, and which are nearly absent; then what to do about the two most urgent ones.",
        ],
        atAGlanceTitle: "AT A GLANCE",
        atAGlanceItems: [
          { value: "39", label: "questions" },
          { value: "7", label: "parenting areas" },
          { value: "3", label: "months recall period" },
          { value: "0–100", label: "score per area" },
        ],
        tocTitle: "WHAT YOU WILL FIND IN THIS REPORT",
        tocItems: [
          "Your overall score, in plain words",
          "Profile across the seven areas",
          "What each area is telling you",
          "Your gaps and their usual consequences",
          "A 30-day plan for two changes",
          "What each family member can do",
          "Guidance on social media and screens",
          "The science behind each area",
          "Where to find reliable help",
        ],
        guideTitle: "HOW TO GET THE MOST FROM THIS REPORT",
        guideText:
          "Read it through once, then a week later—once initial reactions have settled—read the 30-day plan again. Please do not share the score with your child or use it in arguments with your spouse. The report is written for one reader, and works best that way.",
        privacyText:
          "Your privacy: your answers are used only to prepare this report. Under the Why Not You data protection policy, individual responses are not stored; the report itself is kept for one year so that you can ask for a copy.",
        sources:
          "SOURCES Bowlby, J. (1969). Attachment and loss: Vol. 1. Attachment. Basic Books. Bandura, A. (1977). Social learning theory. Prentice Hall. Stattin, H., & Kerr, M. (2000). Parental monitoring: A reinterpretation. Child Development, 71(4), 1072–1085.",
      },
    },
    bn: {
      category: "ব্যক্তিগত ফিডব্যাক প্রতিবেদন",
      title: "অভিভাবকত্ব সক্ষমতা মাপনী",
      subtitle: "বাংলাদেশ",
      tagline: "ঘরে আসলে যা ঘটে, ক্ষেত্র ধরে ধরে",
      diagramCenterText: "PCS",
      diagramLabels: [
        "1 সময় ও সান্নিধ্য",
        "2 আদর্শ আচরণ ও আত্মনিয়ন্ত্রণ",
        "3 নৈতিক ও চারিত্রিক দিকনির্দেশনা",
        "4 শিক্ষা ও বিকাশ সহায়তা",
        "5 সন্তানকে জানা",
        "6 যোগাযোগ ও আবেগীয় উন্মুক্ততা",
        "7 তত্ত্বাবধান, নিরাপত্তা ও ডিজিটাল সচেতনতা",
      ],
      participantCard: {
        preparedForLabel: "যাঁর জন্য প্রস্তুত",
        fields: [
          { label: "ভূমিকা", key: "role" },
          { label: "সন্তান", key: "children_info" },
          { label: "রিপোর্ট আইডি", key: "report_id" },
          { label: "তারিখ", key: "date" },
        ],
      },
      about: {
        headerLeft: "PCS-BD · ব্যক্তিগত ফিডব্যাক প্রতিবেদন",
        heading: "01 এই মূল্যায়ন সম্পর্কে",
        leadQuote:
          "বেশিরভাগ মা-বাবা নিজের অভিভাবকত্বের একটি সৎ ও গোছানো চিত্র কখনো পান না। আত্মীয়, প্রতিবেশী আর ইন্টারনেট থেকে পরামর্শ আসে, কিন্তু পরামর্শ ধরে নেয় যে আপনার ঘরের অবস্থা কেউ আগে থেকেই জানে।",
        paragraphs: [
          "অভিভাবকত্ব সক্ষমতা মাপনী মতামত নয়, আচরণ জানতে চায়: গত প্রায় তিন মাসে আপনার ও আপনার সন্তানের মধ্যে নির্দিষ্ট কিছু বিষয় কত ঘন ঘন ঘটেছে। আচরণ মাপা হয় কারণ আচরণ বদলানো যায়। কেউ সিদ্ধান্ত নিয়ে সন্তানকে বেশি ভালোবাসতে পারেন না; কিন্তু যে কেউ সিদ্ধান্ত নিতে পারেন বিশ মিনিটের জন্য ফোনটা অন্য ঘরে রাখার।",
          "সাতটি ক্ষেত্র এসেছে ছয় দশকের বিকাশমূলক গবেষণা থেকে: সংযুক্তি ও একসঙ্গে কাটানো সময়, বড়দের দেখে শিশু যা শেখে, মূল্যবোধ যেভাবে হস্তান্তর হয়, পড়াশোনায় সহায়তা, মা-বাবা সন্তানকে কতটা চেনেন, সন্তান মা-বাবার সঙ্গে কথা বলতে পারে কি না, এবং অনলাইনসহ তত্ত্বাবধান ও নিরাপত্তা। তত্ত্বাবধান নিয়ে গবেষণা দেখায়, সন্তানের জীবন সম্পর্কে মা-বাবা যা জানেন তার বেশিরভাগ আসে সন্তান নিজে থেকে বলার ফলে। তাই নিয়মের মতোই যোগাযোগেরও সমান গুরুত্ব।",
          "এই প্রতিবেদন আপনাকে ভালো বা খারাপ মা-বাবা বলবে না। এটি দেখাবে আপনার ঘরে কোন বিষয়গুলো স্থির, কোনগুলো ঘটে কিন্তু নিয়মিত নয়, আর কোনগুলো প্রায় অনুপস্থিত; তারপর সবচেয়ে জরুরি দুটি বিষয়ে কী করবেন।",
        ],
        atAGlanceTitle: "এক নজরে",
        atAGlanceItems: [
          { value: "৩৯", label: "প্রশ্ন" },
          { value: "৭", label: "অভিভাবকত্বের ক্ষেত্র" },
          { value: "৩", label: "মাসের অভিজ্ঞতা" },
          { value: "০–১০০", label: "প্রতিটি ক্ষেত্রের স্কোর" },
        ],
        tocTitle: "এই প্রতিবেদনে আপনি যা পাবেন",
        tocItems: [
          "আপনার সার্বিক স্কোর, সহজ ভাষায়",
          "সাতটি ক্ষেত্রের প্রোফাইল",
          "প্রতিটি ক্ষেত্র আপনাকে কী বলছে",
          "আপনার ঘাটতি এবং সাধারণত এর পরিণতি",
          "দুটি পরিবর্তনের ৩০ দিনের পরিকল্পনা",
          "পরিবারের প্রত্যেকে যা করতে পারেন",
          "সামাজিক মাধ্যম ও স্ক্রিন নিয়ে নির্দেশনা",
          "প্রতিটি ক্ষেত্রের পেছনের বিজ্ঞান",
          "নির্ভরযোগ্য সাহায্য কোথায় পাবেন",
        ],
        guideTitle: "প্রতিবেদনটি যেভাবে সবচেয়ে বেশি কাজে লাগাবেন",
        guideText:
          "একবার পুরোটা পড়ুন, তারপর এক সপ্তাহ পর প্রথম প্রতিক্রিয়া থিতিয়ে এলে ৩০ দিনের পরিকল্পনাটি আবার পড়ুন। অনুগ্রহ করে স্কোরটি সন্তানকে জানাবেন না এবং স্বামী বা স্ত্রীর সঙ্গে তর্কে এটি ব্যবহার করবেন না। প্রতিবেদনটি একজন পাঠকের জন্য লেখা, এবং সেভাবেই এটি সবচেয়ে ভালো কাজ করে।",
        privacyText:
          "আপনার গোপনীয়তা: আপনার উত্তর শুধু এই প্রতিবেদন তৈরিতে ব্যবহার করা হয়। হোয়াই নট ইউ-এর তথ্য সুরক্ষা নীতি অনুযায়ী ব্যক্তিগত উত্তর সংরক্ষণ করা হয় না; প্রতিবেদনটি এক বছর রাখা হয়, যাতে প্রয়োজনে আপনি এর একটি কপি চাইতে পারেন।",
        sources:
          "তথ্যসূত্র Bowlby, J. (1969). Attachment and loss: Vol. 1. Attachment. Basic Books. Bandura, A. (1977). Social learning theory. Prentice Hall. Stattin, H., & Kerr, M. (2000). Parental monitoring: A reinterpretation. Child Development, 71(4), 1072–1085.",
      },
    },
  },

  rrs: {
    code: "RRS-24",
    diagramType: "venn",
    sampleData: {
      participant_name: { en: "Rafiq Hasan", bn: "রফিক হাসান" },
      report_id: "RRS-2026-004187",
      date: { en: "26 September 2026", bn: "২৬ সেপ্টেম্বর ২০২৬" },
      reference: { en: "Career Stride Bangladesh", bn: "ক্যারিয়ার স্ট্রাইড বাংলাদেশ" },
      language_label: { en: "English", bn: "বাংলা" },
    },
    en: {
      category: "RESPONSIBILITY AND RELIABILITY ASSESSMENT REPORT",
      title: "Responsibility and Reliability Scale",
      subtitle: "RRS-24",
      tagline: "Keeping your word, to yourself and to others",
      diagramCenterText: "",
      diagramLabels: ["Personal", "Moral", "Social"],
      participantCard: {
        preparedForLabel: "PREPARED FOR",
        fields: [
          { label: "Report ID", key: "report_id" },
          { label: "Date", key: "date" },
          { label: "Reference", key: "reference" },
          { label: "Language", key: "language_label" },
        ],
      },
      about: {
        headerLeft: "RRS-24 · RESPONSIBILITY AND RELIABILITY ASSESSMENT REPORT",
        heading: "01 About this assessment",
        leadQuote:
          "We measure intelligence, skill and even personality. Whether a person keeps their word, stays honest under pressure and carries a fair share for family and community is usually left to guesswork.",
        paragraphs: [
          "Yet the evidence on this quality is strong. Conscientiousness, the personality trait closest to responsibility, is the most consistent personality predictor of job performance across occupations. A review of long-term studies found that it predicts length of life, divorce and occupational attainment about as strongly as IQ and family socioeconomic status do.",
          "The RRS-24 looks at responsibility in three areas. Personal responsibility is keeping commitments to yourself and to your work. Moral responsibility is honesty and fairness when no one is checking. Social responsibility is the share you carry for family, colleagues and community. A person can be dependable at work and still bend rules, so the three are read separately, and the balance between them carries most of the information.",
          "Responsibility is not something you are born with. It is a set of habits, and habits can be built deliberately. That is where this report is useful.",
        ],
        atAGlanceTitle: "AT A GLANCE",
        atAGlanceItems: [
          { value: "24", label: "questions" },
          { value: "3", label: "areas" },
          { value: "8–10", label: "minutes" },
          { value: "90", label: "days to a retest" },
        ],
        tocTitle: "WHAT YOU WILL FIND IN THIS REPORT",
        tocItems: [
          "Your overall level of responsibility",
          "Your standing in personal, moral and social areas",
          "Where your strength lies and where the gap is",
          "What that gap could mean in the coming years",
          "A practical 30-day and 90-day plan",
          "What psychology says about this quality",
          "Reliable sources for going further",
        ],
        guideTitle: "HOW TO GET THE MOST FROM THIS REPORT",
        guideText:
          "Do not read it all at once. Look at your scores first, then work slowly through the three areas and choose one suggestion to start. Take the scale again after 90 days and set the two reports side by side. This report is a mirror built from your own answers, not a verdict on who you are.",
        privacyText:
          "Your privacy: your answers are used only to prepare this report. Under the Why Not You data protection policy, individual responses are not stored; the report itself is kept for one year so that you can ask for a copy.",
        sources:
          "SOURCES Barrick, M. R., & Mount, M. K. (1991). The Big Five personality dimensions and job performance: A meta-analysis. Personnel Psychology, 44(1), 1–26. Roberts, B. W., Kuncel, N. R., Shiner, R., Caspi, A., & Goldberg, L. R. (2007). The power of personality. Perspectives on Psychological Science, 2(4), 313–345.",
      },
    },
    bn: {
      category: "দায়িত্বশীলতা ও নির্ভরযোগ্যতা মূল্যায়ন প্রতিবেদন",
      title: "দায়িত্বশীলতা ও নির্ভরযোগ্যতা স্কেল",
      subtitle: "RRS-24",
      tagline: "নিজের কাছে ও অন্যের কাছে কথা রাখা",
      diagramCenterText: "",
      diagramLabels: ["ব্যক্তিগত", "নৈতিক", "সামাজিক"],
      participantCard: {
        preparedForLabel: "যাঁর জন্য প্রস্তুত",
        fields: [
          { label: "রিপোর্ট আইডি", key: "report_id" },
          { label: "তারিখ", key: "date" },
          { label: "রেফারেন্স", key: "reference" },
          { label: "ভাষা", key: "language_label" },
        ],
      },
      about: {
        headerLeft: "RRS-24 · দায়িত্বশীলতা ও নির্ভরযোগ্যতা মূল্যায়ন প্রতিবেদন",
        heading: "01 এই মূল্যায়ন সম্পর্কে",
        leadQuote:
          "আমরা বুদ্ধি মাপি, দক্ষতা মাপি, এমনকি ব্যক্তিত্বও মাপি। কিন্তু একজন মানুষ কথা রাখেন কি না, চাপের মধ্যেও সৎ থাকেন কি না, পরিবার ও সমাজের ভার ন্যায্যভাবে বহন করেন কি না, তা সাধারণত অনুমানের ওপর ছেড়ে দেওয়া হয়।",
        paragraphs: [
          "অথচ এই গুণ নিয়ে প্রমাণ জোরালো। দায়িত্বশীলতার সবচেয়ে কাছের ব্যক্তিত্ব-বৈশিষ্ট্য কনশিয়েনশাসনেস বা কর্তব্যনিষ্ঠা, যা বিভিন্ন পেশায় কাজের দক্ষতার সবচেয়ে ধারাবাহিক ব্যক্তিত্বভিত্তিক পূর্বাভাসক। দীর্ঘমেয়াদি গবেষণার এক পর্যালোচনায় দেখা গেছে, এটি আয়ুষ্কাল, বিবাহবিচ্ছেদ ও পেশাগত সাফল্য প্রায় আইকিউ ও পারিবারিক আর্থসামাজিক অবস্থার মতোই জোরালোভাবে আগাম বলে।",
          "RRS-24 তিনটি ক্ষেত্রে দায়িত্বশীলতা দেখে। ব্যক্তিগত দায়িত্ব মানে নিজের ও কাজের প্রতি প্রতিশ্রুতি রাখা। নৈতিক দায়িত্ব মানে কেউ না দেখলেও সৎ ও ন্যায্য থাকা। সামাজিক দায়িত্ব মানে পরিবার, সহকর্মী ও সমাজের জন্য নিজের ভাগটুকু বহন করা। একজন মানুষ কাজে নির্ভরযোগ্য হয়েও নিয়ম ভাঙতে পারেন, তাই তিনটি ক্ষেত্র আলাদাভাবে পড়া হয়, এবং এদের ভারসাম্যেই বেশিরভাগ তথ্য থাকে।",
          "দায়িত্বশীলতা জন্মগত নয়। এটি কিছু অভ্যাসের সমষ্টি, আর অভ্যাস সচেতনভাবে গড়ে তোলা যায়। এই প্রতিবেদনের কাজ সেখানেই।",
        ],
        atAGlanceTitle: "এক নজরে",
        atAGlanceItems: [
          { value: "২৪", label: "প্রশ্ন" },
          { value: "৩", label: "ক্ষেত্র" },
          { value: "৮–১০", label: "মিনিট" },
          { value: "৯০", label: "দিন পর পুনঃপরীক্ষা" },
        ],
        tocTitle: "এই প্রতিবেদনে আপনি যা পাবেন",
        tocItems: [
          "আপনার দায়িত্বশীলতার সার্বিক মাত্রা",
          "ব্যক্তিগত, নৈতিক ও সামাজিক ক্ষেত্রে আপনার অবস্থান",
          "কোথায় আপনার শক্তি, কোথায় ঘাটতি",
          "ঘাটতিটি সামনের বছরগুলোতে কী অর্থ বহন করতে পারে",
          "৩০ দিন ও ৯০ দিনের ব্যবহারিক পরিকল্পনা",
          "এই গুণ নিয়ে মনোবিজ্ঞান যা বলে",
          "আরও জানার নির্ভরযোগ্য উৎস",
        ],
        guideTitle: "প্রতিবেদনটি যেভাবে সবচেয়ে বেশি কাজে লাগাবেন",
        guideText:
          "একবারে সবটা পড়বেন না। আগে স্কোরগুলো দেখুন, তারপর ধীরে ধীরে তিনটি ক্ষেত্র পড়ুন এবং শুরু করার জন্য একটি পরামর্শ বেছে নিন। ৯০ দিন পর স্কেলটি আবার পূরণ করে দুটি প্রতিবেদন পাশাপাশি রাখুন। এই প্রতিবেদন আপনার নিজের উত্তরে তৈরি একটি আয়না, আপনি কে তার রায় নয়।",
        privacyText:
          "আপনার গোপনীয়তা: আপনার উত্তর শুধু এই প্রতিবেদন তৈরিতে ব্যবহার করা হয়। হোয়াই নট ইউ-এর তথ্য সুরক্ষা নীতি অনুযায়ী ব্যক্তিগত উত্তর সংরক্ষণ করা হয় না; প্রতিবেদনটি এক বছর রাখা হয়, যাতে প্রয়োজনে আপনি এর একটি কপি চাইতে পারেন।",
        sources:
          "তথ্যসূত্র Barrick, M. R., & Mount, M. K. (1991). The Big Five personality dimensions and job performance: A meta-analysis. Personnel Psychology, 44(1), 1–26. Roberts, B. W., Kuncel, N. R., Shiner, R., Caspi, A., & Goldberg, L. R. (2007). The power of personality. Perspectives on Psychological Science, 2(4), 313–345.",
      },
    },
  },
};

export function resolveScaleKey(slugOrType?: string): "cfi" | "fadss" | "mcrrs" | "pcs" | "rrs" {
  if (!slugOrType) return "cfi";
  const s = slugOrType.toLowerCase();
  if (s.includes("cfi")) return "cfi";
  if (s.includes("fadss") || s.includes("mhs")) return "fadss";
  if (s.includes("mcrr")) return "mcrrs";
  if (s.includes("pcs")) return "pcs";
  if (s.includes("rrs")) return "rrs";
  return "cfi";
}

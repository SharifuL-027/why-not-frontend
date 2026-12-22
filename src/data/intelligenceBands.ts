/**
 * Intelligence Assessment age bands and their banner images.
 *
 * A quiz is matched to a band from the admin-set ageGroup first, then from
 * its title/slug (e.g. "Age 13-14", "Band B"). Any "min-max" or "min+" range
 * works, not only the ones listed here. A quiz shows its own coverImage; the
 * band banner is the fallback when it has none or the file no longer loads.
 */

const CDN = "https://res.cloudinary.com/wnbhqu1g/image/upload";

export interface IntelligenceBand {
  key: string;
  ageLabel: string;
  stage: string;
  band?: string;
  banner?: string;
  accent: string;
}

export const INTELLIGENCE_BANDS: Record<string, IntelligenceBand> = {
  "5-8": { key: "5-8", ageLabel: "Age 5–8", stage: "Early Childhood", accent: "#E11D48" },
  "9-12": { key: "9-12", ageLabel: "Age 9–12", stage: "Middle Childhood", accent: "#D97706" },
  "11-12": {
    key: "11-12", ageLabel: "Age 11–12", stage: "Pre-Adolescence", band: "Band A", accent: "#D97706",
    banner: `${CDN}/v1796186958/WhatsApp_Image_2026-11-09_at_11.58.02_AM_2.jpg`,
  },
  "13-14": {
    key: "13-14", ageLabel: "Age 13–14", stage: "Early Teens", band: "Band B", accent: "#059669",
    banner: `${CDN}/v1796186951/WhatsApp_Image_2026-11-09_at_11.58.02_AM_1.jpg`,
  },
  "13-17": { key: "13-17", ageLabel: "Age 13–17", stage: "Adolescent Teens", accent: "#059669" },
  "15-16": {
    key: "15-16", ageLabel: "Age 15–16", stage: "Mid Teens", band: "Band C", accent: "#0D9488",
    banner: `${CDN}/v1796186945/WhatsApp_Image_2026-11-09_at_11.58.02_AM.jpg`,
  },
  "17-18": {
    key: "17-18", ageLabel: "Age 17–18", stage: "Late Teens", band: "Band D", accent: "#0284C7",
    banner: `${CDN}/v1796186938/WhatsApp_Image_2026-11-09_at_11.58.01_AM.jpg`,
  },
  "18-29": { key: "18-29", ageLabel: "Age 18–29", stage: "Youth & College", accent: "#2563EB" },
  "19-24": {
    key: "19-24", ageLabel: "Age 19–24", stage: "Young Adults", band: "Band E", accent: "#4F46E5",
    banner: `${CDN}/v1796186933/WhatsApp_Image_2026-11-09_at_11.57.59_AM.jpg`,
  },
  "25+": {
    key: "25+", ageLabel: "Age 25+", stage: "Adults", band: "Band F", accent: "#7C3AED",
    banner: `${CDN}/v1796186928/WhatsApp_Image_2026-11-09_at_11.57.58_AM.jpg`,
  },
  "30+": { key: "30+", ageLabel: "Age 30+", stage: "Experienced Adults", accent: "#6D28D9" },
};

/** Band from the quiz title/slug ("13-14", "Band B", "১৩-১৪"...). */
function bandFromText(text: string): string | null {
  // Normalise Bangla digits and dashes so "১৩–১৪" reads as "13-14"
  const t = text
    .toLowerCase()
    .replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)))
    .replace(/[–—]/g, "-")
    .replace(/\s*-\s*/g, "-");

  const checks: [RegExp, string][] = [
    [/\b11-12\b|band a\b/, "11-12"],
    [/\b13-14\b|band b\b/, "13-14"],
    [/\b15-16\b|band c\b/, "15-16"],
    [/\b17-18\b|band d\b/, "17-18"],
    [/\b19-24\b|band e\b/, "19-24"],
    [/\b25\s*\+|\b25 and above|band f\b|\badults?\b/, "25+"],
    [/\b5-8\b/, "5-8"],
    [/\b9-12\b/, "9-12"],
  ];
  for (const [re, key] of checks) if (re.test(t)) return key;
  return null;
}

/** Lowest age of a "min-max" / "min+" key, used for ordering. */
export const minAge = (key: string) => parseInt(key, 10) || 0;

function stageFor(age: number): string {
  if (age < 9) return "Early Childhood";
  if (age < 13) return "Middle Childhood";
  if (age < 18) return "Teens";
  if (age < 25) return "Young Adults";
  return "Adults";
}

/** Band for any valid range; ranges not listed above are built on the fly. */
export function bandByKey(key?: string | null): IntelligenceBand | undefined {
  if (!key) return undefined;
  if (INTELLIGENCE_BANDS[key]) return INTELLIGENCE_BANDS[key];
  if (!/^\d{1,2}(-\d{1,2}|\+)$/.test(key)) return undefined;
  return { key, ageLabel: `Age ${key.replace("-", "–")}`, stage: stageFor(minAge(key)), accent: "#2563EB" };
}

export function resolveIntelligenceBand(q: {
  slug?: string;
  name?: { bn?: string; en?: string };
  ageGroup?: string | null;
}): IntelligenceBand | null {
  const set = bandByKey(q.ageGroup);
  if (set) return set;
  const fromText = bandFromText(`${q.name?.en || ""} ${q.name?.bn || ""} ${q.slug || ""}`);
  return fromText ? INTELLIGENCE_BANDS[fromText] : null;
}

/** Images to try for a quiz, in order: its own cover, then the band banner. */
export function intelligenceCovers(
  q: Parameters<typeof resolveIntelligenceBand>[0] & { coverImage?: string }
): string[] {
  return [q.coverImage, resolveIntelligenceBand(q)?.banner].filter((s): s is string => !!s);
}

/** Ranges offered in the admin dropdown (a custom range can also be set). */
export const AGE_GROUP_OPTIONS = [
  "5-8", "9-12", "11-12", "13-14", "13-17", "15-16", "17-18", "18-29", "18+", "19-24", "25+", "30+",
];

const bnDigits = (s: string) => s.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

const bnTitle = (key: string) =>
  key.endsWith("+") ? `${bnDigits(key.slice(0, -1))} বছর ও তদূর্ধ্ব` : `${bnDigits(key.replace("-", "–"))} বছর`;

/** Admin label, e.g. "১১–১২ বছর (Band A: Age 11–12)". */
export function ageGroupLabel(key: string): string {
  const band = bandByKey(key);
  if (!band) return key;
  return `${bnTitle(key)} (${band.band ? `${band.band}: ` : ""}${band.ageLabel})`;
}

/**
 * The six age bands always shown as banners on the Intelligence Assessment
 * page. Other ranges get a banner as soon as a published test uses them.
 * Clicking one opens /image-quiz/age/:slug with every test in that band.
 */
export interface BandPage {
  key: string;
  slug: string;
  title_bn: string;
  blurb_en: string;
  blurb_bn: string;
}

export const BAND_PAGES: BandPage[] = [
  {
    key: "11-12", slug: "11-12", title_bn: "১১–১২ বছর",
    blurb_en: "Picture puzzles for the last years of primary school: spotting patterns, completing sequences and simple logic.",
    blurb_bn: "প্রাথমিকের শেষ ধাপের জন্য ছবিভিত্তিক ধাঁধা: প্যাটার্ন চেনা, ধারা পূরণ ও সহজ যুক্তি।",
  },
  {
    key: "13-14", slug: "13-14", title_bn: "১৩–১৪ বছর",
    blurb_en: "For early secondary students: harder matrices that test reasoning, attention and visual memory.",
    blurb_bn: "মাধ্যমিকের শুরুর শিক্ষার্থীদের জন্য: যুক্তি, মনোযোগ ও দৃশ্যস্মৃতি যাচাইয়ের ধাঁধা।",
  },
  {
    key: "15-16", slug: "15-16", title_bn: "১৫–১৬ বছর",
    blurb_en: "For SSC-level students: multi-step patterns and abstract reasoning under a steady pace.",
    blurb_bn: "এসএসসি পর্যায়ের শিক্ষার্থীদের জন্য: একাধিক ধাপের প্যাটার্ন ও বিমূর্ত যুক্তি।",
  },
  {
    key: "17-18", slug: "17-18", title_bn: "১৭–১৮ বছর",
    blurb_en: "For HSC-level students: complex visual reasoning that helps with subject and career choices.",
    blurb_bn: "এইচএসসি পর্যায়ের জন্য: জটিল দৃশ্যযুক্তি, যা বিষয় ও ক্যারিয়ার বাছাইয়ে সহায়ক।",
  },
  {
    key: "19-24", slug: "19-24", title_bn: "১৯–২৪ বছর",
    blurb_en: "For university students and young graduates: advanced non-verbal reasoning, normed for your age.",
    blurb_bn: "বিশ্ববিদ্যালয় শিক্ষার্থী ও নবীন স্নাতকদের জন্য: উন্নত অবাচনিক যুক্তি।",
  },
  {
    key: "25+", slug: "25-plus", title_bn: "২৫ বছর ও তদূর্ধ্ব",
    blurb_en: "For working adults: a fair, culture-free measure of reasoning ability, compared with other adults.",
    blurb_bn: "কর্মজীবী প্রাপ্তবয়স্কদের জন্য: সংস্কৃতি-নিরপেক্ষ যুক্তিক্ষমতার পরিমাপ।",
  },
];

export function bandPageByKey(key?: string | null): BandPage | undefined {
  const fixed = BAND_PAGES.find((b) => b.key === key);
  if (fixed) return fixed;
  const band = bandByKey(key);
  if (!band) return undefined;
  const title_bn = bnTitle(band.key);
  return {
    key: band.key,
    slug: band.key.replace("+", "-plus"),
    title_bn,
    blurb_en: `Reasoning and aptitude tests for ${band.ageLabel.replace("Age", "ages")}.`,
    blurb_bn: `${title_bn} বয়সীদের জন্য যুক্তি ও দক্ষতা যাচাইয়ের পরীক্ষা।`,
  };
}

export const bandPageBySlug = (slug?: string) => bandPageByKey(slug?.replace(/-plus$/, "+"));

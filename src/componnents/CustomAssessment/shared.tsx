import LanguageSwitch from "../LanguageSwitch";
/**
 * Shared bits for admin-built ("custom") assessments: the personal-information
 * fields (the same ones the built-in Online Assessments ask for), the saved
 * intake, and the language toggle.
 */

export type Lang = "bn" | "en";

type Opt = { value: string; en: string; bn: string };

export interface IntakeField {
  key: string;
  label: { en: string; bn: string };
  required?: boolean;
  kind: "text" | "email" | "tel" | "select";
  options?: Opt[];
  placeholder?: { en: string; bn: string };
  help?: { en: string; bn: string };
  wide?: boolean;
}

const yrs = (v: string, bnLabel: string): Opt => ({ value: v, en: `${v.replace("-", "–")} years`, bn: `${bnLabel} বছর` });

const AGE_OPTS: Opt[] = [
  yrs("18-24", "১৮–২৪"), yrs("25-29", "২৫–২৯"), yrs("30-34", "৩০–৩৪"),
  yrs("35-39", "৩৫–৩৯"), yrs("40-49", "৪০–৪৯"), { value: "50+", en: "50+ years", bn: "৫০+ বছর" },
];
const GENDER_OPTS: Opt[] = [
  { value: "Female", en: "Female", bn: "নারী" },
  { value: "Male", en: "Male", bn: "পুরুষ" },
  { value: "Non-binary / Other", en: "Other", bn: "অন্যান্য" },
  { value: "Prefer not to say", en: "Prefer not to say", bn: "বলতে অনিচ্ছুক" },
];
const STUDY_OPTS: Opt[] = [
  { value: "HSC or A Level completed", en: "HSC or A Level completed", bn: "এইচএসসি বা এ লেভেল শেষ করেছি" },
  { value: "Currently studying at university", en: "Currently studying at university", bn: "বর্তমানে বিশ্ববিদ্যালয়ে অধ্যয়নরত" },
  { value: "Bachelor's degree completed", en: "Bachelor's degree completed", bn: "স্নাতক শেষ করেছি" },
  { value: "Master's degree completed", en: "Master's degree completed", bn: "স্নাতকোত্তর শেষ করেছি" },
];
const REFERRAL_OPTS: Opt[] = [
  { value: "Friend or family", en: "Friend or family", bn: "বন্ধু বা পরিবার" },
  { value: "Educational institution", en: "Educational institution", bn: "শিক্ষা প্রতিষ্ঠান" },
  { value: "Organisation", en: "Organisation", bn: "প্রতিষ্ঠান" },
  { value: "Social media", en: "Social media", bn: "সামাজিক যোগাযোগমাধ্যম" },
  { value: "Other", en: "Other", bn: "অন্যান্য" },
];

/** Same fields as the built-in assessments; phone is required only for paid ones (the gateway needs it). */
export function intakeFields(paid: boolean): IntakeField[] {
  return [
    { key: "name", label: { en: "Full Name", bn: "পুরো নাম" }, required: true, kind: "text",
      placeholder: { en: "Enter your name...", bn: "আপনার নাম লিখুন..." } },
    { key: "email", label: { en: "Email Address", bn: "ইমেইল ঠিকানা" }, required: true, kind: "email",
      placeholder: { en: "e.g. participant@example.com", bn: "যেমন: example@gmail.com" },
      help: { en: "Your report will be sent to this email.", bn: "আপনার রিপোর্ট এই ঠিকানায় পাঠানো হবে।" } },
    { key: "phone", label: { en: paid ? "Mobile Number" : "Mobile Number (Optional)", bn: paid ? "মোবাইল নম্বর" : "মোবাইল নম্বর (ঐচ্ছিক)" },
      required: paid, kind: "tel", placeholder: { en: "01XXXXXXXXX", bn: "01XXXXXXXXX" } },
    { key: "age", label: { en: "Age Range", bn: "বয়সসীমা" }, required: true, kind: "select", options: AGE_OPTS },
    { key: "gender", label: { en: "Gender", bn: "লিঙ্গ" }, required: true, kind: "select", options: GENDER_OPTS },
    { key: "studyStatus", label: { en: "Current study status", bn: "বর্তমান পড়াশোনার অবস্থা" }, kind: "select", options: STUDY_OPTS },
    { key: "institution", label: { en: "Institution / College (Optional)", bn: "প্রতিষ্ঠান / কলেজ (ঐচ্ছিক)" }, kind: "text",
      placeholder: { en: "Optional", bn: "ঐচ্ছিক" } },
    { key: "referral", label: { en: "Reference (Optional)", bn: "রেফারেন্স (ঐচ্ছিক)" }, kind: "select", options: REFERRAL_OPTS },
  ];
}

export const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_RX = /^\+?[0-9][0-9\s-]{6,18}$/;

export interface SavedIntake {
  participantInfo: Record<string, string>;
  lang: Lang;
  consentAck: boolean;
  consentVersion: string;
  /** Ticked "I agree" under the scale's own instructions and consent. */
  scaleConsent?: boolean;
}

const key = (slug: string) => `wny_custom_intake_${slug}`;

export function saveSessionIntake(slug: string, data: SavedIntake) {
  sessionStorage.setItem(key(slug), JSON.stringify(data));
}

export function readSessionIntake(slug: string): SavedIntake | null {
  try {
    const raw = sessionStorage.getItem(key(slug));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSessionIntake(slug: string) {
  sessionStorage.removeItem(key(slug));
}

export function LangToggle({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  return <LanguageSwitch lang={lang} onChange={onChange} />;
}

/** Shown on every page of an admin's free test run. */
export function TestBanner({ lang }: { lang: Lang }) {
  return (
    <div className="mb-5 bg-amber-50 border border-amber-300 text-amber-900 rounded-lg px-4 py-3 text-sm print:hidden">
      <b>{lang === "bn" ? "পরীক্ষামূলক চালানো (Test run)" : "Test run"}</b> ·{" "}
      {lang === "bn"
        ? "বিনামূল্যে; ফল “পরীক্ষা” হিসেবে চিহ্নিত থাকবে এবং আসল উত্তরের সঙ্গে মিশবে না। কোনো ইমেইল যাবে না।"
        : "Free; the result is marked as a test and kept apart from real answers. No email is sent."}
    </div>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full min-h-screen bg-[#FAF7F2] pt-28 pb-20 px-4 sm:px-6 print:pt-0 print:pb-0 print:px-0 print:bg-white">
      <div className="relative z-10 w-full max-w-5xl mx-auto">{children}</div>
    </div>
  );
}

export function Spinner({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24">
      <div className="w-12 h-12 border-[3px] border-[#A38771] border-t-transparent rounded-full animate-spin" />
      <p className="mt-6 text-[#A38771] font-bold tracking-[0.2em] uppercase text-xs">{text}</p>
    </div>
  );
}

export function Notice({ text }: { text: string }) {
  return (
    <div className="bg-white border border-[#E8E4DC] px-6 py-8 text-center max-w-md mx-auto rounded-xl shadow-sm">
      <p className="text-[#2C3338] font-serif text-lg">{text}</p>
    </div>
  );
}

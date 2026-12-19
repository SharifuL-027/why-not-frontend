import type { ReactNode } from "react";
import FieldError from "../FieldError";

type Lang = "en" | "bn";

/* Policy links open in a new tab so in-progress forms are not lost. */
export function PolicyLink({ to, children }: { to: "/terms" | "/privacy" | "/refunds" | string; children: ReactNode }) {
  return (
    <a
      href={to}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-[#8A6E58] underline underline-offset-2 decoration-[#D9CBBE] hover:text-[#222222]"
    >
      {children}
    </a>
  );
}

const L = {
  terms: { en: "Terms of Service", bn: "সেবার শর্তাবলী" },
  privacy: { en: "Privacy Policy", bn: "গোপনীয়তা নীতিমালা" },
  refunds: { en: "Refund Policy", bn: "রিফান্ড নীতিমালা" },
};

/** Unchecked-by-default checkbox row. */
export function PolicyCheckbox({
  id,
  checked,
  onChange,
  required = false,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label
      htmlFor={id}
      className="flex items-start gap-3 cursor-pointer select-none bg-white border border-[#EAEFF0] p-3.5 rounded-sm hover:border-[#A38771] transition-colors"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        required={required}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-4 h-4 shrink-0 accent-[#A38771] cursor-pointer"
      />
      <span className="text-xs sm:text-[13px] text-[#2C3338] leading-snug">{children}</span>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Pre-test informed consent summary (Privacy §7, §10; Terms §4, §7)     */
/* ------------------------------------------------------------------ */

export function TestDataNotice({ lang = "en", kind = "test" }: { lang?: Lang; kind?: "test" | "selection" | "iq" }) {
  const en = {
    title: "Before you begin: your data",
    items: [
      kind === "selection"
        ? "We collect your name, the position applied for, your answers and your consent record. Your report is shared only with the organisation that nominated you."
        : "We collect the details on this form, your answers, the date taken and your consent record.",
      "Your individual answers are permanently deleted as soon as your report is generated.",
      kind === "selection"
        ? "The report is kept for 1 year, then permanently deleted. You may ask us for a copy of your own report."
        : "Your report is kept for 1 year so you can view or download it again, then permanently deleted.",
      kind === "iq"
        ? "The result describes how you performed on one test on one day. It is not a measure of your worth or a diagnosis."
        : "Results describe patterns in your answers. They are not a medical or psychiatric diagnosis.",
    ],
    tail: (
      <>
        Full details: <PolicyLink to="/privacy#online-tests">{L.privacy.en}</PolicyLink> ·{" "}
        <PolicyLink to="/terms#what-our-services-are-not">{L.terms.en}</PolicyLink>
      </>
    ),
  };
  const bn = {
    title: "শুরু করার আগে: আপনার তথ্য",
    items: [
      kind === "selection"
        ? "আমরা আপনার নাম, আবেদনকৃত পদ, উত্তর ও সম্মতির রেকর্ড সংগ্রহ করি। প্রতিবেদন শুধু মনোনয়নকারী প্রতিষ্ঠানের সঙ্গে শেয়ার করা হয়।"
        : "আমরা এই ফর্মের তথ্য, আপনার উত্তর, পরীক্ষার তারিখ ও সম্মতির রেকর্ড সংগ্রহ করি।",
      "প্রতিবেদন তৈরি হওয়ার সঙ্গে সঙ্গে আপনার পৃথক উত্তরগুলো স্থায়ীভাবে মুছে ফেলা হয়।",
      "প্রতিবেদনটি ১ বছর সংরক্ষিত থাকে যাতে আপনি আবার দেখতে বা ডাউনলোড করতে পারেন, এরপর স্থায়ীভাবে মুছে ফেলা হয়।",
      kind === "iq"
        ? "ফলাফলটি একদিনের একটি পরীক্ষায় আপনার পারফরম্যান্স বোঝায়। এটি আপনার মূল্যের মাপকাঠি বা রোগ নির্ণয় নয়।"
        : "ফলাফল আপনার উত্তরের ধরন বর্ণনা করে। এটি কোনো চিকিৎসা বা মনোরোগ সংক্রান্ত রোগ নির্ণয় নয়।",
    ],
    tail: (
      <>
        বিস্তারিত: <PolicyLink to="/privacy#online-tests">{L.privacy.bn}</PolicyLink> ·{" "}
        <PolicyLink to="/terms#what-our-services-are-not">{L.terms.bn}</PolicyLink>
      </>
    ),
  };
  const t = lang === "bn" ? bn : en;

  return (
    <div className="border border-[#EAEFF0] border-l-3 border-l-[#A38771] bg-white rounded-sm p-4 sm:p-5 text-left">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A38771] mb-2.5">{t.title}</p>
      <ul className="space-y-1.5 mb-3">
        {t.items.map((item) => (
          <li key={item} className="flex gap-2.5 text-xs sm:text-[13px] leading-relaxed text-[#4A4A4A]">
            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#A38771]" aria-hidden />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-[#596573]">{t.tail}</p>
    </div>
  );
}

/** Label for the required test-consent checkbox. */
export function TestConsentLabel({ lang = "en" }: { lang?: Lang }) {
  return lang === "bn" ? (
    <>
      আমার বয়স ১৮ বা তার বেশি (অথবা আমি ১৮ বছরের কম বয়সী অংশগ্রহণকারীর অভিভাবক), আমি উপরের তথ্য পড়েছি এবং{" "}
      <PolicyLink to="/terms">{L.terms.bn}</PolicyLink> ও <PolicyLink to="/privacy">{L.privacy.bn}</PolicyLink> অনুযায়ী
      অংশগ্রহণে সম্মতি দিচ্ছি। <span className="text-red-500">*</span>
    </>
  ) : (
    <>
      I am 18 or older (or the parent/guardian of a participant under 18), I have read the information above, and I
      consent to take part under the <PolicyLink to="/terms">{L.terms.en}</PolicyLink> and{" "}
      <PolicyLink to="/privacy">{L.privacy.en}</PolicyLink>. <span className="text-red-500">*</span>
    </>
  );
}

/** Label for the optional research checkbox (Privacy §10). */
export function ResearchConsentLabel({ lang = "en" }: { lang?: Lang }) {
  return lang === "bn" ? (
    <>
      <strong>ঐচ্ছিক:</strong> এই প্রশ্নমালার নির্ভুলতা যাচাইয়ের গবেষণার জন্য আমার উত্তরগুলো নাম, ইমেইল বা ফোন নম্বর ছাড়া
      বেনামে সংরক্ষণ করা যেতে পারে। এগুলো আমার সঙ্গে যুক্ত করা যাবে না। সম্মতি না দিলেও আমার প্রতিবেদন বা সেবায় কোনো পরিবর্তন
      হবে না।
    </>
  ) : (
    <>
      <strong>Optional:</strong> My answers may be kept anonymously, without my name, email or phone number, for research
      to confirm this questionnaire's accuracy. They cannot be linked back to me. Saying no makes no difference to my
      report or service.
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Booking / checkout summary (Terms §8, Refund Policy §2)              */
/* ------------------------------------------------------------------ */

type BookingKind = "counselling" | "workshop" | "test";

const CANCELLATION: Record<BookingKind, { en: string[]; bn: string[] }> = {
  counselling: {
    en: [
      "Cancel at least 24 hours before: full refund.",
      "Cancel less than 24 hours before: 50% refund.",
      "Not attending without notice: no refund.",
    ],
    bn: [
      "সেশনের অন্তত ২৪ ঘণ্টা আগে বাতিল: সম্পূর্ণ রিফান্ড।",
      "২৪ ঘণ্টার কম সময় আগে বাতিল: ৫০% রিফান্ড।",
      "না জানিয়ে অনুপস্থিত: রিফান্ড নেই।",
    ],
  },
  workshop: {
    en: [
      "Cancel at least 7 days before: full refund.",
      "Cancel 3 to 6 days before: 50% refund.",
      "Less than 3 days or not attending: no refund, but you may send someone in your place or move once to a later workshop, if seats are available.",
    ],
    bn: [
      "অন্তত ৭ দিন আগে বাতিল: সম্পূর্ণ রিফান্ড।",
      "৩ থেকে ৬ দিন আগে বাতিল: ৫০% রিফান্ড।",
      "৩ দিনের কম সময় আগে বা অনুপস্থিত: রিফান্ড নেই, তবে আসন থাকলে অন্য কাউকে পাঠাতে বা একবার পরের ওয়ার্কশপে যেতে পারবেন।",
    ],
  },
  test: {
    en: [
      "Full refund if you ask within 7 days of payment and have not started the test.",
      "No refund once the test is started or the report is generated, except for a technical fault on our side.",
    ],
    bn: [
      "পেমেন্টের ৭ দিনের মধ্যে এবং পরীক্ষা শুরু না করে থাকলে সম্পূর্ণ রিফান্ড।",
      "পরীক্ষা শুরু বা প্রতিবেদন তৈরি হলে রিফান্ড নেই, তবে আমাদের কারিগরি ত্রুটি হলে ব্যতিক্রম।",
    ],
  },
};

export function BookingSummary({
  kind,
  lang = "en",
  priceText,
  note,
}: {
  kind: BookingKind;
  lang?: Lang;
  /** e.g. "৳ 1,200" — shown when known. */
  priceText?: string;
  /** Extra line, e.g. how payment is arranged for this flow. */
  note?: ReactNode;
}) {
  const isBn = lang === "bn";
  return (
    <div className="border border-[#EFECE5] bg-[#FCFAF6] rounded-sm p-4 sm:p-5 text-left">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A38771] mb-3">
        {isBn ? "বুকিং ও বাতিলের সারসংক্ষেপ" : "Booking & cancellation summary"}
      </p>
      <dl className="grid gap-3 sm:grid-cols-2 text-xs sm:text-[13px] leading-relaxed text-[#4A4A4A]">
        <div>
          <dt className="font-semibold text-[#222222] mb-0.5">{isBn ? "মূল্য" : "Price"}</dt>
          <dd>
            {priceText ? <strong className="text-[#222222]">{priceText}</strong> : null}
            {priceText ? " · " : ""}
            {isBn
              ? "সব মূল্য বাংলাদেশি টাকায় (BDT), প্রযোজ্য ভ্যাটসহ, অন্যথা উল্লেখ না থাকলে।"
              : "All prices in Bangladesh Taka (BDT), VAT included unless stated otherwise."}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-[#222222] mb-0.5">{isBn ? "নিরাপদ পেমেন্ট" : "Secure payment"}</dt>
          <dd>
            {isBn
              ? "অনলাইন পেমেন্ট SSLCOMMERZ এর মাধ্যমে সম্পন্ন হয়। আমরা কখনো আপনার কার্ড নম্বর, PIN, OTP বা ওয়ালেট পাসওয়ার্ড দেখি বা সংরক্ষণ করি না।"
              : "Online payments are processed by SSLCOMMERZ. We never see or store your card number, PIN, OTP or wallet password."}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="font-semibold text-[#222222] mb-0.5">{isBn ? "বাতিল ও রিফান্ড" : "Cancellation"}</dt>
          <dd>
            <ul className="space-y-0.5">
              {CANCELLATION[kind][lang].map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="text-[#A38771]" aria-hidden>
                    –
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
      {note && <p className="mt-3 text-xs text-[#596573]">{note}</p>}
      <p className="mt-3 pt-3 border-t border-[#EFECE5] text-xs text-[#596573]">
        <PolicyLink to="/refunds">{L.refunds[lang]}</PolicyLink> · <PolicyLink to="/terms">{L.terms[lang]}</PolicyLink> ·{" "}
        <PolicyLink to="/privacy">{L.privacy[lang]}</PolicyLink>
      </p>
    </div>
  );
}

export function BookingConsentLabel({ lang = "en", kind }: { lang?: Lang; kind: BookingKind }) {
  const what =
    kind === "counselling"
      ? { en: "counselling", bn: "কাউন্সেলিং" }
      : kind === "workshop"
      ? { en: "session/workshop", bn: "সেশন/ওয়ার্কশপ" }
      : { en: "assessment", bn: "মূল্যায়ন" };
  return lang === "bn" ? (
    <>
      আমার বয়স ১৮ বা তার বেশি (অথবা আমি অভিভাবক হিসেবে বুক করছি), আমি উপরের সারসংক্ষেপ পড়েছি এবং এই {what.bn}-এর জন্য{" "}
      <PolicyLink to="/terms">{L.terms.bn}</PolicyLink>, <PolicyLink to="/refunds">{L.refunds.bn}</PolicyLink> ও{" "}
      <PolicyLink to="/privacy">{L.privacy.bn}</PolicyLink> মেনে নিচ্ছি। <span className="text-red-500">*</span>
    </>
  ) : (
    <>
      I am 18 or older (or booking as a parent/guardian), I have read the summary above, and I agree to the{" "}
      <PolicyLink to="/terms">{L.terms.en}</PolicyLink>, <PolicyLink to="/refunds">{L.refunds.en}</PolicyLink> and{" "}
      <PolicyLink to="/privacy">{L.privacy.en}</PolicyLink> for this {what.en} booking.{" "}
      <span className="text-red-500">*</span>
    </>
  );
}

/**
 * Required agreement shown directly above the pay button of every paid checkout.
 * Always starts unticked; startCheckout() refuses to run without it.
 */
export function CheckoutTerms({
  lang = "en",
  checked,
  onChange,
  showError,
}: {
  lang?: Lang;
  checked: boolean;
  onChange: (v: boolean) => void;
  showError: boolean;
}) {
  return (
    <div>
      <PolicyCheckbox id="checkout-terms" checked={checked} onChange={onChange} required>
        {lang === "bn" ? (
          <>
            আমি <PolicyLink to="/terms">{L.terms.bn}</PolicyLink>, <PolicyLink to="/privacy">{L.privacy.bn}</PolicyLink> ও{" "}
            <PolicyLink to="/refunds">{L.refunds.bn}</PolicyLink> পড়েছি এবং এগুলোতে সম্মত আছি।
          </>
        ) : (
          <>
            I have read and agree to the <PolicyLink to="/terms">{L.terms.en}</PolicyLink>,{" "}
            <PolicyLink to="/privacy">{L.privacy.en}</PolicyLink> and <PolicyLink to="/refunds">{L.refunds.en}</PolicyLink>
          </>
        )}{" "}
        <span className="text-red-500">*</span>
      </PolicyCheckbox>
      <FieldError show={showError && !checked}>
        {lang === "bn" ? "পেমেন্ট করতে এই ঘরে টিক দিন।" : "Please tick this box to continue to payment."}
      </FieldError>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Report footer note (shown on screen and in the printed PDF)          */
/* ------------------------------------------------------------------ */

export function ReportRetentionNote({ lang = "en", className = "" }: { lang?: Lang; className?: string }) {
  return (
    <div
      role="note"
      className={`report-retention-note max-w-[210mm] mx-auto mt-8 border-t border-[#D9CBBE] pt-4 px-2 text-center text-[11px] sm:text-xs leading-relaxed text-[#596573] break-inside-avoid ${className}`}
    >
      {lang === "bn" ? (
        <p>
          এই প্রতিবেদনটি আপনার উত্তরের ধরন বর্ণনা করে এবং এটি কোনো চিকিৎসা বা মনোরোগ সংক্রান্ত রোগ নির্ণয় নয়। প্রতিবেদন তৈরির
          তারিখ থেকে ১ বছর সংরক্ষিত থাকে—অনুগ্রহ করে ডাউনলোড করে একটি কপি নিজের কাছে রাখুন।
        </p>
      ) : (
        <p>
          This report describes patterns in your answers and is not a medical or psychiatric diagnosis. Reports are stored
          for 1 year from generation—please download and save a copy for your records.
        </p>
      )}
      <p className="mt-1 text-[10px] text-[#8A939C]">
        WHY NOT YOU · whynotyoupsy.com/privacy
      </p>
    </div>
  );
}

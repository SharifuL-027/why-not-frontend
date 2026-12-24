import React from "react";
import {
  ASSESSMENT_INTRO_CONFIG,
  resolveScaleKey,
  toBengaliDigits,
  type Language,
} from "../data/assessmentIntroConfig";
import AssessmentDiagram from "./AssessmentDiagram";

export interface AssessmentCoverPageProps {
  scaleKey?: string;
  language?: Language;
  participantName?: string;
  reportId?: string;
  date?: string;
  reference?: string;
  age?: string | number;
  sex?: string;
  role?: string;
  childrenInfo?: string;
  formType?: string;
  marriageDuration?: string;
  ageRange?: string;
  isSample?: boolean;
  classGrade?: string;
  groupLabel?: string;
}

const BRAND_LOGO_URL =
  "https://res.cloudinary.com/dsrs8hryx/image/upload/f_auto,q_auto,w_400,c_limit/v1790161331/WhatsApp_Image_2026-08-17_at_12.05.48_AM-removebg-preview_o66w0p.png";

type SampleData = (typeof ASSESSMENT_INTRO_CONFIG)[string]["sampleData"];

/** Same fields with every value replaced by a dash. The form name describes the test, not the person, so it stays. */
function withoutPerson(sample: SampleData): SampleData {
  return Object.fromEntries(
    Object.entries(sample).map(([key, value]) => [
      key,
      key === "form_type" || !value ? value : typeof value === "string" ? "—" : { en: "—", bn: "—" },
    ])
  ) as unknown as SampleData;
}

export const AssessmentCoverPage: React.FC<AssessmentCoverPageProps> = ({
  scaleKey = "cfi",
  language = "en",
  participantName,
  reportId,
  date,
  reference,
  age,
  sex,
  role,
  childrenInfo,
  formType,
  marriageDuration,
  ageRange,
  isSample = false,
  classGrade,
  groupLabel,
}) => {
  const resolvedKey = resolveScaleKey(scaleKey);
  const scale = ASSESSMENT_INTRO_CONFIG[resolvedKey] || ASSESSMENT_INTRO_CONFIG.cfi;
  const content = scale[language];
  // Demo details only on a sample report; on a real one a missing detail is a dash.
  const sample = isSample ? scale.sampleData : withoutPerson(scale.sampleData);

  const pName =
    participantName ||
    (language === "bn" ? sample.participant_name.bn : sample.participant_name.en);

  const rId = reportId || sample.report_id;
  const dispReportId = language === "bn" ? toBengaliDigits(rId) : rId;

  const dispDate =
    date || (language === "bn" ? sample.date.bn : sample.date.en);

  const dispReference =
    reference || (language === "bn" ? sample.reference.bn : sample.reference.en);

  const rawAge = age !== undefined && age !== null && age !== "" ? String(age) : sample.age?.[language] || "";
  const dispAge = language === "bn" && rawAge ? toBengaliDigits(rawAge) : rawAge;

  const rawSex =
    sex || (sample.sex ? (language === "bn" ? sample.sex.bn : sample.sex.en) : "");
  const dispSex =
    language === "bn"
      ? rawSex === "Female" || rawSex === "নারী"
        ? "নারী"
        : rawSex === "Male" || rawSex === "পুরুষ"
        ? "পুরুষ"
        : rawSex
      : rawSex === "Female" || rawSex === "নারী"
      ? "Female"
      : rawSex === "Male" || rawSex === "পুরুষ"
      ? "Male"
      : rawSex;

  const dispRole =
    role || (sample.role ? (language === "bn" ? sample.role.bn : sample.role.en) : "");

  const dispChildren =
    childrenInfo ||
    (sample.children_info
      ? language === "bn"
        ? sample.children_info.bn
        : sample.children_info.en
      : "");

  const dispFormType =
    formType ||
    (sample.form_type
      ? language === "bn"
        ? sample.form_type.bn
        : sample.form_type.en
      : "");

  const dispDuration =
    marriageDuration ||
    (sample.marriage_duration
      ? language === "bn"
        ? sample.marriage_duration.bn
        : sample.marriage_duration.en
      : "");

  const dispAgeRange =
    ageRange ||
    (sample.age_range
      ? language === "bn"
        ? sample.age_range.bn
        : sample.age_range.en
      : "");

  // Key-value map for card fields
  const dynamicValues: Record<string, string> = {
    age: dispAge,
    report_id: dispReportId,
    date: dispDate,
    reference: dispReference,
    ageSex: dispSex ? `${dispAge} · ${dispSex}` : dispAge,
    role: dispRole,
    children_info: dispChildren,
    form_type: dispFormType,
    marriage_duration: dispDuration,
    age_range: dispAgeRange,
    language_label: language === "bn" ? "বাংলা" : "English",
  };

  const isMcrrs = resolvedKey === "mcrrs";

  return (
    <section className="report-cover relative mx-auto mb-8 flex min-h-[280mm] w-full max-w-[210mm] flex-col border-[3px] border-double border-[#A68966] bg-[#F7F3EB] p-4 sm:p-10 text-[#1B365D] shadow-sm print:mb-0 print:min-h-[268mm] print:p-7 print:max-w-none print:shadow-none overflow-hidden">

      {/* ── SAMPLE REPORT diagonal watermark ── */}
      {isSample && (
        <div
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center select-none"
          aria-hidden="true"
        >
          <span
            style={{
              transform: "rotate(-40deg)",
              fontSize: "clamp(2.8rem, 10vw, 5.5rem)",
              fontWeight: 900,
              fontFamily: "serif",
              letterSpacing: "0.08em",
              color: "rgba(163,135,113,0.22)",
              whiteSpace: "nowrap",
              userSelect: "none",
              lineHeight: 1,
            }}
          >
            {language === "bn" ? "নমুনা প্রতিবেদন" : "SAMPLE REPORT"}
          </span>
        </div>
      )}
      
      {/* Top Bar Header */}
      <div className="flex items-center justify-between border-b border-[#A68966]/40 pb-3 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#A68966]">
        <span>
          {language === "en"
            ? "WHY NOT YOU · PSYCHOLOGICAL SERVICES"
            : "হোয়াই নট ইউ · সাইকোলজিক্যাল সার্ভিসেস"}
        </span>
        <span className="text-[#5B8C5A] tracking-[0.25em]">
          {language === "en" ? "CONFIDENTIAL" : "গোপনীয়"}
        </span>
      </div>

      {/* Brand Header */}
      <div className="mt-8 print:mt-4 flex flex-col items-center text-center">
        <img
          src={BRAND_LOGO_URL}
          alt="Why Not You Logo"
          className="h-16 sm:h-20 print:h-16 w-auto object-contain drop-shadow-xs"
        />
        <span className="mt-2 text-xs font-bold uppercase tracking-[0.3em] text-[#5B8C5A]">
          — WHY NOT YOU —
        </span>

        {/* Report Category & Main Title */}
        <p className="mt-6 print:mt-4 text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-[#A68966]">
          {content.category}
        </p>
        <div className="my-2 h-[1.5px] w-16 bg-[#A68966]/60" />
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black tracking-tight text-[#1B365D] leading-tight max-w-2xl">
          {content.title}
        </h1>
        {content.subtitle && (
          <p className="mt-2 text-sm sm:text-base font-bold tracking-[0.25em] text-[#5B8C5A] uppercase">
            {content.subtitle}
          </p>
        )}
        <p className="mt-3 text-sm sm:text-base italic text-stone-600 max-w-xl">
          {content.tagline}
        </p>
      </div>

      {/* Center SVG Infographic Diagram */}
      <div className="my-8 print:my-4 flex justify-center items-center">
        <AssessmentDiagram
          type={scale.diagramType}
          labels={content.diagramLabels}
          centerText={content.diagramCenterText}
        />
      </div>

      {/* Participant Info Card */}
      <div className="mt-auto rounded-xs border border-[#A68966] bg-[#FFFFFF] p-5 sm:p-7 print:p-5 shadow-xs">
        <div className="text-center">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.25em] text-[#A68966]">
            {content.participantCard.preparedForLabel}
          </span>
          <h2 className="mt-1 text-xl sm:text-2xl font-serif font-bold text-[#1B365D] tracking-tight">
            {isMcrrs
              ? language === "bn"
                ? `রেফারেন্স ${dispReportId}`
                : `Reference ${dispReportId}`
              : pName}
          </h2>
        </div>

        <div className="my-4 h-[1px] w-full bg-[#A68966]/30" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
          {content.participantCard.fields.map((field) => (
            <div key={field.label} className="flex justify-between items-baseline border-b border-stone-200/80 pb-1.5 text-xs sm:text-sm">
              <span className="font-semibold text-stone-500 uppercase tracking-wider text-[11px]">
                {field.label}:
              </span>
              <span className="font-bold text-[#1B365D]">
                {dynamicValues[field.key] || "—"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 print:mt-4 border-t border-[#A68966]/30 pt-3 text-center text-[10px] sm:text-[11px] leading-relaxed text-stone-500">
        <p>
          {language === "en"
            ? "This report is confidential and is written for the person named above."
            : "এই প্রতিবেদন গোপনীয় এবং শুধু ওপরে উল্লিখিত ব্যক্তির জন্য লেখা।"}
        </p>
        <p className="mt-1 text-stone-400 font-mono text-[10px]">
          {language === "en"
            ? "whynotyoupsy.com · whynotyou.psy@gmail.com · 01711-902441"
            : "whynotyoupsy.com · whynotyou.psy@gmail.com · ০১৭১১-৯০২৪৪১"}
        </p>
      </div>

    </section>
  );
};

export default AssessmentCoverPage;

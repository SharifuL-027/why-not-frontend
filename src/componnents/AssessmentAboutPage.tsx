import React from "react";
import {
  ASSESSMENT_INTRO_CONFIG,
  resolveScaleKey,
  toBengaliDigits,
  type Language,
} from "../data/assessmentIntroConfig";

export interface AssessmentAboutPageProps {
  scaleKey?: string;
  language?: Language;
  reportId?: string;
}

const BRAND_LOGO_URL =
  "https://res.cloudinary.com/dsrs8hryx/image/upload/f_auto,q_auto,w_400,c_limit/v1790161331/WhatsApp_Image_2026-08-17_at_12.05.48_AM-removebg-preview_o66w0p.png";

export const AssessmentAboutPage: React.FC<AssessmentAboutPageProps> = ({
  scaleKey = "cfi",
  language = "en",
  reportId,
}) => {
  const resolvedKey = resolveScaleKey(scaleKey);
  const scale = ASSESSMENT_INTRO_CONFIG[resolvedKey] || ASSESSMENT_INTRO_CONFIG.cfi;
  const content = scale[language];
  const about = content.about;
  const sample = scale.sampleData;

  const rId = reportId || sample.report_id;
  const dispReportId = language === "bn" ? toBengaliDigits(rId) : rId;

  return (
    <section className="report-about mx-auto mb-8 min-h-[280mm] w-full max-w-[210mm] border-[3px] border-double border-[#A68966] bg-[#F7F3EB] p-4 sm:p-10 text-[#1B365D] shadow-sm print:mb-0 print:min-h-[268mm] print:px-7 print:py-5 print:max-w-none print:shadow-none flex flex-col justify-between">
      
      <div>
        {/* Top Running Header */}
        <div className="flex items-center justify-between border-b border-[#A68966] pb-3 text-xs">
          <div className="flex items-center gap-3">
            <img src={BRAND_LOGO_URL} alt="Why Not You" className="h-6 w-auto object-contain" />
            <span className="font-bold tracking-widest text-[#A68966] uppercase text-[10px] sm:text-[11px]">
              {about.headerLeft}
            </span>
          </div>
          <span className="font-mono text-[11px] font-semibold text-stone-500">
            {dispReportId}
          </span>
        </div>

        {/* Section Title */}
        <div className="mt-8 print:mt-4 flex items-baseline gap-3">
          <span className="font-serif text-3xl sm:text-4xl font-bold text-[#A68966]">
            01
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1B365D] tracking-tight">
            {language === "en" ? "About this assessment" : "এই মূল্যায়ন সম্পর্কে"}
          </h2>
        </div>

        {/* Lead Quote Block */}
        <blockquote className="mt-5 print:mt-3 border-l-4 border-[#5B8C5A] pl-5 py-1 text-base sm:text-lg print:text-[15px] italic font-medium leading-relaxed text-[#1B365D] bg-white/40">
          “{about.leadQuote}”
        </blockquote>

        {/* Main Grid: 68% Left (Paragraphs) / 32% Right (At A Glance) */}
        <div className="mt-8 print:mt-4 grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-8 print:gap-6 items-start">
          
          {/* Left: 3 Detailed Verbatim Paragraphs */}
          <div className="md:col-span-8 print:col-span-8 space-y-4 print:space-y-2.5 text-xs sm:text-[13px] print:text-[11px] leading-relaxed text-stone-700">
            {about.paragraphs.map((para, index) => (
              <p key={index} className="text-left sm:text-justify font-sans leading-6 print:leading-[1.5]">
                {para}
              </p>
            ))}
          </div>

          {/* Right: AT A GLANCE (#EAE3D5 Card) */}
          <aside className="md:col-span-4 print:col-span-4 rounded-xs border border-[#A68966]/40 bg-[#EAE3D5] p-5 print:p-4 shadow-2xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.25em] text-[#A68966] border-b border-[#A68966]/30 pb-2">
              {about.atAGlanceTitle}
            </h3>
            <div className="mt-4 print:mt-3 space-y-3 print:space-y-2">
              {about.atAGlanceItems.map((item, idx) => (
                <div key={idx} className="border-b border-[#A68966]/20 pb-2.5 last:border-b-0 last:pb-0">
                  <span className="block font-serif text-2xl font-bold text-[#1B365D] leading-none">
                    {item.value}
                  </span>
                  <span className="text-[11px] font-semibold text-stone-600 uppercase tracking-wider">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </aside>

        </div>

        {/* Table of Contents Box (#EBF1EC Soft Sage Green Card) */}
        <div className="mt-8 print:mt-4 rounded-xs border border-[#5B8C5A]/30 bg-[#EBF1EC] p-6 print:p-4 shadow-2xs">
          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-[#5B8C5A]">
            {about.tocTitle}
          </h3>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 print:gap-y-1.5 text-xs sm:text-[12.5px] print:text-[11.5px] leading-snug">
            {about.tocItems.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <span className="font-mono font-bold text-[#5B8C5A] text-[11px] shrink-0 pt-0.5">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-[#1B365D] font-medium">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Usage Callout Box (#FFFFFF card with 3px solid #A68966 left border) */}
        <div className="mt-6 print:mt-3 rounded-xs border-l-4 border-[#A68966] border-y border-r border-stone-200 bg-[#FFFFFF] p-5 print:p-3.5 shadow-2xs">
          <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#A68966] mb-1.5">
            {about.guideTitle}
          </h4>
          <p className="text-xs sm:text-[12.5px] print:text-[11.5px] leading-relaxed text-stone-700">
            {about.guideText}
          </p>
        </div>

        {/* Privacy Strip with Shield Icon */}
        <div className="mt-5 print:mt-3 flex items-center gap-3 rounded-xs bg-[#5B8C5A]/10 border border-[#5B8C5A]/30 px-4 py-2.5 text-[11px] text-[#1B365D]">
          <svg className="w-5 h-5 text-[#5B8C5A] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <span className="leading-snug">{about.privacyText}</span>
        </div>
      </div>

      {/* Bottom Footer & Academic Citations */}
      <div className="mt-8 print:mt-4 border-t border-[#A68966] pt-4 print:pt-2.5 text-[10px] text-stone-500 leading-relaxed">
        <p className="font-sans text-stone-600 mb-2">
          <strong className="font-bold text-[#A68966]">
            {language === "en" ? "SOURCES" : "তথ্যসূত্র"}
          </strong>{" "}
          {about.sources.replace(/^SOURCES\s*/, "").replace(/^তথ্যসূত্র\s*/, "")}
        </p>
        <div className="flex items-center justify-between text-stone-400 font-mono pt-1">
          <span>whynotyoupsy.com · {scale.code}</span>
          <span className="font-bold text-[#A68966]">
            {language === "en" ? "Page 2" : "পৃষ্ঠা ২"}
          </span>
        </div>
      </div>

    </section>
  );
};

export default AssessmentAboutPage;

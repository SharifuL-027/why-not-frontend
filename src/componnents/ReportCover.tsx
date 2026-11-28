import React, { useState, type ReactNode } from "react";
import { ReportRetentionNote } from "./Legal/PolicyNotices";
import { Link } from "react-router-dom";
import { ReportLanguageContext, type ReportLanguage } from "./ReportLanguageContext";
import AssessmentCoverPage from "./AssessmentCoverPage";
import AssessmentAboutPage from "./AssessmentAboutPage";
import { resolveScaleKey } from "../data/assessmentIntroConfig";

export interface ReportCoverProps {
  reportType: "cfi" | "mcrr" | "rrs" | "mhs" | "fadss" | "pcs" | string;
  name?: string;
  date?: string;
  reportId?: string;
  reference?: string;
  age?: string | number;
  sex?: string;
  role?: string;
  childrenInfo?: string;
  formType?: string;
  marriageDuration?: string;
  ageRange?: string;
  isSample?: boolean;
  children?: ReactNode;
}

export { AssessmentCoverPage, AssessmentAboutPage };

export function CoverPage({
  reportType,
  name,
  date,
  reportId,
  reference,
  language,
  age,
  sex,
  role,
  childrenInfo,
  formType,
  marriageDuration,
  ageRange,
  isSample,
}: Omit<ReportCoverProps, "children"> & {
  language: ReportLanguage;
  onLanguageChange?: (lang: ReportLanguage) => void;
}) {
  return (
    <AssessmentCoverPage
      scaleKey={reportType}
      language={language}
      participantName={name}
      reportId={reportId}
      date={date}
      reference={reference}
      age={age}
      sex={sex}
      role={role}
      childrenInfo={childrenInfo}
      formType={formType}
      marriageDuration={marriageDuration}
      ageRange={ageRange}
      isSample={isSample}
    />
  );
}

export function AboutPageWrapper({
  reportType,
  language,
  reportId,
}: {
  reportType: string;
  language: ReportLanguage;
  reportId?: string;
}) {
  return (
    <AssessmentAboutPage
      scaleKey={reportType}
      language={language}
      reportId={reportId}
    />
  );
}

export default function ReportCover({
  reportType,
  name,
  date,
  reportId,
  reference,
  age,
  sex,
  role,
  childrenInfo,
  formType,
  marriageDuration,
  ageRange,
  isSample = false,
  children,
}: ReportCoverProps) {
  const [language, setLanguage] = useState<ReportLanguage>("en");
  const scaleKey = resolveScaleKey(reportType);

  return (
    <ReportLanguageContext.Provider value={{ language, setLanguage }}>
      <div className="report-cover-shell min-h-screen bg-[#F7F3EB] px-3 pt-24 pb-12 text-[#1B365D] sm:px-6 lg:pt-28 print:bg-white print:px-0 print:py-0">
        
        {/* Navigation & Action Bar (Hidden during print) */}
        <div className="mx-auto mb-6 flex w-full max-w-[210mm] items-center justify-between gap-3 print:hidden">
          <Link
            to="/tests"
            className="text-xs font-bold uppercase tracking-wider text-[#7A8691] hover:text-[#1B365D] transition-colors"
          >
            ← {language === "en" ? "Assessment Directory" : "অ্যাসেসমেন্ট ডিরেক্টরি"}
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLanguage((current) => (current === "en" ? "bn" : "en"))}
              className="rounded-xs bg-[#1B365D] hover:bg-[#12243e] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-all cursor-pointer"
            >
              {language === "en" ? "বাংলা সংস্করণ" : "English Version"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xs bg-[#5B8C5A] hover:bg-[#487247] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4H7v4a2 2 0 002 2zM9 9h6a2 2 0 002-2V4a2 2 0 00-2-2H9a2 2 0 00-2 2v3a2 2 0 002 2z" />
              </svg>
              <span>{language === "en" ? "Download / Print PDF" : "ডাউনলোড / প্রিন্ট PDF"}</span>
            </button>
          </div>
        </div>

        {/* Page 1: Cover Page */}
        <CoverPage
          reportType={scaleKey}
          name={name}
          date={date}
          reportId={reportId}
          reference={reference}
          age={age}
          sex={sex}
          role={role}
          childrenInfo={childrenInfo}
          formType={formType}
          marriageDuration={marriageDuration}
          ageRange={ageRange}
          isSample={isSample}
          language={language}
          onLanguageChange={setLanguage}
        />

        {/* Page 2: About This Assessment */}
        <AboutPageWrapper
          reportType={scaleKey}
          language={language}
          reportId={reportId}
        />

        {/* Page 3+: Child Report Content */}
        {children && <div className="report-detail mt-8">{children}</div>}

        <ReportRetentionNote lang={language} />

      </div>
    </ReportLanguageContext.Provider>
  );
}

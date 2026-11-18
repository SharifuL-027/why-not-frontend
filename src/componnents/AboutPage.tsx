import React, { type ReactNode } from "react";
import { useReportLanguage } from "./ReportLanguageContext";
import AssessmentAboutPage from "./AssessmentAboutPage";

export interface AboutPageConfig {
  reportKey?: string;
  sectionTitle?: string;
  quote?: string;
  paragraphs?: string[];
  sidebarTitle?: string;
  sidebarStats?: string[];
  cardTitle?: string;
  items?: string[];
  guideTitle?: string;
  guideText?: string;
  footerPrivacy?: string;
}

export default function AboutPage({
  config,
  children,
}: {
  config: AboutPageConfig;
  children?: ReactNode;
}) {
  const sharedLanguage = useReportLanguage();
  const lang = sharedLanguage?.language || "en";
  const scaleKey = config.reportKey || "cfi";

  return (
    <div className="w-full">
      <AssessmentAboutPage scaleKey={scaleKey} language={lang} />
      {children}
    </div>
  );
}

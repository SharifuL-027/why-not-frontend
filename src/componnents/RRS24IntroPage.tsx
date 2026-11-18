import React from "react";
import AssessmentAboutPage from "./AssessmentAboutPage";
import { type Language } from "../data/assessmentIntroConfig";

export interface RRS24IntroPageProps {
  language?: Language;
  reportId?: string;
}

export const RRS24IntroPage: React.FC<RRS24IntroPageProps> = ({
  language = "en",
  reportId,
}) => {
  return (
    <AssessmentAboutPage
      scaleKey="rrs"
      language={language}
      reportId={reportId}
    />
  );
};

export default RRS24IntroPage;

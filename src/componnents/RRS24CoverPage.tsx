import React from "react";
import AssessmentCoverPage from "./AssessmentCoverPage";
import { type Language } from "../data/assessmentIntroConfig";

export interface RRS24CoverPageProps {
  language?: Language;
  participantName?: string;
  reportId?: string;
  date?: string;
  reference?: string;
  isSample?: boolean;
}

export const RRS24CoverPage: React.FC<RRS24CoverPageProps> = ({
  language = "en",
  participantName,
  reportId,
  date,
  reference,
  isSample = false,
}) => {
  return (
    <AssessmentCoverPage
      scaleKey="rrs"
      language={language}
      participantName={participantName}
      reportId={reportId}
      date={date}
      reference={reference}
      isSample={isSample}
    />
  );
};

export default RRS24CoverPage;

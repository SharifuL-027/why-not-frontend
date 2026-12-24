import React from "react";
import McrrReportPage from "../McrrReport/McrrReportPage";
import { coverDetails, mcrrReportData } from "../../data/realReports";
import ReportNotice, { TOO_FEW_ANSWERS } from "./ReportNotice";
import ReportCover from "../ReportCover";

interface McrrsReportProps {
  r: any;
  responseId?: string;
  submittedDate?: string;
  personalInfo?: any;
}

export default function McrrsReportComponent({
  r,
  responseId,
  submittedDate,
  personalInfo,
}: McrrsReportProps) {
  const data = mcrrReportData(r, responseId || "", personalInfo, submittedDate);
  if (!data) return <ReportNotice text={TOO_FEW_ANSWERS} extra={r?.tier4Message_en} />;

  return (
    <ReportCover
      {...coverDetails(personalInfo)}
      reportType="mcrr"
      name={data.metadata?.participantName}
      date={submittedDate || data.metadata?.dateCompleted}
      reportId={data.metadata?.referenceCode}
    >
      <McrrReportPage
        initialData={data}
        responseId={responseId}
        submittedDate={submittedDate}
        defaultLang="en"
      />
    </ReportCover>
  );
}

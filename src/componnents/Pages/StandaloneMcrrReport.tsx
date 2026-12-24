import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import McrrReportPage from "../McrrReport/McrrReportPage";
import { fetchResult } from "../api/instruments";
import { SAMPLE_MCRR_DATA } from "../McrrReport/sampleData";
import { McrrReportData } from "../McrrReport/types";
import { coverDetails, mcrrReportData } from "../../data/realReports";
import ReportNotice, { TOO_FEW_ANSWERS, loadErrorText } from "./ReportNotice";
import ReportCover from "../ReportCover";

export default function StandaloneMcrrReport() {
  const { responseId } = useParams<{ responseId?: string }>();
  const [data, setData] = useState<McrrReportData | null>(null);
  const [loading, setLoading] = useState<boolean>(!!responseId);
  const [submittedDate, setSubmittedDate] = useState<string | undefined>();

  const [personal, setPersonal] = useState<any>();
  const [notice, setNotice] = useState<{ text: string; extra?: string | null } | null>(null);

  useEffect(() => {
    if (!responseId) {
      setData(SAMPLE_MCRR_DATA);
      setLoading(false);
      return;
    }

    setLoading(true);
    setNotice(null);
    fetchResult(responseId)
      .then((res) => {
        const dateStr = res.response?.submittedAt
          ? new Date(res.response.submittedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
          : undefined;
        setSubmittedDate(dateStr);
        setPersonal(res.response?.personalInfo);
        const report = mcrrReportData(res.result, responseId, res.response?.personalInfo, dateStr);
        if (report) setData(report);
        else setNotice({ text: TOO_FEW_ANSWERS, extra: res.result?.tier4Message_en });
      })
      .catch((err) => setNotice({ text: loadErrorText(err) }))
      .finally(() => setLoading(false));
  }, [responseId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F3EF] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-full border-4 border-[#1B4D3E] border-t-transparent animate-spin mb-4" />
        <h2 className="text-lg font-bold text-stone-800">
          Generating MCRR-BD Psychological Report...
        </h2>
        <p className="text-xs text-stone-500 mt-1">
          Calibrating Six-Area Domain Diagnostics and Boundary Indicators
        </p>
      </div>
    );
  }

  if (notice || !data) return <ReportNotice text={notice?.text || loadErrorText(null)} extra={notice?.extra} />;

  return (
    <ReportCover {...coverDetails(personal)} isSample={!responseId} reportType="mcrr" name={data?.metadata?.participantName} date={submittedDate || data?.metadata?.dateCompleted} reportId={data?.metadata?.referenceCode}>
      <div className="w-full min-h-screen bg-[#F4F3EF]">
      {/* Top breadcrumb navigation for standalone exploration */}
      <div className="max-w-5xl mx-auto pt-4 px-4 sm:px-6 flex justify-between items-center text-xs print:hidden">
        <Link
          to="/tests"
          className="text-stone-500 hover:text-stone-900 font-semibold flex items-center gap-1.5 transition-colors"
        >
          ← Return to Assessments
        </Link>
        <span className="text-stone-400 font-mono text-[11px]">
          Standalone Engine: MCRR-BD (Pilot 1.0-P)
        </span>
      </div>

      <McrrReportPage
        initialData={data}
        responseId={responseId}
        submittedDate={submittedDate}
        defaultLang="en"
      />
      </div>
    </ReportCover>
  );
}

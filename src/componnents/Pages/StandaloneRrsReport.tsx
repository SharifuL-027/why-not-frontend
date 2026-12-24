import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import RrsReportPage from "../RrsReport/RrsReportPage";
import { fetchResult } from "../api/instruments";
import { SAMPLE_RRS_DATA } from "../RrsReport/sampleData";
import { RrsReportData } from "../RrsReport/types";
import { coverDetails, rrsReportData } from "../../data/realReports";
import ReportNotice, { TOO_FEW_ANSWERS, loadErrorText } from "./ReportNotice";
import ReportCover from "../ReportCover";

export default function StandaloneRrsReport() {
  const { responseId } = useParams<{ responseId?: string }>();
  const [data, setData] = useState<RrsReportData | null>(null);
  const [loading, setLoading] = useState<boolean>(!!responseId);
  const [submittedDate, setSubmittedDate] = useState<string | undefined>();

  const [personal, setPersonal] = useState<any>();
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!responseId) {
      setData(SAMPLE_RRS_DATA);
      setLoading(false);
      return;
    }

    setLoading(true);
    setNotice("");
    fetchResult(responseId)
      .then((res) => {
        const dateStr = res.response?.submittedAt
          ? new Date(res.response.submittedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
          : undefined;
        setSubmittedDate(dateStr);
        setPersonal(res.response?.personalInfo);
        const report = rrsReportData(res.result, responseId, res.response?.personalInfo, dateStr);
        if (report) setData(report);
        else setNotice(TOO_FEW_ANSWERS);
      })
      .catch((err) => setNotice(loadErrorText(err)))
      .finally(() => setLoading(false));
  }, [responseId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F6F2] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-full border-4 border-[#B45309] border-t-transparent animate-spin mb-4" />
        <h2 className="text-lg font-bold text-stone-800">
          Generating RRS-24 Assessment Report...
        </h2>
        <p className="text-xs text-stone-500 mt-1">
          Calibrating Personal, Moral, and Social Responsibility Norms
        </p>
      </div>
    );
  }

  if (notice || !data) return <ReportNotice text={notice || loadErrorText(null)} />;

  return (
    <ReportCover {...coverDetails(personal)} isSample={!responseId} reportType="rrs" name={data?.metadata?.name} date={submittedDate || data?.metadata?.date} reportId={data?.metadata?.reportNumber} reference={data?.metadata?.reference}>
      <div className="w-full min-h-screen bg-[#F7F6F2]">
      {/* Top breadcrumb for standalone navigation */}
      <div className="max-w-4xl mx-auto pt-4 px-4 sm:px-6 flex justify-between items-center text-xs print:hidden">
        <Link
          to="/tests"
          className="text-stone-500 hover:text-stone-900 font-semibold flex items-center gap-1.5 transition-colors"
        >
          ← Return to Assessments
        </Link>
        <span className="text-stone-400 font-mono text-[11px]">
          Standalone Engine: RRS-24 (whynotyoupsy.com)
        </span>
      </div>

      <RrsReportPage
        initialData={data}
        responseId={responseId}
        submittedDate={submittedDate}
        defaultLang="en"
      />
      </div>
    </ReportCover>
  );
}

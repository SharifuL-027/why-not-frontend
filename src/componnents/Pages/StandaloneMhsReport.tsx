import { useParams, Link } from "react-router-dom";
import MhsReportPage from "../MhsReport/MhsReportPage";
import { sampleMhsReportData } from "../MhsReport/sampleData";
import ReportCover from "../ReportCover";
import ReportNotice, { MHS_NOT_READY } from "./ReportNotice";

/**
 * Sample MHS report. The server has no scoring for this test yet, so an address
 * with a response id gets a notice instead of a report made of sample data.
 */
export default function StandaloneMhsReport() {
  const { responseId } = useParams<{ responseId?: string }>();
  if (responseId) return <ReportNotice text={MHS_NOT_READY} />;

  const data = sampleMhsReportData;

  return (
    <ReportCover isSample reportType="mhs" name={data.metadata.name} date={data.metadata.date} reportId={data.metadata.reportNumber} reference={data.metadata.reference}>
      <div className="w-full min-h-screen bg-slate-100/80">
      {/* Top breadcrumb for standalone navigation */}
      <div className="max-w-4xl mx-auto pt-4 px-4 sm:px-6 flex justify-between items-center text-xs print:hidden">
        <Link
          to="/tests"
          className="text-slate-500 hover:text-slate-900 font-semibold flex items-center gap-1.5 transition-colors"
        >
          ← Return to Assessments
        </Link>
        <span className="text-slate-400 font-mono text-[11px]">
          Standalone Engine: MHS-BD (whynotyoupsy.com)
        </span>
      </div>

      <MhsReportPage
        initialData={data}
        initialLang="bn"
      />
      </div>
    </ReportCover>
  );
}

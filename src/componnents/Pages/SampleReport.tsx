import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchInstrumentDetails } from "../api/instruments";
import { fetchImageQuizDetails } from "../api/imageQuizPublic";
import { fetchCustomSample } from "../api/comingSoon";
import { SAMPLE_FADSS, SAMPLE_PCS, SAMPLE_SELECTION, sampleIq } from "../../data/sampleReports";
import { ErrorState, LoadingState } from "./IntelligenceShared";
import Result from "./Result";
import AmBatteryResult from "./Ambatteryresult";
import ImageQuizResult from "./ImageQuizResult";
import CustomAssessmentResult from "../CustomAssessment/CustomAssessmentResult";
import StandaloneMcrrReport from "./StandaloneMcrrReport";
import StandaloneRrsReport from "./StandaloneRrsReport";
import StandaloneMhsReport from "./StandaloneMhsReport";
import CfiBdStandalone from "../CfiBdReport/CfiBdStandalone";

/** Built-in online assessments, by how they are scored. The Standalone pages show their sample when the address has no response id. */
const TEST_REPORTS: Record<string, () => ReactNode> = {
  vector_matching: () => <CfiBdStandalone />,
  mcrrs_triage: () => <StandaloneMcrrReport />,
  domain_mean_average: () => <StandaloneRrsReport />,
  mhs_clinical_scan: () => <StandaloneMhsReport />,
  sum_and_band: () => <Result sample={SAMPLE_FADSS} />,
  domain_pomp_composite: () => <Result sample={SAMPLE_PCS} />,
};

const START_PAGE: Record<string, string> = { test: "/tests", selection: "/selection", iq: "/image-quiz", custom: "/assessment" };

async function loadReport(type: string, slug: string): Promise<ReactNode> {
  if (type === "selection") return <AmBatteryResult sample={SAMPLE_SELECTION} />;
  if (type === "iq") return <ImageQuizResult sample={sampleIq((await fetchImageQuizDetails(slug)).name)} />;
  if (type === "custom") return <CustomAssessmentResult sample={await fetchCustomSample(slug)} />;
  const report = type === "test" && TEST_REPORTS[(await fetchInstrumentDetails(slug)).scoringType];
  if (!report) throw new Error("এই পরীক্ষার স্যাম্পল রিপোর্ট নেই। (No sample report for this test.)");
  return report();
}

/** /sample-report/:type/:slug — the full report with demo data; no login, payment or saved answers. */
export default function SampleReport() {
  const { type = "", slug = "" } = useParams<{ type: string; slug: string }>();
  const [report, setReport] = useState<ReactNode>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    setReport(null);
    setError("");
    loadReport(type, slug)
      .then((r) => current && setReport(r))
      .catch((e) => current && setError(e.message || "Could not load the sample report."));
    return () => {
      current = false;
    };
  }, [type, slug]);

  if (error) return <ErrorState message={error} />;
  if (!report) return <LoadingState />;

  return (
    <div className="bg-[#FAF7F2] lg:pt-28 print:pt-0">
      <div className="relative z-20 mx-4 sm:mx-6 flex flex-col sm:flex-row items-center justify-between gap-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-lg px-5 py-3 print:m-0 print:rounded-none">
        <p className="text-sm text-center sm:text-left">
          <strong>নমুনা রিপোর্ট · SAMPLE REPORT.</strong> এখানকার নাম ও ফলাফল আসল কারও নয়।
        </p>
        <Link
          to={`${START_PAGE[type]}/${slug}`}
          className="shrink-0 bg-[#2C3338] hover:bg-[#1E3A34] text-white text-sm font-bold px-5 py-2.5 rounded-md transition-colors print:hidden"
        >
          পরীক্ষায় ফিরে যান
        </Link>
      </div>
      <div className="-mt-12 print:mt-0">{report}</div>
    </div>
  );
}

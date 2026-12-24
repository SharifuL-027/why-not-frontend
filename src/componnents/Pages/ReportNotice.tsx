import { Link } from "react-router-dom";

/** Shown in place of a report that cannot be shown. A real report is never filled in with sample data. */
export default function ReportNotice({ text, extra }: { text: string; extra?: string | null }) {
  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-[#FAF7F2] px-4">
      <div className="bg-white border border-[#EAEFF0] px-5 sm:px-8 py-10 max-w-lg w-full text-center rounded-md">
        <h2 className="text-xl font-serif font-bold text-[#2C3338] mb-2">Report not available</h2>
        <p className="text-[#596573]">{text}</p>
        {extra && <p className="mt-4 text-left whitespace-pre-line text-[#2C3338]">{extra}</p>}
        <Link to="/tests" className="mt-6 inline-block bg-[#2C3338] text-white font-bold py-3 px-6 rounded-sm">
          Back to assessments
        </Link>
      </div>
    </div>
  );
}

export const TOO_FEW_ANSWERS =
  "রিপোর্ট তৈরির জন্য যথেষ্ট প্রশ্নের উত্তর দেওয়া হয়নি। (Too few questions were answered to produce a report.)";
export const MHS_NOT_READY = "এই টেস্টের রিপোর্ট এখনো প্রস্তুত নয়। (The report for this test is not ready yet.)";

/** Reason a report did not load, from the failed request. */
export function loadErrorText(err: any): string {
  const status = err?.response?.status;
  if (status === 402) return "Payment is required to view this report.";
  if (status === 410) return "This report was permanently deleted after its one-year retention period, as our Privacy Policy explains.";
  if (status === 404) return "Assessment report could not be found.";
  return "রিপোর্ট লোড হয়নি। একটু পরে আবার চেষ্টা করুন। (The report could not be loaded. Please try again.)";
}

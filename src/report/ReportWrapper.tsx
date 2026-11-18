import { useState, type ReactNode } from "react";
import AboutPage from "./AboutPage";
import CoverPage from "./CoverPage";
import type { ReportConfig, ReportDynamicData, ReportLanguage } from "./types";

export default function ReportWrapper({ config, data, children }: { config: ReportConfig; data: ReportDynamicData; children?: ReactNode }) {
  const [language, setLanguage] = useState<ReportLanguage>("en");
  return (
    <div className="min-h-screen bg-[#fbfaf8] px-3 pt-5 text-stone-800 sm:px-6">
      <div className="mx-auto mb-4 flex max-w-[210mm] justify-end gap-2 print:hidden">
        <button type="button" onClick={() => setLanguage((current) => current === "en" ? "bn" : "en")} className="rounded-sm bg-[#2C3338] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">{language === "en" ? "বাংলা" : "English"}</button>
        <button type="button" onClick={() => window.print()} className="rounded-sm bg-[#2C3338] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">{language === "en" ? "Download / Print PDF" : "ডাউনলোড / প্রিন্ট PDF"}</button>
      </div>
      <CoverPage config={config} data={data} language={language} />
      <AboutPage config={config} language={language} />
      {children}
    </div>
  );
}

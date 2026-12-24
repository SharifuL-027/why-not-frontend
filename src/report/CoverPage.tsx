import CoverGraph from "./CoverGraph";
import type { ReportConfig, ReportDynamicData, ReportLanguage } from "./types";

const LOGO_URL = "https://res.cloudinary.com/dsrs8hryx/image/upload/f_auto,q_auto,w_400,c_limit/v1790161331/WhatsApp_Image_2026-08-17_at_12.05.48_AM-removebg-preview_o66w0p.png";

export default function CoverPage({ config, data, language }: { config: ReportConfig; data: ReportDynamicData; language: ReportLanguage }) {
  const values = data.infoValues || [data.name || "—", "—", data.date || "—", data.reportId || "—", data.reference || "—"];
  return (
    <section className="report-a4 report-cover mx-auto flex flex-col border-[3px] border-double border-[#8b7355] bg-[#fbfaf8] p-4 sm:p-10">
      <img src={LOGO_URL} alt="Why Not You" className="h-14 w-auto object-contain" />
      <div className="mt-12 print:mt-6 text-center">
        <p className="text-xs font-bold uppercase tracking-[.25em] text-stone-500">{config.coverPage.subtitle[language]}</p>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-black leading-tight text-[#1B4D3E]">{config.coverPage.title[language]}</h1>
        {config.coverPage.region && <p className="mt-4 text-sm font-bold uppercase tracking-[.3em] text-stone-500">{config.coverPage.region[language]}</p>}
        {config.coverPage.tagline && <p className="mt-6 text-lg italic text-stone-600">{config.coverPage.tagline[language]}</p>}
      </div>
      <div className="my-10 print:my-5 flex justify-center">
        <CoverGraph {...config.graph} language={language} />
      </div>
      <div className="mt-auto grid gap-2 border-t border-stone-300 pt-5 sm:grid-cols-2">
        {config.coverPage.infoBox.labels.map((label, index) => <div key={label.en} className="border-b border-stone-200 py-2"><span className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">{label[language]}</span><span className="text-sm font-semibold">{values[index] || "—"}</span></div>)}
      </div>
    </section>
  );
}

import type { ReportConfig, ReportLanguage } from "./types";

const LOGO_URL = "https://res.cloudinary.com/dsrs8hryx/image/upload/f_auto,q_auto,w_400,c_limit/v1790161331/WhatsApp_Image_2026-08-17_at_12.05.48_AM-removebg-preview_o66w0p.png";

export default function AboutPage({ config, language }: { config: ReportConfig; language: ReportLanguage }) {
  const text = (value: { en: string; bn: string }) => value[language];
  return (
    <section className="report-a4 report-about mx-auto border-[3px] border-double border-[#8b7355] bg-[#fbfaf8] p-4 text-stone-800 sm:p-10">
      <img src={LOGO_URL} alt="Why Not You" className="mb-8 h-12 w-auto object-contain" />
      <div className="grid gap-8 md:grid-cols-[1fr_230px]">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[.22em] text-stone-500">{text(config.aboutPage.title)}</h2>
          <blockquote className="mt-8 border-l-4 border-[#1B4D3E] pl-5 text-xl font-semibold leading-relaxed text-[#1B4D3E]">{text(config.aboutPage.quote)}</blockquote>
          {config.aboutPage.paragraphs.map((paragraph) => <p key={paragraph.en} className="mt-5 text-sm leading-7 text-stone-700">{text(paragraph)}</p>)}
        </div>
        <aside className="rounded-sm bg-[#eee8df] p-5"><h3 className="text-xs font-bold uppercase tracking-[.18em] text-stone-600">{text(config.aboutPage.sidebar.title)}</h3><ul className="mt-5 space-y-4">{config.aboutPage.sidebar.items.map((item) => <li key={item.en} className="border-b border-stone-300 pb-3 text-sm font-semibold">{text(item)}</li>)}</ul></aside>
      </div>
      <div className="mt-10 rounded-sm bg-[#dfe9df] p-6"><h3 className="text-lg font-bold text-[#1B4D3E]">{text(config.aboutPage.infoCard.title)}</h3><ol className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">{config.aboutPage.infoCard.items.map((item, index) => <li key={item.en} className="flex gap-3 text-sm leading-6"><span className="font-bold text-[#1B4D3E]">{String(index + 1).padStart(2, "0")}</span><span>{text(item)}</span></li>)}</ol></div>
      <div className="mt-6 rounded-sm bg-[#f7e4d7] p-6"><h3 className="text-lg font-bold text-[#754936]">{text(config.aboutPage.usageCard.title)}</h3><p className="mt-3 text-sm leading-7 text-stone-700">{text(config.aboutPage.usageCard.description)}</p></div>
    </section>
  );
}

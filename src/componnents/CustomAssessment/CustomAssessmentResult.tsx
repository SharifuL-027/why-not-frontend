import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchCustomResult, tr, type CustomResult } from "../api/comingSoon";
import { LangToggle, Notice, PageShell, Spinner, type Lang } from "./shared";

/** One hue for every score mark (single series: no legend needed). */
const INK = "#1E3A34";
const TRACK = "#ECE7DF";

const digitsBn = (s: string | number) => String(s).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

/** Ring meter for the overall score. */
function ScoreRing({ percentage, label }: { percentage: number; label: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, percentage));
  return (
    <svg viewBox="0 0 128 128" className="w-36 h-36 sm:w-40 sm:h-40 shrink-0" role="img" aria-label={label}>
      <circle cx="64" cy="64" r={r} fill="none" stroke={TRACK} strokeWidth="10" />
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke={INK}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${(p / 100) * c} ${c}`}
        transform="rotate(-90 64 64)"
      />
      <text x="64" y="64" textAnchor="middle" dominantBaseline="central" className="fill-[#2C3338]" style={{ font: "700 26px Georgia, serif" }}>
        {label}
      </text>
    </svg>
  );
}

interface BarRow {
  id: string;
  name: string;
  score: number;
  max: number;
  percentage: number;
}

/** Horizontal bars: each category's score as % of its maximum, on one shared 0–100 axis. */
function CategoryBars({ rows, num, lang }: { rows: BarRow[]; num: (v: number | string) => string; lang: Lang }) {
  const [hover, setHover] = useState<string | null>(null);
  const ticks = [0, 25, 50, 75, 100];
  return (
    <div>
      <div className="space-y-4">
        {rows.map((r) => (
          <div
            key={r.id}
            className="grid grid-cols-[minmax(0,7rem)_1fr_3.5rem] sm:grid-cols-[minmax(0,12rem)_1fr_4rem] items-center gap-3"
            onMouseEnter={() => setHover(r.id)}
            onMouseLeave={() => setHover(null)}
          >
            <span className="text-sm text-[#2C3338] font-medium line-clamp-2">{r.name}</span>
            <div className="relative h-7 flex items-center">
              {/* recessive grid */}
              {ticks.map((t) => (
                <span key={t} className="absolute top-0 bottom-0 w-px bg-[#F0ECE6]" style={{ left: `${t}%` }} aria-hidden />
              ))}
              <div className="relative w-full h-3.5">
                <div
                  className="h-full rounded-r-[4px] transition-opacity"
                  style={{ width: `${Math.max(r.percentage, 1)}%`, background: INK, opacity: hover && hover !== r.id ? 0.45 : 1 }}
                />
              </div>
              {hover === r.id && (
                <div
                  className="absolute z-10 -top-11 bg-[#2C3338] text-white text-xs rounded-md px-3 py-1.5 shadow-lg whitespace-nowrap pointer-events-none print:hidden"
                  style={{ left: `min(${r.percentage}%, calc(100% - 9rem))` }}
                >
                  {r.name}: {num(r.score)} / {num(r.max)} ({num(r.percentage)}%)
                </div>
              )}
            </div>
            <span className="text-xs font-mono text-[#596573] tabular-nums text-right">
              {num(r.score)}/{num(r.max)}
            </span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,7rem)_1fr_3.5rem] sm:grid-cols-[minmax(0,12rem)_1fr_4rem] gap-3 mt-2">
        <span />
        <div className="relative h-4 text-[10px] text-[#A0AAB2] font-mono">
          {ticks.map((t) => (
            <span key={t} className="absolute -translate-x-1/2" style={{ left: `${t}%` }}>
              {num(t)}%
            </span>
          ))}
        </div>
        <span />
      </div>
      <p className="sr-only">{lang === "bn" ? "প্রতিটি বিভাগের স্কোর নিচের কার্ডগুলোতেও দেওয়া আছে।" : "Each category score is also listed in the cards below."}</p>
    </div>
  );
}

export default function CustomAssessmentResult() {
  const { responseId = "" } = useParams<{ responseId: string }>();
  const [data, setData] = useState<CustomResult | null>(null);
  const [error, setError] = useState("");
  const [lang, setLang] = useState<Lang>("bn");

  useEffect(() => {
    fetchCustomResult(responseId)
      .then((d) => {
        setData(d);
        setLang(d.lang || "bn");
      })
      .catch((e) => setError(e.message || "Not found"));
  }, [responseId]);

  if (error) return <PageShell><Notice text={error} /></PageShell>;
  if (!data) return <PageShell><Spinner text="Loading report..." /></PageShell>;

  const bn = lang === "bn";
  const num = (v: number | string) => (bn ? digitsBn(v) : String(v));
  const r = data.result;
  const bandLabel = tr(r.band?.label, lang);
  const bandDesc = tr(r.band?.description, lang);
  const date = data.submittedAt
    ? new Date(data.submittedAt).toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "";
  const authorTitle = tr(data.author?.title, lang);
  const authorBio = tr(data.author?.bio, lang);

  return (
    <PageShell>
      <div className="max-w-4xl mx-auto space-y-6 print:space-y-4">
        <div className="flex items-center justify-between gap-3 print:hidden">
          <Link to="/tests" className="text-xs font-bold uppercase tracking-widest text-[#A38771] hover:text-[#2C3338]">
            ← {bn ? "সব মূল্যায়ন" : "All assessments"}
          </Link>
          <div className="flex items-center gap-3">
            <LangToggle lang={lang} onChange={setLang} />
            <button
              type="button"
              onClick={() => window.print()}
              className="bg-[#2C3338] hover:bg-[#1E3A34] text-white text-xs font-bold uppercase tracking-widest px-5 py-2.5 rounded-md cursor-pointer"
            >
              {bn ? "ডাউনলোড / প্রিন্ট" : "Download / Print"}
            </button>
          </div>
        </div>

        {/* Header */}
        <header className="bg-white border border-[#E8E4DC] rounded-2xl overflow-hidden shadow-sm print:shadow-none print:break-inside-avoid">
          {data.coverImage && <img src={data.coverImage} alt="" className="w-full aspect-[4/1] object-cover" />}
          <div className="px-6 sm:px-10 py-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A38771]">{bn ? "মূল্যায়ন রিপোর্ট" : "Assessment report"}</p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-serif font-bold text-[#2C3338]">{tr(data.name, lang)}</h1>
            <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
              {data.participant.name && (
                <div><dt className="inline text-[#7A8691]">{bn ? "নাম: " : "Name: "}</dt><dd className="inline font-medium text-[#2C3338]">{data.participant.name}</dd></div>
              )}
              {date && (
                <div><dt className="inline text-[#7A8691]">{bn ? "তারিখ: " : "Date: "}</dt><dd className="inline font-medium text-[#2C3338]">{date}</dd></div>
              )}
            </dl>
          </div>
        </header>

        {/* Overall score */}
        <section className="bg-white border border-[#E8E4DC] rounded-2xl p-6 sm:p-10 shadow-sm print:shadow-none print:break-inside-avoid">
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <ScoreRing percentage={r.percentage} label={`${num(r.percentage)}%`} />
            <div className="flex-1 text-center sm:text-left">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A38771]">{bn ? "আপনার মোট স্কোর" : "Your score"}</p>
              <p className="mt-1 font-serif text-[#2C3338]">
                <span className="text-5xl font-bold tabular-nums">{num(r.total)}</span>
                <span className="text-xl text-[#7A8691]"> / {num(r.max)}</span>
              </p>
              {bandLabel && (
                <p className="mt-3 inline-block text-sm font-bold uppercase tracking-widest text-white bg-[#1E3A34] px-4 py-1.5 rounded-full">
                  {bandLabel}
                </p>
              )}
            </div>
          </div>
          {bandDesc && <p className="mt-6 pt-6 border-t border-[#F0ECE6] text-[#4A4A4A] leading-relaxed whitespace-pre-line">{bandDesc}</p>}
        </section>

        {/* Category chart */}
        {r.categories.length > 0 && (
          <section className="bg-white border border-[#E8E4DC] rounded-2xl p-6 sm:p-10 shadow-sm print:shadow-none print:break-inside-avoid">
            <h2 className="text-lg font-serif font-bold text-[#2C3338]">{bn ? "বিভাগ অনুযায়ী স্কোর" : "Score by category"}</h2>
            <p className="text-xs text-[#7A8691] mt-1 mb-8">{bn ? "প্রতিটি বিভাগের সর্বোচ্চ স্কোরের শতকরা হার" : "Each category as a percentage of its maximum score"}</p>
            <CategoryBars
              lang={lang}
              num={num}
              rows={r.categories.map((c) => ({ id: c.id, name: tr(c.name, lang), score: c.score, max: c.max, percentage: c.percentage }))}
            />
          </section>
        )}

        {/* Category details */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {r.categories.map((c) => {
            const label = tr(c.band?.label, lang);
            const desc = tr(c.band?.description, lang);
            const about = tr(c.description, lang);
            return (
              <article key={c.id} className="bg-white border border-[#E8E4DC] rounded-xl p-6 shadow-sm print:shadow-none print:break-inside-avoid">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-serif font-bold text-lg text-[#2C3338]">{tr(c.name, lang)}</h3>
                  <p className="font-serif text-[#2C3338] shrink-0 tabular-nums">
                    <span className="text-2xl font-bold">{num(c.score)}</span>
                    <span className="text-sm text-[#7A8691]"> / {num(c.max)}</span>
                  </p>
                </div>
                {label && (
                  <p className="mt-2 inline-block text-[11px] font-bold uppercase tracking-widest text-[#1E3A34] bg-[#EEF3EF] border border-[#CFDCD3] px-3 py-1 rounded-full">
                    {label}
                  </p>
                )}
                {desc && <p className="mt-3 text-sm text-[#4A4A4A] leading-relaxed whitespace-pre-line">{desc}</p>}
                {about && <p className="mt-3 text-xs text-[#7A8691] leading-relaxed">{about}</p>}
              </article>
            );
          })}
        </section>

        {data.author?.name && (
          <section className="bg-[#FAF7F2] border border-[#E8E4DC] rounded-xl p-6 print:break-inside-avoid">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A38771] mb-2">{bn ? "প্রস্তুত করেছেন" : "Developed by"}</p>
            <p className="font-serif font-bold text-[#2C3338]">{data.author.name}</p>
            {authorTitle && <p className="text-sm text-[#7A8691]">{authorTitle}</p>}
            {authorBio && <p className="mt-2 text-sm text-[#596573] leading-relaxed whitespace-pre-line">{authorBio}</p>}
          </section>
        )}

        <p className="text-xs text-[#7A8691] text-center leading-relaxed">
          {bn
            ? "এই ফলাফল আপনার উত্তরের ধরন বর্ণনা করে। এটি কোনো চিকিৎসা বা মনোরোগ সংক্রান্ত রোগ নির্ণয় নয়।"
            : "Results describe patterns in your answers. They are not a medical or psychiatric diagnosis."}
        </p>
      </div>
    </PageShell>
  );
}

import { cldImage } from "../cloudinary";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchCustomResult, tr, type CustomResult, type LevelColour, type ScoredBand } from "../api/comingSoon";
import { ReportRetentionNote } from "../Legal/PolicyNotices";
import { LangToggle, Notice, PageShell, Spinner, type Lang } from "./shared";

/**
 * Report for an admin-built scale, the same WNY layout for every scale:
 *   1 Cover · 2 Introduction · 3 Total result · 4 Subscale chart · 5 Subscale results · 6 Closing
 * Parts 3–5 are left out when the scale has no total or no subscales.
 * Reports from before the 5-page panel (plain sums, no levels' colours) render in the same layout.
 */

const INK = "#1E3A34";
const TRACK = "#ECE7DF";
const LEVEL_HEX: Record<LevelColour, string> = { green: "#2F5A2A", yellow: "#C99A17", red: "#B9483D" };
const LEVEL_SOFT: Record<LevelColour, string> = { green: "#EEF3EC", yellow: "#FBF3DC", red: "#FBE9E7" };
const colourOf = (b?: ScoredBand | null) => (b?.colour ? LEVEL_HEX[b.colour] : INK);

const digitsBn = (s: string | number) => String(s).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
const r2 = (v: number) => Math.round((Number(v) + Number.EPSILON) * 100) / 100;

const sheet = "bg-white border border-[#E8E4DC] rounded-2xl shadow-sm print:shadow-none print:rounded-none print:break-inside-avoid";
const eyebrow = "text-[11px] font-bold uppercase tracking-[0.2em] text-[#A38771]";

interface Scored {
  score: number;
  min: number;
  max: number;
  percentage: number;
  band?: ScoredBand | null;
}

const WNY_LOGO =
  "https://res.cloudinary.com/dsrs8hryx/image/upload/f_auto,q_auto,w_400,c_limit/v1790161331/WhatsApp_Image_2026-08-17_at_12.05.48_AM-removebg-preview_o66w0p.png";

/** The site's own logo (same image as the navbar). */
function Monogram() {
  return <img src={WNY_LOGO} alt="Why Not You" className="h-14 w-auto object-contain" />;
}

function ScoreRing({ percentage, colour, label }: { percentage: number; colour: string; label: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, percentage));
  return (
    <svg viewBox="0 0 128 128" className="w-36 h-36 sm:w-40 sm:h-40 shrink-0" role="img" aria-label={label}>
      <circle cx="64" cy="64" r={r} fill="none" stroke={TRACK} strokeWidth="10" />
      <circle cx="64" cy="64" r={r} fill="none" stroke={colour} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(p / 100) * c} ${c}`} transform="rotate(-90 64 64)" />
      <text x="64" y="64" textAnchor="middle" dominantBaseline="central" className="fill-[#2C3338]" style={{ font: "700 24px Georgia, serif" }}>
        {label}
      </text>
    </svg>
  );
}

function LevelPill({ band, lang }: { band?: ScoredBand | null; lang: Lang }) {
  const name = tr(band?.label, lang);
  if (!name) return null;
  const c = band?.colour;
  return (
    <span
      className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border"
      style={{ color: c ? LEVEL_HEX[c] : INK, background: c ? LEVEL_SOFT[c] : "#EEF3EF", borderColor: c ? `${LEVEL_HEX[c]}55` : "#CFDCD3" }}
    >
      <span className="w-2 h-2 rounded-full" style={{ background: colourOf(band) }} />
      {name}
    </span>
  );
}

function LevelTexts({ band, lang }: { band?: ScoredBand | null; lang: Lang }) {
  const bn = lang === "bn";
  const interp = tr(band?.description, lang);
  const sugg = tr(band?.suggestions, lang);
  if (!interp && !sugg) return null;
  return (
    <div className="space-y-4">
      {interp && (
        <div>
          <p className={eyebrow}>{bn ? "ব্যাখ্যা" : "What this means"}</p>
          <p className="mt-1.5 text-[#3A4148] leading-relaxed whitespace-pre-line">{interp}</p>
        </div>
      )}
      {sugg && (
        <div>
          <p className={eyebrow}>{bn ? "পরামর্শ" : "Suggestions"}</p>
          <p className="mt-1.5 text-[#3A4148] leading-relaxed whitespace-pre-line">{sugg}</p>
        </div>
      )}
    </div>
  );
}

/** One bar per subscale, coloured by its level, on a shared 0–100% axis (subscales of different lengths compare fairly). */
function SubscaleChart({ rows, num, lang }: { rows: { id: string; name: string; s: Scored }[]; num: (v: number | string) => string; lang: Lang }) {
  const [hover, setHover] = useState<string | null>(null);
  const ticks = [0, 25, 50, 75, 100];
  const grid = "grid grid-cols-[minmax(0,7rem)_1fr_4.5rem] sm:grid-cols-[minmax(0,12rem)_1fr_5.5rem] items-center gap-3";
  return (
    <div>
      <div className="space-y-4">
        {rows.map((r) => (
          <div key={r.id} className={grid} onMouseEnter={() => setHover(r.id)} onMouseLeave={() => setHover(null)}>
            <span className="text-sm text-[#2C3338] font-medium line-clamp-2">{r.name}</span>
            <div className="relative h-7 flex items-center">
              {ticks.map((t) => (
                <span key={t} className="absolute top-0 bottom-0 w-px bg-[#F0ECE6]" style={{ left: `${t}%` }} aria-hidden />
              ))}
              <div className="relative w-full h-3.5">
                <div
                  className="h-full rounded-r-[4px] transition-opacity print:opacity-100"
                  style={{
                    width: `${Math.max(r.s.percentage, 1)}%`,
                    background: colourOf(r.s.band),
                    opacity: hover && hover !== r.id ? 0.45 : 1,
                    printColorAdjust: "exact",
                    WebkitPrintColorAdjust: "exact",
                  }}
                />
              </div>
              {hover === r.id && (
                <div className="absolute z-10 -top-11 bg-[#2C3338] text-white text-xs rounded-md px-3 py-1.5 shadow-lg whitespace-nowrap pointer-events-none print:hidden" style={{ left: `min(${r.s.percentage}%, calc(100% - 10rem))` }}>
                  {r.name}: {num(r2(r.s.score))} ({num(r2(r.s.min))}–{num(r2(r.s.max))}){tr(r.s.band?.label, lang) ? ` · ${tr(r.s.band?.label, lang)}` : ""}
                </div>
              )}
            </div>
            <span className="text-xs font-mono text-[#596573] tabular-nums text-right">
              {num(r2(r.s.score))}/{num(r2(r.s.max))}
            </span>
          </div>
        ))}
      </div>
      <div className={`${grid} mt-2`}>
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
    </div>
  );
}

/** `sample`: show this demo result instead of loading a real report. */
export default function CustomAssessmentResult({ sample }: { sample?: CustomResult }) {
  const { responseId = "" } = useParams<{ responseId: string }>();
  const [data, setData] = useState<CustomResult | null>(sample || null);
  const [error, setError] = useState("");
  const [lang, setLang] = useState<Lang>("bn");

  useEffect(() => {
    if (sample) return;
    fetchCustomResult(responseId)
      .then((d) => {
        setData(d);
        setLang(d.lang || "bn");
      })
      .catch((e) => setError(e.message || "Not found"));
  }, [responseId, sample]);

  if (error) return <PageShell><Notice text={error} /></PageShell>;
  if (!data) return <PageShell><Spinner text="Loading report..." /></PageShell>;

  const bn = lang === "bn";
  const num = (v: number | string) => (bn ? digitsBn(v) : String(v));
  const r = data.result;
  const isNew = r.format === 2;
  const pctDisplay = r.display === "percentage";
  const show = (v: number) => `${num(r2(v))}${pctDisplay ? "%" : ""}`;

  // Older reports: plain sums, the lowest possible score is one point per question.
  const subscales = (isNew ? r.hasSubscales : true) ? r.categories : [];
  const total: Scored | null = isNew
    ? r.totalScore || null
    : { score: r.total, min: r.categories.reduce((n, c) => n + (c.questionCount || 0), 0), max: r.max, percentage: r.percentage, band: r.band };
  const subscaleScores = subscales.map((c) => ({
    id: c.id,
    name: tr(c.name, lang),
    c,
    s: { score: c.score, min: c.min ?? c.questionCount, max: c.max, percentage: c.percentage, band: c.band } as Scored,
  }));

  const date = data.submittedAt ? new Date(data.submittedAt).toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  const intro = tr(data.introduction, lang);
  const authorTitle = tr(data.author?.title, lang);
  let part = 2; // cover is 1

  return (
    <PageShell>
      <div className="max-w-4xl mx-auto space-y-6 print:space-y-4">
        <div className="flex items-center justify-between gap-3 print:hidden">
          <Link to="/tests" className="text-xs font-bold uppercase tracking-widest text-[#A38771] hover:text-[#2C3338]">
            ← {bn ? "সব মূল্যায়ন" : "All assessments"}
          </Link>
          <div className="flex items-center gap-3">
            <LangToggle lang={lang} onChange={setLang} />
            <button type="button" onClick={() => window.print()} className="bg-[#2C3338] hover:bg-[#1E3A34] text-white text-xs font-bold uppercase tracking-widest px-5 py-2.5 rounded-md cursor-pointer">
              {bn ? "PDF ডাউনলোড / প্রিন্ট" : "Download PDF / Print"}
            </button>
          </div>
        </div>

        {data.isTest && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-lg px-4 py-3 text-sm font-bold text-center">
            {bn ? "পরীক্ষামূলক রিপোর্ট (Test run) — আসল উত্তরদাতার নয়" : "Test run report — not a real respondent"}
          </div>
        )}

        {/* 1 · Cover */}
        <header className={`${sheet} overflow-hidden print:break-after-page`}>
          <div className="flex items-center justify-between px-6 sm:px-10 pt-6">
            <Monogram />
            <p className="text-right text-xs text-[#7A8691] leading-relaxed">
              <span className="block font-bold uppercase tracking-[0.18em] text-[#A38771]">Why Not You</span>
              whynotyoupsy.com
            </p>
          </div>
          {data.coverImage && <img src={cldImage(data.coverImage, 1600)} alt="" className="mt-6 w-full aspect-[16/7] object-cover" />}
          <div className="px-6 sm:px-10 py-7">
            <p className={eyebrow}>{bn ? "মূল্যায়ন রিপোর্ট" : "Assessment report"}</p>
            <h1 className="mt-1 text-2xl sm:text-4xl font-serif font-bold text-[#2C3338] leading-tight">{tr(data.name, lang)}</h1>
            <dl className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm border-t border-[#F0ECE6] pt-5">
              <div>
                <dt className="text-[#7A8691] text-xs">{bn ? "উত্তরদাতা" : "Respondent"}</dt>
                <dd className="font-bold text-[#2C3338]">{data.participant.name || "—"}</dd>
              </div>
              <div>
                <dt className="text-[#7A8691] text-xs">{bn ? "তারিখ" : "Date"}</dt>
                <dd className="font-bold text-[#2C3338]">{date || "—"}</dd>
              </div>
              <div>
                <dt className="text-[#7A8691] text-xs">{bn ? "রিপোর্ট নম্বর" : "Report no."}</dt>
                <dd className="font-bold text-[#2C3338] font-mono text-xs pt-0.5">{data.reportNo || String(data.responseId).slice(-8).toUpperCase()}</dd>
              </div>
            </dl>
          </div>
        </header>

        {/* 2 · Introduction */}
        {(intro || data.author?.name) && (
          <section className={`${sheet} p-6 sm:p-10`}>
            <p className={eyebrow}>{num(part++)} · {bn ? "ভূমিকা" : "Introduction"}</p>
            {intro && <div className="mt-3 text-[#3A4148] leading-relaxed whitespace-pre-line">{intro}</div>}
            {data.author?.name && (
              <p className="mt-6 pt-4 border-t border-[#F0ECE6] text-xs text-[#7A8691]">
                <span className="font-bold text-[#596573]">{bn ? "প্রণেতা" : "Developed by"}:</span> {data.author.name}
                {authorTitle && `, ${authorTitle}`}
              </p>
            )}
          </section>
        )}

        {/* 3 · Total result */}
        {total && (
          <section className={`${sheet} p-6 sm:p-10`}>
            <p className={eyebrow}>{num(part++)} · {bn ? "মোট ফলাফল" : "Overall result"}</p>
            <div className="mt-5 flex flex-col sm:flex-row items-center gap-8">
              <ScoreRing percentage={total.percentage} colour={colourOf(total.band)} label={show(total.score)} />
              <div className="flex-1 text-center sm:text-left">
                <p className="font-serif text-[#2C3338]">
                  <span className="text-5xl font-bold tabular-nums">{show(total.score)}</span>
                  {!pctDisplay && <span className="text-xl text-[#7A8691]"> / {num(r2(total.max))}</span>}
                </p>
                <p className="mt-1 text-xs text-[#7A8691]">
                  {bn ? `সম্ভাব্য সীমা ${num(r2(total.min))} থেকে ${num(r2(total.max))}` : `Possible range ${r2(total.min)} to ${r2(total.max)}`}
                </p>
                <div className="mt-3">
                  <LevelPill band={total.band} lang={lang} />
                </div>
              </div>
            </div>
            {(total.band?.description || total.band?.suggestions) && (
              <div className="mt-7 pt-6 border-t border-[#F0ECE6]">
                <LevelTexts band={total.band} lang={lang} />
              </div>
            )}
          </section>
        )}

        {/* 4 · Subscale chart */}
        {subscaleScores.length > 0 && (
          <section className={`${sheet} p-6 sm:p-10`}>
            <p className={eyebrow}>{num(part++)} · {bn ? "উপস্কেলের চার্ট" : "Subscale chart"}</p>
            <p className="text-xs text-[#7A8691] mt-1 mb-8">
              {bn ? "প্রতিটি উপস্কেলের স্কোর তার সম্ভাব্য সীমার শতকরা হিসেবে; রং স্তর বোঝায়" : "Each subscale as a percentage of its possible range; the colour shows the level"}
            </p>
            <SubscaleChart rows={subscaleScores} num={num} lang={lang} />
          </section>
        )}

        {/* 5 · Subscale results */}
        {subscaleScores.length > 0 && (
          <section className="space-y-4">
            <p className={`${eyebrow} px-1`}>{num(part++)} · {bn ? "উপস্কেলের ফলাফল" : "Subscale results"}</p>
            {subscaleScores.map(({ id, name, c, s }) => (
              <article key={id} className={`${sheet} p-6 sm:p-8`} style={{ borderLeft: `4px solid ${colourOf(s.band)}` }}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif font-bold text-xl text-[#2C3338]">{name}</h3>
                    {tr(c.description, lang) && <p className="mt-1 text-sm text-[#7A8691] leading-relaxed">{tr(c.description, lang)}</p>}
                  </div>
                  <p className="font-serif text-[#2C3338] shrink-0 tabular-nums text-right">
                    <span className="text-3xl font-bold">{show(s.score)}</span>
                    {!pctDisplay && <span className="text-sm text-[#7A8691]"> / {num(r2(s.max))}</span>}
                    <span className="block text-[11px] text-[#A0AAB2] font-sans">
                      {num(r2(s.min))}–{num(r2(s.max))}
                    </span>
                  </p>
                </div>
                <div className="mt-3">
                  <LevelPill band={s.band} lang={lang} />
                </div>
                {(s.band?.description || s.band?.suggestions) && (
                  <div className="mt-5">
                    <LevelTexts band={s.band} lang={lang} />
                  </div>
                )}
                {isNew && c.includeInTotal === false && total && (
                  <p className="mt-4 text-xs text-[#7A8691]">{bn ? "এই উপস্কেল মোট স্কোরে যোগ হয়নি।" : "This subscale is not counted in the overall score."}</p>
                )}
              </article>
            ))}
          </section>
        )}

        {/* 6 · Closing */}
        <section className={`${sheet} p-6 sm:p-10 bg-[#FAF7F2]`}>
          <p className={eyebrow}>{num(part++)} · {bn ? "সমাপনী" : "Closing"}</p>
          <p className="mt-3 text-[#3A4148] leading-relaxed">
            {bn
              ? "এই মূল্যায়নে অংশ নেওয়ার জন্য ধন্যবাদ। ফলাফল নিয়ে কথা বলতে চাইলে বা কোনো বিষয়ে সহায়তা প্রয়োজন হলে WNY-এর একজন কাউন্সেলরের সঙ্গে সেশন বুক করতে পারেন।"
              : "Thank you for taking this assessment. If you would like to talk about your results, or need support with anything they raise, you can book a session with a WNY counsellor."}
          </p>
          <Link
            to="/counselling"
            className="mt-5 inline-block bg-[#1E3A34] hover:bg-[#2C3338] text-white text-xs font-bold uppercase tracking-widest px-5 py-3 rounded-md print:hidden"
          >
            {bn ? "WNY কাউন্সেলিং" : "WNY counselling"} →
          </Link>
          <p className="hidden print:block mt-4 text-sm text-[#3A4148]">whynotyoupsy.com/counselling</p>
          <p className="mt-6 pt-4 border-t border-[#E8E4DC] text-sm font-bold text-[#2C3338]">
            {bn ? "এই রিপোর্টটি কোনো রোগনির্ণয় নয়।" : "This report is not a diagnosis."}
          </p>
          <p className="mt-1 text-xs text-[#7A8691] leading-relaxed">
            {bn
              ? "ফলাফল আপনার উত্তরের ধরন বর্ণনা করে। এটি কোনো চিকিৎসা বা মনোরোগ সংক্রান্ত রোগ নির্ণয়ের বিকল্প নয়।"
              : "Results describe patterns in your answers. They do not replace a medical or psychiatric assessment."}
          </p>
        </section>

        <ReportRetentionNote lang={lang} />
      </div>
    </PageShell>
  );
}

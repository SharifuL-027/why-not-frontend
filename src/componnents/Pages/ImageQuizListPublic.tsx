import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { fetchImageQuizList } from "../api/imageQuizPublic";
import { BAND_PAGES, bandByKey, bandPageByKey, minAge, resolveIntelligenceBand } from "../../data/intelligenceBands";
import { BackLink, CoverImage, ErrorState, Leaf, LoadingState, PageShell, QuizRowCard, type PublicQuiz } from "./IntelligenceShared";

/**
 * Intelligence Assessment landing page: one banner per age band, the six
 * fixed bands plus any other range that a published test uses.
 * Clicking a banner opens /image-quiz/age/:band with every test in that band.
 */
export default function ImageQuizListPublic() {
  const [quizzes, setQuizzes] = useState<PublicQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchImageQuizList()
      .then(setQuizzes)
      .catch((err) => setError(err.message || "Failed to load intelligence tests."))
      .finally(() => setLoading(false));
  }, []);

  const { counts, covers, pages, unbanded } = useMemo(() => {
    const counts: Record<string, number> = {};
    const covers: Record<string, string[]> = {};
    const unbanded: PublicQuiz[] = [];
    for (const q of quizzes) {
      const key = resolveIntelligenceBand(q)?.key;
      if (!key) {
        unbanded.push(q);
        continue;
      }
      counts[key] = (counts[key] || 0) + 1;
      if (q.coverImage) (covers[key] ||= []).push(q.coverImage);
    }
    const fixed = new Set(BAND_PAGES.map((b) => b.key));
    const extra = Object.keys(counts).filter((k) => !fixed.has(k)).map((k) => bandPageByKey(k)!);
    const pages = [...BAND_PAGES, ...extra].sort((a, b) => minAge(a.key) - minAge(b.key));
    return { counts, covers, pages, unbanded };
  }, [quizzes]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  return (
    <PageShell>
      {/* Header */}
      <div className="max-w-3xl mb-12">
        <BackLink to="/tests" label="All Assessments" />
        <div className="mt-6 flex items-center gap-2.5 text-[#5DBB4D]">
          <Leaf className="w-4 h-4" />
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A38771]">Intelligence Assessment</span>
        </div>
        <h1 className="mt-3 text-4xl md:text-5xl font-serif text-[#2C3338] tracking-tight leading-tight">Choose your age group</h1>
        <p className="mt-4 text-[15px] sm:text-base text-[#596573] leading-relaxed">
          Each age group has its own set of non-verbal picture puzzles, scored against people of the same age. Open your
          age group to see every test in it.
        </p>
      </div>

      {/* Age band banners */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
        {pages.map((bp, idx) => {
          const band = bandByKey(bp.key)!;
          const n = counts[bp.key] || 0;
          return (
            <motion.div
              key={bp.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
            >
              <Link
                to={`/image-quiz/age/${bp.slug}`}
                className="group flex flex-col h-full bg-white border border-[#E8E4DC] rounded-2xl overflow-hidden shadow-sm hover:shadow-[0_20px_45px_rgba(40,30,20,0.10)] hover:-translate-y-1.5 hover:border-[#A38771] transition-all duration-300"
              >
                <div className="relative aspect-video overflow-hidden bg-[#F3EEE6]">
                  <CoverImage
                    sources={band.banner ? [band.banner] : covers[bp.key] || []}
                    alt={`Intelligence test, ${band.ageLabel}`}
                    className="group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                  />
                  {band.band && (
                    <span className="absolute bottom-3 right-3 bg-[#2C3338]/85 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-[0.18em] px-3 py-1.5 rounded-full border border-white/20">
                      {band.band}
                    </span>
                  )}
                </div>

                <div className="flex-1 flex flex-col p-6">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: band.accent }} />
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: band.accent }}>
                      {band.stage}
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-serif font-bold text-[#2C3338] group-hover:text-[#A38771] transition-colors">
                    {band.ageLabel} <span className="text-[#7A8691] font-normal text-base">· {bp.title_bn}</span>
                  </h3>
                  <p className="mt-2 text-sm text-[#596573] leading-relaxed">{bp.blurb_en}</p>

                  <div className="mt-auto pt-5 flex items-center justify-between border-t border-[#F0ECE6]">
                    <span className="text-xs font-semibold text-[#596573]">
                      {n > 0 ? `${n} ${n === 1 ? "test" : "tests"} available` : "Coming soon"}
                    </span>
                    <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#A38771] group-hover:text-[#2C3338] transition-colors">
                      View tests
                      <span className="w-8 h-8 rounded-full border border-[#D4BCA6]/60 bg-[#FAF7F2] flex items-center justify-center group-hover:bg-[#1E3A34] group-hover:border-[#1E3A34] group-hover:text-white transition-all duration-300">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Tests with no age group set */}
      {unbanded.length > 0 && (
        <div className="mt-10 sm:mt-16">
          <h2 className="text-xl font-serif font-bold text-[#2C3338]">Other tests</h2>
          <p className="mt-1 text-sm text-[#7A8691]">Tests that are not tied to an age group.</p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {unbanded.map((q, i) => (
              <QuizRowCard key={q._id} q={q} index={i} />
            ))}
          </div>
        </div>
      )}

      {/* Why the band matters */}
      <div className="mt-10 sm:mt-16 bg-white border border-[#E8E4DC] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-start gap-4 text-center sm:text-left">
          <span className="hidden sm:flex w-10 h-10 shrink-0 rounded-full bg-[#FAF7F2] border border-[#E8E4DC] items-center justify-center text-[#5DBB4D]">
            <Leaf className="w-5 h-5" />
          </span>
          <div>
            <h4 className="text-base font-serif font-bold text-[#2C3338]">Why the right age group matters</h4>
            <p className="mt-1 text-sm text-[#596573] max-w-xl leading-relaxed">
              Reasoning speed and accuracy change with age. Each group is scored against people of the same age, so
              choosing your own group keeps your result fair and comparable.
            </p>
          </div>
        </div>
        <Link
          to="/tests"
          className="px-5 py-2.5 rounded-md border border-[#E8E4DC] bg-[#FAF7F2] hover:border-[#A38771] text-[#2C3338] text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-colors"
        >
          Other assessments
        </Link>
      </div>
    </PageShell>
  );
}

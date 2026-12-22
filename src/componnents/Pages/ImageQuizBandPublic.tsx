import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { fetchImageQuizList } from "../api/imageQuizPublic";
import { bandByKey, bandPageBySlug, resolveIntelligenceBand } from "../../data/intelligenceBands";
import { BackLink, CoverImage, ErrorState, Leaf, LoadingState, PageShell, QuizRowCard, type PublicQuiz } from "./IntelligenceShared";

/** /image-quiz/age/:band — banner for one age band and every test in it. */
export default function ImageQuizBandPublic() {
  const { band: bandSlug } = useParams<{ band: string }>();
  const page = bandPageBySlug(bandSlug);
  const band = bandByKey(page?.key);

  const [quizzes, setQuizzes] = useState<PublicQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchImageQuizList()
      .then(setQuizzes)
      .catch((err) => setError(err.message || "Failed to load intelligence tests."))
      .finally(() => setLoading(false));
  }, []);

  const inBand = useMemo(
    () => quizzes.filter((q) => page && resolveIntelligenceBand(q)?.key === page.key),
    [quizzes, page]
  );

  if (!page || !band) {
    return (
      <PageShell>
        <div className="max-w-md mx-auto text-center bg-white border border-[#E8E4DC] rounded-2xl p-6 sm:p-10">
          <h1 className="text-xl font-serif font-bold text-[#2C3338]">Age group not found</h1>
          <Link to="/image-quiz" className="mt-5 inline-block text-sm font-semibold text-[#A38771] underline underline-offset-4">
            See all age groups
          </Link>
        </div>
      </PageShell>
    );
  }
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  return (
    <PageShell>
      <BackLink to="/image-quiz" label="All Age Groups" />

      {/* Band hero: banner + about */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mt-6 bg-white border border-[#E8E4DC] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(40,30,20,0.06)] grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
      >
        <div className="aspect-video bg-[#F3EEE6]">
          <CoverImage
            sources={band.banner ? [band.banner] : inBand.flatMap((q) => q.coverImage || [])}
            alt={`Intelligence test, ${band.ageLabel}`}
          />
        </div>
        <div className="p-6 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: band.accent }} />
            <span className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: band.accent }}>
              {band.stage}{band.band ? ` · ${band.band}` : ""}
            </span>
          </div>
          <h1 className="mt-3 text-3xl md:text-4xl font-serif font-bold text-[#2C3338] tracking-tight">
            {band.ageLabel}
            <span className="block mt-1 text-lg font-normal text-[#7A8691]">{page.title_bn}</span>
          </h1>
          <p className="mt-4 text-[15px] text-[#596573] leading-relaxed">{page.blurb_en}</p>
          <p className="mt-2 text-[15px] text-[#596573] leading-relaxed">{page.blurb_bn}</p>
          <p className="mt-6 text-sm font-semibold text-[#2C3338]">
            {inBand.length > 0 ? `${inBand.length} ${inBand.length === 1 ? "test" : "tests"} in this age group` : "No tests yet"}
          </p>
        </div>
      </motion.div>

      {/* Tests in this band */}
      <div className="mt-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-serif font-bold text-[#2C3338]">Choose a test</h2>
            <p className="mt-1 text-sm text-[#7A8691]">যেকোনো একটি পরীক্ষা বেছে নিয়ে শুরু করুন।</p>
          </div>
        </div>

        {inBand.length === 0 ? (
          <div className="bg-white border border-[#E8E4DC] p-6 sm:p-12 rounded-2xl text-center max-w-lg mx-auto">
            <div className="text-[#5DBB4D] flex justify-center mb-3"><Leaf className="w-8 h-8" /></div>
            <h3 className="text-base font-serif font-bold text-[#2C3338] mb-1">Tests for this age group are coming soon</h3>
            <p className="text-sm text-[#596573]">Please check back shortly, or look at another age group.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {inBand.map((q, i) => (
              <motion.div
                key={q._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.04 }}
              >
                <QuizRowCard q={q} index={i} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}

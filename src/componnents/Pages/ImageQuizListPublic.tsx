import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchImageQuizList } from "../api/imageQuizPublic";
import { MAIN_AGE_KEYS, ageTitle, bandByKey, minAge, resolveIntelligenceBand } from "../../data/intelligenceBands";
import { BackLink, ErrorState, Leaf, LoadingState, PageShell, QuizRowCard, type PublicQuiz } from "./IntelligenceShared";

/**
 * Every published intelligence test in one list, with an age filter on top.
 * The chosen age is kept in the address (?age=13-14), so Back returns to it.
 */
export default function ImageQuizListPublic() {
  const [quizzes, setQuizzes] = useState<PublicQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [params, setParams] = useSearchParams();

  useEffect(() => {
    fetchImageQuizList()
      .then(setQuizzes)
      .catch((err) => setError(err.message || "Failed to load intelligence tests."))
      .finally(() => setLoading(false));
  }, []);

  /** Tests in age order; those with no age group come last. */
  const tests = useMemo(
    () =>
      quizzes
        .map((q) => ({ q, key: resolveIntelligenceBand(q)?.key }))
        .sort((a, b) => (a.key ? minAge(a.key) : 999) - (b.key ? minAge(b.key) : 999)),
    [quizzes]
  );
  const ages = useMemo(
    () =>
      [...new Set([...MAIN_AGE_KEYS, ...tests.flatMap((x) => x.key || [])])].sort(
        (a, b) => minAge(a) - minAge(b) || a.localeCompare(b)
      ),
    [tests]
  );

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  const requested = params.get("age") || "";
  const age = ages.includes(requested) ? requested : "";
  const shown = age ? tests.filter((x) => x.key === age) : tests;

  return (
    <PageShell>
      <BackLink to="/tests" label="All Assessments" />
      <div className="mt-6 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2.5 text-[#5DBB4D]">
            <Leaf className="w-4 h-4" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A38771]">Intelligence Assessment</span>
          </div>
          <h1 className="mt-3 text-4xl md:text-5xl font-serif text-[#2C3338] tracking-tight leading-tight">Intelligence tests</h1>
          <p className="mt-4 text-[15px] sm:text-base text-[#596573] leading-relaxed">
            আপনার বয়স বেছে নিন, সেই বয়সের পরীক্ষাগুলো দেখা যাবে। Pick your age group to see the tests made for it.
          </p>
        </div>

        <label className="w-full md:w-80 shrink-0">
          <span className="block mb-2 text-sm font-bold text-[#2C3338]">বয়স নির্বাচন করুন · Age group</span>
          <select
            value={age}
            onChange={(e) => setParams(e.target.value ? { age: e.target.value } : {}, { replace: true })}
            className="w-full px-4 py-3 text-base bg-white border border-[#D4BCA6] rounded-md text-[#2C3338] outline-none focus:border-[#A38771] focus:ring-2 focus:ring-[#A38771]/15 cursor-pointer"
          >
            <option value="">সব বয়স · All ages ({tests.length})</option>
            {ages.map((k) => (
              <option key={k} value={k}>
                {ageTitle(k)} · {bandByKey(k)?.ageLabel} ({tests.filter((x) => x.key === k).length})
              </option>
            ))}
          </select>
        </label>
      </div>

      {shown.length === 0 ? (
        <div className="bg-white border border-[#E8E4DC] p-6 sm:p-12 rounded-2xl text-center max-w-lg mx-auto">
          <h2 className="text-lg font-serif font-bold text-[#2C3338] mb-1">
            {age ? "এই বয়সের পরীক্ষা শীঘ্রই আসছে" : "পরীক্ষা শীঘ্রই আসছে"}
          </h2>
          <p className="text-sm text-[#596573]">
            {age ? "No test for this age group yet. Please choose another age." : "No tests yet. Please check back shortly."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {shown.map(({ q }, i) => (
            <QuizRowCard key={q._id} q={q} index={i} />
          ))}
        </div>
      )}
    </PageShell>
  );
}

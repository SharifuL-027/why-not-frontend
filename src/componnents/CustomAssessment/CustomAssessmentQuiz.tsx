import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { fetchCustomForTaking, submitCustomResponse, tr, type CustomForTaking } from "../api/comingSoon";
import { clearDraft, readDraft, saveDraft } from "../api/draft";
import { clearIntake, clearProof, getProof, readIntake } from "../api/payments";
import {
  LangToggle,
  Notice,
  PageShell,
  Spinner,
  TestBanner,
  clearSessionIntake,
  readSessionIntake,
  type Lang,
  type SavedIntake,
} from "./shared";

/** /assessment/:slug/quiz — one question per screen, in question-number order; the answer is a number 1..k (4 or 5 buttons). */
export default function CustomAssessmentQuiz() {
  const { slug = "" } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const test = params.get("test") === "1";
  const detailsPath = `/assessment/${slug}${test ? "?test=1" : ""}`;

  // Saved on the details page; after paying it comes back from localStorage.
  const [intake] = useState<SavedIntake | null>(() => readSessionIntake(slug) || readIntake<SavedIntake>("custom", slug));
  const [proof] = useState(() => getProof("custom", slug));

  const [doc, setDoc] = useState<CustomForTaking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lang, setLang] = useState<Lang>(intake?.lang || "bn");
  const [cursor, setCursor] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const advanceTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!intake?.consentAck) {
      navigate(detailsPath, { replace: true });
      return;
    }
    fetchCustomForTaking(slug, test ? null : proof, test)
      .then((d) => {
        setDoc(d);
        const draft = readDraft<any>("custom", slug);
        if (draft) {
          setAnswers(draft.answers || {});
          setCursor(Math.min(draft.cursor || 0, Math.max(0, (d.questions?.length || 1) - 1)));
        }
      })
      .catch((err) => {
        if (err.paymentRequired) {
          if (proof) clearProof("custom", slug);
          navigate(detailsPath, { replace: true });
          return;
        }
        setError(err.message || "Not found");
      })
      .finally(() => setLoading(false));
    return () => window.clearTimeout(advanceTimer.current);
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (Object.keys(answers).length) saveDraft("custom", slug, { answers, cursor });
  }, [slug, answers, cursor]);

  // One list sorted by question number (the server sends it sorted; sorted again to be safe).
  const flat = useMemo(() => [...(doc?.questions || [])].sort((a, b) => a.number - b.number), [doc]);
  const points = doc?.scalePoints === 5 ? 5 : 4;

  const bn = lang === "bn";
  if (loading) return <PageShell><Spinner text={bn ? "লোড হচ্ছে..." : "Loading..."} /></PageShell>;
  if (error || !doc) return <PageShell><Notice text={error || "Not found"} /></PageShell>;
  if (flat.length === 0) return <PageShell><Notice text={bn ? "এখনো কোনো প্রশ্ন নেই।" : "No questions yet."} /></PageShell>;

  const q = flat[cursor];
  const isLast = cursor === flat.length - 1;
  const answered = Object.keys(answers).length;
  const allAnswered = flat.every((x) => answers[x.id]);
  const questionText = (bn ? q.text_bn || q.text_en : q.text_en || q.text_bn) || "";

  const choose = (v: number) => {
    setAnswers((a) => ({ ...a, [q.id]: v }));
    if (!isLast) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = window.setTimeout(() => setCursor((c) => Math.min(c + 1, flat.length - 1)), 280);
    }
  };

  const submit = async () => {
    if (!intake || !allAnswered) return;
    setSubmitting(true);
    try {
      const res = await submitCustomResponse(slug, {
        answers,
        participantInfo: intake.participantInfo,
        consentAck: true,
        consentVersion: intake.consentVersion,
        scaleConsent: intake.scaleConsent !== false,
        lang,
        payment: test ? null : proof,
      }, test);
      clearDraft("custom", slug);
      if (proof) clearProof("custom", slug);
      clearIntake("custom", slug);
      clearSessionIntake(slug);
      navigate(`/assessment/${slug}/result/${res.responseId}`, { replace: true });
    } catch (err: any) {
      alert(err.message || (bn ? "জমা দেওয়া যায়নি।" : "Could not submit."));
      setSubmitting(false);
    }
  };

  return (
    <PageShell>
      <div className="max-w-3xl mx-auto">
        {test && <TestBanner lang={lang} />}
        <div className="bg-white border border-[#E8E4DC] rounded-2xl p-4 sm:p-5 mb-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="min-w-0 flex-1">
              {q.category && <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A38771] line-clamp-1">{tr(q.category, lang)}</p>}
              <h2 className="mt-0.5 text-base sm:text-lg font-serif font-bold text-[#2C3338] line-clamp-1">{tr(doc.name, lang)}</h2>
            </div>
            <LangToggle lang={lang} onChange={setLang} />
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1 h-1.5 bg-[#F0ECE6] rounded-full overflow-hidden">
              <div className="h-full bg-[#1E3A34] rounded-full transition-all duration-300" style={{ width: `${Math.round((answered / flat.length) * 100)}%` }} />
            </div>
            <span className="text-xs font-mono text-[#596573] tabular-nums">
              {cursor + 1} / {flat.length}
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#E8E4DC] shadow-[0_20px_50px_rgba(40,30,20,0.06)] rounded-2xl p-6 sm:p-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A0AAB2]">
            {bn ? "প্রশ্ন" : "Question"} {cursor + 1}
          </p>
          <p className="mt-3 text-xl sm:text-2xl font-serif text-[#2C3338] leading-relaxed whitespace-pre-line">{questionText}</p>

          <div
            className={`mt-8 grid gap-3 ${points === 5 ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-2 sm:grid-cols-4"}`}
            role="radiogroup"
            aria-label={bn ? "উত্তর" : "Answer"}
          >
            {Array.from({ length: points }, (_, i) => i + 1).map((v) => {
              const selected = answers[q.id] === v;
              return (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => choose(v)}
                  className={`flex flex-col items-center gap-1.5 py-4 px-2 rounded-lg border transition-all cursor-pointer ${points === 5 && v === 5 ? "col-span-2 sm:col-span-1" : ""} ${
                    selected
                      ? "bg-[#1E3A34] text-white border-[#1E3A34] shadow-[0_8px_20px_rgba(30,58,52,0.25)]"
                      : "bg-white text-[#2C3338] border-[#E8E4DC] hover:border-[#A38771] hover:-translate-y-0.5"
                  }`}
                >
                  <span className="text-2xl font-bold font-serif tabular-nums">{v}</span>
                  <span className={`text-xs sm:text-sm text-center leading-snug ${selected ? "text-white/90" : "text-[#596573]"}`}>
                    {tr(doc.scaleLabels[v - 1], lang)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-between items-center mt-8 pt-6 border-t border-[#E8E4DC]">
            <button
              type="button"
              disabled={cursor === 0}
              onClick={() => setCursor((c) => c - 1)}
              className="px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#596573] disabled:opacity-30 hover:text-[#2C3338] cursor-pointer"
            >
              ← {bn ? "আগের প্রশ্ন" : "Previous"}
            </button>
            {isLast ? (
              <button
                type="button"
                disabled={!allAnswered || submitting}
                onClick={submit}
                className="bg-[#2C3338] hover:bg-[#1E3A34] disabled:bg-[#E8E4DC] disabled:text-[#A0AAB2] disabled:cursor-not-allowed text-white text-xs uppercase tracking-[0.18em] font-bold px-7 py-3.5 rounded-md cursor-pointer"
              >
                {submitting ? (bn ? "জমা হচ্ছে..." : "Submitting...") : bn ? "জমা দিন" : "Submit"}
              </button>
            ) : (
              <button
                type="button"
                disabled={!answers[q.id]}
                onClick={() => setCursor((c) => c + 1)}
                className="bg-[#2C3338] hover:bg-[#1E3A34] disabled:bg-[#E8E4DC] disabled:text-[#A0AAB2] disabled:cursor-not-allowed text-white text-xs uppercase tracking-[0.18em] font-bold px-7 py-3.5 rounded-md cursor-pointer"
              >
                {bn ? "পরের প্রশ্ন" : "Next"} →
              </button>
            )}
          </div>
          {isLast && !allAnswered && (
            <button
              type="button"
              onClick={() => setCursor(Math.max(0, flat.findIndex((x) => !answers[x.id])))}
              className="mt-3 block ml-auto text-xs text-[#B4532A] underline underline-offset-2 cursor-pointer"
            >
              {bn
                ? `${flat.length - answered}টি প্রশ্নের উত্তর বাকি আছে, সেখানে যান`
                : `${flat.length - answered} question(s) unanswered, go to the first one`}
            </button>
          )}
        </div>
      </div>
    </PageShell>
  );
}

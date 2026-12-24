import { clearDraft, readDraft, saveDraft } from "../api/draft";
import { cldImage } from "../cloudinary";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { fetchImageQuizForTaking, submitImageQuizResponse } from "../api/imageQuizPublic";
import { clearIntake, clearProof, getProof, readIntake } from "../api/payments";
import { intelligenceCovers, resolveIntelligenceBand, type IntelligenceBand } from "../../data/intelligenceBands";
import LanguageSwitch from "../LanguageSwitch";
import { pick, t, useIqLang } from "./iqLang";

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

interface QuizItem {
  id: string;
  imageUrl: string;
  optionsCount: number;
}

// ==========================================
// Global Shared Background (Light & Minimal)
// ==========================================
const SharedBackground = () => (
  <>
    <svg width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1A6BBA" />
          <stop offset="100%" stopColor="#5DBB4D" />
        </linearGradient>
      </defs>
    </svg>
    <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#FAF7F2]/95 via-[#FAF7F2]/85 to-[#FAF7F2] pointer-events-none" />
  </>
);

export default function ImageQuizTake() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quizName, setQuizName] = useState<{ bn?: string; en?: string } | null>(null);
  const [lang, setLang] = useIqLang();
  const [band, setBand] = useState<IntelligenceBand | null>(null);
  const [banners, setBanners] = useState<string[]>([]);
  const [items, setItems] = useState<QuizItem[]>([]);
  const [cursor, setCursor] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Read candidateInfo from sessionStorage (set in details page)
  const savedIntake = slug ? readIntake<any>("iq", slug) : null;
  const candidateInfo = (() => {
    try {
      const raw = sessionStorage.getItem(`candidateInfo_${slug}`);
      return raw ? JSON.parse(raw) : savedIntake?.candidateInfo || {};
    } catch {
      return {};
    }
  })();
  const paymentProof = slug ? getProof("iq", slug) : null;

  // Consent given on the details page (Terms §7). Without it, send the person back.
  const consent = (() => {
    try {
      const raw = sessionStorage.getItem(`consent_${slug}`);
      if (raw) return JSON.parse(raw);
      // Back from the payment page in a new session: consent was given before paying
      return savedIntake ? { consentAck: true, consentVersion: savedIntake.consentVersion } : null;
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    if (slug && !consent?.consentAck) navigate(`/image-quiz/${slug}`, { replace: true });
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!slug) return;
    fetchImageQuizForTaking(slug, paymentProof)
      .then((data) => {
        setQuizName(data.name || null);
        setBand(resolveIntelligenceBand(data));
        setBanners(intelligenceCovers(data));
        const list = data.items || [];
        setItems(list);
        const draft = readDraft<any>("iq", slug);
        if (draft) {
          setAnswers(draft.answers || {});
          setCursor(Math.min(draft.cursor || 0, Math.max(0, list.length - 1)));
        }
      })
      .catch((err) => {
        // Paid test without a valid payment: back to the details page to pay
        if (/payment/i.test(err.message || "") || /পেমেন্ট/.test(err.message || "")) {
          if (paymentProof) clearProof("iq", slug);
          navigate(`/image-quiz/${slug}`, { replace: true });
          return;
        }
        setError(err.message || t(lang, "এই পরীক্ষাটি পাওয়া যায়নি।", "This quiz could not be found."));
      })
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (slug && Object.keys(answers).length) saveDraft("iq", slug, { answers, cursor });
  }, [slug, answers, cursor]);

  const LayoutWrapper = ({ children }: { children: React.ReactNode }) => (
    <div className="relative w-full min-h-screen flex flex-col bg-[#FAF7F2] pt-28 pb-20 px-4 sm:px-6 overflow-hidden">
      <SharedBackground />
      <div className="relative z-10 w-full max-w-5xl mx-auto flex-1 flex flex-col">
        {children}
      </div>
    </div>
  );

  // Loading
  if (loading) {
    return (
      <LayoutWrapper>
        <div className="flex flex-col items-center justify-center">
          <div className="w-16 h-16 relative flex items-center justify-center animate-[spin_4s_linear_infinite]">
            <svg className="w-10 h-10 text-[#5DBB4D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.5} d="M20 4C20 4 14 3 9 8C4 13 4 20 4 20C4 20 11 20 16 15C21 10 20 4 20 4ZM4 20L10 14" />
            </svg>
          </div>
          <p className="mt-6 text-[#A38771] font-bold tracking-[0.2em] uppercase text-xs">{t(lang, "লোড হচ্ছে...", "Loading...")}</p>
        </div>
      </LayoutWrapper>
    );
  }

  if (error) {
    return (
      <LayoutWrapper>
        <div className="bg-white border border-[#EAEFF0] px-5 sm:px-8 py-8 flex flex-col items-center gap-4 shadow-sm text-center max-w-md mx-auto rounded-xl">
          <span className="text-black font-serif text-lg tracking-wide">{error}</span>
        </div>
      </LayoutWrapper>
    );
  }

  if (items.length === 0) {
    return (
      <LayoutWrapper>
        <div className="bg-yellow-50 border border-yellow-200 p-5 sm:p-8 text-center shadow-sm max-w-md mx-auto rounded-xl">
          <p className="text-yellow-800 font-serif text-lg tracking-wide">
            {t(lang, "এই পরীক্ষায় এখনো কোনো প্রশ্ন যোগ করা হয়নি।", "No questions have been added to this assessment yet.")}
          </p>
        </div>
      </LayoutWrapper>
    );
  }

  const item = items[cursor];
  const letters = LETTERS.slice(0, item.optionsCount);
  const isLast = cursor === items.length - 1;
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((cursor / items.length) * 100);

  const selectAnswer = (letter: string) => {
    setAnswers((a) => ({ ...a, [item.id]: letter }));
  };

  const next = async () => {
    if (!isLast) {
      setCursor((c) => c + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (!slug) return;
    setSubmitting(true);
    try {
      const res = await submitImageQuizResponse(slug, {
        answers,
        candidateInfo,
        consentAck: !!consent?.consentAck,
        consentVersion: consent?.consentVersion,
        payment: paymentProof,
      });
      clearDraft("iq", slug);
      if (paymentProof) {
        clearProof("iq", slug);
        clearIntake("iq", slug);
      }
      // Clear stored candidateInfo
      sessionStorage.removeItem(`candidateInfo_${slug}`);
      sessionStorage.removeItem(`consent_${slug}`);
      navigate(`/image-quiz/${slug}/result/${res.responseId}`);
    } catch (err: any) {
      alert(err.message || t(lang, "জমা দেওয়া যায়নি। আবার চেষ্টা করুন।", "Failed to submit. Please try again."));
      setSubmitting(false);
    }
  };

  const prev = () => cursor > 0 && setCursor((c) => c - 1);

  return (
    <LayoutWrapper>

      <div className="flex justify-end mb-3">
        <LanguageSwitch lang={lang} onChange={setLang} size="sm" />
      </div>

      {/* Quiz Header */}
      <div className="bg-white border border-[#E8E4DC] rounded-2xl p-4 sm:p-5 mb-5 shadow-sm">
        <div className="flex items-center gap-4">
          {banners[0] && (
            <img src={cldImage(banners[0], 400)} alt="" onError={() => setBanners((b) => b.slice(1))} className="hidden sm:block w-28 aspect-video object-cover rounded-md border border-[#E8E4DC] shrink-0" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A38771]">
              Intelligence Assessment{band ? ` · ${band.ageLabel}` : ""}
            </p>
            <h2 className="mt-0.5 text-base sm:text-lg font-serif font-bold text-[#2C3338] line-clamp-1">{pick(quizName, lang)}</h2>
          </div>
          <div className="text-right shrink-0">
            <div className="text-2xl font-bold text-[#2C3338] font-mono leading-none">
              {String(cursor + 1).padStart(2, "0")}
              <span className="text-[#C8D0C0] text-base"> / {String(items.length).padStart(2, "0")}</span>
            </div>
            <p className="mt-1 text-xs text-[#7A8691]">
              {t(lang, `${answeredCount} টি উত্তর দেওয়া হয়েছে`, `${answeredCount} answered`)}
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-4 w-full h-1.5 bg-[#F0ECE6] rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-[#5DBB4D] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={cursor}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}
          className="bg-white border border-[#E8E4DC] shadow-[0_20px_50px_rgba(40,30,20,0.06)] w-full rounded-2xl overflow-hidden"
        >
          {/* Question image */}
          <div className="relative w-full bg-white flex justify-center items-center p-5 md:p-8 border-b border-[#F0ECE6]">
            <span className="absolute top-4 left-4 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A0AAB2]">
              {t(lang, "প্রশ্ন", "Question")} {cursor + 1}
            </span>
            <img
              src={cldImage(item.imageUrl, 1600)}
              alt={`Question ${cursor + 1}`}
              className="max-w-full max-h-[52vh] object-contain"
            />
          </div>

          {/* Options */}
          <div className="p-5 md:p-8 bg-[#FAF7F2]/50">
            <p className="text-sm font-medium text-[#596573] text-center mb-5">
              {t(lang, "ছবির উপর ভিত্তি করে সঠিক উত্তরটি নির্বাচন করুন", "Choose the correct answer based on the picture")}
            </p>
            <div
              className={`grid gap-3 max-w-3xl mx-auto ${
                item.optionsCount <= 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-4 sm:grid-cols-8"
              }`}
            >
              {letters.map((l) => {
                const isSelected = answers[item.id] === l;
                return (
                  <button
                    key={l}
                    onClick={() => selectAnswer(l)}
                    className={`py-4 text-xl font-bold font-serif transition-all duration-200 rounded-lg border cursor-pointer ${
                      isSelected
                        ? "bg-[#1E3A34] text-white border-[#1E3A34] shadow-[0_8px_20px_rgba(30,58,52,0.25)]"
                        : "bg-white text-[#2C3338] border-[#E8E4DC] hover:border-[#A38771] hover:-translate-y-0.5"
                    }`}
                  >
                    {l}
                  </button>
                );
              })}
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center mt-8 pt-6 border-t border-[#E8E4DC]">
              <button
                disabled={cursor === 0}
                onClick={prev}
                className="px-5 py-3 text-xs font-bold uppercase tracking-widest text-[#596573] disabled:opacity-30 disabled:pointer-events-none flex items-center gap-2 transition-colors hover:text-[#2C3338] rounded-md border border-transparent hover:border-[#E8E4DC] cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                </svg>
                {t(lang, "আগের প্রশ্ন", "Previous")}
              </button>

              <button
                disabled={answers[item.id] === undefined || submitting}
                onClick={next}
                className="bg-[#2C3338] hover:bg-[#1E3A34] disabled:bg-[#E8E4DC] disabled:text-[#A0AAB2] disabled:cursor-not-allowed text-white text-xs uppercase tracking-[0.18em] font-bold transition-colors flex items-center justify-center gap-2 px-7 py-3.5 rounded-md cursor-pointer"
              >
                <span>
                  {submitting
                    ? t(lang, "জমা দেওয়া হচ্ছে...", "Submitting...")
                    : isLast
                      ? t(lang, "জমা দিন", "Submit")
                      : t(lang, "পরের প্রশ্ন", "Next")}
                </span>
                {answers[item.id] !== undefined && !submitting && (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    {isLast ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    )}
                  </svg>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

    </LayoutWrapper>
  );
}
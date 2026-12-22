import { useEffect, useState } from "react";
import { BookingSummary, CheckoutTerms, PolicyCheckbox, TestConsentLabel, TestDataNotice } from "../Legal/PolicyNotices";
import { CONSENT_STATEMENT_VERSION } from "../../config/legal";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { fetchImageQuizDetails } from "../api/imageQuizPublic";
import { saveIntake, startCheckout } from "../api/payments";
import AssessmentDetailsCard from "../AssessmentDetailsCard";
import { bandPageByKey, intelligenceCovers, resolveIntelligenceBand } from "../../data/intelligenceBands";
import FieldError, { scrollToFirstError } from "../FieldError";
import { CoverImage } from "./IntelligenceShared";
import LanguageSwitch from "../LanguageSwitch";
import { pick, t, useIqLang } from "./iqLang";

interface QuizDetails {
  slug: string;
  name: { bn?: string; en?: string };
  description?: { bn?: string; en?: string };
  coverImage?: string;
  price: number;
  itemCount: number;
  ageGroup?: string;
}

// CandidateInfo form state
interface CandidateInfo {
  email: string;
  name: string;
  institution: string;
  language: "bn" | "en";
  phone: string;
}

export default function ImageQuizDetailsPublic() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState<QuizDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [lang, setLang] = useIqLang();

  const [formData, setFormData] = useState<CandidateInfo>({
    email: "",
    name: "",
    institution: "",
    language: lang,
    phone: "",
  });
  const [redirecting, setRedirecting] = useState(false);
  const [formError, setFormError] = useState("");
  const [consentAck, setConsentAck] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  // The page language and the "language" answer in the form are the same choice.
  useEffect(() => {
    setFormData((prev) => (prev.language === lang ? prev : { ...prev, language: lang }));
  }, [lang]);

  useEffect(() => {
    if (!slug) return;
    fetchImageQuizDetails(slug)
      .then(setQuiz)
      .catch(() => setError(t(lang, "পরীক্ষার তথ্য লোড করা যায়নি।", "Failed to load quiz details.")))
      .finally(() => setLoading(false));
  }, [slug]);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim());
  const phoneOk = /^\+?[0-9][0-9\s-]{6,18}$/.test(formData.phone.trim());

  const handleStartClick = () => {
    setShowForm(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const isPaid = (quiz?.price ?? 0) > 0;
    if (!emailOk || (isPaid && (!phoneOk || !termsAccepted)) || !consentAck) {
      setShowErrors(true);
      scrollToFirstError();
      return;
    }

    // Consent travels with the session to the quiz page and is recorded on submit
    sessionStorage.setItem(
      `consent_${slug}`,
      JSON.stringify({ consentAck: true, consentVersion: CONSENT_STATEMENT_VERSION })
    );

    // Store candidateInfo in sessionStorage to pass to quiz page
    sessionStorage.setItem(
      `candidateInfo_${slug}`,
      JSON.stringify(formData)
    );

    if (!isPaid) {
      navigate(`/image-quiz/${slug}/quiz`);
      return;
    }

    // Paid test: pay on SSLCOMMERZ first; the questions open on return.
    saveIntake("iq", slug!, { candidateInfo: formData, consentVersion: CONSENT_STATEMENT_VERSION });
    setRedirecting(true);
    try {
      await startCheckout({
        type: "iq",
        slug: slug!,
        customer: { name: formData.name.trim() || "Participant", email: formData.email.trim(), phone: formData.phone.trim() },
        returnPath: `/image-quiz/${slug}/quiz`,
        productName: pick(quiz?.name, lang),
        termsAccepted,
      });
    } catch (err: any) {
      setFormError(err.message || t(lang, "পেমেন্ট শুরু করা যায়নি। আবার চেষ্টা করুন।", "Could not start the payment. Please try again."));
      setRedirecting(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    if (e.target.name === "language") setLang(e.target.value === "en" ? "en" : "bn");
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // ==========================================
  // Loading State
  // ==========================================
  if (loading) {
    return (
      <div className="relative w-full h-screen flex flex-col items-center justify-center bg-[#FAF7F2]">
        <div className="w-16 h-16 relative flex items-center justify-center animate-[spin_4s_linear_infinite]">
          <svg className="w-10 h-10 text-[#5DBB4D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.5} d="M20 4C20 4 14 3 9 8C4 13 4 20 4 20C4 20 11 20 16 15C21 10 20 4 20 4ZM4 20L10 14" />
          </svg>
        </div>
        <p className="mt-6 text-[#A38771] font-bold tracking-[0.2em] uppercase text-xs">{t(lang, "লোড হচ্ছে...", "Loading...")}</p>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="relative w-full h-screen flex flex-col items-center justify-center bg-[#FAF7F2] px-4">
        <div className="bg-white border border-[#EAEFF0] px-5 sm:px-8 py-8 text-center max-w-md shadow-sm rounded-sm">
          <p className="text-black font-serif text-lg tracking-wide">{error || t(lang, "তথ্য পাওয়া যায়নি", "Details not found")}</p>
        </div>
      </div>
    );
  }

  const band = resolveIntelligenceBand(quiz);
  const [banner, fallbackBanner] = intelligenceCovers(quiz);
  const title = pick(quiz.name, lang);
  const otherName = pick(quiz.name, lang === "bn" ? "en" : "bn");
  const free = t(lang, "বিনামূল্যে", "Free");

  return (
    <div className="relative w-full min-h-screen flex flex-col bg-[#FAF7F2] overflow-hidden">
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1A6BBA" />
            <stop offset="100%" stopColor="#5DBB4D" />
          </linearGradient>
        </defs>
      </svg>

      {/* Background */}
      <div
        className="absolute inset-0 z-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: "url('https://res.cloudinary.com/dsrs8hryx/image/upload/v1790752896/WhatsApp_Image_2026-09-28_at_11.03.37_AM_yfo1j3.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent via-[#FAF7F2]/60 to-[#FAF7F2] pointer-events-none" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#EAEFF0]/80 rounded-full blur-[150px] pointer-events-none z-0"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#F0EBE6]/80 rounded-full blur-[150px] pointer-events-none z-0"></div>

      <div className="w-full min-h-screen pt-[124px] pb-16 px-4 sm:px-6 flex flex-col items-center justify-center relative z-10">
        <div className="w-full max-w-6xl flex justify-end mb-4">
          <LanguageSwitch lang={lang} onChange={setLang} />
        </div>

        <AnimatePresence mode="wait">
          {!showForm ? (
            /* ==============================
               QUIZ DETAILS CARD
               ============================== */
            <motion.div
              key="details"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="w-full max-w-3xl"
            >
              <AssessmentDetailsCard
                coverImage={banner}
                fallbackImage={fallbackBanner}
                eyebrow={band ? `Intelligence Assessment · ${band.ageLabel}` : "Intelligence Assessment"}
                title={title}
                subtitle={otherName && otherName !== title ? otherName : undefined}
                description={pick(quiz.description, lang) || undefined}
                chips={[
                  { icon: "list", label: t(lang, `${quiz.itemCount} টি প্রশ্ন`, `${quiz.itemCount} questions`) },
                  ...(band?.band ? [{ icon: "tag" as const, label: band.band }] : []),
                ]}
                badge={quiz.price === 0 ? free : undefined}
                feeLabel={t(lang, "পরীক্ষার ফি", "Assessment fee")}
                feeText={quiz.price > 0 ? `৳ ${quiz.price}` : free}
                buttonText={quiz.price > 0 ? t(lang, "ক্রয় করে শুরু করুন", "Purchase & start") : t(lang, "পরীক্ষা শুরু করুন", "Start assessment")}
                onStart={handleStartClick}
                backLabel={band ? band.ageLabel : t(lang, "সব পরীক্ষা", "All assessments")}
                onBack={() => {
                  const bp = band ? bandPageByKey(band.key) : undefined;
                  navigate(bp ? `/image-quiz/age/${bp.slug}` : "/image-quiz");
                }}
              />
            </motion.div>
          ) : (
            /* ==============================
               CANDIDATE INFO FORM
               ============================== */
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="w-full max-w-6xl mx-auto bg-white border border-[#E8E4DC] shadow-[0_24px_60px_rgba(40,30,20,0.08)] rounded-2xl overflow-hidden"
            >
              {/* Form Header */}
              <div className="flex items-center gap-5 bg-[#FAF7F2] border-b border-[#E8E4DC] px-6 sm:px-10 py-4">
                {banner && (
                  <div className="hidden sm:block w-24 aspect-video overflow-hidden rounded-md border border-[#E8E4DC]">
                    <CoverImage sources={intelligenceCovers(quiz)} alt="" />
                  </div>
                )}
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A38771]">
                    {band ? `${band.ageLabel}${band.band ? ` · ${band.band}` : ""}` : "Intelligence Assessment"}
                  </span>
                  <h2 className="mt-0.5 text-xl font-serif font-bold text-[#2C3338]">{t(lang, "পরীক্ষার্থীর তথ্য", "Participant information")}</h2>
                  <p className="mt-0.5 text-sm text-[#7A8691] line-clamp-1">{title}</p>
                </div>
              </div>

              {/* Form Body */}
              <form onSubmit={handleFormSubmit} noValidate className="px-6 sm:px-10 py-6 sm:py-7">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">

                  {/* Email (Required) */}
                  <div className="sm:col-span-2 lg:col-span-2">
                    <label className="block text-base font-bold uppercase tracking-wider text-[#2C3338] mb-1.5">
                      {t(lang, "ইমেইল", "Email")} <span className="text-[#A38771]">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-[#A0AAB2]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder={t(lang, "আপনার ইমেইল লিখুন", "Enter your email")}
                        className="w-full pl-12 pr-4 py-2.5 border border-[#E8E4DC] rounded-md focus:outline-none focus:border-[#A38771] focus:ring-2 focus:ring-[#A38771]/15 transition-colors text-xl text-[#2C3338] bg-[#FAF7F2]/60"
                      />
                    </div>
                    <FieldError show={showErrors && !emailOk}>
                      {formData.email.trim()
                        ? t(lang, "সঠিক ইমেইল ঠিকানা দিন।", "Enter a valid email address.")
                        : t(lang, "ইমেইল দেওয়া আবশ্যক।", "Email is required.")}
                    </FieldError>
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-base font-bold uppercase tracking-wider text-[#2C3338] mb-1.5">{t(lang, "নাম", "Name")}</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-[#A0AAB2]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder={t(lang, "আপনার নাম লিখুন", "Enter your name")}
                        className="w-full pl-12 pr-4 py-2.5 border border-[#E8E4DC] rounded-md focus:outline-none focus:border-[#A38771] focus:ring-2 focus:ring-[#A38771]/15 transition-colors text-xl text-[#2C3338] bg-[#FAF7F2]/60"
                      />
                    </div>
                  </div>

                  {/* Institution */}
                  <div>
                    <label className="block text-base font-bold uppercase tracking-wider text-[#2C3338] mb-1.5">{t(lang, "শিক্ষা প্রতিষ্ঠানের নাম", "Institution")}</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-[#A0AAB2]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        name="institution"
                        value={formData.institution}
                        onChange={handleInputChange}
                        placeholder={t(lang, "প্রতিষ্ঠানের নাম লিখুন", "Enter your institution")}
                        className="w-full pl-12 pr-4 py-2.5 border border-[#E8E4DC] rounded-md focus:outline-none focus:border-[#A38771] focus:ring-2 focus:ring-[#A38771]/15 transition-colors text-xl text-[#2C3338] bg-[#FAF7F2]/60"
                      />
                    </div>
                  </div>

                  {/* Language */}
                  <div>
                    <label className="block text-base font-bold uppercase tracking-wider text-[#2C3338] mb-1.5">
                      {t(lang, "ভাষা নির্বাচন", "Language")} <span className="text-[#A38771]">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-[#A0AAB2]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                        </svg>
                      </div>
                      <select
                        name="language"
                        value={formData.language}
                        onChange={handleInputChange}
                        required
                        className="w-full pl-12 pr-4 py-2.5 border border-[#E8E4DC] rounded-md focus:outline-none focus:border-[#A38771] focus:ring-2 focus:ring-[#A38771]/15 transition-colors text-xl text-[#2C3338] bg-[#FAF7F2]/60 appearance-none cursor-pointer"
                      >
                        <option value="bn">বাংলা</option>
                        <option value="en">English</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Mobile (paid tests: needed by the payment gateway) */}
                  {quiz.price > 0 && (
                    <div>
                      <label className="block text-base font-bold uppercase tracking-wider text-[#2C3338] mb-1.5">
                        {t(lang, "মোবাইল নম্বর", "Mobile number")} <span className="text-[#A38771]">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <svg className="w-5 h-5 text-[#A0AAB2]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                        </div>
                        <input
                          type="tel"
                          name="phone"
                          autoComplete="tel"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="01XXXXXXXXX"
                          className="w-full pl-12 pr-4 py-2.5 border border-[#E8E4DC] rounded-md focus:outline-none focus:border-[#A38771] focus:ring-2 focus:ring-[#A38771]/15 transition-colors text-xl text-[#2C3338] bg-[#FAF7F2]/60"
                        />
                      </div>
                      <FieldError show={showErrors && !phoneOk}>
                        {t(lang, "পেমেন্টের জন্য সঠিক মোবাইল নম্বর দিন।", "Enter a valid mobile number for the payment.")}
                      </FieldError>
                    </div>
                  )}

                  {quiz.price > 0 && (
                    <p className="sm:col-span-2 lg:col-span-3 text-xs text-[#596573] bg-[#FAF7F2] border-l-2 border-[#D4BCA6] px-4 py-3">
                      {t(
                        lang,
                        `ফি ৳${quiz.price}। নিরাপদ SSLCOMMERZ পেজে পেমেন্ট করবেন (বিকাশ, নগদ, রকেট, কার্ড ইত্যাদি); পেমেন্টের পরপরই প্রশ্ন শুরু হবে। আমরা কখনো আপনার কার্ড নম্বর, PIN বা OTP দেখি না।`,
                        `Fee ৳${quiz.price}. You pay on the secure SSLCOMMERZ page (bKash, Nagad, Rocket, cards and more); the questions start right after. We never see your card number, PIN or OTP.`
                      )}
                    </p>
                  )}
                </div>

                {/* Data notice, booking summary & consent (Privacy §7, §10; Terms §4, §8) */}
                <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                  <TestDataNotice lang={lang} kind="iq" />
                  <div className="space-y-3">
                    {quiz.price > 0 && (
                      <BookingSummary kind="test" lang={lang} priceText={`৳ ${quiz.price}`} />
                    )}
                    <PolicyCheckbox id="iq-consent" checked={consentAck} onChange={setConsentAck} required>
                      <TestConsentLabel lang={lang} />
                    </PolicyCheckbox>
                    <FieldError show={showErrors && !consentAck}>
                      {t(lang, "শুরু করার আগে সম্মতির ঘরে টিক দিন।", "Tick the consent box before you start.")}
                    </FieldError>
                  </div>
                </div>

                {quiz.price > 0 && (
                  <div className="mt-6">
                    <CheckoutTerms lang={lang} checked={termsAccepted} onChange={setTermsAccepted} showError={showErrors} />
                  </div>
                )}

                {/* Error message */}
                {formError && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm font-medium"
                  >
                    {formError}
                  </motion.div>
                )}

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 mt-6 pt-5 border-t border-[#EAEFF0]">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="sm:w-48 py-3 border border-[#E8E4DC] text-[#596573] text-sm font-bold uppercase tracking-widest rounded-md hover:border-[#A38771] hover:text-[#2C3338] transition-colors duration-300 cursor-pointer"
                  >
                    ← {t(lang, "পিছনে যান", "Back")}
                  </button>
                  <button
                    type="submit"
                    disabled={redirecting}
                    className="flex-1 bg-[#2C3338] hover:bg-[#1E3A34] text-white text-sm font-bold uppercase tracking-[0.18em] py-3 rounded-md transition-colors duration-300 flex items-center justify-center gap-3 group cursor-pointer"
                  >
                    <span>
                      {redirecting
                        ? t(lang, "পেমেন্ট পেজ খুলছে…", "Opening payment…")
                        : quiz.price > 0
                          ? t(lang, `৳${quiz.price} পরিশোধ করে শুরু করুন`, `Pay ৳${quiz.price} and start`)
                          : t(lang, "পরীক্ষা শুরু করুন", "Start assessment")}
                    </span>
                    <svg
                      className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>

                {/* Privacy note */}
                <p className="text-center text-xs text-[#A0AAB2] mt-4">
                  {t(lang, "আপনার তথ্য সম্পূর্ণ নিরাপদ এবং কারো সাথে শেয়ার করা হবে না।", "Your information is kept safe and is not shared with anyone.")}
                </p>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
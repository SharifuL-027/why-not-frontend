import { cldImage } from "../cloudinary";
import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import AssessmentDetailsCard from "../AssessmentDetailsCard";
import FieldError, { scrollToFirstError } from "../FieldError";
import { BookingSummary, CheckoutTerms, PolicyCheckbox, TestConsentLabel, TestDataNotice } from "../Legal/PolicyNotices";
import { CONSENT_STATEMENT_VERSION } from "../../config/legal";
import { fetchCustomDetails, tr, type CustomDetails } from "../api/comingSoon";
import { saveIntake, startCheckout } from "../api/payments";
import {
  EMAIL_RX,
  LangToggle,
  Notice,
  PageShell,
  PHONE_RX,
  Spinner,
  TestBanner,
  intakeFields,
  saveSessionIntake,
  type Lang,
} from "./shared";

const digitsBn = (v: number | string) => String(v).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

/** /assessment/:slug — details, then the personal-information form, then pay (if priced) and start. */
export default function CustomAssessmentDetails() {
  const { slug = "" } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const test = params.get("test") === "1";

  const [doc, setDoc] = useState<CustomDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lang, setLang] = useState<Lang>("bn");
  const [showForm, setShowForm] = useState(false);
  const [info, setInfo] = useState<Record<string, string>>({});
  const [consentAck, setConsentAck] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [scaleConsent, setScaleConsent] = useState(false);
  const [formError, setFormError] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    fetchCustomDetails(slug, test)
      .then(setDoc)
      .catch((e) => setError(e.message || "Not found"))
      .finally(() => setLoading(false));
  }, [slug, test]);

  if (loading) return <PageShell><Spinner text={lang === "bn" ? "লোড হচ্ছে..." : "Loading..."} /></PageShell>;
  if (error || !doc) return <PageShell><Notice text={error || "Not found"} /></PageShell>;

  const bn = lang === "bn";
  const paid = !test && doc.price > 0;
  const needsScaleConsent = doc.consentRequired !== false;
  const instructions = tr(doc.instructions, lang);
  const fullDescription = tr(doc.description, lang);
  const quizPath = `/assessment/${slug}/quiz${test ? "?test=1" : ""}`;
  const fields = intakeFields(paid);
  const title = tr(doc.name, lang);
  const authorTitle = tr(doc.author?.title, lang);
  const authorBio = tr(doc.author?.bio, lang);

  // Message for a field that still needs an answer ("" = fine)
  const problem = (key: string): string => {
    const f = fields.find((x) => x.key === key)!;
    const v = (info[key] || "").trim();
    if (f.required && !v) {
      return f.kind === "select"
        ? bn ? "একটি অপশন নির্বাচন করুন।" : "Please select an option."
        : bn ? "এই ঘরটি পূরণ করা আবশ্যক।" : "This field is required.";
    }
    if (key === "email" && v && !EMAIL_RX.test(v)) return bn ? "সঠিক ইমেইল ঠিকানা দিন।" : "Please enter a valid email address.";
    if (key === "phone" && v && !PHONE_RX.test(v)) return bn ? "সঠিক মোবাইল নম্বর দিন।" : "Please enter a valid mobile number.";
    return "";
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (fields.some((f) => problem(f.key)) || !consentAck || (needsScaleConsent && !scaleConsent) || (paid && !termsAccepted)) {
      setShowErrors(true);
      scrollToFirstError();
      return;
    }

    const participantInfo = Object.fromEntries(Object.entries(info).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
    const intake = { participantInfo, lang, consentAck: true, consentVersion: CONSENT_STATEMENT_VERSION, scaleConsent: needsScaleConsent ? scaleConsent : true };
    saveSessionIntake(slug, intake);

    if (!paid) {
      navigate(quizPath);
      return;
    }

    // Paid: pay on SSLCOMMERZ first; the questions open on return.
    saveIntake("custom", slug, intake);
    setRedirecting(true);
    try {
      await startCheckout({
        type: "custom",
        slug,
        customer: { name: participantInfo.name || "Participant", email: participantInfo.email, phone: participantInfo.phone },
        returnPath: `/assessment/${slug}/quiz`,
        productName: doc.name.en || doc.name.bn,
        termsAccepted,
      });
    } catch (err: any) {
      setFormError(err.message || (bn ? "পেমেন্ট শুরু করা যায়নি।" : "Could not start the payment."));
      setRedirecting(false);
    }
  };

  const inputCls =
    "w-full bg-white border border-[#E8E4DC] text-[#2C3338] text-base px-4 py-3 outline-none focus:border-[#A38771] rounded-md transition-colors";

  return (
    <PageShell>
      {test && <TestBanner lang={lang} />}
      <div className="flex justify-end mb-5">
        <LangToggle lang={lang} onChange={setLang} />
      </div>

      {!showForm ? (
        <div className="max-w-3xl mx-auto">
          <AssessmentDetailsCard
            coverImage={doc.coverImage}
            eyebrow={bn ? "অনলাইন মূল্যায়ন" : "Online Assessment"}
            title={title}
            subtitle={doc.name.bn && doc.name.en ? (bn ? doc.name.en : doc.name.bn) : undefined}
            description={tr(doc.shortDescription, lang) || undefined}
            chips={[
              ...(doc.timeMinutes > 0 ? [{ icon: "clock" as const, label: bn ? `${digitsBn(doc.timeMinutes)} মিনিট` : `${doc.timeMinutes} min` }] : []),
              { icon: "list" as const, label: bn ? `${digitsBn(doc.questionCount)} টি প্রশ্ন` : `${doc.questionCount} questions` },
              ...(doc.hasSubscales && doc.categories.length > 0
                ? [{ icon: "tag" as const, label: bn ? `${digitsBn(doc.categories.length)} টি উপস্কেল` : `${doc.categories.length} subscales` }]
                : []),
            ]}
            badge={test ? (bn ? "পরীক্ষামূলক" : "Test run") : paid ? undefined : bn ? "বিনামূল্যে" : "Free"}
            feeLabel={bn ? "পরীক্ষার ফি" : "Fee"}
            feeText={paid ? `৳ ${doc.price}` : bn ? "বিনামূল্যে" : "Free"}
            buttonText={bn ? "পরীক্ষা শুরু করুন" : "Start assessment"}
            onStart={() => setShowForm(true)}
            sampleTo={test ? undefined : `/sample-report/custom/${slug}`}
            sampleText={bn ? "স্যাম্পল রিপোর্ট দেখুন" : "View sample report"}
            backLabel={bn ? "সব মূল্যায়ন" : "All assessments"}
            onBack={() => navigate("/tests")}
          >
            {fullDescription && (
              <div className="mb-6 text-[15px] text-[#4A4A4A] leading-relaxed whitespace-pre-line">{fullDescription}</div>
            )}
            {doc.categories.length > 0 && (
              <div className="mt-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A38771] mb-3">
                  {bn ? "উপস্কেল" : "Subscales"}
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {doc.categories.map((c) => (
                    <li key={c.id} className="bg-[#FAF7F2] border border-[#E8E4DC] rounded-lg p-4">
                      <p className="font-serif font-bold text-[#2C3338]">{tr(c.name, lang)}</p>
                      {tr(c.description, lang) && <p className="mt-1 text-sm text-[#596573] leading-relaxed">{tr(c.description, lang)}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {doc.author?.name && (
              <div className="mt-6 pt-4 border-t border-[#F0ECE6] text-xs text-[#7A8691] leading-relaxed">
                <span className="font-bold uppercase tracking-[0.14em] text-[#A38771]">{bn ? "প্রণেতা" : "Developed by"}: </span>
                <span className="font-bold text-[#596573]">{doc.author.name}</span>
                {authorTitle && <span>, {authorTitle}</span>}
                {authorBio && <span className="block mt-1 whitespace-pre-line">{authorBio}</span>}
              </div>
            )}
          </AssessmentDetailsCard>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="bg-white border border-[#E8E4DC] shadow-[0_24px_60px_rgba(40,30,20,0.08)] rounded-2xl overflow-hidden">
          <div className="flex items-center gap-5 bg-[#FAF7F2] border-b border-[#E8E4DC] px-6 sm:px-10 py-4">
            {doc.coverImage && (
              <img src={cldImage(doc.coverImage, 400)} alt="" className="hidden sm:block w-24 aspect-video object-cover rounded-md border border-[#E8E4DC]" />
            )}
            <div className="min-w-0">
              <h2 className="text-xl font-serif font-bold text-[#2C3338]">{bn ? "অংশগ্রহণকারীর তথ্য" : "Your details"}</h2>
              <p className="mt-0.5 text-sm text-[#7A8691] line-clamp-1">{title}</p>
            </div>
          </div>

          <div className="px-6 sm:px-10 py-6 sm:py-7">
            {(instructions || needsScaleConsent) && (
              <div className="mb-7 bg-[#FAF7F2] border border-[#E8E4DC] rounded-lg p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A38771] mb-2">
                  {bn ? "নির্দেশনা ও সম্মতি" : "Instructions and consent"}
                </p>
                {instructions && <div className="text-sm text-[#2C3338] leading-relaxed whitespace-pre-line">{instructions}</div>}
                {needsScaleConsent && (
                  <>
                    <label className="mt-4 flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={scaleConsent}
                        onChange={(e) => setScaleConsent(e.target.checked)}
                        className="mt-0.5 w-5 h-5 accent-[#1E3A34] shrink-0"
                      />
                      <span className="text-sm font-bold text-[#2C3338]">
                        {bn ? "আমি নির্দেশনা পড়েছি এবং সম্মতি দিচ্ছি।" : "I have read the instructions and I agree."}
                      </span>
                    </label>
                    <FieldError show={showErrors && !scaleConsent}>
                      {bn ? "শুরু করার আগে এই ঘরে টিক দিন।" : "Please tick this box to start."}
                    </FieldError>
                  </>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
              {fields.map((f) => (
                <div key={f.key} className={f.wide ? "sm:col-span-2" : undefined}>
                  <label htmlFor={`ci_${f.key}`} className="block text-sm font-bold uppercase tracking-wider text-[#2C3338] mb-1.5">
                    {f.label[lang]} {f.required && <span className="text-[#A38771]">*</span>}
                  </label>
                  {f.kind === "select" ? (
                    <select
                      id={`ci_${f.key}`}
                      value={info[f.key] || ""}
                      required={f.required}
                      onChange={(e) => setInfo((p) => ({ ...p, [f.key]: e.target.value }))}
                      className={`${inputCls} cursor-pointer`}
                    >
                      <option value="">{bn ? "একটি নির্বাচন করুন" : "Select one"}</option>
                      {f.options!.map((o) => (
                        <option key={o.value} value={o.value}>{o[lang]}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={`ci_${f.key}`}
                      type={f.kind}
                      value={info[f.key] || ""}
                      required={f.required}
                      autoComplete={f.key === "email" ? "email" : f.key === "name" ? "name" : f.key === "phone" ? "tel" : undefined}
                      placeholder={f.placeholder?.[lang]}
                      onChange={(e) => setInfo((p) => ({ ...p, [f.key]: e.target.value }))}
                      className={inputCls}
                    />
                  )}
                  {f.help && <p className="text-xs text-[#7A8691] mt-1">{f.help[lang]}</p>}
                  <FieldError show={showErrors && !!problem(f.key)}>{problem(f.key)}</FieldError>
                </div>
              ))}
            </div>

            {paid && (
              <p className="mt-5 text-xs text-[#596573] bg-[#FAF7F2] border-l-2 border-[#D4BCA6] px-4 py-3">
                {bn
                  ? `ফি ৳${doc.price}। নিরাপদ SSLCOMMERZ পেজে পেমেন্ট করবেন (বিকাশ, নগদ, রকেট, কার্ড ইত্যাদি); পেমেন্টের পরপরই প্রশ্ন শুরু হবে।`
                  : `Fee ৳${doc.price}. You pay on the secure SSLCOMMERZ page (bKash, Nagad, Rocket, cards and more); the questions start right after.`}
              </p>
            )}

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
              <TestDataNotice lang={lang} kind="test" />
              <div className="space-y-3">
                {paid && <BookingSummary kind="test" lang={lang} priceText={`৳ ${doc.price}`} />}
                <PolicyCheckbox id="custom-consent" checked={consentAck} onChange={setConsentAck} required>
                  <TestConsentLabel lang={lang} />
                </PolicyCheckbox>
                <FieldError show={showErrors && !consentAck}>
                  {bn ? "শুরু করার আগে সম্মতির ঘরে টিক দিন।" : "Please tick the consent box to continue."}
                </FieldError>
              </div>
            </div>

            {paid && (
              <div className="mt-6">
                <CheckoutTerms lang={lang} checked={termsAccepted} onChange={setTermsAccepted} showError={showErrors} />
              </div>
            )}

            {formError && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm font-medium" role="alert">
                {formError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 mt-6 pt-5 border-t border-[#EAEFF0]">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="sm:w-48 py-3 border border-[#E8E4DC] text-[#596573] text-sm font-bold uppercase tracking-widest rounded-md hover:border-[#A38771] hover:text-[#2C3338] transition-colors cursor-pointer"
              >
                ← {bn ? "পিছনে" : "Back"}
              </button>
              <button
                type="submit"
                disabled={redirecting}
                className="flex-1 bg-[#2C3338] hover:bg-[#1E3A34] disabled:opacity-60 text-white text-sm font-bold uppercase tracking-[0.18em] py-3 rounded-md transition-colors cursor-pointer"
              >
                {redirecting
                  ? bn ? "পেমেন্ট পেজ খুলছে…" : "Opening payment page…"
                  : paid
                  ? bn ? `৳${doc.price} পরিশোধ করে শুরু করুন` : `Pay ৳${doc.price} and start`
                  : bn ? "পরীক্ষা শুরু করুন" : "Start assessment"}
              </button>
            </div>
          </div>
        </form>
      )}
    </PageShell>
  );
}

import { useEffect, useState } from "react";
import { createCustom, updateCustomMeta, type Bilingual, type CustomAssessment, type CustomMeta } from "../../../api/comingSoon";
import { confirmLanguages, oneLanguageOnly } from "./scaleMath";
import { BiInput, ErrorBox, SaveBar, Segmented, card, hint, input, label, sectionTitle } from "./ui";

/** Page 1 · Details: the scale's introduction and its answer buttons. */

const DEFAULT_LABELS: Record<4 | 5, Bilingual[]> = {
  5: [
    { bn: "সম্পূর্ণ অসম্মত", en: "Strongly disagree" },
    { bn: "অসম্মত", en: "Disagree" },
    { bn: "নিশ্চিত নই", en: "Not sure" },
    { bn: "সম্মত", en: "Agree" },
    { bn: "সম্পূর্ণ সম্মত", en: "Strongly agree" },
  ],
  4: [
    { bn: "সম্পূর্ণ অসম্মত", en: "Strongly disagree" },
    { bn: "অসম্মত", en: "Disagree" },
    { bn: "সম্মত", en: "Agree" },
    { bn: "সম্পূর্ণ সম্মত", en: "Strongly agree" },
  ],
};

const empty = (): Bilingual => ({ bn: "", en: "" });
const copy = (b?: Bilingual): Bilingual => ({ bn: b?.bn || "", en: b?.en || "" });
const sameLabels = (a: Bilingual[], b: Bilingual[]) =>
  a.length === b.length && a.every((x, i) => x.bn === b[i].bn && (x.en || "") === (b[i].en || ""));

interface Form {
  slug: string;
  name: Bilingual;
  short: Bilingual;
  desc: Bilingual;
  instr: Bilingual;
  consentRequired: boolean;
  timeMinutes: string;
  price: string;
  authorName: string;
  authorTitle: Bilingual;
  authorBio: Bilingual;
  scalePoints: 4 | 5;
  labels: Bilingual[];
}

function formFrom(d: CustomAssessment | null): Form {
  return {
    slug: "",
    name: copy(d?.name),
    short: copy(d?.shortDescription),
    desc: copy(d?.description),
    instr: copy(d?.instructions),
    consentRequired: d ? d.consentRequired !== false : true,
    timeMinutes: String(d?.timeMinutes ?? 10),
    price: String(d?.price ?? 0),
    authorName: d?.author?.name || "",
    authorTitle: copy(d?.author?.title),
    authorBio: copy(d?.author?.bio),
    scalePoints: d?.scalePoints === 4 ? 4 : 5,
    labels: (d?.scaleLabels?.length ? d.scaleLabels : DEFAULT_LABELS[5]).map(copy),
  };
}

export default function DetailsPage({
  doc,
  active,
  onSaved,
  onCreated,
  onDirty,
  goNext,
}: {
  doc: CustomAssessment | null;
  active: boolean;
  onSaved: (d: CustomAssessment) => void;
  onCreated: (d: CustomAssessment) => void;
  onDirty: (dirty: boolean) => void;
  goNext: () => void;
}) {
  const [f, setF] = useState<Form>(() => formFrom(doc));
  const [dirty, setDirty] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // A save on another page sends a fresh doc; take it unless this page has edits of its own.
  useEffect(() => {
    if (!dirty) setF(formFrom(doc));
  }, [doc]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => onDirty(dirty || !!coverFile || removeCover), [dirty, coverFile, removeCover]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!coverFile) return setCoverPreview("");
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    setDirty(true);
    setSaved(false);
  };

  const setPoints = (p: 4 | 5) => {
    if (p === f.scalePoints) return;
    // Untouched defaults switch to the other set of defaults; typed labels are kept and trimmed or extended.
    const labels = sameLabels(f.labels, DEFAULT_LABELS[f.scalePoints])
      ? DEFAULT_LABELS[p].map(copy)
      : p === 4
      ? f.labels.slice(0, 4)
      : [...f.labels, empty()];
    setF((prev) => ({ ...prev, scalePoints: p, labels }));
    setDirty(true);
  };

  const onPickCover = (file: File | undefined) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setError("The tab image must be a JPG, PNG or WEBP file.");
    if (file.size > 8 * 1024 * 1024) return setError("The tab image must be 8MB or smaller.");
    setError("");
    setCoverFile(file);
    setRemoveCover(false);
  };

  const save = async () => {
    setError("");
    if (!f.name.bn.trim() && !f.name.en?.trim()) return setError("The scale name is required.");
    if (!doc && !/^[a-z0-9][a-z0-9-]*$/.test(f.slug)) return setError("Slug: use lowercase English letters, numbers and - (e.g. workplace-wellbeing).");
    if (f.labels.some((l) => !l.bn.trim() && !l.en?.trim())) return setError(`Write a label for each of the ${f.scalePoints} answer buttons.`);
    const time = Number(f.timeMinutes);
    if (!Number.isFinite(time) || time < 0) return setError("Time needed must be a number of minutes.");
    const price = Number(f.price);
    if (!Number.isFinite(price) || price < 0 || (price > 0 && price < 10) || price > 500000) return setError("Price must be 0 (free) or between ৳10 and ৳500,000.");

    const missing = oneLanguageOnly([
      ["Scale name", f.name],
      ["Short description", f.short],
      ["Full description", f.desc],
      ["Instructions and consent", f.instr],
      ["Designation", f.authorTitle],
      ["Short note", f.authorBio],
      ...f.labels.map((l, i) => [`Answer button ${i + 1}`, l] as [string, Bilingual]),
    ]);
    if (!confirmLanguages(missing)) return;

    const meta: CustomMeta = {
      nameBn: f.name.bn,
      nameEn: f.name.en,
      shortBn: f.short.bn,
      shortEn: f.short.en,
      descBn: f.desc.bn,
      descEn: f.desc.en,
      instrBn: f.instr.bn,
      instrEn: f.instr.en,
      consentRequired: f.consentRequired,
      timeMinutes: Math.round(time),
      price: Math.round(price),
      authorName: f.authorName,
      authorTitleBn: f.authorTitle.bn,
      authorTitleEn: f.authorTitle.en,
      authorBioBn: f.authorBio.bn,
      authorBioEn: f.authorBio.en,
      scalePoints: f.scalePoints,
      scaleLabels: f.labels,
    };
    setSaving(true);
    try {
      if (doc) {
        const updated = await updateCustomMeta(doc.slug, meta, coverFile, removeCover);
        setDirty(false);
        setCoverFile(null);
        setRemoveCover(false);
        setSaved(true);
        setF(formFrom(updated));
        onSaved(updated);
        goNext();
      } else {
        const created = await createCustom(f.slug, meta, coverFile);
        setDirty(false);
        setCoverFile(null);
        onCreated(created);
      }
    } catch (err: any) {
      setError(err.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const shownCover = coverPreview || (!removeCover ? doc?.coverImage : "") || "";

  return (
    <>
      <div className={`${card} space-y-6`}>
        <h2 className={sectionTitle}>1 · Details</h2>
        <ErrorBox message={error} />

        {!doc && (
          <div>
            <span className={label}>Slug (unique ID, used in the link)</span>
            <input
              value={f.slug}
              onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-"))}
              placeholder="workplace-wellbeing"
              className={input}
            />
            <p className={`${hint} mt-1.5`}>The scale opens at whynotyoupsy.com/assessment/{f.slug || "…"}. It cannot be changed later.</p>
          </div>
        )}

        <BiInput title="Scale name" value={f.name} onChange={(v) => set("name", v)} placeholder={{ bn: "স্কেলের পূর্ণ নাম", en: "Full name of the scale" }} note="Shown on the Assess Yourself card and the report cover." />

        <div>
          <span className={label}>Tab image</span>
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <div className="w-full sm:w-56 aspect-video rounded-sm overflow-hidden border border-[#EFECE5] bg-[#EFE9DF] flex items-center justify-center shrink-0">
              {shownCover ? <img src={shownCover} alt="Tab image preview" className="w-full h-full object-cover" /> : <span className="text-xs text-[#A09A90]">16:9 image</span>}
            </div>
            <div className="space-y-2 text-sm">
              <label className="inline-block cursor-pointer bg-white border border-[#D9D2C5] hover:border-[#A38771] text-[#222222] text-xs font-bold uppercase tracking-widest px-5 py-3 rounded-sm">
                {shownCover ? "Change image" : "Upload image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    onPickCover(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              {coverFile && <button type="button" onClick={() => setCoverFile(null)} className="block text-xs text-[#7A7A7A] cursor-pointer">Undo new image</button>}
              {doc?.coverImage && !coverFile && !removeCover && (
                <button type="button" onClick={() => setRemoveCover(true)} className="block text-xs text-red-500 cursor-pointer">Remove image</button>
              )}
              {removeCover && <button type="button" onClick={() => setRemoveCover(false)} className="block text-xs text-[#7A7A7A] cursor-pointer">Keep current image</button>}
              <p className={hint}>JPG, PNG or WEBP. 16:9 looks best. Shown on the Assess Yourself tab and the report cover.</p>
            </div>
          </div>
        </div>

        <BiInput
          title="Short description (tab card, 2 or 3 lines)"
          value={f.short}
          onChange={(v) => set("short", v)}
          textarea
          rows={2}
          placeholder={{ bn: "স্কেলটি কী মাপে, এক বা দুই বাক্যে", en: "What the scale measures, in one or two sentences" }}
        />

        <BiInput
          title="Full description"
          value={f.desc}
          onChange={(v) => set("desc", v)}
          textarea
          rows={7}
          placeholder={{
            bn: "সংজ্ঞা, গুরুত্ব, উদ্দেশ্য, অংশ ও প্রশ্নের সংখ্যা, কারা নেবেন, রিপোর্টে কী থাকবে…",
            en: "Definition, importance, purpose, number of sections and questions, who it is for, what the report contains…",
          }}
          note="Shown before the questions and printed on the report's introduction page. Line breaks and paragraphs appear exactly as typed."
        />

        <div className="space-y-2">
          <BiInput
            title="Instructions and consent"
            value={f.instr}
            onChange={(v) => set("instr", v)}
            textarea
            rows={5}
            placeholder={{
              bn: "উত্তর দেওয়ার নিয়ম, সময়কাল, সম্মতির শর্ত (বয়স, রিপোর্টটি রোগনির্ণয় নয়, তথ্য সংরক্ষণ)…",
              en: "How to answer, the time frame, consent terms (age, the report is not a diagnosis, data storage)…",
            }}
          />
          <label className="flex items-center gap-2 text-sm text-[#4A4A4A] cursor-pointer">
            <input type="checkbox" checked={f.consentRequired} onChange={(e) => set("consentRequired", e.target.checked)} className="w-4 h-4 accent-[#222222]" />
            Respondent must tick “I agree” before starting
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <span className={label}>Time needed (minutes)</span>
            <input type="number" min={0} value={f.timeMinutes} onChange={(e) => set("timeMinutes", e.target.value)} className={`${input} sm:w-40`} />
          </div>
          <div>
            <span className={label}>Price (৳, 0 = free, minimum ৳10)</span>
            <input type="number" min={0} value={f.price} onChange={(e) => set("price", e.target.value)} className={`${input} sm:w-40`} />
            <p className={`${hint} mt-1.5`}>Paid scales use the current SSLCOMMERZ checkout.</p>
          </div>
        </div>

        <div className="pt-6 border-t border-[#EFECE5] space-y-4">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#A38771]">Made by (developer, optional)</h3>
          <div>
            <span className={label}>Name</span>
            <input value={f.authorName} onChange={(e) => set("authorName", e.target.value)} className={input} />
          </div>
          <BiInput title="Designation" value={f.authorTitle} onChange={(v) => set("authorTitle", v)} />
          <BiInput title="Short note" value={f.authorBio} onChange={(v) => set("authorBio", v)} textarea rows={2} placeholder={{ bn: "সংক্ষিপ্ত পরিচিতি", en: "Short bio" }} note="Shown small at the end of the full description." />
        </div>

        <div className="pt-6 border-t border-[#EFECE5] space-y-4">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#A38771]">Answer buttons</h3>
          <div className="flex items-center gap-4">
            <span className="text-sm font-bold text-[#222222]">Number of buttons</span>
            <Segmented ariaLabel="Number of answer buttons" value={f.scalePoints} onChange={setPoints} options={[{ value: 5, label: "5 (default)" }, { value: 4, label: "4" }]} />
          </div>
          <p className={hint}>
            Every question is answered with 1 to {f.scalePoints}, and that number is its score (reverse questions are turned round on page 3). These labels
            show under each button, and the same buttons are used for every question.
          </p>
          {f.labels.map((l, i) => (
            <div key={i} className="flex gap-3 items-center">
              <span className="w-8 h-8 rounded-full bg-[#222222] text-white text-sm font-bold flex items-center justify-center shrink-0">{i + 1}</span>
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input value={l.bn} lang="bn" onChange={(e) => set("labels", f.labels.map((x, j) => (j === i ? { ...x, bn: e.target.value } : x)))} placeholder="বাংলা" className={input} />
                <input value={l.en || ""} onChange={(e) => set("labels", f.labels.map((x, j) => (j === i ? { ...x, en: e.target.value } : x)))} placeholder="English" className={input} />
              </div>
            </div>
          ))}
          {doc && doc.scalePoints !== f.scalePoints && (
            <p className="text-xs text-amber-800">
              Changing the number of buttons changes every possible score. Check the levels on page 4 after saving.
            </p>
          )}
        </div>
      </div>

      {!doc && <p className={`${hint} mt-4`}>The scale is created as a draft. Subscales, questions, scoring and results come on the next pages.</p>}

      {active && (
        <SaveBar
          label={doc ? "Save details" : "Create & continue"}
          onSave={save}
          saving={saving}
          dirty={dirty || !!coverFile || removeCover}
          saved={saved}
          error={error}
          next={doc ? "Subscales & questions" : undefined}
          onNext={goNext}
        />
      )}
    </>
  );
}

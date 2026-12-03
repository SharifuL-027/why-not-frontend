import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  createCustom,
  fetchCustomAdmin,
  fetchCustomResponses,
  resendCustomEmail,
  setCustomStatus,
  updateCustomContent,
  updateCustomMeta,
  type Bilingual,
  type CustomAssessment,
  type CustomCategory,
  type CustomResponseRow,
  type ResultBand,
} from "../../api/comingSoon";

/**
 * Builder for admin-made assessments: details, author, the 1–4 answer labels,
 * categories with bn/en questions, result bands (total + per category),
 * publish, and the submissions list.
 */

const BASE = "/dashboard/admin/why-not-you/coming-soon";
const POINTS = 4;

const input =
  "w-full bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] px-3.5 py-2.5 outline-none focus:border-[#A38771] transition-colors rounded-sm text-sm";
const label = "block text-[11px] font-bold tracking-widest text-[#4A4A4A] mb-1.5 uppercase";
const primaryBtn =
  "bg-[#222222] hover:bg-[#A38771] disabled:bg-[#EFECE5] disabled:text-[#4A4A4A] disabled:cursor-not-allowed text-[#F9F6F0] font-bold text-xs uppercase tracking-widest px-7 py-3 transition-colors rounded-sm shadow-sm cursor-pointer";
const linkBtn = "text-[#A38771] hover:text-[#222222] text-xs font-bold uppercase tracking-widest cursor-pointer";
const dangerBtn = "text-red-500 hover:text-red-700 text-xs font-bold uppercase tracking-widest cursor-pointer";
const card = "bg-white border border-[#EFECE5] shadow-sm rounded-sm p-5 sm:p-7";

const DEFAULT_LABELS: Bilingual[] = [
  { bn: "কখনো না", en: "Never" },
  { bn: "মাঝে মাঝে", en: "Sometimes" },
  { bn: "প্রায়ই", en: "Often" },
  { bn: "সবসময়", en: "Always" },
];

function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return <div className="bg-red-500/10 text-red-700 border border-red-500/30 rounded-sm px-4 py-3 text-sm">{message}</div>;
}

function BiInput({
  title,
  value,
  onChange,
  textarea = false,
  rows = 2,
}: {
  title: string;
  value: Bilingual | undefined;
  onChange: (v: Bilingual) => void;
  textarea?: boolean;
  rows?: number;
}) {
  const v = value || { bn: "" };
  const Field = (lang: "bn" | "en") =>
    textarea ? (
      <textarea
        value={v[lang] || ""}
        rows={rows}
        onChange={(e) => onChange({ ...v, [lang]: e.target.value })}
        className={`${input} resize-y`}
        placeholder={lang === "bn" ? "বাংলা" : "English"}
      />
    ) : (
      <input
        value={v[lang] || ""}
        onChange={(e) => onChange({ ...v, [lang]: e.target.value })}
        className={input}
        placeholder={lang === "bn" ? "বাংলা" : "English"}
      />
    );
  return (
    <div>
      <span className={label}>{title}</span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {Field("bn")}
        {Field("en")}
      </div>
    </div>
  );
}

/* ================= Result bands ================= */

function BandsEditor({
  bands,
  onChange,
  minScore,
  maxScore,
  hint,
}: {
  bands: ResultBand[];
  onChange: (b: ResultBand[]) => void;
  minScore: number;
  maxScore: number;
  hint: string;
}) {
  const set = (i: number, patch: Partial<ResultBand>) => onChange(bands.map((b, j) => (j === i ? { ...b, ...patch } : b)));
  const add = () => {
    const last = bands[bands.length - 1];
    const min = last ? Number(last.max) + 1 : minScore;
    onChange([...bands, { min, max: Math.max(min, maxScore), label: { bn: "", en: "" }, description: { bn: "", en: "" } }]);
  };
  return (
    <div className="space-y-3">
      <p className="text-xs text-[#7A7A7A]">
        {hint} Possible score: <b>{minScore}</b> to <b>{maxScore}</b>.
      </p>
      {bands.map((b, i) => (
        <div key={b.id || i} className="border border-[#EFECE5] rounded-sm p-4 bg-[#FCFBF8] space-y-3">
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-24">
              <span className={label}>From</span>
              <input type="number" value={b.min} onChange={(e) => set(i, { min: Number(e.target.value) })} className={input} />
            </div>
            <div className="w-24">
              <span className={label}>To</span>
              <input type="number" value={b.max} onChange={(e) => set(i, { max: Number(e.target.value) })} className={input} />
            </div>
            <button type="button" onClick={() => onChange(bands.filter((_, j) => j !== i))} className={`${dangerBtn} ml-auto pb-3`}>
              Remove
            </button>
          </div>
          <BiInput title='Result word (e.g. "Good")' value={b.label} onChange={(label) => set(i, { label })} />
          <BiInput title="Description shown in the report" value={b.description} onChange={(description) => set(i, { description })} textarea rows={3} />
        </div>
      ))}
      <button type="button" onClick={add} className={linkBtn}>
        + Add score range
      </button>
    </div>
  );
}

/* ================= Category ================= */

function CategoryEditor({
  cat,
  index,
  count,
  onChange,
  onRemove,
  onMove,
}: {
  cat: CustomCategory;
  index: number;
  count: number;
  onChange: (c: CustomCategory) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  const [open, setOpen] = useState(true);
  const q = cat.questions;
  const setQ = (i: number, patch: Partial<CustomCategory["questions"][number]>) =>
    onChange({ ...cat, questions: q.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const moveQ = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= q.length) return;
    const next = [...q];
    [next[i], next[j]] = [next[j], next[i]];
    onChange({ ...cat, questions: next });
  };

  return (
    <div className={card}>
      <div className="flex items-center gap-3">
        <span className="text-xs font-mono text-[#A09A90]">{String(index + 1).padStart(2, "0")}</span>
        <h3 className="flex-1 font-serif font-bold text-lg text-[#222222] truncate">
          {cat.name.en || cat.name.bn || "Untitled category"}
          <span className="ml-3 text-xs font-sans font-normal text-[#7A7A7A]">
            {q.length} questions · max {q.length * POINTS}
          </span>
        </h3>
        <button type="button" disabled={index === 0} onClick={() => onMove(-1)} className={`${linkBtn} disabled:opacity-30`} aria-label="Move up">↑</button>
        <button type="button" disabled={index === count - 1} onClick={() => onMove(1)} className={`${linkBtn} disabled:opacity-30`} aria-label="Move down">↓</button>
        <button type="button" onClick={() => setOpen((o) => !o)} className={linkBtn}>{open ? "Collapse" : "Open"}</button>
      </div>

      {open && (
        <div className="mt-5 space-y-5">
          <BiInput title="Category name" value={cat.name} onChange={(name) => onChange({ ...cat, name })} />
          <BiInput title="Category description" value={cat.description} onChange={(description) => onChange({ ...cat, description })} textarea />

          <div>
            <span className={label}>Questions</span>
            <ol className="space-y-2">
              {q.map((x, i) => (
                <li key={x.id || `n${i}`} className="flex gap-2 items-start">
                  <span className="w-6 pt-2.5 text-xs font-mono text-[#A09A90]">{i + 1}.</span>
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <textarea rows={2} value={x.text_bn} onChange={(e) => setQ(i, { text_bn: e.target.value })} placeholder="প্রশ্ন (বাংলা)" className={`${input} resize-y`} />
                    <textarea rows={2} value={x.text_en || ""} onChange={(e) => setQ(i, { text_en: e.target.value })} placeholder="Question (English)" className={`${input} resize-y`} />
                  </div>
                  <div className="flex flex-col gap-1 pt-1">
                    <button type="button" disabled={i === 0} onClick={() => moveQ(i, -1)} className={`${linkBtn} disabled:opacity-30`} aria-label="Move question up">↑</button>
                    <button type="button" disabled={i === q.length - 1} onClick={() => moveQ(i, 1)} className={`${linkBtn} disabled:opacity-30`} aria-label="Move question down">↓</button>
                    <button type="button" onClick={() => onChange({ ...cat, questions: q.filter((_, j) => j !== i) })} className={dangerBtn} aria-label="Remove question">✕</button>
                  </div>
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => onChange({ ...cat, questions: [...q, { text_bn: "", text_en: "" }] })} className={`${linkBtn} mt-3`}>
              + Add question
            </button>
          </div>

          <div className="pt-4 border-t border-[#EFECE5]">
            <span className={label}>Result for this category</span>
            <BandsEditor
              bands={cat.bands}
              onChange={(bands) => onChange({ ...cat, bands })}
              minScore={q.length}
              maxScore={q.length * POINTS}
              hint="Optional. The report shows the word and description whose range contains this category's score."
            />
          </div>

          <div className="pt-4 border-t border-[#EFECE5] text-right">
            <button type="button" onClick={onRemove} className={dangerBtn}>Delete category</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= Submissions ================= */

function Submissions({ slug }: { slug: string }) {
  const [rows, setRows] = useState<CustomResponseRow[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    fetchCustomResponses(slug).then(setRows).catch((e) => setError(e.message));
  }, [slug]);

  const resend = async (r: CustomResponseRow) => {
    setBusy(r._id);
    try {
      alert((await resendCustomEmail(r._id)).message);
    } catch (e: any) {
      alert(e.message || "Email could not be sent.");
    } finally {
      setBusy(null);
    }
  };

  if (error) return <ErrorBox message={error} />;
  if (!rows) return <p className="text-sm text-[#7A7A7A]">Loading...</p>;
  if (rows.length === 0) return <p className="text-sm text-[#7A7A7A]">No one has taken this assessment yet.</p>;

  return (
    <div className="overflow-x-auto border border-[#EFECE5] rounded-sm bg-white">
      <table className="w-full text-sm text-left whitespace-nowrap">
        <thead className="bg-[#F9F6F0] text-[#4A4A4A] text-[11px] uppercase tracking-widest">
          <tr>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Name / Email</th>
            <th className="px-4 py-3">Phone</th>
            <th className="px-4 py-3">Score</th>
            <th className="px-4 py-3">Result</th>
            <th className="px-4 py-3">Payment</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EFECE5]">
          {rows.map((r) => (
            <tr key={r._id}>
              <td className="px-4 py-3 text-[#4A4A4A]">{new Date(r.submittedAt).toLocaleString("en-GB")}</td>
              <td className="px-4 py-3">
                <div className="font-bold text-[#222222]">{r.participant.name || "—"}</div>
                <div className="text-xs text-[#7A7A7A]">{r.participant.email}</div>
              </td>
              <td className="px-4 py-3 text-[#4A4A4A]">{r.participant.phone || "—"}</td>
              <td className="px-4 py-3 font-mono">{r.reportDeletedAt ? "deleted" : `${r.total} / ${r.max}`}</td>
              <td className="px-4 py-3">{r.band?.en || r.band?.bn || "—"}</td>
              <td className="px-4 py-3 text-xs">{r.paymentStatus === "paid" ? `Paid · ${r.paymentTranId}` : "Free"}</td>
              <td className="px-4 py-3 text-right space-x-4">
                {!r.reportDeletedAt && (
                  <>
                    <a href={r.reportPath} target="_blank" rel="noreferrer" className={linkBtn}>Report</a>
                    <button type="button" disabled={busy === r._id} onClick={() => resend(r)} className={`${linkBtn} disabled:opacity-40`}>
                      {busy === r._id ? "Sending..." : "Resend email"}
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ================= Main editor ================= */

export default function ComingSoonEditor() {
  const { slug: routeSlug } = useParams();
  const isEdit = !!routeSlug;
  const navigate = useNavigate();

  const [doc, setDoc] = useState<CustomAssessment | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState<"build" | "submissions">("build");

  // details
  const [slug, setSlug] = useState("");
  const [name, setName] = useState<Bilingual>({ bn: "", en: "" });
  const [desc, setDesc] = useState<Bilingual>({ bn: "", en: "" });
  const [price, setPrice] = useState("0");
  const [authorName, setAuthorName] = useState("");
  const [authorTitle, setAuthorTitle] = useState<Bilingual>({ bn: "", en: "" });
  const [authorBio, setAuthorBio] = useState<Bilingual>({ bn: "", en: "" });
  const [labels, setLabels] = useState<Bilingual[]>(DEFAULT_LABELS);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [savingMeta, setSavingMeta] = useState(false);
  const [metaError, setMetaError] = useState("");
  const [metaSaved, setMetaSaved] = useState(false);

  // content
  const [categories, setCategories] = useState<CustomCategory[]>([]);
  const [totalBands, setTotalBands] = useState<ResultBand[]>([]);
  const [dirty, setDirty] = useState(false);
  const [savingContent, setSavingContent] = useState(false);
  const [contentError, setContentError] = useState("");
  const [contentSaved, setContentSaved] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);
  const [statusError, setStatusError] = useState("");

  const applyDoc = (d: CustomAssessment, withContent = true) => {
    setDoc(d);
    setName({ bn: d.name?.bn || "", en: d.name?.en || "" });
    setDesc({ bn: d.description?.bn || "", en: d.description?.en || "" });
    setPrice(String(d.price || 0));
    setAuthorName(d.author?.name || "");
    setAuthorTitle({ bn: d.author?.title?.bn || "", en: d.author?.title?.en || "" });
    setAuthorBio({ bn: d.author?.bio?.bn || "", en: d.author?.bio?.en || "" });
    setLabels(d.scaleLabels?.length === POINTS ? d.scaleLabels : DEFAULT_LABELS);
    if (withContent) {
      setCategories(d.categories || []);
      setTotalBands(d.totalBands || []);
      setDirty(false);
    }
  };

  useEffect(() => {
    if (!routeSlug) return;
    setLoading(true);
    fetchCustomAdmin(routeSlug)
      .then((d) => applyDoc(d))
      .catch((err) => setLoadError(err.message || "Failed to load."))
      .finally(() => setLoading(false));
  }, [routeSlug]);

  useEffect(() => {
    if (!coverFile) return setCoverPreview("");
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  // Warn before leaving with unsaved questions.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const onPickCover = (file: File | undefined) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setMetaError("Banner must be a JPG, PNG or WEBP image.");
    if (file.size > 8 * 1024 * 1024) return setMetaError("Banner image must be 8MB or smaller.");
    setMetaError("");
    setCoverFile(file);
    setRemoveCover(false);
  };

  const saveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    setMetaError("");
    setMetaSaved(false);
    if (!name.bn.trim() && !name.en?.trim()) return setMetaError("A name is required.");
    if (!isEdit && !/^[a-z0-9][a-z0-9-]*$/.test(slug)) return setMetaError("Slug: use lowercase letters, numbers and -.");
    if (labels.some((l) => !l.bn.trim() && !l.en?.trim())) return setMetaError("Fill in all 4 answer labels.");
    setSavingMeta(true);
    try {
      const meta = {
        nameBn: name.bn,
        nameEn: name.en,
        descBn: desc.bn,
        descEn: desc.en,
        price: Number(price) || 0,
        authorName,
        authorTitleBn: authorTitle.bn,
        authorTitleEn: authorTitle.en,
        authorBioBn: authorBio.bn,
        authorBioEn: authorBio.en,
        scaleLabels: labels,
      };
      if (isEdit && doc) {
        applyDoc(await updateCustomMeta(doc.slug, meta, coverFile, removeCover), false);
        setCoverFile(null);
        setRemoveCover(false);
        setMetaSaved(true);
        setTimeout(() => setMetaSaved(false), 2500);
      } else {
        const created = await createCustom(slug, meta, coverFile);
        navigate(`${BASE}/${created.slug}`, { replace: true });
      }
    } catch (err: any) {
      setMetaError(err.message || "Failed to save.");
    } finally {
      setSavingMeta(false);
    }
  };

  const editCategories = (next: CustomCategory[]) => {
    setCategories(next);
    setDirty(true);
  };

  const saveContent = async () => {
    if (!doc) return;
    setContentError("");
    setSavingContent(true);
    try {
      const updated = await updateCustomContent(doc.slug, { categories, totalBands });
      applyDoc(updated);
      setContentSaved(true);
      setTimeout(() => setContentSaved(false), 2500);
    } catch (err: any) {
      setContentError(err.message || "Failed to save.");
    } finally {
      setSavingContent(false);
    }
  };

  const toggleStatus = async () => {
    if (!doc) return;
    setStatusError("");
    if (dirty) return setStatusError("Save your categories and questions first.");
    setStatusBusy(true);
    try {
      applyDoc(await setCustomStatus(doc.slug, doc.status === "published" ? "draft" : "published"), false);
    } catch (err: any) {
      setStatusError(err.message || "Failed to change status.");
    } finally {
      setStatusBusy(false);
    }
  };

  if (loading) return <div className="p-8 text-[#4A4A4A]">Loading...</div>;
  if (loadError) return <div className="p-8 text-red-500">{loadError}</div>;

  const shownCover = coverPreview || (!removeCover ? doc?.coverImage : "") || "";
  const totalQuestions = categories.reduce((n, c) => n + c.questions.length, 0);

  return (
    <div className="w-full max-w-4xl px-4 sm:px-0 mx-auto font-sans pb-28 space-y-6">
      <div>
        <Link to={BASE} className={linkBtn}>← All custom assessments</Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-3">
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#222222]">
            {isEdit ? doc?.name?.en || doc?.name?.bn : "New assessment"}
          </h1>
          {isEdit && doc && (
            <button
              onClick={toggleStatus}
              disabled={statusBusy}
              className={`text-[11px] font-bold px-4 py-2.5 rounded-sm uppercase tracking-widest shadow-sm disabled:opacity-50 cursor-pointer ${
                doc.status === "published"
                  ? "bg-[#222222] text-[#F9F6F0] hover:bg-[#4A4A4A]"
                  : "bg-amber-500/10 text-amber-800 border border-amber-500/30 hover:bg-amber-500/20"
              }`}
            >
              {doc.status === "published" ? "Published · move to draft" : "Draft · publish"}
            </button>
          )}
        </div>
        {isEdit && doc && doc.status !== "published" && (doc.problems?.length || 0) > 0 && (
          <ul className="mt-3 text-xs text-amber-800 bg-amber-500/10 border border-amber-500/30 rounded-sm px-4 py-3 list-disc list-inside space-y-0.5">
            <li className="list-none font-bold mb-1">Before publishing:</li>
            {doc.problems!.map((p) => <li key={p}>{p}</li>)}
          </ul>
        )}
        {statusError && <div className="mt-3"><ErrorBox message={statusError} /></div>}
      </div>

      {isEdit && (
        <div className="flex gap-6 border-b border-[#EFECE5]">
          {(["build", "submissions"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`pb-3 text-xs font-bold uppercase tracking-widest border-b-2 -mb-px cursor-pointer ${
                tab === t ? "border-[#222222] text-[#222222]" : "border-transparent text-[#7A7A7A] hover:text-[#222222]"
              }`}
            >
              {t === "build" ? "Build" : `Submissions${doc?.responseCount ? ` (${doc.responseCount})` : ""}`}
            </button>
          ))}
        </div>
      )}

      {tab === "submissions" && doc ? (
        <Submissions slug={doc.slug} />
      ) : (
        <>
          {/* ---------- 1. Details ---------- */}
          <form onSubmit={saveMeta} className={`${card} space-y-5`}>
            <h2 className="text-sm font-bold uppercase tracking-widest text-[#4A4A4A]">1 · Details</h2>
            <ErrorBox message={metaError} />

            {!isEdit && (
              <div>
                <span className={label}>Slug (unique ID, used in the link)</span>
                <input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))} placeholder="stress-check" className={input} />
              </div>
            )}

            <BiInput title="Task name" value={name} onChange={setName} />
            <BiInput title="Description" value={desc} onChange={setDesc} textarea rows={3} />

            <div className="w-48">
              <span className={label}>Price (৳, 0 = free)</span>
              <input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className={input} />
            </div>

            <div>
              <span className={label}>Banner image</span>
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="w-full sm:w-64 aspect-video rounded-sm overflow-hidden border border-[#EFECE5] bg-[#F9F6F0] flex items-center justify-center shrink-0">
                  {shownCover ? <img src={shownCover} alt="Banner preview" className="w-full h-full object-cover" /> : <span className="text-xs text-[#A09A90]">No banner</span>}
                </div>
                <div className="space-y-2 text-sm">
                  <label className="inline-block cursor-pointer bg-[#F9F6F0] border border-[#D9D2C5] hover:border-[#A38771] text-[#222222] text-xs font-bold uppercase tracking-widest px-5 py-3 rounded-sm">
                    {shownCover ? "Change image" : "Upload image"}
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { onPickCover(e.target.files?.[0]); e.target.value = ""; }} />
                  </label>
                  {coverFile && <button type="button" onClick={() => setCoverFile(null)} className="block text-xs text-[#7A7A7A]">Undo new image</button>}
                  {isEdit && doc?.coverImage && !coverFile && !removeCover && (
                    <button type="button" onClick={() => setRemoveCover(true)} className="block text-xs text-red-500">Remove banner</button>
                  )}
                  {removeCover && <button type="button" onClick={() => setRemoveCover(false)} className="block text-xs text-[#7A7A7A]">Keep current banner</button>}
                  <p className="text-xs text-[#7A7A7A]">JPG, PNG or WEBP up to 8MB. 16:9 looks best.</p>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#EFECE5] space-y-4">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#A38771]">Made by (author credit)</h3>
              <div>
                <span className={label}>Name</span>
                <input value={authorName} onChange={(e) => setAuthorName(e.target.value)} className={input} />
              </div>
              <BiInput title="Designation" value={authorTitle} onChange={setAuthorTitle} />
              <BiInput title="Short bio" value={authorBio} onChange={setAuthorBio} textarea rows={3} />
            </div>

            <div className="pt-5 border-t border-[#EFECE5] space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#A38771]">Answer buttons (1–4)</h3>
              <p className="text-xs text-[#7A7A7A]">Every question is answered with 1, 2, 3 or 4, and that number is its score. These labels show under each button.</p>
              {labels.map((l, i) => (
                <div key={i} className="flex gap-3 items-center">
                  <span className="w-8 h-8 rounded-full bg-[#222222] text-white text-sm font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input value={l.bn} onChange={(e) => setLabels(labels.map((x, j) => (j === i ? { ...x, bn: e.target.value } : x)))} placeholder="বাংলা" className={input} />
                    <input value={l.en || ""} onChange={(e) => setLabels(labels.map((x, j) => (j === i ? { ...x, en: e.target.value } : x)))} placeholder="English" className={input} />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-5 border-t border-[#EFECE5] flex items-center gap-4">
              <button type="submit" disabled={savingMeta} className={primaryBtn}>
                {savingMeta ? "Saving..." : isEdit ? "Save details" : "Create & add questions"}
              </button>
              {metaSaved && <span className="text-emerald-600 text-xs font-bold">✓ Saved</span>}
            </div>
          </form>

          {/* ---------- 2. Categories & questions ---------- */}
          {isEdit && doc && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-bold uppercase tracking-widest text-[#4A4A4A]">2 · Categories & questions</h2>
                <span className="text-xs text-[#7A7A7A]">{categories.length} categories · {totalQuestions} questions</span>
              </div>
              {categories.map((c, i) => (
                <CategoryEditor
                  key={c.id || `new-${i}`}
                  cat={c}
                  index={i}
                  count={categories.length}
                  onChange={(next) => editCategories(categories.map((x, j) => (j === i ? next : x)))}
                  onRemove={() => confirm(`Delete category "${c.name.en || c.name.bn || i + 1}" and its questions?`) && editCategories(categories.filter((_, j) => j !== i))}
                  onMove={(dir) => {
                    const j = i + dir;
                    const next = [...categories];
                    [next[i], next[j]] = [next[j], next[i]];
                    editCategories(next);
                  }}
                />
              ))}
              <button
                type="button"
                onClick={() => editCategories([...categories, { name: { bn: "", en: "" }, description: { bn: "", en: "" }, questions: [{ text_bn: "", text_en: "" }], bands: [] }])}
                className="w-full border-2 border-dashed border-[#D9D2C5] hover:border-[#A38771] text-[#A38771] text-xs font-bold uppercase tracking-widest py-4 rounded-sm cursor-pointer"
              >
                + Add category
              </button>

              {/* ---------- 3. Total result ---------- */}
              <div className={card}>
                <h2 className="text-sm font-bold uppercase tracking-widest text-[#4A4A4A] mb-4">3 · Overall result (all categories together)</h2>
                <BandsEditor
                  bands={totalBands}
                  onChange={(b) => { setTotalBands(b); setDirty(true); }}
                  minScore={totalQuestions}
                  maxScore={totalQuestions * POINTS}
                  hint='Add as many ranges as you like, e.g. 50–80 = "Good". The report shows the word and description whose range contains the total score.'
                />
              </div>
            </section>
          )}

          {!isEdit && (
            <p className="text-xs text-[#7A7A7A]">The assessment is created as a draft. Categories, questions and results are added on the next screen.</p>
          )}
        </>
      )}

      {/* Sticky save bar for content */}
      {isEdit && tab === "build" && (
        <div className="fixed bottom-0 left-0 right-0 md:left-64 z-30 bg-white/95 backdrop-blur border-t border-[#EFECE5] px-4 py-3">
          <div className="max-w-4xl mx-auto flex items-center gap-4">
            <button type="button" onClick={saveContent} disabled={savingContent || !dirty} className={primaryBtn}>
              {savingContent ? "Saving..." : "Save categories, questions & results"}
            </button>
            {dirty && !savingContent && <span className="text-amber-700 text-xs font-bold">Unsaved changes</span>}
            {contentSaved && <span className="text-emerald-600 text-xs font-bold">✓ Saved</span>}
            {contentError && <span className="text-red-600 text-xs font-medium flex-1">{contentError}</span>}
          </div>
        </div>
      )}
    </div>
  );
}

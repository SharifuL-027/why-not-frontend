import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  fetchComingSoonAdmin,
  createComingSoon,
  updateComingSoonMeta,
  setComingSoonStatus,
  addComingSoonQuestion,
  updateComingSoonQuestion,
  deleteComingSoonQuestion,
  type ComingSoonAssessment,
  type ComingSoonQuestion,
} from "../../api/comingSoon";

const BASE = "/dashboard/admin/why-not-you/coming-soon";

const input =
  "w-full bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] px-4 py-3 outline-none focus:border-[#A38771] transition-colors rounded-sm";
const label = "block text-xs font-bold tracking-widest text-[#4A4A4A] mb-2 uppercase";
const primaryBtn =
  "bg-[#222222] hover:bg-[#A38771] disabled:bg-[#EFECE5] disabled:text-[#4A4A4A] disabled:cursor-not-allowed text-[#F9F6F0] font-bold text-xs uppercase tracking-widest px-8 py-3.5 transition-colors duration-300 rounded-sm shadow-sm";

function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="bg-red-500/10 text-red-700 border border-red-500/30 rounded-sm px-5 py-3 text-sm">{message}</div>
  );
}

/* ================= Question form (add / edit) ================= */

function QuestionForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: ComingSoonQuestion;
  submitLabel: string;
  onSubmit: (q: { text_bn: string; text_en?: string; options: string[] }) => Promise<void>;
  onCancel?: () => void;
}) {
  const [textBn, setTextBn] = useState(initial?.text_bn || "");
  const [textEn, setTextEn] = useState(initial?.text_en || "");
  const [options, setOptions] = useState<string[]>(initial?.options?.length ? initial.options : ["", ""]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!textBn.trim()) {
      setError("Question text is required.");
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        text_bn: textBn.trim(),
        text_en: textEn.trim(),
        options: options.map((o) => o.trim()).filter(Boolean),
      });
      if (!initial) {
        setTextBn("");
        setTextEn("");
        setOptions(["", ""]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to save the question.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <ErrorBox message={error} />
      <div>
        <label className={label}>Question (Primary)</label>
        <textarea value={textBn} onChange={(e) => setTextBn(e.target.value)} rows={2} className={`${input} resize-none`} />
      </div>
      <div>
        <label className={label}>Question (English, optional)</label>
        <input value={textEn} onChange={(e) => setTextEn(e.target.value)} className={input} />
      </div>
      <div>
        <label className={label}>Options (optional)</label>
        <div className="space-y-2">
          {options.map((opt, i) => (
            <div key={i} className="flex gap-2 items-center">
              <span className="w-6 text-xs font-mono text-[#A09A90]">{i + 1}.</span>
              <input
                value={opt}
                onChange={(e) => setOptions((prev) => prev.map((o, j) => (j === i ? e.target.value : o)))}
                className={`${input} py-2`}
              />
              <button
                type="button"
                onClick={() => setOptions((prev) => prev.filter((_, j) => j !== i))}
                className="text-red-500 hover:text-red-700 text-xs font-bold px-2"
                aria-label="Remove option"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setOptions((prev) => [...prev, ""])}
          className="mt-2 text-[#A38771] hover:text-[#222222] text-xs font-bold uppercase tracking-widest"
        >
          + Add option
        </button>
      </div>
      <div className="flex gap-4 items-center">
        <button type="submit" disabled={saving} className={primaryBtn}>
          {saving ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-xs font-bold uppercase tracking-widest text-[#7A7A7A] hover:text-[#222222]">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

/* ================= Main editor ================= */

export default function ComingSoonEditor() {
  const { slug: routeSlug } = useParams();
  const isEdit = !!routeSlug;
  const navigate = useNavigate();

  const [doc, setDoc] = useState<ComingSoonAssessment | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState("");

  const [slug, setSlug] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [descBn, setDescBn] = useState("");
  const [descEn, setDescEn] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [removeCover, setRemoveCover] = useState(false);

  const [saving, setSaving] = useState(false);
  const [metaError, setMetaError] = useState("");
  const [metaSaved, setMetaSaved] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const applyDoc = (d: ComingSoonAssessment) => {
    setDoc(d);
    setNameBn(d.name?.bn || "");
    setNameEn(d.name?.en || "");
    setDescBn(d.description?.bn || "");
    setDescEn(d.description?.en || "");
  };

  useEffect(() => {
    if (!routeSlug) return;
    setLoading(true);
    fetchComingSoonAdmin(routeSlug)
      .then(applyDoc)
      .catch((err) => setLoadError(err.message || "Failed to load."))
      .finally(() => setLoading(false));
  }, [routeSlug]);

  // local preview for a newly chosen cover image
  useEffect(() => {
    if (!coverFile) {
      setCoverPreview("");
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  const onPickCover = (file: File | undefined) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setMetaError("Cover must be a JPG, PNG or WEBP image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setMetaError("Cover image must be 8MB or smaller.");
      return;
    }
    setMetaError("");
    setCoverFile(file);
    setRemoveCover(false);
  };

  const saveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    setMetaError("");
    setMetaSaved(false);
    if (!nameBn.trim() || (!isEdit && !slug.trim())) {
      setMetaError("Slug and Primary Name are required.");
      return;
    }
    setSaving(true);
    try {
      const meta = { nameBn: nameBn.trim(), nameEn: nameEn.trim(), descBn: descBn.trim(), descEn: descEn.trim() };
      if (isEdit && doc) {
        const updated = await updateComingSoonMeta(doc.slug, meta, coverFile, removeCover);
        applyDoc(updated);
        setCoverFile(null);
        setRemoveCover(false);
        setMetaSaved(true);
        setTimeout(() => setMetaSaved(false), 2500);
      } else {
        const created = await createComingSoon(slug.trim(), meta, coverFile);
        navigate(`${BASE}/${created.slug}`, { replace: true });
      }
    } catch (err: any) {
      setMetaError(err.message || "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async () => {
    if (!doc) return;
    setStatusBusy(true);
    try {
      const updated = await setComingSoonStatus(doc.slug, doc.status === "active" ? "draft" : "active");
      setDoc(updated);
    } catch (err: any) {
      alert(err.message || "Failed to change status.");
    } finally {
      setStatusBusy(false);
    }
  };

  const removeQuestion = async (q: ComingSoonQuestion) => {
    if (!doc || !confirm("Delete this question?")) return;
    try {
      setDoc(await deleteComingSoonQuestion(doc.slug, q.id));
    } catch (err: any) {
      alert(err.message || "Failed to delete the question.");
    }
  };

  if (loading) return <div className="p-8 text-[#4A4A4A] font-medium tracking-wide">Loading...</div>;
  if (loadError) return <div className="p-8 text-red-500 font-medium">{loadError}</div>;

  const shownCover = coverPreview || (!removeCover ? doc?.coverImage : "") || "";

  return (
    <div className="w-full max-w-3xl px-4 sm:px-0 mx-auto font-sans pb-16 space-y-8">
      <div>
        <Link to={BASE} className="text-xs font-bold uppercase tracking-widest text-[#A38771] hover:text-[#222222]">
          ← All coming soon assessments
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-3">
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#222222] tracking-wide">
            {isEdit ? doc?.name?.en || doc?.name?.bn : "New Coming Soon Assessment"}
          </h1>
          {isEdit && doc && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#7A7A7A]">Status</span>
              <button
                onClick={toggleStatus}
                disabled={statusBusy}
                className={`text-[11px] font-bold px-4 py-2 rounded-sm uppercase tracking-widest transition-colors shadow-sm disabled:opacity-50 ${
                  doc.status === "active"
                    ? "bg-[#222222] text-[#F9F6F0] hover:bg-[#4A4A4A]"
                    : "bg-amber-500/10 text-amber-800 border border-amber-500/30 hover:bg-amber-500/20"
                }`}
              >
                {doc.status === "active" ? "Published · move to draft" : "Draft · publish"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ---------- Details & cover ---------- */}
      <form onSubmit={saveMeta} className="bg-white border border-[#EFECE5] shadow-sm rounded-sm p-6 sm:p-8 space-y-6">
        <ErrorBox message={metaError} />

        {!isEdit && (
          <div>
            <label className={label}>Slug (unique ID)</label>
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
              placeholder="stress-scale-bd"
              className={input}
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className={label}>Name (Primary)</label>
            <input value={nameBn} onChange={(e) => setNameBn(e.target.value)} className={input} />
          </div>
          <div>
            <label className={label}>Name (English, optional)</label>
            <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} className={input} />
          </div>
        </div>

        <div>
          <label className={label}>Short description (optional)</label>
          <textarea value={descBn} onChange={(e) => setDescBn(e.target.value)} rows={3} className={`${input} resize-none`} />
        </div>
        <div>
          <label className={label}>Short description (English, optional)</label>
          <textarea value={descEn} onChange={(e) => setDescEn(e.target.value)} rows={2} className={`${input} resize-none`} />
        </div>

        <div>
          <label className={label}>Cover image</label>
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <div className="relative w-full sm:w-64 aspect-[4/3] rounded-sm overflow-hidden border border-[#EFECE5] bg-[#F9F6F0] flex items-center justify-center shrink-0">
              {shownCover ? (
                <>
                  <img src={shownCover} alt="Cover preview" className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 bg-[#2C3338]/85 text-[#FAF7F2] text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full">
                    Coming Soon
                  </span>
                </>
              ) : (
                <span className="text-xs text-[#A09A90]">No cover image</span>
              )}
            </div>
            <div className="space-y-3 text-sm">
              <label className="inline-block cursor-pointer bg-[#F9F6F0] border border-[#D9D2C5] hover:border-[#A38771] text-[#222222] text-xs font-bold uppercase tracking-widest px-5 py-3 rounded-sm transition-colors">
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
              {coverFile && (
                <button type="button" onClick={() => setCoverFile(null)} className="block text-xs text-[#7A7A7A] hover:text-[#222222]">
                  Undo new image
                </button>
              )}
              {isEdit && doc?.coverImage && !coverFile && !removeCover && (
                <button type="button" onClick={() => setRemoveCover(true)} className="block text-xs text-red-500 hover:text-red-700">
                  Remove cover
                </button>
              )}
              {removeCover && (
                <button type="button" onClick={() => setRemoveCover(false)} className="block text-xs text-[#7A7A7A] hover:text-[#222222]">
                  Keep current cover
                </button>
              )}
              <p className="text-xs text-[#7A7A7A]">JPG, PNG or WEBP up to 8MB. A 4:3 image looks best.</p>
            </div>
          </div>
        </div>

        {!isEdit && (
          <div className="bg-amber-500/10 border border-amber-500/30 text-amber-800 rounded-sm p-4 text-xs sm:text-sm leading-relaxed">
            The assessment is created as a draft. You can add questions on the next page, then publish it to
            show it on the Online Assessment page as "Coming Soon".
          </div>
        )}

        <div className="pt-4 border-t border-[#EFECE5] flex items-center gap-4">
          <button type="submit" disabled={saving} className={primaryBtn}>
            {saving ? "Saving..." : isEdit ? "Save details" : "Create assessment"}
          </button>
          {metaSaved && <span className="text-emerald-600 text-xs font-bold">✓ Saved</span>}
        </div>
      </form>

      {/* ---------- Questions ---------- */}
      {isEdit && doc && (
        <section className="space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold font-serif text-[#222222]">Questions</h2>
            <span className="text-xs text-[#7A7A7A]">{doc.questions.length} added · admin only, not shown on the website</span>
          </div>

          {doc.questions.length > 0 && (
            <ol className="space-y-3">
              {doc.questions.map((q, i) => (
                <li key={q.id} className="bg-white border border-[#EFECE5] rounded-sm p-5 shadow-sm">
                  {editingId === q.id ? (
                    <QuestionForm
                      initial={q}
                      submitLabel="Save question"
                      onCancel={() => setEditingId(null)}
                      onSubmit={async (payload) => {
                        setDoc(await updateComingSoonQuestion(doc.slug, q.id, payload));
                        setEditingId(null);
                      }}
                    />
                  ) : (
                    <div className="flex gap-4">
                      <span className="text-xs font-mono text-[#A09A90] pt-0.5">{String(i + 1).padStart(2, "0")}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[#222222] font-medium whitespace-pre-wrap">{q.text_bn}</p>
                        {q.text_en && <p className="text-sm text-[#7A7A7A] mt-0.5">{q.text_en}</p>}
                        {q.options.length > 0 && (
                          <ul className="mt-2 flex flex-wrap gap-2">
                            {q.options.map((o, j) => (
                              <li key={j} className="text-xs bg-[#F9F6F0] border border-[#EFECE5] px-2.5 py-1 rounded-sm text-[#4A4A4A]">
                                {o}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div className="flex flex-col gap-2 items-end shrink-0">
                        <button onClick={() => setEditingId(q.id)} className="text-[#A38771] hover:text-[#222222] text-xs font-bold uppercase tracking-widest">
                          Edit
                        </button>
                        <button onClick={() => removeQuestion(q)} className="text-red-500 hover:text-red-700 text-xs font-bold uppercase tracking-widest">
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}

          <div className="bg-white border border-[#EFECE5] rounded-sm p-6 sm:p-8 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#4A4A4A] mb-4">Add a question</h3>
            <QuestionForm
              submitLabel="Add question"
              onSubmit={async (payload) => {
                setDoc(await addComingSoonQuestion(doc.slug, payload));
              }}
            />
          </div>
        </section>
      )}
    </div>
  );
}

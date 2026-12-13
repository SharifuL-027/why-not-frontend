import { useEffect, useState } from "react";
import { Pagination, useClientPage } from "./ui/AdminUI";
import CoverEditModal from "./ui/CoverEditModal";
import adminAxios from "../api/adminAxios";
import { Link } from "react-router-dom";
import { 
  fetchImageQuizzesAdmin, 
  setImageQuizStatus, 
  setImageQuizPrice, 
  setImageQuizAgeGroup,
  setImageQuizText,
  deleteImageQuiz 
} from "../api/imageQuizAdmin";

interface QuizRow {
  _id: string;
  slug: string;
  name: { bn?: string; en?: string };
  description?: { bn?: string; en?: string };
  price: number;
  status: "draft" | "published";
  ageGroup?: string;
  coverImage?: string;
  items: any[];
}

export default function ImageQuizList() {
  const [quizzes, setQuizzes] = useState<QuizRow[]>([]);
  const paged = useClientPage(quizzes, 10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const [coverFor, setCoverFor] = useState<QuizRow | null>(null);
  const [textFor, setTextFor] = useState<QuizRow | null>(null);

  const load = () => {
    setLoading(true);
    fetchImageQuizzesAdmin()
      .then(setQuizzes)
      .catch((err) => setError(err.message || "Failed to load the list."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggleStatus = async (q: QuizRow) => {
    setBusySlug(q.slug);
    try {
      const next = q.status === "published" ? "draft" : "published";
      await setImageQuizStatus(q.slug, next);
      load();
    } catch (err: any) {
      alert(err.message || "Failed to change status.");
    } finally {
      setBusySlug(null);
    }
  };

  const handleAgeGroupChange = async (q: QuizRow, val: string) => {
    setBusySlug(q.slug);
    try {
      await setImageQuizAgeGroup(q.slug, val || null);
      setSavedSlug(q.slug);
      setTimeout(() => setSavedSlug(null), 2500);
      setQuizzes((prev) =>
        prev.map((item) =>
          item.slug === q.slug ? { ...item, ageGroup: val || undefined } : item
        )
      );
    } catch (err: any) {
      alert(err.message || "Failed to update age group.");
      load();
    } finally {
      setBusySlug(null);
    }
  };

  const handleSavePrice = async (q: QuizRow) => {
    const draft = priceDrafts[q.slug];
    if (draft === undefined) return;
    const price = Number(draft);
    if (Number.isNaN(price) || price < 0) {
      alert("Please enter a valid price.");
      return;
    }
    setBusySlug(q.slug);
    try {
      await setImageQuizPrice(q.slug, price);
      load();
    } catch (err: any) {
      alert(err.message || "Failed to update price.");
    } finally {
      setBusySlug(null);
    }
  };

  const handleDelete = async (q: QuizRow) => {
    if (!confirm(`Are you sure you want to delete "${q.name?.en || q.name?.bn}"? This action cannot be undone.`)) return;
    setBusySlug(q.slug);
    try {
      await deleteImageQuiz(q.slug);
      load();
    } catch (err: any) {
      alert(err.message || "Failed to delete.");
    } finally {
      setBusySlug(null);
    }
  };

  if (loading) return <div className="p-8 text-[#4A4A4A] font-medium tracking-wide">Loading...</div>;
  if (error) return <div className="p-8 text-red-500 font-medium">{error}</div>;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-0 font-sans pb-16">
      
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#222222] tracking-wide">
          Image Quizzes
        </h1>
        <Link
          to="/dashboard/admin/why-not-you/image-quiz/create"
          className="bg-[#222222] hover:bg-[#A38771] text-[#F9F6F0] font-bold text-xs uppercase tracking-widest px-6 py-3.5 transition-colors duration-300 rounded-sm shadow-sm whitespace-nowrap text-center"
        >
          + New Image Quiz
        </Link>
      </div>

      {/* Content Section */}
      {quizzes.length === 0 ? (
        <div className="bg-white border border-[#EFECE5] rounded-sm p-12 text-center text-[#4A4A4A] text-sm shadow-sm">
          No image quizzes have been created yet.
        </div>
      ) : (
        <div className="bg-white border border-[#EFECE5] rounded-sm shadow-sm overflow-x-auto custom-scrollbar">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-[#F9F6F0] text-[#4A4A4A] text-xs uppercase tracking-widest border-b border-[#EFECE5]">
              <tr>
                <th className="px-6 py-4 font-bold">Cover</th>
                <th className="px-6 py-4 font-bold">Name</th>
                <th className="px-6 py-4 font-bold">Age Group</th>
                <th className="px-6 py-4 font-bold">Questions</th>
                <th className="px-6 py-4 font-bold">Language</th>
                <th className="px-6 py-4 font-bold">Price (৳)</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {paged.pageItems.map((q) => (
                <tr key={q._id} className="hover:bg-[#F9F6F0]/50 transition-colors">
                  <td className="px-6 py-3">
                    <CoverThumb src={q.coverImage} onEdit={() => setCoverFor(q)} />
                  </td>
                  
                  {/* Name */}
                  <td className="px-6 py-4 font-bold text-[#222222]">
                    <div>{q.name?.en || q.name?.bn}</div>
                    <div className="text-xs text-gray-400 font-mono mt-0.5">{q.slug}</div>
                  </td>
                  
                  {/* Age Group: inline updater */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <select
                        value={q.ageGroup || ""}
                        disabled={busySlug === q.slug}
                        onChange={(e) => handleAgeGroupChange(q, e.target.value)}
                        className="bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] text-xs px-2.5 py-1.5 rounded-sm outline-none focus:border-[#A38771] cursor-pointer transition-colors"
                      >
                        <option value="">ব্যবহার সেট নাই</option>
                        <option value="5-8">৫–৮ বছর (5-8)</option>
                        <option value="9-12">৯–১২ বছর (9-12)</option>
                        <option value="11-12">১১–১২ বছর (Band A)</option>
                        <option value="13-14">১৩–১৪ বছর (Band B)</option>
                        <option value="13-17">১৩–১৭ বছর (13-17)</option>
                        <option value="15-16">১৫–১৬ বছর (Band C)</option>
                        <option value="17-18">১৭–১৮ বছর (Band D)</option>
                        <option value="18-29">১৮–২৯ বছর (18-29)</option>
                        <option value="19-24">১৯–২৪ বছর (Band E)</option>
                        <option value="25+">২৫+ বছর (Band F / Adults)</option>
                        <option value="30+">৩০+ বছর (30+)</option>
                      </select>
                      {savedSlug === q.slug && (
                        <span className="text-emerald-600 text-xs font-bold animate-pulse">
                          ✓ সংরক্ষিত
                        </span>
                      )}
                      {busySlug === q.slug && (
                        <span className="w-3.5 h-3.5 border-2 border-[#A38771] border-t-transparent rounded-full animate-spin" />
                      )}
                    </div>
                  </td>
                  
                  {/* Questions Count */}
                  <td className="px-6 py-4 text-[#4A4A4A] font-bold">
                    {q.items?.length || 0}
                  </td>

                  {/* Bangla / English status */}
                  <td className="px-6 py-4">
                    <LangStatus q={q} />
                    <button
                      onClick={() => setTextFor(q)}
                      className="mt-1.5 block text-[#A38771] hover:text-[#222222] text-[10px] font-bold uppercase tracking-widest transition-colors"
                    >
                      Bangla / English
                    </button>
                  </td>
                  
                  {/* Price Update */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min={0}
                        className="w-20 bg-[#F9F6F0] border border-[#EFECE5] rounded-sm px-3 py-1.5 outline-none focus:border-[#A38771] text-[#222222] transition-colors"
                        placeholder={String(q.price)}
                        value={priceDrafts[q.slug] ?? ""}
                        onChange={(e) =>
                          setPriceDrafts((p) => ({ ...p, [q.slug]: e.target.value }))
                        }
                      />
                      <button
                        disabled={busySlug === q.slug || priceDrafts[q.slug] === undefined}
                        onClick={() => handleSavePrice(q)}
                        className="text-[#A38771] hover:text-[#222222] text-xs font-bold uppercase tracking-widest disabled:opacity-40 transition-colors"
                      >
                        Save
                      </button>
                    </div>
                  </td>
                  
                  {/* Status Toggle */}
                  <td className="px-6 py-4">
                    <button
                      disabled={busySlug === q.slug}
                      onClick={() => handleToggleStatus(q)}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-sm uppercase tracking-widest transition-colors shadow-sm ${
                        q.status === "published"
                          ? "bg-[#222222] text-[#F9F6F0] hover:bg-[#4A4A4A]"
                          : "bg-amber-500/10 text-amber-800 border border-amber-500/30 hover:bg-amber-500/20"
                      }`}
                    >
                      {q.status === "published" ? "Published" : "Draft"}
                    </button>
                  </td>
                  
                  {/* Actions */}
                  <td className="px-6 py-4 text-right space-x-5">
                    <Link
                      to={`/dashboard/admin/why-not-you/image-quiz/${q.slug}/items`}
                      className="text-[#A38771] hover:text-[#222222] text-xs font-bold uppercase tracking-widest transition-colors"
                    >
                      Manage
                    </Link>
                    <button
                      disabled={busySlug === q.slug}
                      onClick={() => handleDelete(q)}
                      className="text-red-500 hover:text-red-700 text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={paged.page} totalPages={paged.totalPages} total={paged.total} onPage={paged.setPage} />
        </div>
      )}
      {textFor && (
        <TextEditModal
          quiz={textFor}
          onClose={() => setTextFor(null)}
          onSaved={(updated) => {
            setQuizzes((prev) => prev.map((x) => (x.slug === updated.slug ? { ...x, name: updated.name, description: updated.description } : x)));
            setTextFor(null);
          }}
        />
      )}
      {coverFor && (
        <CoverEditModal
          title={coverFor.name?.en || coverFor.name?.bn}
          current={coverFor.coverImage}
          onClose={() => setCoverFor(null)}
          onSave={async (url) => {
            const res = await adminAxios.patch(`/image-quiz/admin/${coverFor.slug}`, { coverImage: url });
            if (res.status >= 400) throw new Error(res.data?.message || "Could not save.");
            setQuizzes((prev) => prev.map((x) => (x.slug === coverFor.slug ? { ...x, coverImage: url } : x)));
          }}
        />
      )}
    </div>
  );
}
/** Small cover preview with an edit button (admin lists). */
export function CoverThumb({ src, onEdit }: { src?: string; onEdit: () => void }) {
  const [broken, setBroken] = useState(false);
  return (
    <button type="button" onClick={onEdit} className="group relative block w-24 aspect-video rounded-sm overflow-hidden border border-[#EFECE5] bg-[#F9F6F0]" title="Change cover image">
      {src && !broken ? (
        <img src={src} alt="" className="w-full h-full object-cover" onError={() => setBroken(true)} />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-[10px] text-[#A0A0A0]">{src ? "Broken" : "No image"}</span>
      )}
      <span className="absolute inset-0 bg-black/50 text-white text-[10px] font-bold uppercase tracking-wider flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        Change
      </span>
    </button>
  );
}

const has = (v?: string) => !!(v && v.trim());

/** Which texts still need the other language: name, description and question notes. */
function missingTexts(q: QuizRow) {
  const miss = { bn: [] as string[], en: [] as string[] };
  (["bn", "en"] as const).forEach((l) => {
    if (!has(q.name?.[l])) miss[l].push("name");
    const other = l === "bn" ? "en" : "bn";
    if (has(q.description?.[other]) && !has(q.description?.[l])) miss[l].push("description");
    const notes = (q.items || []).filter((it: any) => has(it[`note_${other}`]) && !has(it[`note_${l}`])).length;
    if (notes) miss[l].push(`${notes} note${notes > 1 ? "s" : ""}`);
  });
  return miss;
}

function LangStatus({ q }: { q: QuizRow }) {
  const miss = missingTexts(q);
  return (
    <div className="flex flex-col gap-1">
      {(["bn", "en"] as const).map((l) => {
        const ok = miss[l].length === 0;
        return (
          <span
            key={l}
            title={ok ? "Complete" : `Missing: ${miss[l].join(", ")}`}
            className={`inline-flex w-fit items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-sm border ${
              ok ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            {l === "bn" ? "বাংলা" : "English"} {ok ? "✓" : `· missing ${miss[l].join(", ")}`}
          </span>
        );
      })}
    </div>
  );
}

function TextEditModal({
  quiz,
  onClose,
  onSaved,
}: {
  quiz: QuizRow;
  onClose: () => void;
  onSaved: (q: QuizRow) => void;
}) {
  const [nameBn, setNameBn] = useState(quiz.name?.bn || "");
  const [nameEn, setNameEn] = useState(quiz.name?.en || "");
  const [descBn, setDescBn] = useState(quiz.description?.bn || "");
  const [descEn, setDescEn] = useState(quiz.description?.en || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    if (!nameBn.trim() && !nameEn.trim()) {
      setError("Give a name in at least one language.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const updated = await setImageQuizText(quiz.slug, {
        name: { bn: nameBn, en: nameEn },
        description: { bn: descBn, en: descEn },
      });
      onSaved(updated);
    } catch (err: any) {
      setError(err.message || "Could not save.");
      setSaving(false);
    }
  };

  const field = "w-full bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] px-3 py-2.5 outline-none focus:border-[#A38771] transition-colors rounded-sm text-sm";
  const label = "block text-[10px] font-bold tracking-widest text-[#4A4A4A] mb-1.5 uppercase";
  const missing = (v: string) => (!v.trim() ? <span className="ml-1 normal-case tracking-normal text-amber-700">(not added yet)</span> : null);

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white w-full max-w-3xl rounded-sm shadow-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-[#EFECE5] flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-lg text-[#222222]">Bangla / English text</h2>
            <p className="text-xs text-gray-400 font-mono">{quiz.slug}</p>
          </div>
          <button onClick={onClose} className="text-[#4A4A4A] hover:text-[#222222] text-xl leading-none px-2">×</button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-[#A38771] uppercase tracking-widest">বাংলা</h3>
            <div>
              <label className={label}>Name {missing(nameBn)}</label>
              <input value={nameBn} onChange={(e) => setNameBn(e.target.value)} className={field} />
            </div>
            <div>
              <label className={label}>Description {missing(descBn)}</label>
              <textarea value={descBn} onChange={(e) => setDescBn(e.target.value)} rows={6} className={`${field} resize-y`} />
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-[#A38771] uppercase tracking-widest">English</h3>
            <div>
              <label className={label}>Name {missing(nameEn)}</label>
              <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} className={field} />
            </div>
            <div>
              <label className={label}>Description {missing(descEn)}</label>
              <textarea value={descEn} onChange={(e) => setDescEn(e.target.value)} rows={6} className={`${field} resize-y`} />
            </div>
          </div>
        </div>

        <p className="px-6 -mt-2 text-xs text-[#4A4A4A]">
          Question notes (explanations) are translated per question on the "Manage" page.
        </p>

        {error && <p className="mx-6 mt-4 text-sm text-red-600">{error}</p>}

        <div className="px-6 py-4 mt-4 border-t border-[#EFECE5] flex justify-end gap-3">
          <button onClick={onClose} className="text-[#4A4A4A] hover:text-[#222222] text-xs font-bold uppercase tracking-widest px-4 py-3">
            Cancel
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="bg-[#222222] hover:bg-[#A38771] disabled:opacity-50 text-[#F9F6F0] font-bold text-xs uppercase tracking-widest px-8 py-3 rounded-sm transition-colors"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

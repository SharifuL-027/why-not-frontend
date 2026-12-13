import { useState } from "react";
import CoverImageField from "./ui/CoverImageField";
import { useNavigate } from "react-router-dom";
import { createImageQuiz } from "../api/imageQuizAdmin";

export default function ImageQuizCreate() {
  const navigate = useNavigate();
  const [slug, setSlug] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [descBn, setDescBn] = useState("");
  const [descEn, setDescEn] = useState("");
  const [price, setPrice] = useState("0");
  const [coverImage, setCoverImage] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!slug.trim() || (!nameBn.trim() && !nameEn.trim())) {
      setError("Slug and a name in at least one language (Bangla or English) are required.");
      return;
    }

    setSaving(true);
    try {
      const quiz = await createImageQuiz({
        slug: slug.trim(),
        name: { bn: nameBn.trim(), en: nameEn.trim() || undefined },
        description: { bn: descBn.trim(), en: descEn.trim() || undefined },
        coverImage: coverImage.trim(),
        price: Number(price) || 0,
        ageGroup: ageGroup || undefined,
      });
      navigate(`/dashboard/admin/why-not-you/image-quiz/${quiz.slug}/items`);
    } catch (err: any) {
      setError(err.message || "Failed to create the quiz.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full max-w-2xl px-4 sm:px-0 mx-auto font-sans pb-10">
      <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#222222] tracking-wide mb-8">
        Create New Image Quiz
      </h1>

      <form onSubmit={handleSubmit} className="bg-white border border-[#EFECE5] shadow-sm rounded-sm p-6 sm:p-8 space-y-6">
        
        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 text-red-700 border border-red-500/30 rounded-sm px-5 py-3 text-sm flex items-start gap-3">
            <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold tracking-widest text-[#4A4A4A] mb-2 uppercase">
            Slug (Used in URL)
          </label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
            placeholder="gat-bd-band-a"
            className="w-full bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] px-4 py-3 outline-none focus:border-[#A38771] transition-colors rounded-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold tracking-widest text-[#4A4A4A] mb-2 uppercase">
            Name (বাংলা)
          </label>
          <input
            value={nameBn}
            onChange={(e) => setNameBn(e.target.value)}
            placeholder="জিএটি-বিডি ব্যান্ড এ: অ্যাপটিচিউড কুইজ"
            className="w-full bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] px-4 py-3 outline-none focus:border-[#A38771] transition-colors rounded-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold tracking-widest text-[#4A4A4A] mb-2 uppercase">
            Name (English)
          </label>
          <input
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            placeholder="GAT-BD Band A: Aptitude Quiz"
            className="w-full bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] px-4 py-3 outline-none focus:border-[#A38771] transition-colors rounded-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold tracking-widest text-[#4A4A4A] mb-2 uppercase">
            Description (বাংলা)
          </label>
          <textarea
            value={descBn}
            onChange={(e) => setDescBn(e.target.value)}
            rows={4}
            className="w-full bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] px-4 py-3 outline-none focus:border-[#A38771] transition-colors rounded-sm resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold tracking-widest text-[#4A4A4A] mb-2 uppercase">
            Description (English)
          </label>
          <textarea
            value={descEn}
            onChange={(e) => setDescEn(e.target.value)}
            rows={4}
            className="w-full bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] px-4 py-3 outline-none focus:border-[#A38771] transition-colors rounded-sm resize-none"
          />
          <p className="mt-2 text-xs text-[#4A4A4A]">
            Fill both languages if you can. A side left empty shows the other language on the site, and you can add it later from the quiz list ("Bangla / English").
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold tracking-widest text-[#4A4A4A] mb-2 uppercase">
              Price (৳) <span className="normal-case tracking-normal text-gray-400 ml-1">0 = free; above 0 = paid via SSLCOMMERZ</span>
            </label>
            <input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] px-4 py-3 outline-none focus:border-[#A38771] transition-colors rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold tracking-widest text-[#4A4A4A] mb-2 uppercase">
              Age Group <span className="text-red-500">*</span>
            </label>
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="w-full bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] px-4 py-3 outline-none focus:border-[#A38771] transition-colors rounded-sm cursor-pointer"
            >
              <option value="">বয়স গ্রুপ বেছে নিন</option>
              <option value="5-8">৫–৮ বছর (Age 5–8)</option>
              <option value="9-12">৯–১২ বছর (Age 9–12)</option>
              <option value="11-12">১১–১২ বছর (Band A: Age 11–12)</option>
              <option value="13-14">১৩–১৪ বছর (Band B: Age 13–14)</option>
              <option value="13-17">১৩–১৭ বছর (Age 13–17)</option>
              <option value="15-16">১৫–১৬ বছর (Band C: Age 15–16)</option>
              <option value="17-18">১৭–১৮ বছর (Band D: Age 17–18)</option>
              <option value="18-29">১৮–২৯ বছর (Age 18–29)</option>
              <option value="19-24">১৯–২৪ বছর (Band E: Age 19–24)</option>
              <option value="25+">২৫+ বছর (Band F: Age 25+ Adults)</option>
              <option value="30+">৩০+ বছর (Age 30+)</option>
            </select>
          </div>
          <div className="sm:col-span-2 md:col-span-full">
            <CoverImageField value={coverImage} onChange={setCoverImage} />
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-800 rounded-sm p-4 text-xs sm:text-sm leading-relaxed flex items-start gap-3 mt-4">
          <span className="text-amber-600 mt-0.5">ℹ️</span>
          <p>
            Submitting this form will generate an empty Image Quiz in draft mode. You will be redirected to the next page to upload images and add questions. Please refrain from publishing until all questions are added.
          </p>
        </div>

        <div className="pt-4 border-t border-[#EFECE5]">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto bg-[#222222] hover:bg-[#A38771] disabled:bg-[#EFECE5] disabled:text-[#4A4A4A] disabled:cursor-not-allowed text-[#F9F6F0] font-bold text-xs uppercase tracking-widest px-10 py-4 transition-colors duration-300 rounded-sm shadow-sm"
          >
            {saving ? "Creating..." : "Create Quiz"}
          </button>
        </div>
      </form>
    </div>
  );
}
import { useRef, useState } from "react";
import { uploadCoverImage } from "../../api/adminSubmissions";

const MAX_MB = 8;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Cover image picker: upload a file (goes to Cloudinary) or paste a link.
 * Shows a 16:9 preview, which is how covers appear on the site.
 */
export default function CoverImageField({
  value,
  onChange,
  label = "Cover Image",
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [showLink, setShowLink] = useState(false);
  const [broken, setBroken] = useState(false);

  const pick = async (file?: File) => {
    if (!file) return;
    setError("");
    if (!TYPES.includes(file.type)) return setError("Choose a JPG, PNG or WebP image.");
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Image is larger than ${MAX_MB} MB.`);
    setUploading(true);
    try {
      const url = await uploadCoverImage(file);
      setBroken(false);
      onChange(url);
    } catch (e: any) {
      setError(e.message || "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div>
      <label className="block text-xs font-bold tracking-widest text-[#4A4A4A] mb-2 uppercase">{label}</label>

      <div
        className="relative w-full aspect-video max-w-md bg-[#F9F6F0] border border-dashed border-[#D9D2C6] rounded-sm overflow-hidden flex items-center justify-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files?.[0]);
        }}
      >
        {value && !broken ? (
          <img src={value} alt="Cover preview" className="w-full h-full object-cover" onError={() => setBroken(true)} />
        ) : (
          <div className="text-center px-4">
            <svg className="w-8 h-8 mx-auto text-[#B8AE9F]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="mt-2 text-xs text-[#8A8A8A]">
              {broken ? "This image could not be loaded. Upload a new one." : "Drop an image here, or use Upload. 16:9 (e.g. 1600×900) looks best."}
            </p>
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="w-7 h-7 border-[3px] border-[#A38771] border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="px-4 py-2 text-xs font-bold uppercase tracking-widest bg-[#222222] hover:bg-[#A38771] text-white rounded-sm disabled:opacity-50 transition-colors"
        >
          {uploading ? "Uploading…" : value ? "Change image" : "Upload image"}
        </button>
        {value && (
          <button
            type="button"
            disabled={uploading}
            onClick={() => {
              setBroken(false);
              onChange("");
            }}
            className="px-4 py-2 text-xs font-bold uppercase tracking-widest border border-[#E3DCD0] text-[#6B6B6B] hover:border-red-300 hover:text-red-600 rounded-sm transition-colors"
          >
            Remove
          </button>
        )}
        <button type="button" onClick={() => setShowLink((v) => !v)} className="text-xs text-[#8A8A8A] underline underline-offset-2 hover:text-[#222]">
          {showLink ? "Hide link" : "or paste a link"}
        </button>
      </div>

      {showLink && (
        <input
          value={value}
          onChange={(e) => {
            setBroken(false);
            onChange(e.target.value.trim());
          }}
          placeholder="https://…"
          className="mt-2 w-full max-w-md bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] text-sm px-3 py-2 outline-none focus:border-[#A38771] rounded-sm"
        />
      )}
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}

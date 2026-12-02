import { useState } from "react";
import CoverImageField from "./CoverImageField";

/** Small dialog to change the cover image of an existing assessment. */
export default function CoverEditModal({
  title,
  current,
  onSave,
  onClose,
}: {
  title: string;
  current?: string;
  onSave: (url: string) => Promise<void>;
  onClose: () => void;
}) {
  const [url, setUrl] = useState(current || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await onSave(url);
      onClose();
    } catch (e: any) {
      setError(e.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-lg bg-white rounded-sm shadow-xl border border-[#E9E3D8]" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="px-6 py-4 border-b border-[#EFECE5]">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A38771]">Cover image</p>
          <h2 className="font-serif text-lg text-[#222222] mt-0.5">{title}</h2>
        </div>
        <div className="px-6 py-5">
          <CoverImageField value={url} onChange={setUrl} label="Image" />
          {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
        </div>
        <div className="px-6 py-4 border-t border-[#EFECE5] flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold uppercase tracking-widest border border-[#E3DCD0] rounded-sm hover:border-[#A38771]">
            Cancel
          </button>
          <button
            onClick={save}
            disabled={saving || url === (current || "")}
            className="px-5 py-2 text-xs font-bold uppercase tracking-widest bg-[#222222] hover:bg-[#A38771] text-white rounded-sm disabled:opacity-40 transition-colors"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

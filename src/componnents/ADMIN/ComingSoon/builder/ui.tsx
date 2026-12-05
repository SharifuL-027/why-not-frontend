import type { ReactNode } from "react";
import type { Bilingual } from "../../../api/comingSoon";

/** Shared look of the 5-page scale builder (same palette as the rest of the admin panel). */

export const BASE = "/dashboard/admin/why-not-you/coming-soon";

export const input =
  "w-full bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] px-3.5 py-2.5 outline-none focus:border-[#A38771] transition-colors rounded-sm text-sm";
export const label = "block text-[11px] font-bold tracking-widest text-[#4A4A4A] mb-1.5 uppercase";
export const primaryBtn =
  "bg-[#222222] hover:bg-[#A38771] disabled:bg-[#EFECE5] disabled:text-[#A09A90] disabled:cursor-not-allowed text-[#F9F6F0] font-bold text-xs uppercase tracking-widest px-7 py-3 transition-colors rounded-sm shadow-sm cursor-pointer";
export const secondaryBtn =
  "bg-white border border-[#222222] hover:bg-[#F9F6F0] disabled:opacity-40 disabled:cursor-not-allowed text-[#222222] font-bold text-xs uppercase tracking-widest px-6 py-3 transition-colors rounded-sm cursor-pointer";
export const linkBtn = "text-[#A38771] hover:text-[#222222] text-xs font-bold uppercase tracking-widest cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed";
export const dangerBtn = "text-red-500 hover:text-red-700 text-xs font-bold uppercase tracking-widest cursor-pointer";
export const card = "bg-white border border-[#EFECE5] shadow-sm rounded-sm p-5 sm:p-7";
export const sectionTitle = "text-sm font-bold uppercase tracking-widest text-[#222222]";
export const hint = "text-xs text-[#7A7A7A] leading-relaxed";

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="bg-red-500/10 text-red-700 border border-red-500/30 rounded-sm px-4 py-3 text-sm whitespace-pre-line">
      {message}
    </div>
  );
}

export function WarnBox({ children }: { children: ReactNode }) {
  return <div className="bg-amber-500/10 text-amber-800 border border-amber-500/30 rounded-sm px-4 py-3 text-xs">{children}</div>;
}

export function OkBox({ children }: { children: ReactNode }) {
  return <div className="bg-emerald-600/10 text-emerald-800 border border-emerald-600/30 rounded-sm px-4 py-3 text-xs font-bold">✓ {children}</div>;
}

/** Two boxes side by side: বাংলা on the left, English on the right. */
export function BiInput({
  title,
  value,
  onChange,
  textarea = false,
  rows = 2,
  placeholder,
  note,
}: {
  title?: string;
  value: Bilingual | undefined;
  onChange: (v: Bilingual) => void;
  textarea?: boolean;
  rows?: number;
  placeholder?: { bn?: string; en?: string };
  note?: string;
}) {
  const v = value || { bn: "" };
  const Field = (lang: "bn" | "en") => {
    const ph = placeholder?.[lang] || (lang === "bn" ? "বাংলা" : "English");
    return textarea ? (
      <textarea
        value={v[lang] || ""}
        rows={rows}
        lang={lang}
        onChange={(e) => onChange({ ...v, [lang]: e.target.value })}
        className={`${input} resize-y`}
        placeholder={ph}
      />
    ) : (
      <input value={v[lang] || ""} lang={lang} onChange={(e) => onChange({ ...v, [lang]: e.target.value })} className={input} placeholder={ph} />
    );
  };
  return (
    <div>
      {title && <span className={label}>{title}</span>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {Field("bn")}
        {Field("en")}
      </div>
      {note && <p className={`${hint} mt-1.5`}>{note}</p>}
    </div>
  );
}

/** Two or more joined buttons, one selected (Yes/No, Sum/Average …). */
export function Segmented<T extends string | number | boolean>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="inline-flex border border-[#D9D2C5] rounded-sm overflow-hidden bg-white">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              on ? "bg-[#222222] text-white" : "text-[#4A4A4A] hover:bg-[#F9F6F0]"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Fixed bar at the bottom of each page: its own save button, status, and the next page. */
export function SaveBar({
  label: text,
  onSave,
  saving,
  dirty,
  saved,
  error,
  next,
  onNext,
  disabled,
}: {
  label: string;
  onSave: () => void;
  saving: boolean;
  dirty: boolean;
  saved?: boolean;
  error?: string;
  next?: string;
  onNext?: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="fixed bottom-0 left-0 right-0 md:left-64 z-30 bg-white/95 backdrop-blur border-t border-[#EFECE5] px-4 py-3">
      <div className="max-w-5xl mx-auto flex items-center gap-4">
        <button type="button" onClick={onSave} disabled={saving || disabled} className={primaryBtn}>
          {saving ? "Saving..." : text}
        </button>
        {dirty && !saving && <span className="text-amber-700 text-xs font-bold">Unsaved changes</span>}
        {saved && !dirty && <span className="text-emerald-600 text-xs font-bold">✓ Saved</span>}
        {error && <span className="text-red-600 text-xs font-medium flex-1 line-clamp-2">{error}</span>}
        {next && onNext && (
          <button type="button" onClick={onNext} className="ml-auto text-xs font-bold text-[#A38771] hover:text-[#222222] cursor-pointer whitespace-nowrap">
            Next: {next} →
          </button>
        )}
      </div>
    </div>
  );
}

export const COLOUR_STYLES = {
  green: { dot: "bg-[#2F5A2A]", on: "bg-[#2F5A2A] text-white", off: "bg-[#EEF3EC] text-[#2F5A2A]", name: "Green" },
  yellow: { dot: "bg-[#D4A21C]", on: "bg-[#D4A21C] text-white", off: "bg-[#FBF3DC] text-[#8A6A12]", name: "Yellow" },
  red: { dot: "bg-[#C2453A]", on: "bg-[#C2453A] text-white", off: "bg-[#FBE9E7] text-[#9A3127]", name: "Red" },
} as const;

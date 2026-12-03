/**
 * The one Bangla / English switch used across the site.
 * Green pill with full language names and a lead-in that says what it does.
 */

type Lang = "bn" | "en";

export default function LanguageSwitch({
  lang,
  onChange,
  size = "md",
  hideLabel = false,
  tone = "light",
  className = "",
}: {
  lang: Lang;
  onChange: (l: Lang) => void;
  size?: "sm" | "md";
  hideLabel?: boolean;
  /** "dark" when placed on a dark background (label turns white). */
  tone?: "light" | "dark";
  className?: string;
}) {
  const pad = size === "sm" ? "px-3 py-1 text-[11px]" : "px-4 py-1.5 text-xs";
  return (
    <div className={`inline-flex flex-wrap items-center gap-2 select-none print:hidden ${className}`}>
      {!hideLabel && (
        <span className={`font-semibold ${tone === "dark" ? "text-white" : "text-[#2E7D32]"} ${size === "sm" ? "text-[11px]" : "text-xs"}`}>
          {lang === "en" ? "Try another language:" : "অন্য ভাষায় দেখুন:"}
        </span>
      )}
      <div
        className="inline-flex items-center rounded-full border border-[#A5D6A7] bg-[#EAF6E8] p-0.5 shadow-sm"
        role="group"
        aria-label={lang === "en" ? "Language" : "ভাষা"}
      >
        {(["bn", "en"] as Lang[]).map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => onChange(l)}
            aria-pressed={lang === l}
            className={`${pad} font-bold rounded-full transition-colors cursor-pointer ${
              lang === l ? "bg-[#2E7D32] text-white shadow-sm" : "text-[#2E7D32] hover:bg-[#D4EDD0]"
            }`}
          >
            {l === "bn" ? "বাংলা" : "English"}
          </button>
        ))}
      </div>
    </div>
  );
}

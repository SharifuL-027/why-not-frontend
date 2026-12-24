import { cldImage } from "./cloudinary";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

/**
 * Shared details card for every assessment type
 * (Online Assessment, Selection & Recruitment, Intelligence Assessment).
 *
 * layout="stacked" (default): compact card, 16:9 cover on top, details below.
 * layout="split": wide card, cover on the left and details on the right;
 *   `children` (e.g. what a battery covers) spans the full width underneath.
 */

export interface DetailsChip {
  label: string;
  icon?: "clock" | "list" | "tag";
}

interface Props {
  coverImage?: string;
  /** Shown when coverImage fails to load. */
  fallbackImage?: string;
  title: string;
  subtitle?: string;
  eyebrow: string;
  description?: string;
  chips?: DetailsChip[];
  badge?: string;
  feeLabel: string;
  feeText: string;
  buttonText: string;
  onStart: () => void;
  /** Opens the demo report; no button when left out. */
  sampleTo?: string;
  sampleText?: string;
  backLabel: string;
  onBack: () => void;
  layout?: "stacked" | "split";
  /** Extra content under the details, e.g. what a battery covers. */
  children?: ReactNode;
}

const ICONS: Record<NonNullable<DetailsChip["icon"]>, string> = {
  clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  list: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
  tag: "M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z",
};

export default function AssessmentDetailsCard({
  coverImage,
  fallbackImage,
  title,
  subtitle,
  eyebrow,
  description,
  chips = [],
  badge,
  feeLabel,
  feeText,
  buttonText,
  onStart,
  sampleTo,
  sampleText = "স্যাম্পল রিপোর্ট · Sample report",
  backLabel,
  onBack,
  layout = "stacked",
  children,
}: Props) {
  const [failed, setFailed] = useState<string[]>([]);
  const imgSrc = [coverImage, fallbackImage].find((s) => s && !failed.includes(s));
  const split = layout === "split";

  const cover = (
    <div
      className={`relative w-full overflow-hidden bg-[#F3EEE6] ${
        split ? "aspect-video lg:aspect-auto lg:h-full lg:min-h-[360px]" : "aspect-video"
      }`}
    >
      {imgSrc ? (
        <img
          key={imgSrc}
          src={cldImage(imgSrc, 1200)}
          alt={title}
          onError={() => setFailed((f) => [...f, imgSrc])}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#1E3A34] via-[#243F38] to-[#122420] text-white p-5 sm:p-8">
          <svg className="w-10 h-10 text-[#D4BCA6] mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.5} d="M20 4C20 4 14 3 9 8C4 13 4 20 4 20C4 20 11 20 16 15C21 10 20 4 20 4ZM4 20L10 14" />
          </svg>
          <span className="text-[11px] uppercase tracking-[0.25em] text-[#D4BCA6] font-bold mb-2">{eyebrow}</span>
          <h3 className="text-xl sm:text-2xl font-serif text-white font-medium text-center">{title}</h3>
        </div>
      )}

      <button
        type="button"
        onClick={onBack}
        className="absolute top-4 left-4 inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-md text-[#2C3338] text-[11px] font-bold uppercase tracking-[0.16em] px-3.5 py-2 rounded-full border border-[#E8E4DC] hover:bg-white transition-colors cursor-pointer"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
        </svg>
        {backLabel}
      </button>

      {badge && (
        <div className="absolute top-4 right-4 bg-[#2C3338]/85 backdrop-blur-md text-[#FAF7F2] text-[11px] font-bold px-4 py-2 tracking-[0.2em] uppercase rounded-full border border-white/20">
          {badge}
        </div>
      )}
    </div>
  );

  const heading = (
    <>
      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A38771]">{eyebrow}</span>
      <h1 className="mt-2 text-2xl sm:text-3xl playfair-bold text-[#2C3338] tracking-tight leading-tight">{title}</h1>
      {subtitle && <p className="mt-1.5 text-sm sm:text-base text-[#7A8691]">{subtitle}</p>}

      {chips.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2.5">
          {chips.map((c) => (
            <span
              key={c.label}
              className="flex items-center gap-2 border border-[#E8E4DC] bg-[#FAF7F2] text-[#596573] text-sm font-medium px-3.5 py-1.5 rounded-md"
            >
              {c.icon && (
                <svg className="w-4 h-4 text-[#5DBB4D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={ICONS[c.icon]} />
                </svg>
              )}
              {c.label}
            </span>
          ))}
        </div>
      )}

      {description && (
        <p className="mt-5 text-[15px] sm:text-base text-[#596573] leading-relaxed playfair-regular">{description}</p>
      )}
    </>
  );

  const action = (
    <div className="pt-6 border-t border-[#EAEFF0] flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-4">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#7A8691]">{feeLabel}</p>
        <p className="mt-0.5 text-3xl font-serif text-[#2C3338] font-bold">{feeText}</p>
      </div>
      <button
        type="button"
        onClick={onStart}
        className="w-full sm:w-auto bg-[#2C3338] hover:bg-[#1E3A34] text-white font-bold text-sm py-3.5 px-5 sm:px-8 transition-colors duration-300 flex justify-center items-center gap-3 group uppercase tracking-[0.18em] rounded-md cursor-pointer"
      >
        <span>{buttonText}</span>
        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
        </svg>
      </button>
      {sampleTo && (
        <Link
          to={sampleTo}
          className="w-full border border-[#A38771] text-[#7A5F4A] hover:bg-[#FAF7F2] hover:text-[#2C3338] text-sm font-bold py-3 px-5 rounded-md text-center transition-colors duration-300"
        >
          {sampleText}
        </Link>
      )}
    </div>
  );

  const shell = "w-full bg-white border border-[#E8E4DC] rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(40,30,20,0.08)]";

  if (split) {
    return (
      <div className={shell}>
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {cover}
          <div className="p-6 sm:p-9 flex flex-col">
            <div>{heading}</div>
            <div className="mt-8 lg:mt-auto">{action}</div>
          </div>
        </div>
        {children && <div className="border-t border-[#EAEFF0] bg-[#FAF7F2]/50 p-6 sm:p-9">{children}</div>}
      </div>
    );
  }

  return (
    <div className={shell}>
      {cover}
      <div className="p-6 sm:p-9">
        {heading}
        {children && <div className="mt-7">{children}</div>}
        <div className="mt-8">{action}</div>
      </div>
    </div>
  );
}

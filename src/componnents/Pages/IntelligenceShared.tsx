import { cldImage } from "../cloudinary";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ageTitle, intelligenceCovers, resolveIntelligenceBand } from "../../data/intelligenceBands";

/** Shared bits for the Intelligence Assessment public pages. */

export interface PublicQuiz {
  _id: string;
  slug: string;
  name: { bn: string; en?: string };
  coverImage?: string;
  price: number;
  ageGroup?: string;
}

export const IQ_BG =
  "https://res.cloudinary.com/dsrs8hryx/image/upload/f_auto,q_auto,w_1600,c_limit/v1790752896/WhatsApp_Image_2026-09-28_at_11.03.35_AM_ca5ep5.jpg";

export const Leaf = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.6} d="M20 4C20 4 14 3 9 8C4 13 4 20 4 20C4 20 11 20 16 15C21 10 20 4 20 4ZM4 20L10 14" />
  </svg>
);

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full min-h-screen bg-[#FAF7F2] overflow-hidden">
      <div
        className="absolute inset-0 z-0 opacity-15 pointer-events-none"
        style={{ backgroundImage: `url('${IQ_BG}')`, backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#FAF7F2]/95 via-[#FAF7F2]/85 to-[#FAF7F2] pointer-events-none" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-24 sm:pt-32 pb-14 sm:pb-24">{children}</div>
    </div>
  );
}

export function LoadingState() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center p-6 text-center">
      <div className="text-[#5DBB4D] animate-[spin_4s_linear_infinite]">
        <Leaf className="w-10 h-10" />
      </div>
      <p className="mt-6 text-[#A38771] font-bold tracking-[0.2em] uppercase text-xs">Loading assessments...</p>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-white border border-[#E8E4DC] p-5 sm:p-8 rounded-2xl max-w-md shadow-sm">
        <h3 className="text-lg font-serif font-bold text-[#2C3338] mb-2">Unable to load tests</h3>
        <p className="text-sm text-[#596573] mb-6">{message}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 bg-[#2C3338] text-white text-xs font-bold uppercase tracking-widest rounded-md hover:bg-[#1E3A34] transition-colors cursor-pointer"
        >
          Retry
        </button>
      </div>
    </div>
  );
}

export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7A8691] hover:text-[#2C3338] transition-colors"
    >
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
      </svg>
      {label}
    </Link>
  );
}

/** Fills its parent with the first source that loads, or a plain leaf panel if none do. */
export function CoverImage({ sources, alt, className = "" }: { sources: string[]; alt: string; className?: string }) {
  const [failed, setFailed] = useState<string[]>([]);
  const src = sources.find((s) => !failed.includes(s));
  if (!src) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#1E3A34] text-[#D4BCA6]">
        <Leaf className="w-10 h-10" />
      </div>
    );
  }
  return (
    <img
      key={src}
      src={cldImage(src, 1200)}
      alt={alt}
      loading="lazy"
      onError={() => setFailed((f) => [...f, src])}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}

/** One intelligence test: its cover image, age group, name and price. */
export function QuizRowCard({ q, index }: { q: PublicQuiz; index: number }) {
  const band = resolveIntelligenceBand(q);
  return (
    <Link
      to={`/image-quiz/${q.slug}`}
      className="group flex flex-col h-full bg-white border border-[#E8E4DC] rounded-xl overflow-hidden shadow-sm hover:shadow-[0_18px_40px_rgba(40,30,20,0.08)] hover:-translate-y-1 hover:border-[#A38771] transition-all duration-300"
    >
      <div className="aspect-video overflow-hidden bg-[#F3EEE6]">
        <CoverImage
          sources={intelligenceCovers(q)}
          alt=""
          className="group-hover:scale-[1.04] transition-transform duration-700 ease-out"
        />
      </div>
      <div className="flex-1 flex flex-col p-6">
      <div className="flex items-start justify-between gap-4">
        <span className="font-mono text-xs font-semibold text-[#A0AAB2]">{String(index + 1).padStart(2, "0")}</span>
        <span
          className={`px-3 py-1 text-[11px] font-bold tracking-widest uppercase rounded-sm border ${
            q.price > 0 ? "bg-[#FAF7F2] text-[#596573] border-[#C8D0C0]/60" : "bg-[#1E3A34] text-[#FAF7F2] border-transparent"
          }`}
        >
          {q.price > 0 ? `৳ ${q.price}` : "Free"}
        </span>
      </div>
      {band && (
        <span className="mt-4 text-xs font-bold" style={{ color: band.accent }}>
          {ageTitle(band.key)} · {band.ageLabel}
        </span>
      )}
      <h3 className="mt-2 text-lg font-serif font-bold text-[#2C3338] leading-snug line-clamp-2 group-hover:text-[#A38771] transition-colors">
        {q.name?.bn || q.name?.en}
      </h3>
      {q.name?.en && q.name?.bn && <p className="mt-1 text-sm text-[#7A8691] line-clamp-1">{q.name.en}</p>}
      <div className="mt-auto pt-6 flex items-center justify-end gap-2 text-[11px] font-bold uppercase tracking-wider text-[#A38771] group-hover:text-[#2C3338] transition-colors">
        Start Test
        <span className="w-8 h-8 rounded-full border border-[#D4BCA6]/60 bg-[#FAF7F2] flex items-center justify-center group-hover:bg-[#1E3A34] group-hover:border-[#1E3A34] group-hover:text-white transition-all duration-300">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
      </div>
    </Link>
  );
}

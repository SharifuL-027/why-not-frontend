import { cldImage } from "../cloudinary";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCustomPublicList, type CustomPublicItem } from "../api/comingSoon";

/**
 * Admin-built assessments on the Online Assessment page, under a thin divider
 * below the built-in instruments. Same card style; they open /assessment/:slug.
 */
export default function ComingSoonAssessments({ startIndex = 0 }: { startIndex?: number }) {
  const [items, setItems] = useState<CustomPublicItem[]>([]);

  useEffect(() => {
    fetchCustomPublicList()
      .then(setItems)
      .catch(() => setItems([]));
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="mt-12 sm:mt-14 pt-12 sm:pt-14 border-t border-[#C8D0C0]/60">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
        {items.map((it, i) => {
          const title = it.name.en || it.name.bn;
          const short = it.shortDescription?.en || it.shortDescription?.bn || "";
          return (
            <Link
              to={`/assessment/${it.slug}`}
              key={it._id}
              className="group flex flex-col bg-white border border-[#E8E4DC] rounded-xl overflow-hidden hover:border-[#A38771] hover:shadow-[0_20px_45px_rgba(40,30,20,0.08)] hover:-translate-y-2 transition-all duration-300 relative shadow-sm"
            >
              <div className="absolute top-3.5 right-3.5 z-20 bg-[#2C3338]/85 backdrop-blur-md text-[#FAF7F2] font-mono font-semibold text-xs px-3 py-1 rounded-full border border-white/20 shadow-md">
                {String(startIndex + i + 1).padStart(2, "0")}
              </div>

              <div className="relative w-full aspect-video overflow-hidden bg-[#181B1F] flex items-center justify-center">
                {it.coverImage ? (
                  <img
                    src={cldImage(it.coverImage, 900)}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1E3A34] via-[#243F38] to-[#122420] text-white p-6">
                    <span className="text-sm font-serif text-white/90 text-center font-medium px-4">{title}</span>
                  </div>
                )}
              </div>

              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between bg-white">
                <div>
                  <h3 className="text-xl sm:text-[22px] text-[#2C3338] font-serif font-bold mb-2 line-clamp-2 leading-snug group-hover:text-[#A38771] transition-colors">
                    {title}
                  </h3>
                  {it.name.en && it.name.bn && (
                    <p className="text-xs text-[#7A8691] font-sans line-clamp-1 mb-3">{it.name.bn}</p>
                  )}
                  {short && <p className="text-sm text-[#596573] leading-relaxed line-clamp-3">{short}</p>}
                  {(it.timeMinutes || 0) > 0 && (
                    <p className="mt-3 text-xs text-[#7A8691] flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {it.timeMinutes} min · {it.questionCount} questions
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[#F0ECE6] flex items-center justify-between">
                  <span
                    className={`px-3.5 py-1.5 text-xs font-bold tracking-widest uppercase rounded-sm border ${
                      it.price > 0
                        ? "bg-[#FAF7F2] text-[#596573] border-[#C8D0C0]/60"
                        : "bg-[#1E3A34] text-[#FAF7F2] border-transparent"
                    }`}
                  >
                    {it.price > 0 ? `৳ ${it.price}` : "Free"}
                  </span>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#A38771] group-hover:text-[#2C3338] transition-colors">
                    <span className="tracking-wider uppercase text-[11px] font-bold">Start Assessment</span>
                    <span className="w-8 h-8 rounded-full border border-[#D4BCA6]/60 bg-[#FAF7F2] flex items-center justify-center group-hover:border-[#1E3A34] group-hover:bg-[#1E3A34] group-hover:text-white transition-all duration-300">
                      <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5 duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

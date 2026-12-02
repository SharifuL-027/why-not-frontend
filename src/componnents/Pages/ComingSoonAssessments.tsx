import { useEffect, useState } from "react";
import { fetchComingSoonPublic, type ComingSoonPublicItem } from "../api/comingSoon";

/**
 * Online Assessment পেজে "Coming Soon" কার্ড।
 * এগুলোর কোনো quiz / রিপোর্ট নেই — শুধু কভার ছবি আর "Coming Soon" লেখা দেখায়।
 * লোড না হলে বা কিছু না থাকলে কিছুই রেন্ডার করে না, তাই মূল লিস্টে কোনো প্রভাব নেই।
 */
export default function ComingSoonAssessments() {
  const [items, setItems] = useState<ComingSoonPublicItem[]>([]);

  useEffect(() => {
    let alive = true;
    fetchComingSoonPublic()
      .then((d) => alive && setItems(d))
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="mt-12 sm:mt-20 pt-14 border-t border-[#C8D0C0]/50" aria-labelledby="coming-soon-heading">
      <div className="text-center lg:text-left mb-10">
        <span className="text-[#A38771] playfair-semibold text-xs tracking-widest font-bold uppercase">
          In development
        </span>
        <h2 id="coming-soon-heading" className="text-2xl sm:text-3xl text-[#2C3338] font-serif font-medium mt-2">
          Coming Soon
        </h2>
        <p className="text-[#596573] text-sm mt-2 lato-regular">
          These assessments are being prepared and will open here once they are ready.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
        {items.map((item) => {
          const title = item.name.en || item.name.bn;
          const desc = item.description?.en || item.description?.bn;
          return (
            <div
              key={item._id}
              className="flex flex-col bg-white border border-[#E8E4DC] rounded-xl overflow-hidden relative shadow-sm cursor-default"
            >
              <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#181B1F] flex items-center justify-center">
                {item.coverImage ? (
                  <img src={item.coverImage} alt={title} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1E3A34] via-[#243F38] to-[#122420] p-6">
                    <span className="text-sm font-serif text-white/90 text-center font-medium px-4">{title}</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-[#2C3338]/35" />
                <span className="absolute top-3.5 left-3.5 bg-[#FAF7F2] text-[#2C3338] text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-md">
                  Coming Soon
                </span>
              </div>

              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between bg-white">
                <div>
                  <h3 className="text-xl sm:text-[22px] text-[#2C3338] font-serif font-bold mb-2 line-clamp-2 leading-snug">
                    {title}
                  </h3>
                  {item.name.en && item.name.bn && (
                    <p className="text-xs text-[#7A8691] font-sans line-clamp-1 mb-2">{item.name.bn}</p>
                  )}
                  {desc && <p className="text-sm text-[#596573] leading-relaxed line-clamp-3">{desc}</p>}
                </div>
                <div className="mt-5 pt-4 border-t border-[#F0ECE6] flex items-center justify-between">
                  <span className="px-3.5 py-1.5 text-xs font-bold tracking-widest uppercase rounded-sm border bg-[#FAF7F2] text-[#7A8691] border-[#C8D0C0]/60">
                    Not yet available
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

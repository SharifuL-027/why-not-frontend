import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { fetchAmBatteryDetails } from "../api/amBatteryPublic";
import AssessmentDetailsCard from "../AssessmentDetailsCard";

interface BatteryDetails {
  slug: string;
  name: { bn: string; en?: string };
  description?: { bn: string; en?: string };
  coverImage?: string;
  price: number;
  version: string;
  config: { instruments: { key: string; name_en?: string; name_bn: string }[] };
}

export default function AmBatteryDetailsPublic() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [battery, setBattery] = useState<BatteryDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    fetchAmBatteryDetails(slug)
      .then(setBattery)
      .catch(() => setError("Failed to load battery details."))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleStart = () => {
    // Navigate to quiz. If payment gateway is added later, route to payment first.
    navigate(`/selection/${slug}/quiz`);
  };

  // ==========================================
  // Premium Leaf Loading State (Light Theme)
  // ==========================================
  if (loading) {
    return (
      <div className="relative w-full h-screen flex flex-col items-center justify-center bg-[#FAF7F2]">
        <div className="w-16 h-16 relative flex items-center justify-center animate-[spin_4s_linear_infinite]">
          {/* Leaf kept in original green color */}
          <svg className="w-10 h-10 text-[#5DBB4D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.5} d="M20 4C20 4 14 3 9 8C4 13 4 20 4 20C4 20 11 20 16 15C21 10 20 4 20 4ZM4 20L10 14" />
          </svg>
        </div>
        <p className="mt-6 text-[#D4BCA6] font-bold tracking-[0.2em] uppercase text-sm">
          Loading details...
        </p>
      </div>
    );
  }

  // ==========================================
  // Premium Error State (Light Theme)
  // ==========================================
  if (error || !battery) {
    return (
      <div className="relative w-full h-screen flex flex-col items-center justify-center bg-[#FAF7F2] px-4">
        <div className="bg-white border border-[#C8D0C0]/80 px-5 sm:px-8 py-8 text-center max-w-md shadow-sm">
          <svg className="w-10 h-10 mx-auto mb-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-[#596573] font-serif text-lg tracking-wide">{error || "Details not found"}</p>
        </div>
      </div>
    );
  }

  return (
    // Main Container (sidebar offset comes from MainLayout)
    <div className="relative w-full min-h-screen flex flex-col bg-[#FAF7F2] overflow-hidden">
      
      {/* SVG Definitions for Global Blue-Green Gradient (Preserved for icons) */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1A6BBA" />
            <stop offset="100%" stopColor="#5DBB4D" />
          </linearGradient>
        </defs>
      </svg>

      {/* =========================================
          BACKGROUND SETUP
          ========================================= */}
      <div 
        className="absolute inset-0 z-0 opacity-40"
        style={{
          backgroundImage: "url('/watermarked_img_4680048593054709329.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }}
      />
      {/* Light Overlay to wash out image into Morning Ivory */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent via-[#FAF7F2]/60 to-[#FAF7F2]" />

      {/* Ambient Light Glows (Soft Horizon & Blush Dawn) */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#EAEFF0]/80 rounded-full blur-[150px] pointer-events-none z-0"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#F0EBE6]/80 rounded-full blur-[150px] pointer-events-none z-0"></div>

      <div className="w-full min-h-screen pt-[124px] pb-16 px-4 sm:px-6 flex items-center justify-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-6xl"
        >
          <AssessmentDetailsCard
            layout="split"
            coverImage={battery.coverImage}
            eyebrow="Selection & Recruitment"
            title={battery.name?.en || battery.name?.bn}
            subtitle={battery.name?.en && battery.name?.bn ? battery.name.bn : undefined}
            description={battery.description?.en || battery.description?.bn}
            chips={[
              { icon: "tag", label: `Version ${battery.version}` },
              ...(battery.config?.instruments?.length
                ? [{ icon: "list" as const, label: `${battery.config.instruments.length} instruments` }]
                : []),
            ]}
            badge={battery.price === 0 ? "Free" : undefined}
            feeLabel="Assessment Fee"
            feeText={battery.price > 0 ? `৳ ${battery.price}` : "Free"}
            buttonText={battery.price > 0 ? "Purchase & Start" : "Start Assessment"}
            onStart={handleStart}
            backLabel="All Batteries"
            onBack={() => navigate("/selection")}
          >
            {battery.config?.instruments?.length > 0 && (
              <>
                <h3 className="text-xs font-bold text-[#A38771] uppercase tracking-[0.2em] mb-4">
                  What this assessment covers
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {battery.config.instruments.map((inst) => (
                    <div
                      key={inst.key}
                      className="flex items-start gap-3 bg-white border border-[#EAEFF0] px-4 py-3 rounded-md"
                    >
                      <svg className="w-4 h-4 text-[#5DBB4D] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.8} d="M20 4C20 4 14 3 9 8C4 13 4 20 4 20C4 20 11 20 16 15C21 10 20 4 20 4ZM4 20L10 14" />
                      </svg>
                      <span className="text-[#596573] text-sm font-medium leading-relaxed">
                        {inst.name_en || inst.name_bn}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </AssessmentDetailsCard>
        </motion.div>
      </div>
    </div>
  );
}
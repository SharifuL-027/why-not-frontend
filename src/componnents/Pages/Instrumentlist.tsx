import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchInstrumentList } from "../api/instruments";
import type { InstrumentListItem } from "../types/instrument";
import ComingSoonAssessments from "./ComingSoonAssessments";

export default function InstrumentList() {
  const [instruments, setInstruments] = useState<InstrumentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchInstrumentList()
      .then(setInstruments)
      .catch(() => setError("Failed to load the assessment catalogue."))
      .finally(() => setLoading(false));
  }, []);

  // ==========================================
  // Premium Leaf Loading Spinner (Light Theme + Original Green Leaf)
  // ==========================================
  if (loading) {
    return (
      <div className="relative w-full h-screen flex flex-col items-center justify-center bg-[#FAF7F2] lg:pl-[320px]">
        <div className="w-16 h-16 relative flex items-center justify-center animate-[spin_4s_linear_infinite]">
          {/* Leaf kept in original green color as requested */}
          <svg className="w-10 h-10 text-[#5DBB4D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.5} d="M20 4C20 4 14 3 9 8C4 13 4 20 4 20C4 20 11 20 16 15C21 10 20 4 20 4ZM4 20L10 14" />
          </svg>
        </div>
        <p className="mt-6 text-[#D4BCA6] font-bold tracking-[0.2em] uppercase text-sm">
          Loading assessments...
        </p>
      </div>
    );
  }

  // ==========================================
  // Premium Error State
  // ==========================================
  if (error) {
    return (
      <div className="relative w-full h-screen flex flex-col items-center justify-center bg-[#FAF7F2] lg:pl-[320px]">
        <div className="bg-white border border-[#C8D0C0] px-5 sm:px-8 py-6 flex flex-col items-center gap-4 shadow-sm">
          <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="text-[#596573] font-serif text-lg tracking-wide">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full min-h-screen flex flex-col bg-[#FAF7F2] overflow-hidden">
      
      {/* SVG Definitions for Original Blue-Green Leaf Gradient */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1A6BBA" />
            <stop offset="100%" stopColor="#5DBB4D" />
          </linearGradient>
        </defs>
      </svg>

      {/* =========================================
          BACKGROUND IMAGE & LIGHT OVERLAY
          ========================================= */}
      <div 
        className="absolute inset-0 z-0 opacity-40"
        style={{
          backgroundImage: "url('https://res.cloudinary.com/dsrs8hryx/image/upload/v1790752895/fsdgsgdfg_dwppim.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }}
      />
      
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent via-[#FAF7F2]/60 to-[#FAF7F2]/95" />

      {/* MAIN CONTENT WRAPPER */}
      <div className="relative z-10 flex-1 lg:pl-[50px] flex flex-col">
        
        <div className="w-full pt-24 sm:pt-32 pb-14 sm:pb-24 px-4 sm:px-6 md:px-8 lg:px-12 max-w-7xl mx-auto flex-1">
          
          {/* =========================================
              HEADER SECTION 
              ========================================= */}
          <div className="mb-14 text-center lg:text-left border-b border-[#C8D0C0]/50 pb-8 flex flex-col lg:flex-row justify-between items-center gap-6 bg-white/50 p-5 sm:p-8 backdrop-blur-sm border-t border-x">
            <div>
              {/* Eyebrow Text */}
              <div className="flex items-center justify-center lg:justify-start gap-3 mb-3">
                {/* Leaf kept in original gradient */}
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="url(#leafGrad)">
                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M20 4C20 4 14 3 9 8C4 13 4 20 4 20C4 20 11 20 16 15C21 10 20 4 20 4ZM4 20L10 14" />
                </svg>
                <span className="text-[#31302e] playfair-semibold text-xs tracking-widest font-bold">
                  Assessment Catalogue
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl text-[#2C3338] font-serif tracking-tight drop-shadow-sm">
                All Assessments
              </h1>
            </div>
            
            <div className="max-w-md text-center lg:text-left">
              <p className="text-[#596573] text-sm sm:text-base lato-regular leading-relaxed border-l-2 border-[#D4BCA6] pl-4">
                Select the appropriate instrument from our directory to evaluate your personality, mental state, and professional aptitude, and begin your journey.
              </p>
            </div>
          </div>

          {/* =========================================
              INDEXED GRID (3 Columns)
              ========================================= */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
            {instruments.map((inst, index) => {
              const serialNum = String(index + 1).padStart(2, '0');

              return (
                <Link
                  to={`/tests/${inst.instrumentSlug}`}
                  key={inst._id}
                  className="group flex flex-col bg-white border border-[#E8E4DC] rounded-xl overflow-hidden hover:border-[#A38771] hover:shadow-[0_20px_45px_rgba(40,30,20,0.08)] hover:-translate-y-2 transition-all duration-300 relative shadow-sm"
                >
                  {/* Index Badge */}
                  <div className="absolute top-3.5 right-3.5 z-20 bg-[#2C3338]/85 backdrop-blur-md text-[#FAF7F2] font-mono font-semibold text-xs px-3 py-1 rounded-full border border-white/20 shadow-md">
                    {serialNum}
                  </div>

                  {/* Top Image Section (Exact 4:3 Aspect Ratio for 1448x1086 Artwork) */}
                  <div className="relative w-full aspect-video overflow-hidden bg-[#181B1F] flex items-center justify-center">
                    {inst.coverImage ? (
                      <img
                        src={inst.coverImage}
                        alt={inst.instrumentName.en || inst.instrumentName.bn}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1E3A34] via-[#243F38] to-[#122420] text-white p-6 relative overflow-hidden">
                        <div className="w-16 h-16 rounded-full border border-[#D4BCA6]/40 flex items-center justify-center mb-3 bg-white/5 backdrop-blur-sm shadow-inner">
                          <svg className="w-8 h-8 text-[#D4BCA6]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                        </div>
                        <span className="text-[11px] uppercase tracking-[0.2em] text-[#D4BCA6] font-bold">Clinical Screener</span>
                        <span className="text-sm font-serif text-white/90 text-center mt-1 font-medium px-4">
                          {inst.instrumentName.en || inst.instrumentName.bn}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {/* Content Section */}
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between bg-white">
                    <div>
                      <h3 className="text-xl sm:text-[22px] text-[#2C3338] font-serif font-bold mb-2 line-clamp-2 leading-snug group-hover:text-[#A38771] transition-colors">
                        {inst.instrumentName.en || inst.instrumentName.bn}
                      </h3>
                      {inst.instrumentName.en && inst.instrumentName.bn && (
                        <p className="text-xs text-[#7A8691] font-sans line-clamp-1 mb-4">
                          {inst.instrumentName.bn}
                        </p>
                      )}
                    </div>
                    
                    {/* Price and Action Footer */}
                    <div className="mt-5 pt-4 border-t border-[#F0ECE6] flex items-center justify-between">
                      {/* Price Tag */}
                      <span 
                        className={`px-3.5 py-1.5 text-xs font-bold tracking-widest uppercase rounded-sm border ${
                          inst.price > 0 
                            ? 'bg-[#FAF7F2] text-[#596573] border-[#C8D0C0]/60' 
                            : 'bg-[#1E3A34] text-[#FAF7F2] border-transparent' 
                        }`}
                      >
                        {inst.price > 0 ? `৳ ${inst.price}` : "Free"}
                      </span>
                      
                      {/* Interactive Button */}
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

          {/* Admin-built assessments, under a thin divider below the built-in ones */}
          <ComingSoonAssessments startIndex={instruments.length} />

          {/* =========================================
              EXPLORE OTHER ASSESSMENT CATEGORIES (CTA)
              ========================================= */}
          <div className="mt-12 sm:mt-20 pt-14 border-t border-[#C8D0C0]/50">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-[#A38771] playfair-semibold text-xs tracking-widest font-bold uppercase">
                Explore More Solutions
              </span>
              <h2 className="text-2xl sm:text-3xl text-[#2C3338] font-serif font-medium mt-2">
                Specialized Assessment Tracks
              </h2>
              <p className="text-[#596573] text-sm mt-2 lato-regular">
                Discover our specialized organizational batteries and cognitive visual intelligence evaluations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {/* Card 1: Selection & Recruitment */}
              <Link
                to="/selection"
                className="group relative bg-white border border-[#E8E4DC] hover:border-[#A38771] p-5 sm:p-8 rounded-xl shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-linear-to-bl from-[#D4BCA6]/20 to-transparent rounded-bl-full pointer-events-none" />
                <div>
                  <div className="w-12 h-12 rounded-lg bg-[#FAF7F2] border border-[#E8E4DC] flex items-center justify-center text-[#1A6BBA] mb-5 group-hover:scale-105 transition-transform">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#A38771] block mb-1">
                    Organizational & HR Batteries
                  </span>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2C3338] mb-3 group-hover:text-[#A38771] transition-colors">
                    Selection & Recruitment
                  </h3>
                  <p className="text-sm text-[#596573] leading-relaxed mb-6">
                    Multi trait personality and competency assessments tailored for corporate hiring, promotion, and leadership evaluation across all managerial tiers.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm font-semibold text-[#2C3338] group-hover:text-[#A38771] transition-colors pt-4 border-t border-[#F0ECE6]">
                  <span>Explore Recruitment Batteries</span>
                  <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
              </Link>

              {/* Card 2: Intelligence Assessment */}
              <Link
                to="/image-quiz"
                className="group relative bg-white border border-[#E8E4DC] hover:border-[#A38771] p-5 sm:p-8 rounded-xl shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-linear-to-bl from-[#5DBB4D]/15 to-transparent rounded-bl-full pointer-events-none" />
                <div>
                  <div className="w-12 h-12 rounded-lg bg-[#FAF7F2] border border-[#E8E4DC] flex items-center justify-center text-[#5DBB4D] mb-5 group-hover:scale-105 transition-transform">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#A38771] block mb-1">
                    Visual Cognitive Matrix
                  </span>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2C3338] mb-3 group-hover:text-[#A38771] transition-colors">
                    Intelligence Assessment
                  </h3>
                  <p className="text-sm text-[#596573] leading-relaxed mb-6">
                    Culture fair visual pattern recognition and non verbal logical reasoning instruments calibrated across distinct age bands from childhood to adult stages.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm font-semibold text-[#2C3338] group-hover:text-[#A38771] transition-colors pt-4 border-t border-[#F0ECE6]">
                  <span>Explore Intelligence Tests</span>
                  <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
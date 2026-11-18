import type { GraphType, LocalizedText, ReportLanguage } from "./types";

interface CoverGraphProps {
  graphType: GraphType;
  centerText: LocalizedText;
  segments: LocalizedText[];
  colors: string[];
  language: ReportLanguage;
}

const point = (cx: number, cy: number, radius: number, angle: number) => [
  cx + radius * Math.cos(angle),
  cy + radius * Math.sin(angle),
];

function Donut({ segments, colors, center }: { segments: string[]; colors: string[]; center: string }) {
  const radius = 76;
  const circumference = 2 * Math.PI * radius;
  const length = circumference / segments.length;
  return (
    <svg viewBox="0 0 220 220" className="h-64 w-64" role="img" aria-label={center}>
      <circle cx="110" cy="110" r={radius} fill="none" stroke="#E7E5E4" strokeWidth="30" />
      {segments.map((label, index) => (
        <circle key={label} cx="110" cy="110" r={radius} fill="none" stroke={colors[index % colors.length]} strokeWidth="30"
          strokeDasharray={`${length - 2} ${circumference - length + 2}`} strokeDashoffset={-index * length}
          transform="rotate(-90 110 110)" aria-label={label} />
      ))}
      <circle cx="110" cy="110" r="52" fill="#fbfaf8" />
      <text x="110" y="115" textAnchor="middle" className="fill-stone-800 text-[12px] font-bold">{center}</text>
    </svg>
  );
}

export default function CoverGraph({ graphType, centerText, segments, colors, language }: CoverGraphProps) {
  const labels = segments.map((segment) => segment[language]);
  const center = centerText[language];
  if (graphType === "venn") {
    return (
      <svg viewBox="0 0 240 180" className="h-64 w-72" role="img" aria-label={labels.join(", ")}>
        <circle cx="92" cy="82" r="55" fill={colors[0]} fillOpacity=".58" />
        <circle cx="148" cy="82" r="55" fill={colors[1]} fillOpacity=".58" />
        <circle cx="120" cy="116" r="55" fill={colors[2]} fillOpacity=".58" />
        <circle cx="120" cy="94" r="4" fill="white" />
        {labels.map((label, index) => <text key={label} x={index === 0 ? 68 : index === 1 ? 172 : 120} y={index === 2 ? 153 : 70} textAnchor="middle" className="fill-white text-[10px] font-bold">{label}</text>)}
      </svg>
    );
  }
  if (graphType === "hexagon") {
    const points = labels.map((_, index) => point(110, 110, 78, -Math.PI / 2 + index * Math.PI / 3).join(",")).join(" ");
    return (
      <svg viewBox="0 0 220 220" className="h-64 w-64" role="img" aria-label={labels.join(", ")}>
        <polygon points={points} fill="none" stroke="#D6D3D1" strokeWidth="26" strokeLinejoin="round" />
        <polygon points={points} fill="none" stroke={colors[0]} strokeWidth="2" />
        {labels.map((label, index) => {
          const [x, y] = point(110, 110, 98, -Math.PI / 2 + index * Math.PI / 3);
          return <text key={label} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="fill-stone-700 text-[7px] font-bold">{label}</text>;
        })}
        <circle cx="110" cy="110" r="35" fill="#fbfaf8" />
        <text x="110" y="115" textAnchor="middle" className="fill-stone-800 text-[12px] font-bold">{center}</text>
      </svg>
    );
  }
  return <Donut segments={labels} colors={colors} center={center} />;
}

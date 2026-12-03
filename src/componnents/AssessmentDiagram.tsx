import React from "react";

export interface AssessmentDiagramProps {
  type: "hexagon" | "donut-4" | "donut-6" | "donut-7" | "venn" | "matrix-3x3";
  labels: string[];
  centerText?: string;
  className?: string;
  language?: "en" | "bn";
}

const DIAGRAM_COLORS = [
  "#5479B2", // Steel Blue
  "#5D7E95", // Slate Blue
  "#668B8C", // Muted Teal
  "#6C987C", // Sage Teal
  "#73A168", // Muted Green
  "#7DB05B", // Olive Green
  "#5479B2", // 7th fallback
];

function polarToCartesian(cx: number, cy: number, radius: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

function describeArc(x: number, y: number, radius: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return ["M", start.x, start.y, "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y].join(" ");
}

export const AssessmentDiagram: React.FC<AssessmentDiagramProps> = ({
  type,
  labels,
  centerText = "",
  className = "w-64 h-64 sm:w-72 sm:h-72 print:w-56 print:h-56",
  language = "en",
}) => {
  // ── matrix-3x3 ────────────────────────────────────────────────────────────
  if (type === "matrix-3x3") {
    const BLUE = "#5479B2";
    const GREEN = "#6E9F58";
    const BRONZE = "#A68966";

    const cells = [
      // Row 0
      { shapes: [{ kind: "circle", color: BLUE }] },
      { shapes: [{ kind: "circle", color: GREEN }, { kind: "circle", color: GREEN }] },
      { shapes: [{ kind: "circle", color: BLUE }, { kind: "circle", color: BLUE }, { kind: "circle", color: BLUE }] },
      // Row 1
      { shapes: [{ kind: "square", color: GREEN }] },
      { shapes: [{ kind: "square", color: BLUE }, { kind: "square", color: BLUE }] },
      { shapes: [{ kind: "square", color: GREEN }, { kind: "square", color: GREEN }, { kind: "square", color: GREEN }] },
      // Row 2
      { shapes: [{ kind: "triangle", color: BLUE }] },
      { shapes: [{ kind: "triangle", color: GREEN }, { kind: "triangle", color: GREEN }] },
      { shapes: [{ kind: "question" }] },
    ];

    const pillLeft =
      language === "bn"
        ? "ছবিভিত্তিক যুক্তি · ২০টি প্রশ্ন"
        : "Picture reasoning · 20 questions";
    const pillRight =
      language === "bn"
        ? "শব্দ ও সংখ্যাভিত্তিক যুক্তি · ১৮টি প্রশ্ন"
        : "Word and number reasoning · 18 questions";

    return (
      <div className="flex flex-col items-center gap-4">
        <div className="grid grid-cols-3 gap-2.5">
          {cells.map((cell, idx) => (
            <div
              key={idx}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-white border border-[#D5CFC4] shadow-sm flex items-center justify-center"
            >
              <svg viewBox="0 0 60 60" className="w-14 h-14 sm:w-16 sm:h-16">
                {cell.shapes.map((s, si) => {
                  const count = cell.shapes.length;
                  const xs = count === 1 ? [30] : count === 2 ? [18, 42] : [12, 30, 48];
                  const x = xs[si];
                  const y = 30;
                  if (s.kind === "circle") {
                    return <circle key={si} cx={x} cy={y} r={9} fill={s.color} />;
                  } else if (s.kind === "square") {
                    return (
                      <rect key={si} x={x - 9} y={y - 9} width={18} height={18} fill="none"
                        stroke={s.color} strokeWidth={2.5} rx={2} />
                    );
                  } else if (s.kind === "triangle") {
                    const pts = `${x},${y - 10} ${x - 9},${y + 7} ${x + 9},${y + 7}`;
                    return <polygon key={si} points={pts} fill={s.color} />;
                  } else {
                    // question mark cell
                    return (
                      <g key={si}>
                        <rect x={6} y={6} width={48} height={48} fill="none"
                          stroke={BRONZE} strokeWidth={2.5} strokeDasharray="6 3" rx={4} />
                        <text x={30} y={36} textAnchor="middle"
                          fill={BRONZE} fontSize={22} fontWeight="bold" fontFamily="serif">
                          ?
                        </text>
                      </g>
                    );
                  }
                })}
              </svg>
            </div>
          ))}
        </div>

        {/* Pill Badges */}
        <div className="flex flex-wrap gap-2 justify-center">
          <span className="px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold text-[#1B365D] leading-snug"
            style={{ backgroundColor: "#9BB1D4" }}>
            {pillLeft}
          </span>
          <span className="px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold text-[#1B365D] leading-snug"
            style={{ backgroundColor: "#B7CFA4" }}>
            {pillRight}
          </span>
        </div>
      </div>
    );
  }
  // ── end matrix-3x3 ────────────────────────────────────────────────────────
  if (type === "venn") {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 280 230" className="w-full h-full" role="img" aria-label="Responsibility & Reliability 3-Circle Venn">
          {/* Top-Left Circle (Personal) - #6B8CB8 Muted Steel Blue */}
          <circle
            cx="108"
            cy="96"
            r="64"
            fill="#6B8CB8"
            fillOpacity="0.55"
            stroke="#55759E"
            strokeWidth="1.5"
            style={{ mixBlendMode: "multiply" }}
          />
          {/* Top-Right Circle (Moral) - #7CA099 Muted Sage Teal */}
          <circle
            cx="172"
            cy="96"
            r="64"
            fill="#7CA099"
            fillOpacity="0.55"
            stroke="#62867F"
            strokeWidth="1.5"
            style={{ mixBlendMode: "multiply" }}
          />
          {/* Bottom Circle (Social) - #88B071 Muted Olive Green */}
          <circle
            cx="140"
            cy="142"
            r="64"
            fill="#88B071"
            fillOpacity="0.55"
            stroke="#71975A"
            strokeWidth="1.5"
            style={{ mixBlendMode: "multiply" }}
          />
          {/* Center Intersection Focal Point - r="7" white circle with #A68966 border */}
          <circle
            cx="140"
            cy="114"
            r="7"
            fill="#FFFFFF"
            stroke="#A68966"
            strokeWidth="1.5"
          />

          {/* Labels */}
          <text
            x="84"
            y="85"
            textAnchor="middle"
            className="fill-white text-[12px] font-bold tracking-wide drop-shadow-sm font-sans"
          >
            {labels[0] || "Personal"}
          </text>
          <text
            x="196"
            y="85"
            textAnchor="middle"
            className="fill-white text-[12px] font-bold tracking-wide drop-shadow-sm font-sans"
          >
            {labels[1] || "Moral"}
          </text>
          <text
            x="140"
            y="178"
            textAnchor="middle"
            className="fill-white text-[12px] font-bold tracking-wide drop-shadow-sm font-sans"
          >
            {labels[2] || "Social"}
          </text>
        </svg>
      </div>
    );
  }

  if (type === "hexagon") {
    // 6-segment RIASEC hexagon
    const cx = 140;
    const cy = 140;
    const rOuter = 88;
    const rLabel = 114;

    const vertices = Array.from({ length: 6 }).map((_, i) => {
      const angle = i * 60 - 30;
      return polarToCartesian(cx, cy, rOuter, angle);
    });

    const polygonPoints = vertices.map((p) => `${p.x},${p.y}`).join(" ");

    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <svg viewBox="-50 0 380 280" className="w-full h-full overflow-visible" role="img" aria-label="RIASEC Vocational Personality Hexagon">
          {/* Outer Base Hexagon Outline */}
          <polygon points={polygonPoints} fill="#F9F6F0" stroke="#CFC5B8" strokeWidth="16" strokeLinejoin="round" />
          <polygon points={polygonPoints} fill="none" stroke="#A68966" strokeWidth="1.5" strokeLinejoin="round" />

          {/* 6 Colored Corner Accents */}
          {vertices.map((v, i) => (
            <circle key={i} cx={v.x} cy={v.y} r="8" fill={DIAGRAM_COLORS[i % DIAGRAM_COLORS.length]} stroke="#FFFFFF" strokeWidth="2" />
          ))}

          {/* Labels around corners */}
          {labels.map((label, i) => {
            const angle = i * 60 - 30;
            const pos = polarToCartesian(cx, cy, rLabel, angle);
            let anchor: "middle" | "start" | "end" = "middle";
            if (pos.x > cx + 10) anchor = "start";
            else if (pos.x < cx - 10) anchor = "end";

            return (
              <text
                key={label}
                x={pos.x}
                y={pos.y + 3}
                textAnchor={anchor}
                className="fill-[#1B365D] text-[10px] sm:text-[11px] font-bold tracking-tight font-sans"
              >
                {label}
              </text>
            );
          })}

          {/* Center White Hub */}
          <circle cx={cx} cy={cy} r="38" fill="#FFFFFF" stroke="#A68966" strokeWidth="2" />
          <text x={cx} y={cy + 4} textAnchor="middle" className="fill-[#1B365D] text-[13px] font-black tracking-widest font-serif">
            {centerText}
          </text>
        </svg>
      </div>
    );
  }

  // Donut rings (donut-4, donut-6, donut-7)
  const count = type === "donut-4" ? 4 : type === "donut-6" ? 6 : 7;
  const radius = 80;
  const cx = 140;
  const cy = 140;
  const strokeWidth = 26;
  const gapDegrees = 3;
  const segmentSpan = 360 / count;

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 280 280" className="w-full h-full" role="img" aria-label={`${centerText} Donut Diagram`}>
        {/* Background Track */}
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#EAE3D5" strokeWidth={strokeWidth} />

        {/* Segmented Arcs */}
        {Array.from({ length: count }).map((_, i) => {
          const startAngle = i * segmentSpan + gapDegrees / 2;
          const endAngle = (i + 1) * segmentSpan - gapDegrees / 2;
          const arcPath = describeArc(cx, cy, radius, startAngle, endAngle);
          const color = DIAGRAM_COLORS[i % DIAGRAM_COLORS.length];

          return (
            <path
              key={i}
              d={arcPath}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          );
        })}

        {/* Center White Hub */}
        <circle cx={cx} cy={cy} r={radius - strokeWidth / 2 - 8} fill="#FFFFFF" stroke="#A68966" strokeWidth="1.5" />
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          className="fill-[#1B365D] text-[13px] sm:text-[14px] font-black tracking-widest font-serif"
        >
          {centerText}
        </text>

        {/* Segment Indicators or Legend Dots (subtle) */}
        {labels.map((_, i) => {
          const midAngle = i * segmentSpan + segmentSpan / 2;
          const dotPos = polarToCartesian(cx, cy, radius + strokeWidth / 2 + 10, midAngle);
          return (
            <circle
              key={i}
              cx={dotPos.x}
              cy={dotPos.y}
              r="3.5"
              fill={DIAGRAM_COLORS[i % DIAGRAM_COLORS.length]}
              stroke="#FFFFFF"
              strokeWidth="1"
            />
          );
        })}
      </svg>
    </div>
  );
};

export default AssessmentDiagram;

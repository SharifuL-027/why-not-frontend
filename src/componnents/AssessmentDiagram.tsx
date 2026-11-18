import React from "react";

export interface AssessmentDiagramProps {
  type: "hexagon" | "donut-4" | "donut-6" | "donut-7" | "venn";
  labels: string[];
  centerText?: string;
  className?: string;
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
  className = "w-64 h-64 sm:w-72 sm:h-72",
}) => {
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
        <svg viewBox="0 0 280 280" className="w-full h-full" role="img" aria-label="RIASEC Vocational Personality Hexagon">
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

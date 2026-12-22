import { useState } from "react";
import { AGE_GROUP_OPTIONS, ageGroupLabel } from "../../../data/intelligenceBands";

const CUSTOM = "__custom__";
const MIN_AGE = 3;
const MAX_AGE = 80;
const ages = (from: number) => Array.from({ length: MAX_AGE - from + 1 }, (_, i) => from + i);

/**
 * Age range dropdown: the common ranges, plus "Custom range" which opens
 * two more dropdowns (from / to) so any range can be set. onChange fires only
 * once a complete range is chosen.
 */
export default function AgeGroupSelect({
  value,
  onChange,
  disabled,
  emptyLabel,
  compact = false,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  emptyLabel: string;
  compact?: boolean;
}) {
  const [custom, setCustom] = useState(false);
  const [from, setFrom] = useState("");
  const isPreset = AGE_GROUP_OPTIONS.includes(value);

  const cls = `bg-[#F9F6F0] border border-[#EFECE5] text-[#222222] outline-none focus:border-[#A38771] transition-colors rounded-sm cursor-pointer ${
    compact ? "text-xs px-2.5 py-1.5" : "w-full px-4 py-3"
  }`;

  return (
    <div className={compact ? "flex flex-col gap-1.5" : "space-y-3"}>
      <select
        aria-label="Age group"
        value={custom ? CUSTOM : value}
        disabled={disabled}
        onChange={(e) => {
          if (e.target.value === CUSTOM) {
            setFrom("");
            setCustom(true);
            return;
          }
          setCustom(false);
          onChange(e.target.value);
        }}
        className={cls}
      >
        <option value="">{emptyLabel}</option>
        {value && !isPreset && <option value={value}>{ageGroupLabel(value)}</option>}
        {AGE_GROUP_OPTIONS.map((key) => (
          <option key={key} value={key}>{ageGroupLabel(key)}</option>
        ))}
        <option value={CUSTOM}>অন্য বয়সসীমা (Custom range)…</option>
      </select>

      {custom && (
        <div className="flex items-center gap-2">
          <select aria-label="From age" value={from} disabled={disabled} onChange={(e) => setFrom(e.target.value)} className={cls}>
            <option value="">From</option>
            {ages(MIN_AGE).map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          <span className="text-[#4A4A4A]">–</span>
          <select
            aria-label="To age"
            value=""
            disabled={disabled || !from}
            onChange={(e) => {
              if (!e.target.value) return;
              setCustom(false);
              onChange(e.target.value === "+" ? `${from}+` : `${from}-${e.target.value}`);
            }}
            className={cls}
          >
            <option value="">To</option>
            <option value="+">and above (+)</option>
            {from && ages(Number(from) + 1).map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
      )}
    </div>
  );
}

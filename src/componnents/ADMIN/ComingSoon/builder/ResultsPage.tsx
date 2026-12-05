import { useEffect, useMemo, useState } from "react";
import { updateCustomResults, type Bilingual, type CustomAssessment, type LevelColour, type ResultBand } from "../../../api/comingSoon";
import { checkLevels, fmt, nameOf, round2, scoreTargets, type ScoreTarget } from "./scaleMath";
import { BiInput, COLOUR_STYLES, ErrorBox, OkBox, SaveBar, card, dangerBtn, hint, input, label, linkBtn, sectionTitle } from "./ui";

/** Page 4 · Results: levels for the total score and for each subscale, with the range check. */

type Level = ResultBand & { _k: string };
let seq = 0;
const k_ = () => `L${++seq}`;
const bi = (b?: Bilingual): Bilingual => ({ bn: b?.bn || "", en: b?.en || "" });
const toLevel = (b: ResultBand): Level => ({
  ...b,
  _k: b.id || k_(),
  label: bi(b.label),
  description: bi(b.description),
  suggestions: bi(b.suggestions),
});

function levelsFrom(d: CustomAssessment): Record<string, Level[]> {
  const out: Record<string, Level[]> = { total: (d.totalBands || []).map(toLevel) };
  for (const c of d.categories) out[c.id!] = (c.bands || []).map(toLevel);
  return out;
}

const COLOURS: LevelColour[] = ["green", "yellow", "red"];

export default function ResultsPage({
  doc,
  active,
  onSaved,
  onDirty,
  goNext,
}: {
  doc: CustomAssessment;
  active: boolean;
  onSaved: (d: CustomAssessment) => void;
  onDirty: (dirty: boolean) => void;
  goNext: () => void;
}) {
  const [levels, setLevels] = useState<Record<string, Level[]>>(() => levelsFrom(doc));
  const [open, setOpen] = useState<string | null>(null); // _k of the level being edited
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [serverProblems, setServerProblems] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const fresh = levelsFrom(doc);
    // Keep this page's edits; add cards for new subscales.
    setLevels((prev) => (dirty ? { ...fresh, ...Object.fromEntries(Object.entries(prev).filter(([key]) => key in fresh)) } : fresh));
  }, [doc]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => onDirty(dirty), [dirty]); // eslint-disable-line react-hooks/exhaustive-deps

  const targets = useMemo(
    () => scoreTargets(doc.scalePoints, doc.hasSubscales, doc.categories, doc.scoring, `Total score · ${nameOf(doc.name, "Total")}`),
    [doc]
  );

  const edit = (key: string, next: Level[]) => {
    setLevels((p) => ({ ...p, [key]: next }));
    setDirty(true);
    setSaved(false);
    setServerProblems((p) => ({ ...p, [key]: [] }));
  };

  const addLevel = (t: ScoreTarget) => {
    const list = [...(levels[t.key] || [])].sort((a, b) => Number(a.min) - Number(b.min));
    const last = list[list.length - 1];
    const from = last ? round2(Number(last.max) + t.step) : t.min;
    const lv: Level = {
      _k: k_(),
      min: Math.min(from, t.max),
      max: t.max,
      label: bi(),
      description: bi(),
      suggestions: bi(),
      colour: COLOURS[Math.min(list.length, 2)],
    };
    edit(t.key, [...(levels[t.key] || []), lv]);
    setOpen(lv._k);
  };

  /** Copies only the From and To numbers to subscales with the same possible range; every other box stays as it was (empty for new levels). */
  const copyRanges = (src: ScoreTarget) => {
    const others = targets.filter((t) => t.key !== "total" && t.key !== src.key);
    const same = others.filter((t) => t.min === src.min && t.max === src.max && t.step === src.step);
    const differ = others.filter((t) => !same.includes(t));
    if (!same.length) {
      return alert(
        `No other subscale has the same possible range (${fmt(src.min)} to ${fmt(src.max)}), so nothing was copied.` +
          (differ.length ? `\n\n${differ.map((t) => `• ${t.title}: ${fmt(t.min)} to ${fmt(t.max)}`).join("\n")}` : "")
      );
    }
    const msg =
      `Copy the From and To numbers of "${src.title}" to:\n${same.map((t) => `• ${t.title}`).join("\n")}` +
      (differ.length ? `\n\nNot copied (different possible range):\n${differ.map((t) => `• ${t.title}: ${fmt(t.min)} to ${fmt(t.max)}`).join("\n")}` : "") +
      "\n\nOnly the From and To numbers are copied. Level names, colours, interpretation and suggestions are not; each subscale keeps its own (new levels start empty).";
    if (!confirm(msg)) return;
    const srcLevels = [...(levels[src.key] || [])].sort((a, b) => Number(a.min) - Number(b.min));
    const next = { ...levels };
    for (const t of same) {
      const old = [...(levels[t.key] || [])].sort((a, b) => Number(a.min) - Number(b.min));
      next[t.key] = srcLevels.map((s, i) => {
        const o = old[i];
        return {
          _k: o?._k || k_(),
          id: o?.id,
          min: s.min,
          max: s.max,
          colour: o?.colour,
          label: o?.label || bi(),
          description: o?.description || bi(),
          suggestions: o?.suggestions || bi(),
        };
      });
    }
    setLevels(next);
    setDirty(true);
    setSaved(false);
  };

  const save = async () => {
    setError("");
    setServerProblems({});
    const strip = (list: Level[] = []) => list.map(({ _k, ...b }) => ({ ...b, min: Number(b.min), max: Number(b.max) }));
    setSaving(true);
    try {
      const updated = await updateCustomResults(doc.slug, {
        totalBands: strip(levels.total),
        subscaleBands: Object.fromEntries(doc.categories.map((c) => [c.id!, strip(levels[c.id!])])),
      });
      setDirty(false);
      setSaved(true);
      setOpen(null);
      setLevels(levelsFrom(updated));
      onSaved(updated);
      goNext();
    } catch (err: any) {
      const rc = err.data?.rangeCheck;
      if (rc?.cards) setServerProblems(Object.fromEntries(rc.cards.map((c: any) => [c.key, c.problems])));
      setError(err.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const noQuestions = targets.length === 0 || targets.every((t) => t.questionCount === 0);

  return (
    <>
      <h2 className={`${sectionTitle} mb-4`}>4 · Results</h2>
      <div className="space-y-5">
        <ErrorBox message={error} />
        {noQuestions && <p className={hint}>Add questions on page 2 and choose the scoring on page 3 first.</p>}

        {targets.map((t) => {
          const list = levels[t.key] || [];
          const sorted = [...list].sort((a, b) => Number(a.min) - Number(b.min));
          const problems = list.length ? checkLevels(t, list) : [];
          const fromServer = serverProblems[t.key] || [];
          const shownProblems = problems.length ? problems : fromServer;
          const canCopy = t.key !== "total" && targets.filter((x) => x.key !== "total").length > 1 && list.length > 0;
          return (
            <section key={t.key} className={`${card} space-y-3 ${shownProblems.length ? "ring-1 ring-red-300" : ""}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <h3 className="font-serif font-bold text-xl text-[#222222]">{t.title}</h3>
                <span className="text-sm text-[#4A4A4A]">
                  Possible score: <b>{fmt(t.min)}</b> to <b>{fmt(t.max)}</b>
                  {t.step < 1 && <span className="text-xs text-[#7A7A7A]"> (2 decimals)</span>}
                </span>
              </div>

              {sorted.map((lv) =>
                open === lv._k ? (
                  <LevelEditor
                    key={lv._k}
                    level={lv}
                    step={t.step}
                    onChange={(patch) => edit(t.key, list.map((x) => (x._k === lv._k ? { ...x, ...patch } : x)))}
                    onRemove={() => {
                      if (confirm(`Remove the level "${nameOf(lv.label, "untitled")}"?`)) edit(t.key, list.filter((x) => x._k !== lv._k));
                    }}
                    onDone={() => setOpen(null)}
                  />
                ) : (
                  <button
                    key={lv._k}
                    type="button"
                    onClick={() => setOpen(lv._k)}
                    className="w-full flex items-center gap-3 border border-[#EFECE5] hover:border-[#A38771] rounded-sm px-4 py-3 text-left cursor-pointer bg-white"
                  >
                    <span className={`w-3 h-3 rounded-full shrink-0 ${lv.colour ? COLOUR_STYLES[lv.colour].dot : "bg-[#D9D2C5]"}`} aria-label={lv.colour || "no colour"} />
                    <span className="flex-1 text-sm font-bold text-[#222222] truncate">
                      {[lv.label.bn, lv.label.en].filter(Boolean).join(" · ") || <span className="text-[#A09A90] font-normal">Untitled level</span>}
                    </span>
                    <span className="w-24 text-sm text-[#4A4A4A]">From {lv.min}</span>
                    <span className="w-20 text-sm text-[#4A4A4A]">To {lv.max}</span>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#A38771]">Edit</span>
                  </button>
                )
              )}

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button type="button" onClick={() => addLevel(t)} disabled={t.questionCount === 0} className={linkBtn}>
                  + Add level
                </button>
                {canCopy && (
                  <button type="button" onClick={() => copyRanges(t)} className={`${linkBtn} border border-dashed border-[#D4BCA6] px-2 py-1.5 rounded-sm`}>
                    Copy From and To to other subscales
                  </button>
                )}
              </div>

              {list.length === 0 ? (
                <p className={hint}>
                  Add the levels for this score. At least 2 are needed; 3 (Low, Moderate, High) or 4 are usual.
                  {t.step < 1 && " Write the limits with 2 decimals, e.g. 1.00 to 2.49 and 2.50 to 3.49, so every score falls in one level."}
                </p>
              ) : shownProblems.length ? (
                <div role="alert" className="bg-red-500/10 text-red-700 border border-red-500/30 rounded-sm px-4 py-3 text-sm space-y-1">
                  {shownProblems.map((p) => (
                    <p key={p}>✕ Cannot save: {p}</p>
                  ))}
                </div>
              ) : (
                <OkBox>
                  Range check passed: levels cover {fmt(t.min)} to {fmt(t.max)} with no gap or overlap
                </OkBox>
              )}
            </section>
          );
        })}
      </div>

      {active && <SaveBar label="Save results" onSave={save} saving={saving} dirty={dirty} saved={saved} error={error} next="Save & publish" onNext={goNext} disabled={noQuestions} />}
    </>
  );
}

function LevelEditor({
  level,
  step,
  onChange,
  onRemove,
  onDone,
}: {
  level: Level;
  step: number;
  onChange: (patch: Partial<Level>) => void;
  onRemove: () => void;
  onDone: () => void;
}) {
  const num = (v: string) => (v === "" ? ("" as any) : Number(v));
  return (
    <div className="border border-[#D9D2C5] rounded-sm p-4 sm:p-5 bg-[#FFFDF9] space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="w-28">
          <span className={label}>From</span>
          <input type="number" step={step} value={level.min} onChange={(e) => onChange({ min: num(e.target.value) })} className={input} />
        </div>
        <div className="w-28">
          <span className={label}>To</span>
          <input type="number" step={step} value={level.max} onChange={(e) => onChange({ max: num(e.target.value) })} className={input} />
        </div>
        <div>
          <span className={label}>Colour</span>
          <div className="flex gap-2" role="radiogroup" aria-label="Colour in the report chart">
            {COLOURS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={level.colour === c}
                onClick={() => onChange({ colour: c })}
                className={`px-3 py-2 text-xs font-bold rounded-sm cursor-pointer ${level.colour === c ? COLOUR_STYLES[c].on : COLOUR_STYLES[c].off}`}
              >
                {COLOUR_STYLES[c].name}
              </button>
            ))}
          </div>
        </div>
      </div>
      <BiInput title="Level name" value={level.label} onChange={(v) => onChange({ label: v })} placeholder={{ bn: "যেমন নিম্ন", en: "e.g. Low" }} note="Shown next to the score in the report." />
      <BiInput
        title="Interpretation"
        value={level.description}
        onChange={(v) => onChange({ description: v })}
        textarea
        rows={4}
        placeholder={{ bn: "এই স্কোর উত্তরদাতার জন্য কী বোঝায়, সহজ ভাষায়", en: "What this score means for the respondent, in plain words" }}
      />
      <BiInput
        title="Suggestions"
        value={level.suggestions}
        onChange={(v) => onChange({ suggestions: v })}
        textarea
        rows={4}
        placeholder={{ bn: "উত্তরদাতা এখন কী করতে পারেন, প্রয়োজনে WNY কাউন্সেলিং", en: "What the respondent can do now; WNY counselling if needed" }}
      />
      <div className="flex items-center justify-between pt-2">
        <button type="button" onClick={onRemove} className={dangerBtn}>Remove level</button>
        <button type="button" onClick={onDone} className={linkBtn}>Done</button>
      </div>
    </div>
  );
}

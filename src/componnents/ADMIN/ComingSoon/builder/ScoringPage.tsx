import { useEffect, useMemo, useState } from "react";
import { updateCustomScoring, type CustomAssessment, type ScoringSettings } from "../../../api/comingSoon";
import { fmt, nameOf, possibleRange, round2 } from "./scaleMath";
import { ErrorBox, SaveBar, Segmented, card, hint, sectionTitle } from "./ui";

/** Page 3 · Scoring: four choices, no formulas to write. */

const ruleCard = `${card} space-y-4`;

function Rule({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className={ruleCard}>
      <div className="flex items-baseline gap-3">
        <span className="text-[11px] font-bold uppercase tracking-widest text-[#A38771]">Rule {n}</span>
        <h3 className="font-serif font-bold text-xl text-[#222222]">{title}</h3>
      </div>
      {children}
    </section>
  );
}

export default function ScoringPage({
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
  const fromDoc = () => ({
    scoring: { ...doc.scoring },
    include: Object.fromEntries(doc.categories.map((c) => [c.id!, c.includeInTotal !== false])) as Record<string, boolean>,
  });
  const [s, setS] = useState<ScoringSettings>(() => fromDoc().scoring);
  const [include, setInclude] = useState<Record<string, boolean>>(() => fromDoc().include);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // New subscales from page 2 start ticked; the rest keep this page's state while it has edits.
    const d = fromDoc();
    if (!dirty) {
      setS(d.scoring);
      setInclude(d.include);
    } else {
      setInclude((prev) => ({ ...d.include, ...Object.fromEntries(Object.entries(prev).filter(([id]) => id in d.include)) }));
    }
  }, [doc]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => onDirty(dirty), [dirty]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (patch: Partial<ScoringSettings>) => {
    setS((p) => ({ ...p, ...patch }));
    setDirty(true);
    setSaved(false);
  };

  const k = doc.scalePoints;
  const cats = doc.categories;
  const hasSub = doc.hasSubscales;
  const showTotal = hasSub ? s.showTotal : true;
  const totalCats = hasSub ? cats.filter((c) => include[c.id!] !== false) : cats;
  const totalN = totalCats.reduce((n, c) => n + c.questions.length, 0);
  const scaleName = nameOf(doc.name, "Total");

  const rows = [
    ...(hasSub
      ? cats.map((c) => ({ name: nameOf(c.name), n: c.questions.length, ...possibleRange(c.questions.length, k, s.subscaleMethod, s.display), bold: false }))
      : []),
    ...(showTotal ? [{ name: `Total: ${scaleName}`, n: totalN, ...possibleRange(totalN, k, s.totalMethod, s.display), bold: true }] : []),
  ];

  // A worked example on the first box, with a fixed set of answers.
  const example = useMemo(() => {
    const c = cats[0];
    if (!c || !c.questions.length) return null;
    const pattern = k === 5 ? [4, 5, 3, 2, 4, 1, 5, 3] : [3, 4, 2, 1, 3, 4, 2, 1];
    const qs = [...c.questions].sort((a, b) => a.number - b.number);
    const items = qs.map((q, i) => {
      const a = pattern[i % pattern.length];
      return { n: q.number, a, score: q.reverse ? k + 1 - a : a, reverse: !!q.reverse };
    });
    const sum = items.reduce((t, x) => t + x.score, 0);
    const n = items.length;
    const raw = s.subscaleMethod === "sum" ? sum : sum / n;
    const r = possibleRange(n, k, s.subscaleMethod, "raw");
    const pct = r.max > r.min ? ((raw - r.min) / (r.max - r.min)) * 100 : 0;
    return { name: hasSub ? nameOf(c.name) : "All questions", items, sum, n, raw: round2(raw), pct: round2(pct), r };
  }, [cats, k, s.subscaleMethod, hasSub]);

  const save = async () => {
    setError("");
    if (hasSub && showTotal && !cats.some((c) => include[c.id!] !== false)) {
      return setError("Tick at least one subscale for the total score, or set Show a total score to No.");
    }
    setSaving(true);
    try {
      const updated = await updateCustomScoring(doc.slug, { ...s, showTotal, includeInTotal: include });
      setDirty(false);
      setSaved(true);
      onSaved(updated);
      goNext();
    } catch (err: any) {
      setError(err.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <h2 className={`${sectionTitle} mb-4`}>3 · Scoring</h2>
      <div className="space-y-5">
        <ErrorBox message={error} />

        <Rule n={1} title="Reverse questions (automatic)">
          <p className={hint}>Every question in a Reverse questions part is turned round before scores are added. Nothing to enter here.</p>
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F9F6F0] text-[11px] uppercase tracking-widest text-[#4A4A4A]">
              <tr>
                <th className="px-4 py-3">Buttons</th>
                <th className="px-4 py-3">Reverse score</th>
                <th className="px-4 py-3">Answer → score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {[5, 4].map((b) => (
                <tr key={b} className={b === k ? "font-bold text-[#222222]" : "text-[#7A7A7A]"}>
                  <td className="px-4 py-3">{b}{b === k ? " (this scale)" : ""}</td>
                  <td className="px-4 py-3">{b + 1} − answer</td>
                  <td className="px-4 py-3">{Array.from({ length: b }, (_, i) => `${i + 1}→${b - i}`).join(" · ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Rule>

        <Rule n={2} title="Subscale score">
          <Segmented ariaLabel="Subscale score method" value={s.subscaleMethod} onChange={(v) => set({ subscaleMethod: v })} options={[{ value: "sum", label: "Sum" }, { value: "average", label: "Average" }]} />
          <p className={hint}>
            Applies to every subscale of this scale. Sum adds the question scores after reverse questions are turned round. Average divides that sum by the
            subscale's own number of questions, so subscales of different lengths sit on the same 1 to {k} range and compare easily.
          </p>
          {!hasSub && <p className={hint}>This scale has no subscales, so only the total score below is used.</p>}
        </Rule>

        <Rule n={3} title="Total score">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            {hasSub && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[#222222]">Show a total score</span>
                <Segmented ariaLabel="Show a total score" value={s.showTotal} onChange={(v) => set({ showTotal: v })} options={[{ value: true, label: "Yes" }, { value: false, label: "No" }]} />
              </div>
            )}
            {showTotal && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[#222222]">Method</span>
                <Segmented ariaLabel="Total score method" value={s.totalMethod} onChange={(v) => set({ totalMethod: v })} options={[{ value: "sum", label: "Sum" }, { value: "average", label: "Average" }]} />
              </div>
            )}
          </div>
          {hasSub && showTotal && (
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-widest text-[#4A4A4A] mb-2">Subscales included in the total</span>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {cats.map((c) => (
                  <label key={c.id} className="flex items-center gap-2 text-sm text-[#222222] cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-[#222222]"
                      checked={include[c.id!] !== false}
                      onChange={(e) => {
                        setInclude((p) => ({ ...p, [c.id!]: e.target.checked }));
                        setDirty(true);
                        setSaved(false);
                      }}
                    />
                    {nameOf(c.name)}
                  </label>
                ))}
              </div>
            </div>
          )}
          <p className={hint}>
            {hasSub
              ? "All subscales are ticked by default. An unticked subscale is left out of the total but still reported on its own. "
              : "A scale with no subscales always has a total. "}
            Sum: the total is the sum of every question in the ticked subscales. Average: that sum divided by the number of those questions (not an average of the
            subscale averages).
          </p>
        </Rule>

        <Rule n={4} title="How scores are shown">
          <Segmented ariaLabel="How scores are shown" value={s.display} onChange={(v) => set({ display: v })} options={[{ value: "raw", label: "Raw score" }, { value: "percentage", label: "Percentage (0 to 100)" }]} />
          <p className={hint}>Percentage = (score − lowest possible) ÷ (highest possible − lowest possible) × 100. Averages and percentages are shown to 2 decimals.</p>
        </Rule>

        <section className={`${card} space-y-4`}>
          <h3 className="font-serif font-bold text-xl text-[#222222]">
            Possible scores <span className="text-sm font-sans font-normal text-[#7A7A7A]">worked out by the panel</span>
          </h3>
          {rows.length === 0 || rows.every((r) => r.n === 0) ? (
            <p className={hint}>Add questions on page 2 first.</p>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F9F6F0] text-[11px] uppercase tracking-widest text-[#4A4A4A]">
                <tr>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Questions</th>
                  <th className="px-4 py-3">Lowest</th>
                  <th className="px-4 py-3">Highest</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE5]">
                {rows.map((r) => (
                  <tr key={r.name} className={r.bold ? "font-bold text-[#222222]" : "text-[#4A4A4A]"}>
                    <td className="px-4 py-3">{r.name}</td>
                    <td className="px-4 py-3">{r.n}</td>
                    <td className="px-4 py-3">{fmt(r.min)}</td>
                    <td className="px-4 py-3">{fmt(r.max)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {example && (
            <div className="bg-[#F9F6F0] rounded-sm px-4 py-3">
              <span className="block text-[11px] font-bold uppercase tracking-widest text-[#4A4A4A] mb-1">Check a set of answers</span>
              <p className="text-sm text-[#4A4A4A] leading-relaxed">
                {example.name}: answers{" "}
                {example.items.map((x, i) => (
                  <span key={x.n}>
                    {i > 0 && ", "}
                    {x.a} on Q{x.n}
                    {x.reverse && ` (reverse, scored ${k + 1} − ${x.a} = ${x.score})`}
                  </span>
                ))}
                . Sum = {example.items.map((x) => x.score).join(" + ")} = <b>{example.sum}</b>
                {s.subscaleMethod === "average" && (
                  <>
                    ; average = {example.sum} ÷ {example.n} = <b>{fmt(example.raw)}</b>
                  </>
                )}{" "}
                of a possible {fmt(example.r.min)} to {fmt(example.r.max)}
                {s.display === "percentage" && (
                  <>
                    ; percentage = ({fmt(example.raw)} − {fmt(example.r.min)}) ÷ ({fmt(example.r.max)} − {fmt(example.r.min)}) × 100 = <b>{fmt(example.pct)}</b>
                  </>
                )}
                .
              </p>
            </div>
          )}
        </section>
      </div>

      {active && <SaveBar label="Save scoring" onSave={save} saving={saving} dirty={dirty} saved={saved} error={error} next="Results" onNext={goNext} />}
    </>
  );
}

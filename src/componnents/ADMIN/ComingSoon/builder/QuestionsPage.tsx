import { useEffect, useMemo, useState } from "react";
import { updateCustomQuestions, type Bilingual, type CustomAssessment, type CustomCategory, type CustomQuestion } from "../../../api/comingSoon";
import { confirmLanguages, nameOf, oneLanguageOnly, possibleRange } from "./scaleMath";
import { BiInput, ErrorBox, SaveBar, Segmented, WarnBox, card, dangerBtn, hint, input, label, linkBtn, sectionTitle } from "./ui";

/** Page 2 · Subscales & questions. */

type Q = CustomQuestion & { key: string };
type Box = Omit<CustomCategory, "questions"> & { key: string; questions: Q[]; open: boolean };

let keySeq = 0;
const nextKey = () => `k${++keySeq}`;

function boxesFrom(d: CustomAssessment): Box[] {
  return (d.categories || []).map((c, i) => ({
    ...c,
    name: { bn: c.name?.bn || "", en: c.name?.en || "" },
    description: { bn: c.description?.bn || "", en: c.description?.en || "" },
    key: c.id || nextKey(),
    open: i === 0,
    questions: c.questions.map((q) => ({ ...q, key: q.id || nextKey() })),
  }));
}

const emptyBox = (open = true): Box => ({
  key: nextKey(),
  name: { bn: "", en: "" },
  description: { bn: "", en: "" },
  questions: [],
  bands: [],
  open,
});

/** "2, 4, 6" — question numbers in order. */
const nums = (qs: CustomQuestion[]) => qs.map((q) => Number(q.number)).sort((a, b) => a - b).join(", ");

const ALL_NAME: Bilingual = { bn: "সব প্রশ্ন", en: "All questions" };

export default function QuestionsPage({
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
  const [hasSubscales, setHasSubscales] = useState(doc.hasSubscales);
  const [boxes, setBoxes] = useState<Box[]>(() => (doc.categories.length ? boxesFrom(doc) : [emptyBox()]));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const k = doc.scalePoints;

  useEffect(() => {
    if (dirty) return;
    setHasSubscales(doc.hasSubscales);
    setBoxes(doc.categories.length ? boxesFrom(doc) : [emptyBox()]);
  }, [doc]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => onDirty(dirty), [dirty]); // eslint-disable-line react-hooks/exhaustive-deps

  const edit = (next: Box[]) => {
    setBoxes(next);
    setDirty(true);
    setSaved(false);
  };
  const editBox = (i: number, patch: Partial<Box>) => edit(boxes.map((b, j) => (j === i ? { ...b, ...patch } : b)));

  const all = useMemo(() => boxes.flatMap((b) => b.questions), [boxes]);
  const maxNumber = all.reduce((m, q) => Math.max(m, Number(q.number) || 0), 0);
  const dupNumbers = useMemo(() => {
    const seen = new Map<number, number>();
    all.forEach((q) => seen.set(Number(q.number), (seen.get(Number(q.number)) || 0) + 1));
    return new Set([...seen].filter(([, n]) => n > 1).map(([v]) => v));
  }, [all]);
  const reverseCount = all.filter((q) => q.reverse).length;

  const switchSubscales = (yes: boolean) => {
    if (yes === hasSubscales) return;
    if (!yes) {
      if (boxes.length > 1 && !confirm("Put every question in one box, All questions? Subscale names, descriptions and levels are removed when you save.")) return;
      const merged: Box = { ...emptyBox(), name: ALL_NAME, questions: boxes.flatMap((b) => b.questions) };
      edit([merged]);
    } else {
      // The All questions box becomes the first subscale, waiting for a name.
      edit(boxes.map((b, i) => ({ ...b, name: { bn: "", en: "" }, open: i === 0, ...(b.id === "all" ? { id: undefined } : {}) })));
    }
    setHasSubscales(yes);
  };

  const addQuestion = (bi: number, reverse: boolean) => {
    const q: Q = { key: nextKey(), number: maxNumber + 1, text_bn: "", text_en: "", reverse };
    editBox(bi, { questions: [...boxes[bi].questions, q] });
  };

  const setQ = (bi: number, key: string, patch: Partial<Q>) =>
    editBox(bi, { questions: boxes[bi].questions.map((q) => (q.key === key ? { ...q, ...patch } : q)) });

  const removeQ = (bi: number, key: string) => editBox(bi, { questions: boxes[bi].questions.filter((q) => q.key !== key) });

  /** Moves a question up or down within its part (normal or reverse) by swapping it with its neighbour, numbers included. */
  const moveQ = (bi: number, key: string, dir: -1 | 1) => {
    const qs = boxes[bi].questions;
    const q = qs.find((x) => x.key === key)!;
    const part = qs.filter((x) => !!x.reverse === !!q.reverse);
    const at = part.findIndex((x) => x.key === key);
    const other = part[at + dir];
    if (!other) return;
    const next = qs.map((x) => (x.key === q.key ? { ...other, number: q.number } : x.key === other.key ? { ...q, number: other.number } : x));
    editBox(bi, { questions: next });
  };

  const moveBox = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= boxes.length) return;
    const next = [...boxes];
    [next[i], next[j]] = [next[j], next[i]];
    edit(next);
  };

  /** Numbers every question 1, 2, 3 … in the order shown on this page. */
  const renumber = () => {
    if (!confirm("Number every question 1, 2, 3 … in the order shown on this page (box by box, normal then reverse)?")) return;
    let n = 0;
    edit(
      boxes.map((b) => {
        const order = [...b.questions.filter((q) => !q.reverse), ...b.questions.filter((q) => q.reverse)];
        const num = new Map(order.map((q) => [q.key, ++n]));
        return { ...b, questions: b.questions.map((q) => ({ ...q, number: num.get(q.key)! })) };
      })
    );
  };

  const save = async () => {
    setError("");
    for (const [i, b] of boxes.entries()) {
      const where = hasSubscales ? `Subscale ${i + 1}` : "All questions";
      if (hasSubscales && !b.name.bn.trim() && !b.name.en?.trim()) return setError(`${where}: write the subscale name.`);
      if (!b.questions.length) return setError(`${nameOf(b.name, where)}: add at least 1 question. Every box needs one before saving.`);
      const blank = b.questions.find((q) => !q.text_bn.trim() && !q.text_en?.trim());
      if (blank) return setError(`${nameOf(b.name, where)}: question ${blank.number} has no text.`);
      const badNo = b.questions.find((q) => !Number.isInteger(Number(q.number)) || Number(q.number) < 1);
      if (badNo) return setError(`${nameOf(b.name, where)}: every question needs a number of 1 or more.`);
    }
    if (dupNumbers.size) return setError(`Two questions have the same number: ${[...dupNumbers].join(", ")}. Give each question its own number.`);

    const nums = all.map((q) => Number(q.number)).sort((a, b) => a - b);
    const gaps: number[] = [];
    for (let n = 1; n <= nums[nums.length - 1]; n++) if (!nums.includes(n)) gaps.push(n);
    if (gaps.length && !confirm(`No question has number ${gaps.slice(0, 10).join(", ")}${gaps.length > 10 ? " …" : ""}. Respondents will still see the questions in number order. Save anyway?`)) return;

    const missing = oneLanguageOnly(
      boxes.flatMap((b, i) => [
        ...(hasSubscales
          ? ([
              [`Subscale ${i + 1} name`, b.name],
              [`Subscale ${i + 1} description`, b.description],
            ] as [string, Bilingual][])
          : []),
        ...b.questions.map((q) => [`Question ${q.number}`, { bn: q.text_bn, en: q.text_en }] as [string, Bilingual]),
      ])
    );
    if (!confirmLanguages(missing)) return;

    setSaving(true);
    try {
      const updated = await updateCustomQuestions(doc.slug, {
        hasSubscales,
        categories: boxes.map((b) => ({
          id: b.id,
          name: hasSubscales ? b.name : ALL_NAME,
          description: hasSubscales ? b.description : { bn: "" },
          bands: [],
          questions: b.questions.map(({ key: _k, ...q }) => ({ ...q, number: Number(q.number) })),
        })),
      });
      setDirty(false);
      setSaved(true);
      setHasSubscales(updated.hasSubscales);
      setBoxes(boxesFrom(updated));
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
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <h2 className={sectionTitle}>2 · Subscales & questions</h2>
        <span className="text-xs text-[#4A4A4A]">
          {hasSubscales ? `${boxes.length} subscale${boxes.length === 1 ? "" : "s"} · ` : "No subscales · "}
          {all.length} questions · {reverseCount} reverse
        </span>
      </div>

      <div className="space-y-5">
        <ErrorBox message={error} />

        <div className={card}>
          <span className={label}>Does this scale have subscales?</span>
          <div className="mt-2">
            <Segmented ariaLabel="Does this scale have subscales?" value={hasSubscales} onChange={switchSubscales} options={[{ value: true, label: "Yes" }, { value: false, label: "No" }]} />
          </div>
          <p className={`${hint} mt-3`}>
            No: the page shows one box named All questions, with the same Normal and Reverse parts. Yes: press + Add subscale for each box.
          </p>
        </div>

        {boxes.map((b, i) => {
          const normal = b.questions.filter((q) => !q.reverse);
          const reverse = b.questions.filter((q) => q.reverse);
          const range = possibleRange(b.questions.length, k, "sum", "raw");
          const title = hasSubscales ? nameOf(b.name, "Untitled subscale") : "All questions";
          return (
            <section key={b.key} className={card}>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs font-mono text-[#A09A90]">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-serif font-bold text-xl text-[#222222]">{title}</h3>
                <span className="text-xs text-[#7A7A7A]">
                  {b.open ? (
                    <>
                      {b.questions.length} questions · {normal.length} normal · {reverse.length} reverse
                    </>
                  ) : (
                    <>
                      {normal.length ? `Questions ${nums(normal)} normal` : "No normal questions"}
                      {reverse.length > 0 && ` · ${nums(reverse)} reverse`}
                    </>
                  )}
                  {b.questions.length > 0 && ` · possible ${range.min} to ${range.max}`}
                </span>
                <div className="ml-auto flex items-center gap-3">
                  {hasSubscales && boxes.length > 1 && (
                    <>
                      <button type="button" disabled={i === 0} onClick={() => moveBox(i, -1)} className={linkBtn} aria-label="Move subscale up">↑</button>
                      <button type="button" disabled={i === boxes.length - 1} onClick={() => moveBox(i, 1)} className={linkBtn} aria-label="Move subscale down">↓</button>
                    </>
                  )}
                  <button type="button" onClick={() => setBoxes(boxes.map((x, j) => (j === i ? { ...x, open: !x.open } : x)))} className={linkBtn}>
                    {b.open ? "Collapse" : "Expand"}
                  </button>
                </div>
              </div>

              {b.open && (
                <div className="mt-6 space-y-6">
                  {hasSubscales && (
                    <>
                      <BiInput title="Subscale name" value={b.name} onChange={(name) => editBox(i, { name })} placeholder={{ bn: "উপস্কেলের নাম", en: "Subscale name" }} />
                      <BiInput
                        title="Subscale description (printed above this result in the report)"
                        value={b.description}
                        onChange={(description) => editBox(i, { description })}
                        textarea
                        rows={2}
                        placeholder={{ bn: "উপস্কেলটি কী মাপে, এক বা দুই বাক্যে", en: "What the subscale measures, in one or two sentences" }}
                      />
                    </>
                  )}

                  <QuestionPart
                    title="Normal questions"
                    tag="Score = answer"
                    tagClass="bg-[#EEF3EC] text-[#2F5A2A]"
                    questions={normal}
                    dup={dupNumbers}
                    onChange={(key, patch) => setQ(i, key, patch)}
                    onRemove={(key) => removeQ(i, key)}
                    onMove={(key, dir) => moveQ(i, key, dir)}
                    onAdd={() => addQuestion(i, false)}
                    addLabel="+ Add normal question"
                  />

                  <div className="border border-dashed border-[#D4A21C]/60 bg-[#FFFBF2] rounded-sm p-4 sm:p-5">
                    <QuestionPart
                      title="Reverse questions"
                      tag={`Score = ${k + 1} − answer`}
                      tagClass="bg-[#FBF3DC] text-[#8A6A12]"
                      questions={reverse}
                      dup={dupNumbers}
                      onChange={(key, patch) => setQ(i, key, patch)}
                      onRemove={(key) => removeQ(i, key)}
                      onMove={(key, dir) => moveQ(i, key, dir)}
                      onAdd={() => addQuestion(i, true)}
                      addLabel="+ Add reverse question"
                      emptyText="No reverse questions in this box. Leave it empty if the scale has none."
                    />
                  </div>

                  {b.questions.length > 0 && b.questions.length < 3 && (
                    <WarnBox>
                      Only {b.questions.length} question{b.questions.length === 1 ? "" : "s"} here. At least 3 per subscale is advised, since subscales with fewer are usually weak
                      and unstable (Costello &amp; Osborne, 2005); 4 to 6 is common (Hinkin, 1998). You can still save.
                    </WarnBox>
                  )}

                  {hasSubscales && (
                    <div className="pt-4 border-t border-[#EFECE5] text-right">
                      <button
                        type="button"
                        onClick={() => {
                          if (boxes.length === 1) return alert("A scale with subscales needs at least one. Choose No above to have one box, All questions.");
                          if (confirm(`Delete the subscale "${title}" with its ${b.questions.length} questions and its levels?`)) edit(boxes.filter((_, j) => j !== i));
                        }}
                        className={dangerBtn}
                      >
                        Delete subscale
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}

        {hasSubscales && (
          <button
            type="button"
            onClick={() => edit([...boxes.map((b) => ({ ...b, open: false })), emptyBox()])}
            className="w-full border border-dashed border-[#D9D2C5] hover:border-[#A38771] bg-white/50 text-[#A38771] text-xs font-bold uppercase tracking-widest py-5 rounded-sm cursor-pointer"
          >
            + Add subscale
          </button>
        )}

        <div className={card}>
          <span className={label}>Question order</span>
          <p className={hint}>
            Respondents see all questions in one list, sorted by question number, whatever box they are in. New questions get the next number; change the numbers
            to mix subscales. Two questions with the same number are refused on saving.
          </p>
          <button type="button" onClick={renumber} className={`${linkBtn} mt-3`}>
            Number 1, 2, 3 … in the order shown
          </button>
        </div>
      </div>

      {active && (
        <SaveBar label="Save subscales & questions" onSave={save} saving={saving} dirty={dirty} saved={saved} error={error} next="Scoring" onNext={goNext} />
      )}
    </>
  );
}

function QuestionPart({
  title,
  tag,
  tagClass,
  questions,
  dup,
  onChange,
  onRemove,
  onMove,
  onAdd,
  addLabel,
  emptyText,
}: {
  title: string;
  tag: string;
  tagClass: string;
  questions: Q[];
  dup: Set<number>;
  onChange: (key: string, patch: Partial<Q>) => void;
  onRemove: (key: string) => void;
  onMove: (key: string, dir: -1 | 1) => void;
  onAdd: () => void;
  addLabel: string;
  emptyText?: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-2">
        <span className={`${label} mb-0`}>{title}</span>
        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-sm ${tagClass}`}>{tag}</span>
      </div>
      {questions.length > 0 ? (
        <>
          <span className="block text-[11px] text-[#7A7A7A] mb-1.5">No.</span>
          <ol className="space-y-2.5">
            {questions.map((q, i) => {
              const isDup = dup.has(Number(q.number));
              return (
                <li key={q.key} className="flex gap-2 items-start">
                  <input
                    type="number"
                    min={1}
                    value={q.number}
                    onChange={(e) => onChange(q.key, { number: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                    aria-label="Question number"
                    title={isDup ? "Another question has this number" : "Question number"}
                    className={`w-16 shrink-0 border px-2 py-2.5 rounded-sm text-sm text-center font-bold outline-none focus:border-[#A38771] ${
                      isDup ? "border-red-500 bg-red-50 text-red-700" : "bg-[#F9F6F0] border-[#EFECE5] text-[#222222]"
                    }`}
                  />
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <textarea rows={2} lang="bn" value={q.text_bn} onChange={(e) => onChange(q.key, { text_bn: e.target.value })} placeholder="প্রশ্ন (বাংলা)" className={`${input} resize-y`} />
                    <textarea rows={2} value={q.text_en || ""} onChange={(e) => onChange(q.key, { text_en: e.target.value })} placeholder="Question (English)" className={`${input} resize-y`} />
                  </div>
                  <div className="flex flex-col items-center gap-1 pt-1 w-5 shrink-0">
                    <button type="button" disabled={i === 0} onClick={() => onMove(q.key, -1)} className={linkBtn} aria-label="Move question up">↑</button>
                    <button type="button" disabled={i === questions.length - 1} onClick={() => onMove(q.key, 1)} className={linkBtn} aria-label="Move question down">↓</button>
                    <button
                      type="button"
                      onClick={() => (q.text_bn.trim() || q.text_en?.trim() ? confirm(`Delete question ${q.number}?`) && onRemove(q.key) : onRemove(q.key))}
                      className={dangerBtn}
                      aria-label="Delete question"
                    >
                      ✕
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      ) : (
        emptyText && <p className="text-xs text-[#7A7A7A]">{emptyText}</p>
      )}
      <button type="button" onClick={onAdd} className={`${linkBtn} mt-3`}>
        {addLabel}
      </button>
    </div>
  );
}

import type { Bilingual, CustomCategory, ResultBand, ScoreDisplay, ScoreMethod, ScoringSettings } from "../../../api/comingSoon";

/**
 * The panel's own arithmetic, so every page can show possible scores and the
 * range check while the admin types. The server repeats the same checks on save
 * (why-not-you-backend/src/utils/scoring/customScoring.ts); keep the two in step.
 */

export const round2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;
export const fmt = (v: number) => String(round2(v));

/** Lowest and highest possible score for n questions with k buttons. */
export function possibleRange(n: number, k: number, method: ScoreMethod, display: ScoreDisplay) {
  if (n <= 0) return { min: 0, max: 0 };
  if (display === "percentage") return { min: 0, max: 100 };
  return method === "sum" ? { min: n, max: n * k } : { min: 1, max: k };
}

/** Smallest step between two possible scores: 1 for raw sums, 0.01 otherwise. */
export const scoreStep = (method: ScoreMethod, display: ScoreDisplay) => (display === "raw" && method === "sum" ? 1 : 0.01);

export interface ScoreTarget {
  key: string; // "total" or the subscale id
  title: string;
  questionCount: number;
  method: ScoreMethod;
  min: number;
  max: number;
  step: number;
}

export const nameOf = (b?: Bilingual, fallback = "") => b?.en || b?.bn || fallback;

/** The cards on the Results page: the total (if shown) and each subscale (if any). */
export function scoreTargets(
  k: number,
  hasSubscales: boolean,
  categories: CustomCategory[],
  scoring: ScoringSettings,
  totalTitle: string
): ScoreTarget[] {
  const out: ScoreTarget[] = [];
  const showTotal = hasSubscales ? scoring.showTotal : true;
  if (showTotal) {
    const cats = hasSubscales ? categories.filter((c) => c.includeInTotal !== false) : categories;
    const n = cats.reduce((t, c) => t + c.questions.length, 0);
    out.push({
      key: "total",
      title: totalTitle,
      questionCount: n,
      method: scoring.totalMethod,
      ...possibleRange(n, k, scoring.totalMethod, scoring.display),
      step: scoreStep(scoring.totalMethod, scoring.display),
    });
  }
  if (hasSubscales) {
    categories.forEach((c, i) => {
      const n = c.questions.length;
      out.push({
        key: c.id || `new-${i}`,
        title: nameOf(c.name, `Subscale ${i + 1}`),
        questionCount: n,
        method: scoring.subscaleMethod,
        ...possibleRange(n, k, scoring.subscaleMethod, scoring.display),
        step: scoreStep(scoring.subscaleMethod, scoring.display),
      });
    });
  }
  return out;
}

const filled = (b?: Bilingual) => !!(b?.bn?.trim() && b?.en?.trim());
const levelName = (b: ResultBand, i: number) => nameOf(b.label, `Level ${i + 1}`);

/** Range check for one card (same rules as the server). Empty = passed. */
export function checkLevels(t: Pick<ScoreTarget, "min" | "max" | "step">, levels: ResultBand[]): string[] {
  const out: string[] = [];
  const bands = [...levels].sort((a, b) => Number(a.min) - Number(b.min));
  if (bands.length < 2) out.push("Add at least 2 levels.");

  bands.forEach((b, i) => {
    const name = levelName(b, i);
    if (!Number.isFinite(Number(b.min)) || !Number.isFinite(Number(b.max)) || String(b.min) === "" || String(b.max) === "") {
      out.push(`${name}: From and To must be numbers.`);
    } else if (Number(b.min) > Number(b.max)) out.push(`${name}: From (${fmt(b.min)}) is above To (${fmt(b.max)}).`);
    const empty: string[] = [];
    if (!filled(b.label)) empty.push("level name");
    if (!filled(b.description)) empty.push("interpretation");
    if (!filled(b.suggestions)) empty.push("suggestions");
    if (empty.length) out.push(`${name}: fill in both languages of the ${empty.join(", ")}.`);
  });

  if (!bands.length) return out;
  const eps = t.step / 1000;
  for (let i = 1; i < bands.length; i++) {
    const a = bands[i - 1];
    const b = bands[i];
    if (Number(b.min) <= Number(a.max) + eps) {
      out.push(`${levelName(a, i - 1)} (${fmt(a.min)}–${fmt(a.max)}) and ${levelName(b, i)} (${fmt(b.min)}–${fmt(b.max)}) overlap.`);
    } else if (Number(b.min) - Number(a.max) > t.step + eps) {
      const from = Number(a.max) + t.step;
      const to = Number(b.min) - t.step;
      out.push(
        Math.abs(to - from) < eps
          ? `No level covers a score of ${fmt(from)}. Change ${levelName(b, i)} to start at ${fmt(from)}.`
          : `No level covers scores ${fmt(from)} to ${fmt(to)}.`
      );
    }
  }
  if (Number(bands[0].min) > t.min + eps) out.push(`Levels start at ${fmt(bands[0].min)}, but the lowest possible score is ${fmt(t.min)}.`);
  const top = bands[bands.length - 1];
  if (Number(top.max) < t.max - eps) out.push(`Levels end at ${fmt(top.max)}, but the highest possible score is ${fmt(t.max)}.`);
  return out;
}

/** Fields where one language is filled and the other is empty. */
export function oneLanguageOnly(fields: [string, Bilingual | undefined][]): string[] {
  return fields
    .filter(([, b]) => {
      const bn = !!b?.bn?.trim();
      const en = !!b?.en?.trim();
      return bn !== en;
    })
    .map(([name, b]) => `${name} (${b?.bn?.trim() ? "English" : "বাংলা"} is empty)`);
}

/** Asks before saving when some boxes have only one language. true = go on. */
export function confirmLanguages(missing: string[]): boolean {
  if (!missing.length) return true;
  const list = missing.slice(0, 12).map((m) => `• ${m}`).join("\n");
  const more = missing.length > 12 ? `\n…and ${missing.length - 12} more` : "";
  return window.confirm(
    `These boxes are filled in one language only. Respondents who choose the other language will see the filled one instead.\n\n${list}${more}\n\nSave anyway?`
  );
}

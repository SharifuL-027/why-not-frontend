import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { duplicateCustom, setCustomStatus, type CustomAssessment, type CustomStatus } from "../../../api/comingSoon";
import { nameOf } from "./scaleMath";
import { BASE, ErrorBox, SaveBar, card, hint, primaryBtn, secondaryBtn } from "./ui";

/** Page 5 · Save & publish: summary, free test run, draft / publish, and what can be done after publishing. */

const REPORT_PARTS = [
  { title: "Cover", text: "WNY monogram, image, name, date, report no.", art: "cover" },
  { title: "Introduction", text: "Full description", art: "lines" },
  { title: "Total result", text: "Score, level, interpretation, suggestions", art: "lines", needsTotal: true },
  { title: "Subscale chart", text: "One bar per subscale, level colour", art: "bars", needsSub: true },
  { title: "Subscale results", text: "Description, score, level, texts", art: "lines", needsSub: true },
  { title: "Closing", text: "Note, counselling link, not a diagnosis", art: "lines" },
] as const;

export default function PublishPage({
  doc,
  anyDirty,
  onSaved,
  goTo,
}: {
  doc: CustomAssessment;
  anyDirty: boolean;
  onSaved: (d: CustomAssessment) => void;
  goTo: (page: number) => void;
}) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const cats = doc.categories;
  const qs = cats.flatMap((c) => c.questions);
  const reverse = qs.filter((q) => q.reverse).length;
  const s = doc.scoring;
  const rangeOk = doc.rangeCheck?.ok;
  const tested = !!doc.testRunAt;
  const totalCard = doc.rangeCheck?.cards.find((c) => c.key === "total");
  const subLevels = doc.hasSubscales ? cats.map((c) => c.bands?.length || 0) : [];

  const scoringText = [
    doc.hasSubscales ? `Subscales: ${s.subscaleMethod === "sum" ? "Sum" : "Average"}` : null,
    s.showTotal || !doc.hasSubscales
      ? `total shown (${s.totalMethod === "sum" ? "Sum" : "Average"}${
          doc.hasSubscales ? ` of ${cats.filter((c) => c.includeInTotal !== false).map((c) => nameOf(c.name)).join(", ")}` : ""
        })`
      : "no total",
    s.display === "raw" ? "raw scores" : "percentages",
  ]
    .filter(Boolean)
    .join(" · ");

  const levelText = [
    totalCard ? `${doc.totalBands.length} for the total` : null,
    subLevels.length ? (new Set(subLevels).size === 1 ? `${subLevels[0]} for each subscale` : `${subLevels.join(", ")} for the subscales`) : null,
  ]
    .filter(Boolean)
    .join(", ");

  const rows: [string, React.ReactNode][] = [
    ["Scale name", [doc.name.bn, doc.name.en].filter(Boolean).join(" · ")],
    ["Answer buttons", `${doc.scalePoints} (1 to ${doc.scalePoints})`],
    ["Subscales", doc.hasSubscales ? `${cats.length}: ${cats.map((c) => `${nameOf(c.name)} (${c.questions.length})`).join(", ")}` : "None (one box, All questions)"],
    ["Questions", `${qs.length}, of which ${reverse} reverse`],
    ["Scoring", scoringText],
    ["Result levels", levelText || "None yet"],
    [
      "Range check",
      rangeOk ? (
        <span className="text-emerald-700 font-bold">Passed</span>
      ) : (
        <span className="text-red-600 font-bold">
          Not passed{" "}
          <button type="button" onClick={() => goTo(4)} className="underline font-normal cursor-pointer">
            open Results
          </button>
        </span>
      ),
    ],
    ["Test run", tested ? `Done (${new Date(doc.testRunAt!).toLocaleString("en-GB")})` : "Not done yet"],
    ["Status", `${doc.status[0].toUpperCase()}${doc.status.slice(1)} · version ${doc.version}`],
  ];

  const blockers = doc.problems || [];
  const canPublish = blockers.length === 0 && !anyDirty;
  const reason = anyDirty
    ? "Save the pages with unsaved changes first."
    : !rangeOk && !tested
    ? "Publish unlocks after the range check passes and one test run is done."
    : blockers.join(" ");

  const setStatus = async (status: CustomStatus) => {
    setError("");
    setBusy(status);
    try {
      onSaved(await setCustomStatus(doc.slug, status));
    } catch (err: any) {
      setError(err.message || "Could not change the status.");
    } finally {
      setBusy(null);
    }
  };

  const runTest = () => {
    if (anyDirty && !confirm("Some pages have unsaved changes. The test run uses the saved version. Continue?")) return;
    window.open(`/assessment/${doc.slug}?test=1`, "_blank", "noopener");
  };

  const duplicate = async () => {
    const slug = prompt("Slug for the copy (a-z, 0-9 and -):", `${doc.slug}-copy`);
    if (!slug) return;
    setError("");
    setBusy("duplicate");
    try {
      const copy = await duplicateCustom(doc.slug, slug.trim().toLowerCase());
      navigate(`${BASE}/${copy.slug}`);
    } catch (err: any) {
      setError(err.message || "Could not duplicate.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="text-sm font-bold uppercase tracking-widest text-[#222222]">5 · Save & publish</h2>
      <ErrorBox message={error} />

      <section className={`${card} space-y-5`}>
        <h3 className="font-serif font-bold text-xl text-[#222222]">Summary before publishing</h3>
        <table className="w-full text-sm">
          <tbody className="divide-y divide-[#EFECE5]">
            {rows.map(([k, v]) => (
              <tr key={k}>
                <th className="py-3 pr-6 text-left font-bold text-[#222222] align-top w-44">{k}</th>
                <td className="py-3 text-[#4A4A4A]">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button type="button" onClick={runTest} className={secondaryBtn}>
            Run test (free)
          </button>
          {doc.status !== "draft" && (
            <button type="button" onClick={() => setStatus("draft")} disabled={!!busy} className={secondaryBtn}>
              {busy === "draft" ? "Saving..." : "Save as draft"}
            </button>
          )}
          {doc.status === "published" ? (
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 px-3">✓ Published · version {doc.version}</span>
          ) : (
            <button type="button" onClick={() => setStatus("published")} disabled={!canPublish || !!busy} className={primaryBtn}>
              {busy === "published" ? "Publishing..." : "Publish"}
            </button>
          )}
          {doc.status !== "published" && !canPublish && <span className="text-xs text-[#7A7A7A] max-w-md">{reason}</span>}
        </div>
        <p className={hint}>
          Run test opens the scale in a new tab exactly as a respondent sees it: free, works on a draft, and the result is marked “test” and kept apart from real
          answers. Come back to this tab when it is done. {doc.status === "draft" && "A draft is hidden from the public and seen only in this admin panel."}
        </p>
      </section>

      <section className={`${card} space-y-5`}>
        <h3 className="font-serif font-bold text-xl text-[#222222]">
          The report the respondent receives <span className="text-sm font-sans font-normal text-[#7A7A7A]">on screen and as PDF, in the chosen language</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {REPORT_PARTS.filter((p) => !("needsSub" in p && p.needsSub && !doc.hasSubscales) && !("needsTotal" in p && p.needsTotal && !(s.showTotal || !doc.hasSubscales))).map(
            (p, i) => (
              <div key={p.title}>
                <div className="aspect-[3/4] border border-[#EFECE5] rounded-sm bg-white flex flex-col items-center justify-center gap-2 p-3">
                  {p.art === "cover" && (
                    <>
                      <span className="w-7 h-7 rounded-full bg-[#8A6E58]" />
                      <span className="w-full h-6 bg-[#EFE9DF]" />
                    </>
                  )}
                  {p.art === "lines" &&
                    [70, 90, 55].map((w) => <span key={w} className="h-1 bg-[#EFE9DF] rounded" style={{ width: `${w}%` }} />)}
                  {p.art === "bars" && (
                    <div className="flex items-end gap-1.5 h-10">
                      <span className="w-4 h-10 bg-[#2F5A2A]" />
                      <span className="w-4 h-6 bg-[#D4A21C]" />
                    </div>
                  )}
                </div>
                <p className="mt-2 text-xs font-bold text-[#222222]">
                  {i + 1}. {p.title}
                </p>
                <p className="text-[11px] text-[#7A7A7A] leading-snug">{p.text}</p>
              </div>
            )
          )}
        </div>
        {!doc.hasSubscales && <p className={hint}>This scale has no subscales, so the report has no subscale chart or subscale results.</p>}
      </section>

      <section className={`${card} space-y-4`}>
        <h3 className="font-serif font-bold text-xl text-[#222222]">After publishing</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <ActionCard title="Edit" text="Changes apply to new respondents only. Reports already issued stay as they were." button="Open page 1" onClick={() => goTo(1)} />
          <ActionCard title="Duplicate" text="Copies the whole scale to build a new one on the same pattern." button={busy === "duplicate" ? "Copying..." : "Duplicate"} onClick={duplicate} disabled={!!busy} />
          {doc.status === "inactive" ? (
            <ActionCard title="Reactivate" text="Shows the scale on Assess Yourself again." button="Publish again" onClick={() => setStatus("published")} disabled={!!busy || !canPublish} />
          ) : (
            <ActionCard
              title="Deactivate"
              text="Hides the scale from Assess Yourself without deleting it. Issued reports stay viewable."
              button={busy === "inactive" ? "Saving..." : "Deactivate"}
              onClick={() => confirm("Hide this scale from Assess Yourself?") && setStatus("inactive")}
              disabled={!!busy || doc.status !== "published"}
            />
          )}
        </div>
        <p className={hint}>Answers and reports are kept as the consent text and the WNY privacy policy state.</p>
      </section>

      {doc.status !== "published" && (
        <SaveBar
          label="Save & publish"
          onSave={() => setStatus("published")}
          saving={busy === "published"}
          dirty={anyDirty}
          disabled={!canPublish || !!busy}
          error={error || (!canPublish ? reason : "")}
        />
      )}
    </div>
  );
}

function ActionCard({ title, text, button, onClick, disabled }: { title: string; text: string; button: string; onClick: () => void; disabled?: boolean }) {
  return (
    <div className="bg-[#F9F6F0] rounded-sm p-4 flex flex-col">
      <p className="font-bold text-[#222222]">{title}</p>
      <p className="mt-1 text-xs text-[#4A4A4A] leading-relaxed flex-1">{text}</p>
      <button type="button" onClick={onClick} disabled={disabled} className="mt-3 self-start text-[11px] font-bold uppercase tracking-widest text-[#A38771] hover:text-[#222222] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer">
        {button} →
      </button>
    </div>
  );
}

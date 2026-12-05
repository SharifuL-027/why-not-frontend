import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  fetchCustomAdmin,
  fetchCustomResponses,
  resendCustomEmail,
  type CustomAssessment,
  type CustomResponseRow,
} from "../../api/comingSoon";
import DetailsPage from "./builder/DetailsPage";
import QuestionsPage from "./builder/QuestionsPage";
import ScoringPage from "./builder/ScoringPage";
import ResultsPage from "./builder/ResultsPage";
import PublishPage from "./builder/PublishPage";
import { BASE, ErrorBox, WarnBox, linkBtn } from "./builder/ui";
import { ASSESSMENT_EDITOR, useAuthRole } from "../../api/adminRole";

/**
 * The 5-page builder for an admin-made Likert scale:
 *   1 Details · 2 Subscales & questions · 3 Scoring · 4 Results · 5 Save & publish
 * Each page has its own Save button; the numbered tabs jump to any page.
 * Pages stay mounted when hidden, so unsaved edits survive switching tabs.
 */

const PAGES = ["Details", "Subscales & questions", "Scoring", "Results", "Save & publish"] as const;

const STATUS_STYLE: Record<string, string> = {
  draft: "bg-amber-500/10 text-amber-800 border-amber-500/40",
  published: "bg-emerald-600/10 text-emerald-800 border-emerald-600/40",
  inactive: "bg-[#EFECE5] text-[#4A4A4A] border-[#D9D2C5]",
};

function Submissions({ slug }: { slug: string }) {
  const [rows, setRows] = useState<CustomResponseRow[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [tests, setTests] = useState(false);

  useEffect(() => {
    setRows(null);
    fetchCustomResponses(slug, tests).then(setRows).catch((e) => setError(e.message));
  }, [slug, tests]);

  const resend = async (r: CustomResponseRow) => {
    setBusy(r._id);
    try {
      alert((await resendCustomEmail(r._id)).message);
    } catch (e: any) {
      alert(e.message || "Email could not be sent.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-sm text-[#4A4A4A] cursor-pointer w-fit">
        <input type="checkbox" checked={tests} onChange={(e) => setTests(e.target.checked)} className="w-4 h-4 accent-[#222222]" />
        Show test runs
      </label>
      {error ? (
        <ErrorBox message={error} />
      ) : !rows ? (
        <p className="text-sm text-[#7A7A7A]">Loading...</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-[#7A7A7A]">No one has taken this assessment yet.</p>
      ) : (
        <div className="overflow-x-auto border border-[#EFECE5] rounded-sm bg-white">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-[#F9F6F0] text-[#4A4A4A] text-[11px] uppercase tracking-widest">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Report no.</th>
                <th className="px-4 py-3">Name / Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Result</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {rows.map((r) => (
                <tr key={r._id} className={r.isTest ? "bg-amber-50/60" : undefined}>
                  <td className="px-4 py-3 text-[#4A4A4A]">{new Date(r.submittedAt).toLocaleString("en-GB")}</td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {r.reportNo || "—"}
                    {r.isTest && <span className="ml-2 text-[10px] font-bold uppercase text-amber-800">test</span>}
                    {r.version && <div className="text-[10px] text-[#A09A90]">version {r.version}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#222222]">{r.participant.name || "—"}</div>
                    <div className="text-xs text-[#7A7A7A]">{r.participant.email}</div>
                  </td>
                  <td className="px-4 py-3 text-[#4A4A4A]">{r.participant.phone || "—"}</td>
                  <td className="px-4 py-3 font-mono">{r.reportDeletedAt ? "deleted" : r.total !== undefined ? `${r.total} / ${r.max}` : "—"}</td>
                  <td className="px-4 py-3">{r.band?.en || r.band?.bn || "—"}</td>
                  <td className="px-4 py-3 text-xs">{r.paymentStatus === "paid" ? `Paid · ${r.paymentTranId}` : "Free"}</td>
                  <td className="px-4 py-3 text-right space-x-4">
                    {!r.reportDeletedAt && (
                      <>
                        <a href={r.reportPath} target="_blank" rel="noreferrer" className={linkBtn}>Report</a>
                        {!r.isTest && (
                          <button type="button" disabled={busy === r._id} onClick={() => resend(r)} className={`${linkBtn} disabled:opacity-40`}>
                            {busy === r._id ? "Sending..." : "Resend email"}
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function ComingSoonEditor() {
  const { slug: routeSlug } = useParams();
  const navigate = useNavigate();

  const [doc, setDoc] = useState<CustomAssessment | null>(null);
  const [loading, setLoading] = useState(!!routeSlug);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState<"build" | "submissions">("build");
  const [page, setPage] = useState(1);
  const [dirty, setDirty] = useState<Record<number, boolean>>({});
  const [notice, setNotice] = useState("");
  // Respondents' details are for the main admin only.
  const canSeeSubmissions = useAuthRole() !== ASSESSMENT_EDITOR;

  const load = useCallback(
    (quiet = false) => {
      if (!routeSlug) return;
      if (!quiet) setLoading(true);
      return fetchCustomAdmin(routeSlug)
        .then(setDoc)
        .catch((err) => !quiet && setLoadError(err.message || "Failed to load."))
        .finally(() => !quiet && setLoading(false));
    },
    [routeSlug]
  );

  useEffect(() => {
    setDoc(null);
    setPage(1);
    setTab("build");
    setDirty({});
    load();
  }, [load]);

  // After a test run in another tab, page 5 shows it as soon as this tab is back in front.
  useEffect(() => {
    if (page !== 5) return;
    const onFocus = () => load(true);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [page, load]);

  const anyDirty = Object.values(dirty).some(Boolean);
  useEffect(() => {
    if (!anyDirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [anyDirty]);

  const onSaved = (d: CustomAssessment) => {
    setDoc(d);
    setNotice(d.notice || "");
  };
  const markDirty = (p: number) => (v: boolean) => setDirty((prev) => (prev[p] === v ? prev : { ...prev, [p]: v }));
  const goTo = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) return <div className="p-8 text-[#4A4A4A]">Loading...</div>;
  if (loadError) return <div className="p-8 text-red-500">{loadError}</div>;

  const title = doc ? doc.name?.en || doc.name?.bn || doc.slug : "New assessment";

  return (
    <div className="w-full max-w-5xl px-4 sm:px-0 mx-auto font-sans pb-28 space-y-6">
      <div>
        <Link to={BASE} className={linkBtn}>← All custom assessments</Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-3">
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#222222]">{title}</h1>
          {doc && (
            <button
              type="button"
              onClick={() => {
                setTab("build");
                goTo(5);
              }}
              className={`text-[11px] font-bold px-4 py-2.5 rounded-sm uppercase tracking-widest border cursor-pointer ${STATUS_STYLE[doc.status]}`}
            >
              {doc.status === "published" ? `Published · v${doc.version}` : doc.status === "inactive" ? "Inactive" : "Draft · publish"}
            </button>
          )}
        </div>
        {notice && (
          <div className="mt-3">
            <WarnBox>{notice}</WarnBox>
          </div>
        )}
      </div>

      {doc && canSeeSubmissions && (
        <div className="flex gap-6 border-b border-[#EFECE5]">
          {(["build", "submissions"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`pb-3 text-xs font-bold uppercase tracking-widest border-b-2 -mb-px cursor-pointer ${
                tab === t ? "border-[#222222] text-[#222222]" : "border-transparent text-[#7A7A7A] hover:text-[#222222]"
              }`}
            >
              {t === "build" ? "Build" : `Submissions${doc.responseCount ? ` (${doc.responseCount})` : ""}`}
            </button>
          ))}
        </div>
      )}

      {tab === "submissions" && doc && canSeeSubmissions ? (
        <Submissions slug={doc.slug} />
      ) : (
        <>
          {doc && (
            <nav className="flex flex-wrap gap-2" aria-label="Builder pages">
              {PAGES.map((name, i) => {
                const p = i + 1;
                const on = page === p;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => goTo(p)}
                    aria-current={on ? "step" : undefined}
                    className={`relative px-4 py-2.5 text-sm rounded-sm border cursor-pointer transition-colors ${
                      on ? "bg-[#222222] text-white border-[#222222] font-bold" : "bg-white text-[#4A4A4A] border-[#EFECE5] hover:border-[#A38771]"
                    }`}
                  >
                    <span className={on ? "text-white/70 mr-2" : "text-[#A38771] mr-2"}>{p}</span>
                    {name}
                    {dirty[p] && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-white" title="Unsaved changes" />}
                  </button>
                );
              })}
            </nav>
          )}

          <div hidden={page !== 1}>
            <DetailsPage
              doc={doc}
              active={page === 1}
              onSaved={onSaved}
              onCreated={(d) => navigate(`${BASE}/${d.slug}`, { replace: true })}
              onDirty={markDirty(1)}
              goNext={() => goTo(2)}
            />
          </div>
          {doc && (
            <>
              <div hidden={page !== 2}>
                <QuestionsPage doc={doc} active={page === 2} onSaved={onSaved} onDirty={markDirty(2)} goNext={() => goTo(3)} />
              </div>
              <div hidden={page !== 3}>
                <ScoringPage doc={doc} active={page === 3} onSaved={onSaved} onDirty={markDirty(3)} goNext={() => goTo(4)} />
              </div>
              <div hidden={page !== 4}>
                <ResultsPage doc={doc} active={page === 4} onSaved={onSaved} onDirty={markDirty(4)} goNext={() => goTo(5)} />
              </div>
              {page === 5 && <PublishPage doc={doc} anyDirty={anyDirty} onSaved={onSaved} goTo={goTo} />}
            </>
          )}
        </>
      )}
    </div>
  );
}

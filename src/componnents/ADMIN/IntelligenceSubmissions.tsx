import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchIntelligenceResponse,
  fetchIntelligenceResponses,
  setIntelligencePayment,
  type IntelligenceRow,
  type PaymentStatus,
  type SourceOption,
} from "../api/adminSubmissions";
import {
  AdminPageHeader,
  Badge,
  Card,
  DetailList,
  DetailSection,
  Drawer,
  EmptyState,
  ErrorBanner,
  FilterBar,
  Pagination,
  PaymentBadge,
  PaymentControl,
  RetentionNote,
  SearchInput,
  SelectFilter,
  TableSkeleton,
  fmtDate,
  fmtDateTime,
  td,
  th,
  timeAgo,
  useDebounced,
} from "./ui/AdminUI";

function ScoreCell({ r }: { r?: IntelligenceRow["computedResult"] }) {
  if (!r || r.total === undefined) return <span className="text-[#8A8A8A]">—</span>;
  const pct = r.percentage ?? 0;
  return (
    <div className="flex items-center gap-3">
      <span className="tabular-nums font-medium text-[#222222] w-14">
        {r.score}/{r.total}
      </span>
      <span className="w-20 h-1.5 bg-[#F1EDE6] rounded-full overflow-hidden" aria-hidden>
        <span className="block h-full bg-[#A38771]" style={{ width: `${pct}%` }} />
      </span>
      <span className="tabular-nums text-xs text-[#6B6B6B] w-9 text-right">{pct}%</span>
    </div>
  );
}

export default function IntelligenceSubmissions() {
  const [rows, setRows] = useState<IntelligenceRow[]>([]);
  const [sources, setSources] = useState<SourceOption[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [slug, setSlug] = useState("all");
  const [payment, setPayment] = useState("all");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);

  const [openId, setOpenId] = useState<string | null>(null);
  const [detail, setDetail] = useState<IntelligenceRow | null>(null);
  const [detailSource, setDetailSource] = useState("");
  const [detailError, setDetailError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    fetchIntelligenceResponses({ search: q, slug, paymentStatus: payment, page, limit: 20 })
      .then((d) => {
        setRows(d.responses);
        setSources(d.sources);
        setPagination(d.pagination);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [q, slug, payment, page]);

  useEffect(load, [load]);
  useEffect(() => setPage(1), [q, slug, payment]);

  useEffect(() => {
    if (!openId) return;
    setDetail(null);
    setDetailError("");
    fetchIntelligenceResponse(openId)
      .then((d) => {
        setDetail(d.response);
        setDetailSource(d.source?.name || d.response.quizSlug);
      })
      .catch((e) => setDetailError(e.message));
  }, [openId]);

  const sourceName = (s: string) => sources.find((x) => x.slug === s)?.name || s;

  const changePayment = async (status: PaymentStatus) => {
    if (!detail) return;
    setBusy(true);
    try {
      await setIntelligencePayment(detail._id, status);
      setDetail({ ...detail, paymentStatus: status });
      setRows((r) => r.map((x) => (x._id === detail._id ? { ...x, paymentStatus: status } : x)));
    } catch (e: any) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  const info = detail?.candidateInfo || {};
  const extraInfo = Object.entries(info).filter(
    ([k, v]) => !["name", "email", "institution", "language", "paymentMethod"].includes(k) && v !== "" && v != null
  );

  return (
    <div className="max-w-7xl mx-auto">
      <AdminPageHeader
        eyebrow="Submissions"
        title="Intelligence Assessments"
        description="People who completed an intelligence or aptitude test. A result reflects one test on one day; individual results are never published or shared."
        actions={
          <Link
            to="/dashboard/admin/why-not-you/image-quiz"
            className="text-xs font-semibold px-3.5 py-2 border border-[#E3DCD0] bg-white rounded-sm hover:border-[#A38771]"
          >
            Manage tests
          </Link>
        }
      />

      <Card>
        <FilterBar>
          <SearchInput value={search} onChange={setSearch} placeholder="Search name, email or institution" />
          <SelectFilter
            label="Test"
            value={slug}
            onChange={setSlug}
            options={[{ value: "all", label: "All tests" }, ...sources.map((s) => ({ value: s.slug, label: s.name }))]}
          />
          <SelectFilter
            label="Payment"
            value={payment}
            onChange={setPayment}
            options={[
              { value: "all", label: "All payments" },
              { value: "paid", label: "Paid" },
              { value: "pending", label: "Pending" },
              { value: "free", label: "Free" },
            ]}
          />
        </FilterBar>

        {error && <ErrorBanner message={error} onRetry={load} />}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead>
              <tr>
                <th className={th}>Participant</th>
                <th className={th}>Institution</th>
                <th className={th}>Test</th>
                <th className={th}>Score</th>
                <th className={th}>Payment</th>
                <th className={th}>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeleton cols={6} />
              ) : (
                rows.map((row) => (
                  <tr
                    key={row._id}
                    onClick={() => setOpenId(row._id)}
                    className="border-t border-[#F1EDE6] hover:bg-[#FCFAF6] cursor-pointer"
                  >
                    <td className={td}>
                      <p className="font-medium text-[#222222]">{row.candidateInfo?.name || "Unnamed"}</p>
                      <p className="text-xs text-[#8A8A8A] mt-0.5">{row.candidateInfo?.email || ""}</p>
                    </td>
                    <td className={td}>{row.candidateInfo?.institution || "—"}</td>
                    <td className={td}>{sourceName(row.quizSlug)}</td>
                    <td className={td}>
                      {row.reportDeletedAt ? <Badge tone="grey">Report deleted</Badge> : <ScoreCell r={row.computedResult} />}
                    </td>
                    <td className={td}>
                      <PaymentBadge status={row.paymentStatus} />
                    </td>
                    <td className={`${td} whitespace-nowrap`}>
                      <p>{fmtDate(row.submittedAt || row.createdAt)}</p>
                      <p className="text-xs text-[#8A8A8A] mt-0.5">{timeAgo(row.submittedAt || row.createdAt)}</p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {!loading && !error && rows.length === 0 && (
            <EmptyState
              title="No intelligence submissions yet"
              text={q || slug !== "all" || payment !== "all" ? "Nothing matches these filters." : "Participants appear here as soon as they finish a test."}
            />
          )}
        </div>
        <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPage={setPage} />
      </Card>

      <Drawer
        open={!!openId}
        onClose={() => setOpenId(null)}
        title={detail?.candidateInfo?.name || (detailError ? "Submission" : "Loading…")}
        subtitle={detail ? detailSource : undefined}
        footer={
          detail && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <PaymentControl status={detail.paymentStatus} busy={busy} onChange={changePayment} />
              {!detail.reportDeletedAt && (
                <a
                  href={`/image-quiz/${detail.quizSlug}/result/${detail._id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold px-4 py-2 bg-[#222222] text-white rounded-sm hover:bg-[#444]"
                >
                  Open full report ↗
                </a>
              )}
            </div>
          )
        }
      >
        {detailError && <ErrorBanner message={detailError} />}
        {detail && (
          <>
            {detail.computedResult?.total !== undefined && !detail.reportDeletedAt && (
              <div className="grid grid-cols-3 gap-3">
                {[
                  ["Score", `${detail.computedResult.score}/${detail.computedResult.total}`],
                  ["Percentage", `${detail.computedResult.percentage ?? 0}%`],
                  ["Submitted", fmtDate(detail.submittedAt || detail.createdAt)],
                ].map(([k, v]) => (
                  <div key={k} className="bg-white border border-[#E9E3D8] rounded-sm px-3 py-2.5">
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#8A8A8A]">{k}</p>
                    <p className="font-serif text-lg text-[#222222] tabular-nums mt-0.5">{v}</p>
                  </div>
                ))}
              </div>
            )}

            <DetailSection title="Participant">
              <DetailList
                items={[
                  ["Name", info.name],
                  ["Email", info.email ? <a className="underline underline-offset-2" href={`mailto:${info.email}`}>{info.email}</a> : undefined],
                  ["Institution", info.institution],
                  ["Language", info.language === "bn" ? "বাংলা" : info.language === "en" ? "English" : info.language],
                  ["Payment method", info.paymentMethod],
                  ...extraInfo.map(([k, v]) => [k, String(v)] as [string, string]),
                  ["Submitted", fmtDateTime(detail.submittedAt || detail.createdAt)],
                ]}
              />
            </DetailSection>

            <DetailSection title="Consent & retention">
              <DetailList
                items={[
                  ["Consent given", detail.consentAck ? "Yes" : "Not recorded (older submission)"],
                  ["Consent version", detail.consentVersion],
                  ["Payment", <PaymentBadge status={detail.paymentStatus} />],
                ]}
              />
              <div className="mt-2">
                <RetentionNote expiresAt={detail.reportExpiresAt} deletedAt={detail.reportDeletedAt} />
              </div>
            </DetailSection>
          </>
        )}
      </Drawer>
    </div>
  );
}

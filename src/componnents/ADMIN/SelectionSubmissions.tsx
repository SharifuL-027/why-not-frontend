import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchSelectionResponse,
  fetchSelectionResponses,
  setSelectionPayment,
  type PaymentStatus,
  type SelectionRow,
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

const fitTone = (fit?: string) =>
  !fit ? "grey" : fit.startsWith("Well") ? "green" : fit.startsWith("Suited") ? "blue" : fit.startsWith("Recommend") ? "amber" : "red";

export default function SelectionSubmissions() {
  const [rows, setRows] = useState<SelectionRow[]>([]);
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
  const [detail, setDetail] = useState<SelectionRow | null>(null);
  const [detailSource, setDetailSource] = useState<string>("");
  const [detailError, setDetailError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    fetchSelectionResponses({ search: q, slug, paymentStatus: payment, page, limit: 20 })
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
    fetchSelectionResponse(openId)
      .then((d) => {
        setDetail(d.response);
        setDetailSource(d.source?.name || d.response.batterySlug);
      })
      .catch((e) => setDetailError(e.message));
  }, [openId]);

  const sourceName = (s: string) => sources.find((x) => x.slug === s)?.name || s;

  const changePayment = async (status: PaymentStatus) => {
    if (!detail) return;
    setBusy(true);
    try {
      await setSelectionPayment(detail._id, status);
      setDetail({ ...detail, paymentStatus: status });
      setRows((r) => r.map((x) => (x._id === detail._id ? { ...x, paymentStatus: status } : x)));
    } catch (e: any) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  const r = detail?.computedResult;
  const domains = Object.values(r?.domainResults || {}) as any[];

  return (
    <div className="max-w-7xl mx-auto">
      <AdminPageHeader
        eyebrow="Submissions"
        title="Selection & Recruitment"
        description="Candidates who completed a selection battery. Reports are decision support only and must be combined with interviews and other evidence."
        actions={
          <Link
            to="/dashboard/admin/why-not-you/am-battery"
            className="text-xs font-semibold px-3.5 py-2 border border-[#E3DCD0] bg-white rounded-sm hover:border-[#A38771]"
          >
            Manage batteries
          </Link>
        }
      />

      <Card>
        <FilterBar>
          <SearchInput value={search} onChange={setSearch} placeholder="Search name, position, organisation or applicant ID" />
          <SelectFilter
            label="Battery"
            value={slug}
            onChange={setSlug}
            options={[{ value: "all", label: "All batteries" }, ...sources.map((s) => ({ value: s.slug, label: s.name }))]}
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
                <th className={th}>Candidate</th>
                <th className={th}>Position · Organisation</th>
                <th className={th}>Battery</th>
                <th className={th}>Fit statement</th>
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
                      <p className="font-medium text-[#222222]">{row.candidateInfo?.name || "Unnamed candidate"}</p>
                      {row.candidateInfo?.applicantId && (
                        <p className="text-xs text-[#8A8A8A] mt-0.5">ID {row.candidateInfo.applicantId}</p>
                      )}
                    </td>
                    <td className={td}>
                      <p>{row.candidateInfo?.position || "—"}</p>
                      <p className="text-xs text-[#8A8A8A] mt-0.5">{row.candidateInfo?.organisation || ""}</p>
                    </td>
                    <td className={td}>
                      <p>{sourceName(row.batterySlug)}</p>
                      {row.assignedForm && <p className="text-xs text-[#8A8A8A] mt-0.5">Form {row.assignedForm}</p>}
                    </td>
                    <td className={td}>
                      {row.reportDeletedAt ? (
                        <Badge tone="grey">Report deleted</Badge>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          <Badge tone={fitTone(row.computedResult?.fitStatement)}>{row.computedResult?.fitStatement || "Not available"}</Badge>
                          {row.computedResult?.needsManualReview && <Badge tone="red">Manual review</Badge>}
                        </div>
                      )}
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
              title="No selection submissions yet"
              text={q || slug !== "all" || payment !== "all" ? "Nothing matches these filters." : "Candidates appear here as soon as they finish a battery."}
            />
          )}
        </div>
        <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPage={setPage} />
      </Card>

      <Drawer
        open={!!openId}
        onClose={() => setOpenId(null)}
        title={detail?.candidateInfo?.name || (detailError ? "Submission" : "Loading…")}
        subtitle={detail ? `${detailSource}${detail.assignedForm ? ` · Form ${detail.assignedForm}` : ""}` : undefined}
        footer={
          detail && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <PaymentControl status={detail.paymentStatus} busy={busy} onChange={changePayment} />
              {!detail.reportDeletedAt && (
                <a
                  href={`/selection/${detail.batterySlug}/result/${detail._id}`}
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
            <DetailSection title="Candidate">
              <DetailList
                items={[
                  ["Name", detail.candidateInfo?.name],
                  ["Position applied", detail.candidateInfo?.position],
                  ["Organisation", detail.candidateInfo?.organisation],
                  ["Applicant ID", detail.candidateInfo?.applicantId],
                  ["Submitted", fmtDateTime(detail.submittedAt || detail.createdAt)],
                ]}
              />
            </DetailSection>

            {r && (
              <DetailSection title="Result summary">
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <Badge tone={fitTone(r.fitStatement)}>{r.fitStatement || "No fit statement"}</Badge>
                  {r.needsManualReview && <Badge tone="red">Needs manual review</Badge>}
                  {r.convergenceFlag && (
                    <Badge tone={r.convergenceFlag === "consistent" ? "green" : "amber"}>Convergence: {r.convergenceFlag}</Badge>
                  )}
                </div>
                {domains.length > 0 && (
                  <div className="bg-white border border-[#E9E3D8] rounded-sm divide-y divide-[#F1EDE6]">
                    {domains.map((d) => (
                      <div key={d.key} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                        <span className="flex-1 min-w-0 truncate">{d.name_en || d.name_bn || d.key}</span>
                        {d.scored ? (
                          <>
                            <span className="w-24 h-1.5 bg-[#F1EDE6] rounded-full overflow-hidden" aria-hidden>
                              <span className="block h-full bg-[#A38771]" style={{ width: `${Math.max(0, Math.min(100, d.score))}%` }} />
                            </span>
                            <span className="w-10 text-right tabular-nums text-[#222222]">{d.score}</span>
                            <span className="w-28 text-right text-xs text-[#6B6B6B] truncate">
                              {d.band?.label_en || d.band?.label || d.band?.name_en || ""}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs text-[#9A3A22]">{d.inconclusive ? "Inconclusive" : "Not scored"}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </DetailSection>
            )}

            <DetailSection title="Consent & retention">
              <DetailList
                items={[
                  ["Consent given", detail.consentAck ? "Yes" : "No"],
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

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchPayments,
  fetchSalesSummary,
  type GatewayStatus,
  type PaymentRow,
  type ProductType,
  type SalesSummary,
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
  SearchInput,
  SelectFilter,
  StatTile,
  TableSkeleton,
  fmtDate,
  fmtDateTime,
  td,
  th,
  timeAgo,
  useDebounced,
  type Tone,
} from "./ui/AdminUI";

/**
 * Sales & payments: what sells, who bought, and every SSLCOMMERZ transaction.
 */

const TYPE_LABEL: Record<ProductType, string> = {
  test: "Online assessment",
  selection: "Selection & recruitment",
  iq: "Intelligence",
  custom: "Custom assessment",
};

const STATUS_BADGE: Record<GatewayStatus, [Tone, string]> = {
  paid: ["green", "Paid"],
  initiated: ["amber", "Not completed"],
  failed: ["red", "Failed"],
  cancelled: ["grey", "Cancelled"],
};

const taka = (n: number) => `৳ ${Math.round(n).toLocaleString("en-IN")}`;
const iso = (d: Date) => d.toISOString().slice(0, 10);

const RANGES = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
  { value: "365", label: "Last 12 months" },
];

/* ---------------- Daily revenue chart (single series, one hue) ---------------- */
function DailyChart({ data }: { data: SalesSummary["daily"] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 720;
  const H = 180;
  const padL = 44;
  const padB = 22;
  const max = Math.max(1, ...data.map((d) => d.revenue));
  const step = (W - padL) / Math.max(1, data.length);
  const barW = Math.max(2, step - 2); // 2px gap between bars
  const y = (v: number) => (H - padB) * (1 - v / max);
  const ticks = [0, 0.5, 1].map((f) => Math.round(max * f));
  const h = hover !== null ? data[hover] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-48" role="img" aria-label="Revenue per day">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={W} y1={y(t)} y2={y(t)} stroke="#EFEAE2" strokeWidth={1} />
            <text x={padL - 6} y={y(t) + 4} textAnchor="end" fontSize="10" fill="#8A8A8A">
              {t >= 1000 ? `${Math.round(t / 1000)}k` : t}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = padL + i * step + 1;
          const top = y(d.revenue);
          const bh = Math.max(0, H - padB - top);
          const r = Math.min(4, barW / 2, bh);
          return (
            <g key={d.date} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              {/* wide invisible hit target */}
              <rect x={padL + i * step} y={0} width={step} height={H - padB} fill="transparent" />
              {bh > 0 && (
                <path
                  d={`M${x},${H - padB} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${H - padB} Z`}
                  fill={hover === i ? "#7E654F" : "#A38771"}
                />
              )}
            </g>
          );
        })}
        <line x1={padL} x2={W} y1={H - padB} y2={H - padB} stroke="#D9D2C6" strokeWidth={1} />
        {data.length > 0 &&
          [0, Math.floor((data.length - 1) / 2), data.length - 1].map((i) => (
            <text key={i} x={padL + i * step + step / 2} y={H - 6} textAnchor="middle" fontSize="10" fill="#8A8A8A">
              {data[i].date.slice(5)}
            </text>
          ))}
      </svg>
      {h && (
        <div className="pointer-events-none absolute top-0 right-0 bg-white border border-[#E3DCD0] rounded-sm shadow-sm px-3 py-2 text-xs">
          <p className="font-semibold text-[#222222]">{fmtDate(h.date)}</p>
          <p className="text-[#555] tabular-nums">
            {taka(h.revenue)} · {h.sales} {h.sales === 1 ? "sale" : "sales"}
          </p>
        </div>
      )}
    </div>
  );
}

export default function Sales() {
  const [days, setDays] = useState("30");
  const { from, to } = useMemo(() => {
    const t = new Date();
    return { from: iso(new Date(t.getTime() - (Number(days) - 1) * 86400000)), to: iso(t) };
  }, [days]);

  const [summary, setSummary] = useState<SalesSummary | null>(null);
  const [summaryError, setSummaryError] = useState("");

  const [rows, setRows] = useState<PaymentRow[]>([]);
  const [products, setProducts] = useState<{ type: ProductType; slug: string; name: string }[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("paid");
  const [type, setType] = useState("all");
  const [slug, setSlug] = useState("all");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  const [open, setOpen] = useState<PaymentRow | null>(null);

  useEffect(() => {
    setSummaryError("");
    fetchSalesSummary({ from, to })
      .then(setSummary)
      .catch((e) => setSummaryError(e.message));
  }, [from, to]);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    fetchPayments({ status, type, slug, search: q, from, to, page, limit: 20 })
      .then((d) => {
        setRows(d.payments);
        setProducts(d.products);
        setPagination(d.pagination);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [status, type, slug, q, from, to, page]);

  useEffect(load, [load]);
  useEffect(() => setPage(1), [status, type, slug, q, from, to]);

  const t = summary?.totals;
  const maxSales = Math.max(1, ...(summary?.byProduct || []).map((p) => p.sales));

  return (
    <div className="max-w-7xl mx-auto">
      <AdminPageHeader
        eyebrow="Reports"
        title="Sales & Payments"
        description="Online payments through SSLCOMMERZ: what sells most, who bought, and every transaction. Only payments confirmed by the gateway count as sales."
        actions={
          <SelectFilter label="Date range" value={days} onChange={setDays} options={RANGES} />
        }
      />

      {summaryError && <ErrorBanner message={summaryError} />}

      {/* Headline numbers */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatTile accent label="Revenue" value={t ? taka(t.revenue) : "—"} hint={t ? `${taka(t.net)} after gateway fees` : undefined} />
        <StatTile label="Sales" value={t ? t.sales : "—"} hint={t ? `avg ${taka(t.average)} per sale` : undefined} />
        <StatTile label="Buyers" value={t ? t.buyers : "—"} hint="unique email addresses" />
        <StatTile
          label="Checkout success"
          value={t ? `${t.conversion}%` : "—"}
          hint={t ? `${t.statusCounts.paid} of ${t.checkoutsStarted} checkouts paid` : undefined}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        {/* Daily revenue */}
        <Card className="xl:col-span-2">
          <div className="px-5 pt-4 pb-2 flex items-baseline justify-between">
            <h2 className="font-serif text-lg text-[#222222]">Revenue per day</h2>
            <span className="text-xs text-[#8A8A8A]">{from} → {to}</span>
          </div>
          <div className="px-3 pb-4">{summary ? <DailyChart data={summary.daily} /> : <div className="h-48" />}</div>
        </Card>

        {/* By assessment type */}
        <Card>
          <div className="px-5 pt-4 pb-1">
            <h2 className="font-serif text-lg text-[#222222]">By assessment type</h2>
          </div>
          <ul className="px-5 pb-4 divide-y divide-[#F1EDE6]">
            {(summary?.byType || []).map((b) => (
              <li key={b.type} className="py-3 flex items-center justify-between gap-4">
                <span className="text-sm text-[#333]">{TYPE_LABEL[b.type]}</span>
                <span className="text-right">
                  <span className="block font-serif text-lg text-[#222222] tabular-nums">{taka(b.revenue)}</span>
                  <span className="block text-xs text-[#8A8A8A] tabular-nums">{b.sales} sales</span>
                </span>
              </li>
            ))}
          </ul>
          {t && t.paidNotUsed > 0 && (
            <p className="mx-5 mb-4 text-xs text-[#8A5A12] bg-[#FBF3E4] border border-[#EFDDB8] rounded-sm px-3 py-2">
              {t.paidNotUsed} paid {t.paidNotUsed === 1 ? "payment has" : "payments have"} not been used to take the test yet.
            </p>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        {/* Best sellers */}
        <Card>
          <div className="px-5 pt-4 pb-2">
            <h2 className="font-serif text-lg text-[#222222]">Best-selling assessments</h2>
          </div>
          {summary && summary.byProduct.length === 0 ? (
            <EmptyState title="No sales in this period" text="Paid assessments will appear here." />
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  <th className={th}>Assessment</th>
                  <th className={`${th} text-right`}>Sales</th>
                  <th className={`${th} text-right`}>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {(summary?.byProduct || []).map((p, i) => (
                  <tr key={`${p.type}-${p.slug}`} className="border-t border-[#F1EDE6]">
                    <td className={td}>
                      <p className="font-medium text-[#222222]">
                        <span className="text-[#A0A0A0] tabular-nums mr-2">{i + 1}.</span>
                        {p.name}
                      </p>
                      <p className="text-xs text-[#8A8A8A] mt-0.5">{TYPE_LABEL[p.type]}</p>
                      <span className="mt-1.5 block h-1.5 bg-[#F1EDE6] rounded-full overflow-hidden" aria-hidden>
                        <span className="block h-full bg-[#A38771] rounded-full" style={{ width: `${(p.sales / maxSales) * 100}%` }} />
                      </span>
                    </td>
                    <td className={`${td} text-right tabular-nums`}>{p.sales}</td>
                    <td className={`${td} text-right tabular-nums`}>{taka(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        {/* Top buyers */}
        <Card>
          <div className="px-5 pt-4 pb-2">
            <h2 className="font-serif text-lg text-[#222222]">Top buyers</h2>
          </div>
          {summary && summary.topBuyers.length === 0 ? (
            <EmptyState title="No buyers in this period" text="People who pay appear here." />
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  <th className={th}>Buyer</th>
                  <th className={`${th} text-right`}>Purchases</th>
                  <th className={`${th} text-right`}>Spent</th>
                </tr>
              </thead>
              <tbody>
                {(summary?.topBuyers || []).map((b) => (
                  <tr key={b.email} className="border-t border-[#F1EDE6]">
                    <td className={td}>
                      <p className="font-medium text-[#222222]">{b.name || "—"}</p>
                      <p className="text-xs text-[#8A8A8A] mt-0.5">
                        {b.email} · {b.phone}
                      </p>
                    </td>
                    <td className={`${td} text-right tabular-nums`}>{b.purchases}</td>
                    <td className={`${td} text-right tabular-nums`}>{taka(b.spent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      {/* All transactions */}
      <Card>
        <div className="px-5 pt-4">
          <h2 className="font-serif text-lg text-[#222222]">Transactions</h2>
          <p className="text-xs text-[#8A8A8A] mt-0.5">Who bought what, when and how. Click a row for the full record.</p>
        </div>
        <FilterBar>
          <SearchInput value={search} onChange={setSearch} placeholder="Search name, email, phone or transaction ID" />
          <SelectFilter
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "All statuses" },
              { value: "paid", label: "Paid" },
              { value: "initiated", label: "Not completed" },
              { value: "failed", label: "Failed" },
              { value: "cancelled", label: "Cancelled" },
            ]}
          />
          <SelectFilter
            label="Type"
            value={type}
            onChange={(v) => {
              setType(v);
              setSlug("all");
            }}
            options={[{ value: "all", label: "All types" }, ...(Object.keys(TYPE_LABEL) as ProductType[]).map((k) => ({ value: k, label: TYPE_LABEL[k] }))]}
          />
          <SelectFilter
            label="Assessment"
            value={slug}
            onChange={setSlug}
            options={[
              { value: "all", label: "All assessments" },
              ...products.filter((p) => type === "all" || p.type === type).map((p) => ({ value: p.slug, label: p.name })),
            ]}
          />
        </FilterBar>

        {error && <ErrorBanner message={error} onRetry={load} />}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr>
                <th className={th}>Buyer</th>
                <th className={th}>Assessment</th>
                <th className={`${th} text-right`}>Amount</th>
                <th className={th}>Method</th>
                <th className={th}>Status</th>
                <th className={th}>Test taken</th>
                <th className={th}>Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeleton cols={7} />
              ) : (
                rows.map((r) => {
                  const [tone, label] = STATUS_BADGE[r.status];
                  return (
                    <tr key={r._id} onClick={() => setOpen(r)} className="border-t border-[#F1EDE6] hover:bg-[#FCFAF6] cursor-pointer">
                      <td className={td}>
                        <p className="font-medium text-[#222222]">{r.customer?.name || "—"}</p>
                        <p className="text-xs text-[#8A8A8A] mt-0.5">{r.customer?.email}</p>
                        <p className="text-xs text-[#8A8A8A]">{r.customer?.phone}</p>
                      </td>
                      <td className={td}>
                        <p>{r.productName || r.productSlug}</p>
                        <p className="text-xs text-[#8A8A8A] mt-0.5">{TYPE_LABEL[r.productType]}</p>
                      </td>
                      <td className={`${td} text-right tabular-nums`}>{taka(r.amount)}</td>
                      <td className={td}>{r.cardType || "—"}</td>
                      <td className={td}>
                        <Badge tone={tone}>{label}</Badge>
                        {r.riskLevel === "1" && <span className="ml-1.5"><Badge tone="amber">Risky: verify</Badge></span>}
                      </td>
                      <td className={td}>
                        {r.status !== "paid" ? "—" : r.usedAt ? <Badge tone="blue">Taken</Badge> : <Badge tone="amber">Not yet</Badge>}
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        <p>{fmtDate(r.paidAt || r.createdAt)}</p>
                        <p className="text-xs text-[#8A8A8A] mt-0.5">{timeAgo(r.paidAt || r.createdAt)}</p>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          {!loading && !error && rows.length === 0 && (
            <EmptyState title="No transactions" text="Nothing matches these filters in this period." />
          )}
        </div>
        <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPage={setPage} />
      </Card>

      <Drawer
        open={!!open}
        onClose={() => setOpen(null)}
        title={open?.customer?.name || "Payment"}
        subtitle={open ? `${open.productName} · ${taka(open.amount)}` : undefined}
      >
        {open && (
          <>
            <DetailSection title="Buyer">
              <DetailList
                items={[
                  ["Name", open.customer?.name],
                  ["Email", open.customer?.email ? <a className="underline underline-offset-2" href={`mailto:${open.customer.email}`}>{open.customer.email}</a> : undefined],
                  ["Phone", open.customer?.phone ? <a className="underline underline-offset-2" href={`tel:${open.customer.phone}`}>{open.customer.phone}</a> : undefined],
                ]}
              />
            </DetailSection>
            <DetailSection title="Payment">
              <DetailList
                items={[
                  ["Status", <Badge tone={STATUS_BADGE[open.status][0]}>{STATUS_BADGE[open.status][1]}</Badge>],
                  ["Assessment", `${open.productName} (${TYPE_LABEL[open.productType]})`],
                  ["Amount", taka(open.amount)],
                  ["Received after fees", open.storeAmount !== undefined ? taka(open.storeAmount) : undefined],
                  ["Method", [open.cardType, open.cardBrand].filter(Boolean).join(" · ") || undefined],
                  ["Issuer", open.cardIssuer],
                  ["Transaction ID", <span className="font-mono text-xs">{open.tranId}</span>],
                  ["Bank transaction ID", open.bankTranId ? <span className="font-mono text-xs">{open.bankTranId}</span> : undefined],
                  ["Risk", open.riskTitle ? `${open.riskTitle}${open.riskLevel === "1" ? " (hold and verify)" : ""}` : undefined],
                  ["Failure reason", open.failReason],
                  ["Started", fmtDateTime(open.createdAt)],
                  ["Paid", open.paidAt ? fmtDateTime(open.paidAt) : undefined],
                  ["Test taken", open.usedAt ? fmtDateTime(open.usedAt) : open.status === "paid" ? "Not yet" : undefined],
                ]}
              />
            </DetailSection>
            {open.responseId && open.usedAt && (
              <a
                href={
                  open.productType === "test"
                    ? `/tests/${open.productSlug}/result/${open.responseId}`
                    : open.productType === "selection"
                    ? `/selection/${open.productSlug}/result/${open.responseId}`
                    : `/image-quiz/${open.productSlug}/result/${open.responseId}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-xs font-semibold px-4 py-2 bg-[#222222] text-white rounded-sm hover:bg-[#444]"
              >
                Open the report ↗
              </a>
            )}
          </>
        )}
      </Drawer>
    </div>
  );
}

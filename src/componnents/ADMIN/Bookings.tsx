import { useCallback, useEffect, useState } from "react";
import {
  deleteBooking,
  fetchBookings,
  updateBooking,
  type BookingRow,
  type BookingStatus,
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
  TableSkeleton,
  Tabs,
  fmtDate,
  fmtDateTime,
  td,
  th,
  timeAgo,
  useDebounced,
  type Tone,
} from "./ui/AdminUI";

const STATUS: { value: BookingStatus; label: string; tone: Tone; hint: string }[] = [
  { value: "new", label: "New", tone: "ink", hint: "Not yet contacted" },
  { value: "contacted", label: "Contacted", tone: "blue", hint: "Called, waiting to agree a time" },
  { value: "confirmed", label: "Confirmed", tone: "green", hint: "Time and fee confirmed in writing" },
  { value: "completed", label: "Completed", tone: "grey", hint: "Session took place" },
  { value: "cancelled", label: "Cancelled", tone: "red", hint: "Cancelled by client or us" },
];
const statusMeta = (s: BookingStatus) => STATUS.find((x) => x.value === s) || STATUS[0];

const SERVICE_LABEL: Record<BookingRow["serviceType"], string> = {
  counselling: "Counselling",
  art_therapy: "Art therapy",
};

/** wa.me needs the number in international format without symbols. */
function whatsappHref(phone: string) {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = `880${d.slice(1)}`;
  else if (d.length === 10 && d.startsWith("1")) d = `880${d}`;
  return `https://wa.me/${d}`;
}

const Chips = ({ items }: { items: string[] }) =>
  items.length ? (
    <span className="flex flex-wrap gap-1">
      {items.map((i) => (
        <span key={i} className="px-1.5 py-0.5 text-[11px] bg-[#F3EFE8] text-[#555] rounded-sm">
          {i}
        </span>
      ))}
    </span>
  ) : (
    <span className="text-[#A0A0A0]">Any</span>
  );

export default function Bookings() {
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [tab, setTab] = useState<"all" | BookingStatus>("new");
  const [service, setService] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);

  const [open, setOpen] = useState<BookingRow | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    fetchBookings({ status: tab, serviceType: service, search: q, page, limit: 20 })
      .then((d) => {
        setRows(d.bookings);
        setCounts(d.counts);
        setPagination(d.pagination);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [tab, service, q, page]);

  useEffect(load, [load]);
  useEffect(() => setPage(1), [tab, service, q]);

  const openBooking = (b: BookingRow) => {
    setOpen(b);
    setNote(b.adminNote || "");
    setSaveMsg("");
  };

  const applyUpdate = (b: BookingRow) => {
    setOpen(b);
    setRows((r) => r.map((x) => (x._id === b._id ? b : x)));
  };

  const changeStatus = async (status: BookingStatus) => {
    if (!open || open.status === status) return;
    setSaving(true);
    setSaveMsg("");
    try {
      const { booking } = await updateBooking(open._id, { status });
      setCounts((c) => ({ ...c, [open.status]: Math.max(0, (c[open.status] || 0) - 1), [status]: (c[status] || 0) + 1 }));
      applyUpdate(booking);
      setSaveMsg(`Marked as ${statusMeta(status).label.toLowerCase()}.`);
    } catch (e: any) {
      setSaveMsg(e.message);
    } finally {
      setSaving(false);
    }
  };

  const saveNote = async () => {
    if (!open) return;
    setSaving(true);
    setSaveMsg("");
    try {
      const { booking } = await updateBooking(open._id, { adminNote: note });
      applyUpdate(booking);
      setSaveMsg("Note saved.");
    } catch (e: any) {
      setSaveMsg(e.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!open) return;
    if (!window.confirm(`Permanently delete the booking request from ${open.name}? This cannot be undone.`)) return;
    setSaving(true);
    try {
      await deleteBooking(open._id);
      setOpen(null);
      load();
    } catch (e: any) {
      setSaveMsg(e.message);
    } finally {
      setSaving(false);
    }
  };

  const totalAll = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="max-w-7xl mx-auto">
      <AdminPageHeader
        eyebrow="Requests"
        title="Session Bookings"
        description="Requests from the “Book a session” forms on the Counselling and Art Therapy pages. Call each new request within one working day, then confirm the time and fee in writing."
      />

      <Card>
        <div className="px-3 border-b border-[#EFECE5]">
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              ...STATUS.map((s) => ({ value: s.value, label: s.label, count: counts[s.value] ?? 0 })),
              { value: "all" as const, label: "All", count: totalAll },
            ]}
          />
        </div>
        <FilterBar>
          <SearchInput value={search} onChange={setSearch} placeholder="Search name, phone or specialist" />
          <SelectFilter
            label="Service"
            value={service}
            onChange={setService}
            options={[
              { value: "all", label: "All services" },
              { value: "counselling", label: "Counselling" },
              { value: "art_therapy", label: "Art therapy" },
            ]}
          />
        </FilterBar>

        {error && <ErrorBanner message={error} onRetry={load} />}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px]">
            <thead>
              <tr>
                <th className={th}>Client</th>
                <th className={th}>Service</th>
                <th className={th}>Preferred time</th>
                <th className={th}>Concern</th>
                <th className={th}>Status</th>
                <th className={th}>Received</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeleton cols={6} />
              ) : (
                rows.map((b) => (
                  <tr
                    key={b._id}
                    onClick={() => openBooking(b)}
                    className={`border-t border-[#F1EDE6] hover:bg-[#FCFAF6] cursor-pointer ${b.status === "new" ? "bg-[#FFFDF8]" : ""}`}
                  >
                    <td className={td}>
                      <p className="font-medium text-[#222222] flex items-center gap-2">
                        {b.status === "new" && <span className="w-1.5 h-1.5 rounded-full bg-[#B4532A]" aria-label="New" />}
                        {b.name}
                      </p>
                      <p className="text-xs text-[#8A8A8A] mt-0.5 tabular-nums">{b.phone}</p>
                    </td>
                    <td className={td}>
                      <p>{SERVICE_LABEL[b.serviceType]}</p>
                      <p className="text-xs text-[#8A8A8A] mt-0.5 max-w-[180px] truncate">{b.specialist || "Any specialist"}</p>
                    </td>
                    <td className={td}>
                      <div className="space-y-1 text-xs">
                        <Chips items={b.days} />
                        {b.times.length > 0 && <Chips items={b.times} />}
                      </div>
                    </td>
                    <td className={td}>
                      <p className="text-[13px] text-[#555] max-w-[260px] line-clamp-2">{b.concern || <span className="text-[#A0A0A0]">Not described</span>}</p>
                    </td>
                    <td className={td}>
                      <Badge tone={statusMeta(b.status).tone}>{statusMeta(b.status).label}</Badge>
                    </td>
                    <td className={`${td} whitespace-nowrap`}>
                      <p>{timeAgo(b.createdAt)}</p>
                      <p className="text-xs text-[#8A8A8A] mt-0.5">{fmtDate(b.createdAt)}</p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {!loading && !error && rows.length === 0 && (
            <EmptyState
              title={tab === "new" ? "No new requests" : "No bookings here"}
              text={tab === "new" && !q && service === "all" ? "You're all caught up. New requests appear here as soon as someone sends the form." : "Nothing matches these filters."}
            />
          )}
        </div>
        <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPage={setPage} />
      </Card>

      <Drawer
        open={!!open}
        onClose={() => setOpen(null)}
        title={open?.name}
        subtitle={open ? `${SERVICE_LABEL[open.serviceType]} · received ${fmtDateTime(open.createdAt)}` : undefined}
        footer={
          open && (
            <div className="flex items-center justify-between gap-3">
              <button onClick={remove} disabled={saving} className="text-xs font-semibold text-[#9A3A22] hover:underline disabled:opacity-50">
                Delete request
              </button>
              {saveMsg && <p className="text-xs text-[#6B6B6B]" role="status">{saveMsg}</p>}
            </div>
          )
        }
      >
        {open && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`tel:${open.phone.replace(/[^\d+]/g, "")}`}
                className="flex items-center justify-center gap-2 py-2.5 text-sm font-semibold bg-[#222222] text-white rounded-sm hover:bg-[#444]"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.95.68l1.5 4.49a1 1 0 01-.5 1.21l-2.26 1.13a11.04 11.04 0 005.52 5.52l1.13-2.26a1 1 0 011.21-.5l4.49 1.5a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.72 21 3 14.28 3 6V5z" />
                </svg>
                Call {open.phone}
              </a>
              <a
                href={whatsappHref(open.phone)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-2.5 text-sm font-semibold border border-[#E3DCD0] bg-white rounded-sm hover:border-[#A38771]"
              >
                WhatsApp
              </a>
            </div>

            <DetailSection title="Status">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {STATUS.map((s) => {
                  const active = open.status === s.value;
                  return (
                    <button
                      key={s.value}
                      disabled={saving}
                      onClick={() => changeStatus(s.value)}
                      className={`text-left px-3 py-2 border rounded-sm transition-colors ${
                        active ? "border-[#222222] bg-white" : "border-[#E9E3D8] bg-white/60 hover:border-[#A38771]"
                      } disabled:opacity-60`}
                    >
                      <span className="flex items-center gap-2 text-sm font-semibold text-[#222222]">
                        <span className={`w-3 h-3 rounded-full border ${active ? "bg-[#222222] border-[#222222]" : "border-[#C9C1B4]"}`} aria-hidden />
                        {s.label}
                      </span>
                      <span className="block text-xs text-[#8A8A8A] mt-0.5 pl-5">{s.hint}</span>
                    </button>
                  );
                })}
              </div>
            </DetailSection>

            <DetailSection title="Request">
              <DetailList
                items={[
                  ["Service", SERVICE_LABEL[open.serviceType]],
                  ["Specialist", open.specialist || "No preference"],
                  ["Preferred days", <Chips items={open.days} />],
                  ["Preferred time", <Chips items={open.times} />],
                  ["Language", <Chips items={open.language} />],
                ]}
              />
            </DetailSection>

            <DetailSection title="What they would like help with">
              <div className="bg-white border border-[#E9E3D8] rounded-sm px-4 py-3 text-sm text-[#333] leading-relaxed whitespace-pre-wrap min-h-[64px]">
                {open.concern || <span className="text-[#A0A0A0]">Not described</span>}
              </div>
              <p className="text-xs text-[#8A8A8A] mt-1.5">Confidential. Visible only to the professionals serving this client (Privacy Policy §5).</p>
            </DetailSection>

            <DetailSection title="Internal note">
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Called 28 Nov, agreed Sat 11am video session, fee confirmed on WhatsApp"
                className="w-full bg-white border border-[#E3DCD0] rounded-sm px-3 py-2.5 text-sm outline-none focus:border-[#A38771] resize-y"
              />
              <div className="mt-2 flex justify-end">
                <button
                  onClick={saveNote}
                  disabled={saving || note === (open.adminNote || "")}
                  className="text-xs font-semibold px-4 py-2 bg-[#222222] text-white rounded-sm hover:bg-[#444] disabled:bg-[#D9D4CB] disabled:cursor-not-allowed"
                >
                  Save note
                </button>
              </div>
            </DetailSection>

            <DetailSection title="Consent & retention">
              <DetailList
                items={[
                  ["Consent given", open.consentAck ? "Yes, before sending" : "No"],
                  ["Deleted on", fmtDate(open.expiresAt)],
                ]}
              />
              <p className="text-xs text-[#8A8A8A] mt-1.5">
                Booking details are kept one year after the service ends, then deleted automatically (Privacy Policy §19).
              </p>
            </DetailSection>
          </>
        )}
      </Drawer>
    </div>
  );
}

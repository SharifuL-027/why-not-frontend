import { useEffect, useRef, useState, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Formatting                                                           */
/* ------------------------------------------------------------------ */

export const fmtDate = (d?: string | Date) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "—";

export const fmtDateTime = (d?: string | Date) =>
  d
    ? new Date(d).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

export function timeAgo(d?: string | Date) {
  if (!d) return "";
  const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.round(h / 24);
  if (days < 30) return `${days} d ago`;
  return fmtDate(d);
}

export function useDebounced<T>(value: T, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setV(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return v;
}

/* ------------------------------------------------------------------ */
/* Layout                                                               */
/* ------------------------------------------------------------------ */

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-6 mb-6 border-b border-[#E9E3D8]">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A38771] mb-1.5">{eyebrow}</p>
        <h1 className="font-serif text-2xl sm:text-[28px] text-[#222222] tracking-tight">{title}</h1>
        {description && <p className="text-sm text-[#6B6B6B] mt-1.5 max-w-2xl">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </header>
  );
}

export function StatTile({ label, value, hint, accent = false }: { label: string; value: ReactNode; hint?: string; accent?: boolean }) {
  return (
    <div className={`border rounded-sm px-4 py-3.5 ${accent ? "bg-[#222222] border-[#222222] text-[#F9F6F0]" : "bg-white border-[#E9E3D8]"}`}>
      <p className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${accent ? "text-[#D9CBBE]" : "text-[#8A8A8A]"}`}>{label}</p>
      <p className={`font-serif text-2xl mt-1 tabular-nums ${accent ? "text-white" : "text-[#222222]"}`}>{value}</p>
      {hint && <p className={`text-xs mt-0.5 ${accent ? "text-[#CFC6BB]" : "text-[#8A8A8A]"}`}>{hint}</p>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bg-white border border-[#E9E3D8] rounded-sm ${className}`}>{children}</div>;
}

/* ------------------------------------------------------------------ */
/* Filters                                                              */
/* ------------------------------------------------------------------ */

export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-2.5 md:flex-row md:items-center p-3 border-b border-[#EFECE5] bg-[#FCFAF6]">{children}</div>;
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="relative flex-1 min-w-0">
      <span className="sr-only">{placeholder}</span>
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0A0A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E3DCD0] rounded-sm outline-none focus:border-[#A38771] placeholder:text-[#A0A0A0]"
      />
    </label>
  );
}

export function SelectFilter({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  label: string;
}) {
  return (
    <label className="md:w-52">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 text-sm bg-white border border-[#E3DCD0] rounded-sm outline-none focus:border-[#A38771] cursor-pointer text-[#333]"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Segmented tabs, e.g. booking status filter with counts. */
export function Tabs<T extends string>({
  value,
  onChange,
  items,
}: {
  value: T;
  onChange: (v: T) => void;
  items: { value: T; label: string; count?: number }[];
}) {
  return (
    <div role="tablist" className="flex gap-1 overflow-x-auto -mb-px">
      {items.map((it) => {
        const active = it.value === value;
        return (
          <button
            key={it.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(it.value)}
            className={`shrink-0 px-3.5 py-2.5 text-sm border-b-2 transition-colors ${
              active ? "border-[#222222] text-[#222222] font-semibold" : "border-transparent text-[#777] hover:text-[#222222]"
            }`}
          >
            {it.label}
            {it.count !== undefined && (
              <span className={`ml-1.5 text-xs tabular-nums ${active ? "text-[#A38771]" : "text-[#A0A0A0]"}`}>{it.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Status                                                               */
/* ------------------------------------------------------------------ */

const TONES = {
  green: "bg-[#EEF4EA] text-[#3F6B35] border-[#D3E3CB]",
  amber: "bg-[#FBF3E4] text-[#8A5A12] border-[#EFDDB8]",
  grey: "bg-[#F3F1EC] text-[#5E5E5E] border-[#E3DED4]",
  blue: "bg-[#EAF0F6] text-[#2E5378] border-[#CFDDEA]",
  red: "bg-[#F9ECE8] text-[#9A3A22] border-[#EED2C9]",
  ink: "bg-[#222222] text-white border-[#222222]",
} as const;

export type Tone = keyof typeof TONES;

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-semibold border rounded-sm whitespace-nowrap ${TONES[tone]}`}>
      {children}
    </span>
  );
}

export function PaymentBadge({ status }: { status: string }) {
  const map: Record<string, [Tone, string]> = {
    paid: ["green", "Paid"],
    pending: ["amber", "Pending"],
    free: ["grey", "Free"],
  };
  const [tone, label] = map[status] || ["grey", status];
  return <Badge tone={tone}>{label}</Badge>;
}

/* ------------------------------------------------------------------ */
/* Table states & pagination                                            */
/* ------------------------------------------------------------------ */

export const th = "px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8A8A8A] whitespace-nowrap";
export const td = "px-4 py-3 align-top text-sm text-[#333]";

export function TableSkeleton({ cols, rows = 6 }: { cols: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="border-t border-[#F1EDE6]">
          {Array.from({ length: cols }).map((__, j) => (
            <td key={j} className="px-4 py-4">
              <div className="h-3 rounded-sm bg-[#F1EDE6] animate-pulse" style={{ width: `${50 + ((i * 7 + j * 13) % 45)}%` }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="py-16 px-6 text-center">
      <div className="mx-auto mb-3 w-10 h-10 rounded-full border border-[#E3DCD0] flex items-center justify-center text-[#A38771]" aria-hidden>
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M20 13V7a2 2 0 00-2-2H6a2 2 0 00-2 2v6m16 0v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4m16 0h-4l-2 3h-4l-2-3H4" />
        </svg>
      </div>
      <p className="font-medium text-[#222222]">{title}</p>
      <p className="text-sm text-[#777] mt-1">{text}</p>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="m-3 flex items-center justify-between gap-3 border border-[#EED2C9] bg-[#F9ECE8] text-[#7A2E1A] text-sm px-4 py-3 rounded-sm">
      <span>{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="text-xs font-semibold underline underline-offset-2 shrink-0">
          Try again
        </button>
      )}
    </div>
  );
}

/** Client-side paging for lists that are loaded in full (tests, batteries...). */
export function useClientPage<T>(items: T[], perPage = 10) {
  const [page, setPage] = useState(1);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const current = Math.min(page, totalPages);
  const pageItems = items.slice((current - 1) * perPage, current * perPage);
  return { page: current, setPage, totalPages, total, pageItems };
}

export function Pagination({ page, totalPages, total, onPage }: { page: number; totalPages: number; total: number; onPage: (p: number) => void }) {
  if (total === 0) return null;
  const btn = "px-3 py-1.5 text-sm border border-[#E3DCD0] rounded-sm bg-white hover:border-[#A38771] disabled:opacity-40 disabled:hover:border-[#E3DCD0] disabled:cursor-not-allowed";
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-[#EFECE5] text-sm text-[#6B6B6B]">
      <span className="tabular-nums">
        {total} {total === 1 ? "record" : "records"} · page {page} of {Math.max(totalPages, 1)}
      </span>
      <div className="flex gap-2">
        <button className={btn} disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </button>
        <button className={btn} disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Detail drawer                                                        */
/* ------------------------------------------------------------------ */

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <div className="absolute inset-0 bg-[#222222]/30" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        className="relative h-full w-full max-w-xl bg-[#FCFAF6] shadow-[-20px_0_40px_rgba(0,0,0,0.08)] flex flex-col outline-none"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E9E3D8] bg-white">
          <div className="min-w-0">
            <h2 className="font-serif text-xl text-[#222222] truncate">{title}</h2>
            {subtitle && <div className="text-sm text-[#6B6B6B] mt-0.5">{subtitle}</div>}
          </div>
          <button onClick={onClose} aria-label="Close" className="p-1.5 -m-1.5 text-[#777] hover:text-[#222222]">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-[#E9E3D8] bg-white">{footer}</div>}
      </div>
    </div>
  );
}

export function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A38771] mb-2.5">{title}</h3>
      {children}
    </section>
  );
}

export function DetailList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="bg-white border border-[#E9E3D8] rounded-sm divide-y divide-[#F1EDE6]">
      {items.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[140px_1fr] gap-3 px-4 py-2.5 text-sm">
          <dt className="text-[#8A8A8A]">{k}</dt>
          <dd className="text-[#222222] break-words">{v === undefined || v === null || v === "" ? "—" : v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function PaymentControl({
  status,
  busy,
  onChange,
}: {
  status: string;
  busy?: boolean;
  onChange: (s: "paid" | "pending" | "free") => void;
}) {
  const opts: ("pending" | "paid" | "free")[] = ["pending", "paid", "free"];
  return (
    <div className="inline-flex border border-[#E3DCD0] rounded-sm overflow-hidden bg-white" role="group" aria-label="Payment status">
      {opts.map((o) => (
        <button
          key={o}
          disabled={busy || status === o}
          onClick={() => onChange(o)}
          className={`px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors border-r last:border-r-0 border-[#E3DCD0] ${
            status === o ? "bg-[#222222] text-white" : "text-[#555] hover:bg-[#F6F2EB]"
          } disabled:cursor-default`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

/** Retention line shown on submission detail drawers (Privacy Policy §19). */
export function RetentionNote({ expiresAt, deletedAt }: { expiresAt?: string; deletedAt?: string }) {
  if (deletedAt) return <p className="text-xs text-[#9A3A22]">Report deleted on {fmtDate(deletedAt)} after its one-year retention period.</p>;
  if (!expiresAt) return null;
  return <p className="text-xs text-[#8A8A8A]">Report retained until {fmtDate(expiresAt)}, then deleted automatically (Privacy Policy §19).</p>;
}

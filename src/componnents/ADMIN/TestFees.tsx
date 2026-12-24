import { useCallback, useEffect, useState } from "react";
import { fetchAdminInstruments, updateInstrumentAdmin } from "../api/instruments";
import { fetchAmBatteriesAdmin, setAmBatteryPrice } from "../api/amBatteryAdmin";
import { fetchImageQuizzesAdmin, setImageQuizPrice } from "../api/imageQuizAdmin";
import { fetchCustomAdminList, updateCustomMeta } from "../api/comingSoon";
import { AdminPageHeader, Badge, Card, EmptyState, ErrorBanner, TableSkeleton, td, th } from "./ui/AdminUI";

interface FeeRow {
  slug: string;
  name: string;
  price: number;
  live: boolean;
}

interface FeeGroup {
  key: string;
  title: string;
  load: () => Promise<FeeRow[]>;
  /** Returns the saved price, plus a message when the server changed something else too. */
  save: (slug: string, price: number) => Promise<{ price: number; notice?: string }>;
}

const nameOf = (n: { bn?: string; en?: string } | undefined, slug: string) => n?.en || n?.bn || slug;
const published = (r: any): FeeRow => ({
  slug: r.slug,
  name: nameOf(r.name, r.slug),
  price: Number(r.price) || 0,
  live: r.status === "published",
});

const GROUPS: FeeGroup[] = [
  {
    key: "test",
    title: "Online assessments",
    load: async () =>
      ((await fetchAdminInstruments()).instruments || []).map((i: any) => ({
        slug: i.instrumentSlug,
        name: nameOf(i.instrumentName, i.instrumentSlug),
        price: Number(i.price) || 0,
        live: !!i.isActive,
      })),
    save: async (slug, price) => ({ price: (await updateInstrumentAdmin(slug, { price })).instrument.price }),
  },
  {
    key: "custom",
    title: "Custom assessments",
    load: async () => (await fetchCustomAdminList()).map(published),
    save: async (slug, price) => updateCustomMeta(slug, { price }),
  },
  {
    key: "selection",
    title: "Selection & recruitment",
    load: async () => (await fetchAmBatteriesAdmin()).map(published),
    save: async (slug, price) => setAmBatteryPrice(slug, price),
  },
  {
    key: "iq",
    title: "Intelligence tests",
    load: async () => (await fetchImageQuizzesAdmin()).map(published),
    save: async (slug, price) => setImageQuizPrice(slug, price),
  },
];

const errorText = (e: any, fallback: string) => e?.response?.data?.message || e?.message || fallback;

function FeeEditor({ row, save, onSaved }: { row: FeeRow; save: FeeGroup["save"]; onSaved: (price: number) => void }) {
  const [draft, setDraft] = useState(String(row.price));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const value = Number(draft);
  const valid = draft.trim() !== "" && Number.isInteger(value) && (value === 0 || (value >= 10 && value <= 500000));

  const submit = async (price: number) => {
    setBusy(true);
    setMessage(null);
    try {
      const saved = await save(row.slug, price);
      setDraft(String(saved.price));
      onSaved(saved.price);
      setMessage(saved.notice ? { ok: false, text: saved.notice } : { ok: true, text: "Saved" });
    } catch (e) {
      setMessage({ ok: false, text: errorText(e, "Could not save the fee.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid && value !== row.price) submit(value);
      }}
    >
      <div className="flex items-center gap-2">
        <span className="text-[#6B6B6B]">৳</span>
        <input
          type="number"
          min={0}
          step={1}
          value={draft}
          aria-label={`Fee for ${row.name}`}
          onChange={(e) => {
            setDraft(e.target.value);
            setMessage(null);
          }}
          className="w-24 px-2.5 py-1.5 text-sm bg-white border border-[#E3DCD0] rounded-sm outline-none focus:border-[#A38771] tabular-nums"
        />
        <button
          type="submit"
          disabled={busy || !valid || value === row.price}
          className="px-3 py-1.5 text-xs font-semibold rounded-sm bg-[#222222] text-white disabled:opacity-35 cursor-pointer disabled:cursor-default"
        >
          {busy ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          disabled={busy || row.price === 0}
          onClick={() => submit(0)}
          className="px-3 py-1.5 text-xs font-semibold rounded-sm border border-[#E3DCD0] text-[#333] hover:border-[#A38771] disabled:opacity-35 cursor-pointer disabled:cursor-default whitespace-nowrap"
        >
          Make free
        </button>
      </div>
      {!valid && <p className="mt-1.5 text-xs text-[#7A2E1A]">Enter 0 for free, or a whole amount from ৳10 to ৳500,000.</p>}
      {message && (
        <p role="status" className={`mt-1.5 text-xs ${message.ok ? "text-emerald-700" : "text-[#7A2E1A]"}`}>
          {message.text}
        </p>
      )}
    </form>
  );
}

function FeeTable({ group }: { group: FeeGroup }) {
  const [rows, setRows] = useState<FeeRow[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    setRows(null);
    group
      .load()
      .then(setRows)
      .catch((e) => setError(errorText(e, "Could not load these tests.")));
  }, [group]);
  useEffect(load, [load]);

  return (
    <section>
      <h2 className="font-serif text-lg text-[#222222] mb-3">{group.title}</h2>
      <Card className="overflow-x-auto">
        {error ? (
          <ErrorBanner message={error} onRetry={load} />
        ) : rows?.length === 0 ? (
          <EmptyState title="No tests here yet" text="Tests you add will show up here with their fee." />
        ) : (
          <table className="w-full min-w-[640px]">
            <thead className="bg-[#FCFAF6]">
              <tr>
                <th className={th}>Test</th>
                <th className={`${th} w-28`}>Status</th>
                <th className={`${th} w-28`}>Current fee</th>
                <th className={`${th} w-[330px]`}>Change fee</th>
              </tr>
            </thead>
            <tbody>
              {!rows ? (
                <TableSkeleton cols={4} rows={2} />
              ) : (
                rows.map((r) => (
                  <tr key={r.slug} className="border-t border-[#F1EDE6]">
                    <td className={`${td} font-medium`}>{r.name}</td>
                    <td className={td}>
                      <Badge tone={r.live ? "green" : "grey"}>{r.live ? "Live" : "Not live"}</Badge>
                    </td>
                    <td className={`${td} tabular-nums`}>{r.price > 0 ? `৳ ${r.price}` : "Free"}</td>
                    <td className={td}>
                      <FeeEditor
                        row={r}
                        save={group.save}
                        onSaved={(price) => setRows((all) => all && all.map((x) => (x.slug === r.slug ? { ...x, price } : x)))}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </Card>
    </section>
  );
}

/** Every test on the site with its own fee, whichever kind it is. */
export default function TestFees() {
  return (
    <div className="max-w-6xl mx-auto">
      <AdminPageHeader
        eyebrow="Manage"
        title="Test fees"
        description="Set the fee of each test separately. 0 makes a test free; a paid test must cost at least ৳10 (SSLCOMMERZ limit)."
      />
      <div className="space-y-9">
        {GROUPS.map((g) => (
          <FeeTable key={g.key} group={g} />
        ))}
      </div>
    </div>
  );
}

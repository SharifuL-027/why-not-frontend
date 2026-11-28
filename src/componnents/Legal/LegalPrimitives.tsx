import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { BUSINESS } from "../../config/legal";

/* ------------------------------------------------------------------ */
/* Inline helpers                                                       */
/* ------------------------------------------------------------------ */

const linkCls =
  "text-[#8A6E58] font-medium underline underline-offset-2 decoration-[#D9CBBE] hover:text-[#222222] hover:decoration-[#A38771] transition-colors";

/** Internal link to another page (e.g. /privacy) shown with its public URL text. */
export function PageLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className={linkCls}>
      {children}
    </Link>
  );
}

export function Email() {
  return (
    <a href={`mailto:${BUSINESS.email}`} className={linkCls}>
      {BUSINESS.email}
    </a>
  );
}

export function Phone() {
  return (
    <a href={BUSINESS.phoneHref} className={`${linkCls} whitespace-nowrap`}>
      {BUSINESS.phone}
    </a>
  );
}

export function WhatsApp() {
  return (
    <a href={BUSINESS.whatsappHref} target="_blank" rel="noopener noreferrer" className={`${linkCls} whitespace-nowrap`}>
      {BUSINESS.phone}
    </a>
  );
}

export function Site({ children = "https://www.whynotyoupsy.com" }: { children?: ReactNode }) {
  return (
    <Link to="/" className={linkCls}>
      {children}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Block elements                                                       */
/* ------------------------------------------------------------------ */

export function P({ children }: { children: ReactNode }) {
  return <p className="text-[15px] leading-7 text-[#3F3F3F] mb-4 last:mb-0">{children}</p>;
}

export function UL({ items }: { items: ReactNode[] }) {
  return (
    <ul className="mb-4 last:mb-0 space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 text-[15px] leading-7 text-[#3F3F3F]">
          <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#A38771]" aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="mb-5 last:mb-0 -mx-1 overflow-x-auto border border-[#EFECE5] rounded-sm bg-white">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <thead>
          <tr className="bg-[#F4EFE6]">
            {head.map((h) => (
              <th
                key={h}
                scope="col"
                className="px-4 py-3 font-semibold text-[#222222] border-b border-[#E5DED2] align-bottom"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-[#EFECE5] last:border-b-0 even:bg-[#FCFAF6]">
              {row.map((cell, j) => (
                <td
                  key={j}
                  className={`px-4 py-3 align-top leading-6 text-[#3F3F3F] ${j === 0 ? "font-medium text-[#222222]" : ""}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Highlighted box for the emergency / non-diagnosis notices. */
export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      role="note"
      className="mb-5 border border-[#E8C9B8] border-l-4 border-l-[#B4532A] bg-[#FBF1EA] px-5 py-4 rounded-sm"
    >
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9A4422] mb-2">{title}</p>
      <div className="[&_p]:text-[#3B2A22] [&_li_span]:text-[#3B2A22]">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page layout with Contents                                             */
/* ------------------------------------------------------------------ */

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

interface LegalPageProps {
  title: string;
  lastUpdated: string;
  intro: ReactNode;
  sections: LegalSection[];
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "0px 0px -70% 0px", threshold: 0 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps
  return active;
}

const OTHER_POLICIES = [
  { to: "/terms", label: "Terms of Service" },
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/refunds", label: "Refund Policy" },
];

export function LegalPage({ title, lastUpdated, intro, sections }: LegalPageProps) {
  const active = useActiveSection(sections.map((s) => s.id));

  const { hash } = useLocation();

  useEffect(() => {
    document.title = `${title} | WHY NOT YOU`;
  }, [title]);

  // Deep links such as /privacy#children: wait for ScrollToTop, then jump.
  useEffect(() => {
    if (!hash) return;
    const t = window.setTimeout(() => {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: "smooth" });
    }, 350);
    return () => window.clearTimeout(t);
  }, [hash]);

  const tocList = (onPick?: () => void) => (
    <ol className="space-y-0.5">
      {sections.map((s, i) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            onClick={onPick}
            className={`flex gap-2.5 py-1.5 pl-3 pr-2 text-[13px] leading-snug border-l-2 transition-colors ${
              active === s.id
                ? "border-[#A38771] text-[#222222] font-semibold bg-[#F4EFE6]"
                : "border-transparent text-[#5A5A5A] hover:text-[#222222] hover:border-[#D9CBBE]"
            }`}
          >
            <span className="w-5 shrink-0 tabular-nums text-[#A38771]">{i + 1}.</span>
            <span>{s.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="bg-[#F9F6F0] min-h-screen">
      {/* Header */}
      <header className="border-b border-[#EFECE5] bg-white/60">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 pt-10 lg:pt-20 pb-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A38771] mb-3">
            WHY NOT YOU · {BUSINESS.tagline}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#222222] tracking-tight mb-5">{title}</h1>
          <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#4A4A4A]">
            <div>
              <dt className="inline font-semibold text-[#222222]">Last updated: </dt>
              <dd className="inline">{lastUpdated}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-[#222222]">Effective from: </dt>
              <dd className="inline">the date of publication on whynotyoupsy.com</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-[#222222]">e-Trade Licence No.: </dt>
              <dd className="inline">{BUSINESS.licence}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-[#222222]">Website: </dt>
              <dd className="inline">
                <Site>www.whynotyoupsy.com</Site>
              </dd>
            </div>
          </dl>
          <nav aria-label="Other policies" className="mt-6 flex flex-wrap gap-2 print:hidden">
            {OTHER_POLICIES.map((p) => (
              <Link
                key={p.to}
                to={p.to}
                className={`text-xs font-semibold px-3 py-1.5 border rounded-sm transition-colors ${
                  p.label === title
                    ? "bg-[#222222] border-[#222222] text-[#F9F6F0]"
                    : "bg-white border-[#EFECE5] text-[#4A4A4A] hover:border-[#A38771] hover:text-[#222222]"
                }`}
              >
                {p.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-10 lg:py-14 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-12">
        {/* Mobile / tablet contents: collapsible */}
        <details className="lg:hidden mb-8 border border-[#EFECE5] bg-white rounded-sm group print:hidden">
          <summary className="cursor-pointer list-none flex items-center justify-between px-4 py-3 text-sm font-semibold text-[#222222]">
            Contents ({sections.length} sections)
            <span className="text-[#A38771] transition-transform group-open:rotate-180" aria-hidden>
              ▾
            </span>
          </summary>
          <div className="px-2 pb-3 max-h-[60vh] overflow-y-auto">{tocList()}</div>
        </details>

        {/* Desktop contents: sticky */}
        <aside className="hidden lg:block print:hidden">
          <nav aria-label="Contents" className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto pr-1">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#222222] mb-3 pl-3">Contents</p>
            {tocList()}
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="mt-4 block pl-3 text-xs text-[#8A6E58] hover:text-[#222222]"
            >
              ↑ Back to top
            </a>
          </nav>
        </aside>

        <article className="min-w-0 max-w-3xl">
          <div className="mb-10 [&_p]:text-base">{intro}</div>
          {sections.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-h`}
              className="scroll-mt-36 lg:scroll-mt-8 border-t border-[#EFECE5] pt-8 pb-6"
            >
              <h2 id={`${s.id}-h`} className="font-serif text-xl sm:text-2xl text-[#222222] mb-4 flex gap-3">
                <span className="text-[#A38771] tabular-nums">{i + 1}.</span>
                <span>{s.title}</span>
              </h2>
              {s.body}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}

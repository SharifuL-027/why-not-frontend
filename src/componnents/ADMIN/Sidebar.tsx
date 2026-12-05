import { useEffect, useState, type ReactNode } from "react";
import { NavLink, Link } from "react-router-dom";
import { fetchAdminOverview } from "../api/adminSubmissions";
import { ASSESSMENT_EDITOR, useAuthRole } from "../api/adminRole";

const BASE = "/dashboard/admin/why-not-you";

const Icon = ({ d }: { d: string }) => (
  <svg className="w-[18px] h-[18px] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d={d} />
  </svg>
);

const ICONS = {
  dashboard: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
  bookings: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  selection: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  intelligence: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z",
  battery: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0H5m14 0h2M5 21H3m4-14h6m-6 4h6m-6 4h4",
  image: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
  plus: "M12 4v16m8-8H4",
  clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  sales: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z",
  users: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
};

interface Item {
  title: string;
  path: string;
  icon: keyof typeof ICONS;
  end?: boolean;
  badge?: number;
  hint?: string;
}

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [overview, setOverview] = useState<{ newBookings: number; selectionWeek: number; intelligenceWeek: number } | null>(null);

  const role = useAuthRole();
  const editorOnly = role === ASSESSMENT_EDITOR;

  // Badge counts: refresh every minute while the panel is open (main admin only)
  useEffect(() => {
    if (role === undefined || editorOnly) return;
    let alive = true;
    const load = () =>
      fetchAdminOverview()
        .then((d) => alive && setOverview(d))
        .catch(() => alive && setOverview(null));
    load();
    const t = window.setInterval(load, 60_000);
    return () => {
      alive = false;
      window.clearInterval(t);
    };
  }, [role, editorOnly]);

  const allGroups: { label: string; items: Item[] }[] = [
    {
      label: "Overview",
      items: [
        { title: "Dashboard", path: BASE, icon: "dashboard", end: true },
        { title: "Sales & payments", path: `${BASE}/sales`, icon: "sales" },
      ],
    },
    {
      label: "Submissions & requests",
      items: [
        { title: "Session bookings", path: `${BASE}/bookings`, icon: "bookings", badge: overview?.newBookings, hint: "new" },
        { title: "Selection & recruitment", path: `${BASE}/selection-submissions`, icon: "selection", badge: overview?.selectionWeek, hint: "this week" },
        { title: "Intelligence assessments", path: `${BASE}/intelligence-submissions`, icon: "intelligence", badge: overview?.intelligenceWeek, hint: "this week" },
      ],
    },
    {
      label: "Manage",
      items: [
        { title: "Selection batteries", path: `${BASE}/am-battery`, icon: "battery", end: true },
        { title: "New battery", path: `${BASE}/am-battery/create`, icon: "plus" },
        { title: "Intelligence tests", path: `${BASE}/image-quiz`, icon: "image" },
        { title: "Custom assessments", path: `${BASE}/coming-soon`, icon: "clock", end: true },
        { title: "Add assessment", path: `${BASE}/coming-soon/create`, icon: "plus" },
        { title: "All users", path: `${BASE}/all-users`, icon: "users" },
      ],
    },
  ];

  // The assessment-only login sees just the custom-assessment pages.
  const groups = editorOnly
    ? [{ label: "Online assessment", items: allGroups.flatMap((g) => g.items).filter((it) => it.path.includes("/coming-soon")) }]
    : allGroups;

  const renderBadge = (item: Item, active: boolean): ReactNode => {
    if (!item.badge) return null;
    const urgent = item.hint === "new";
    return (
      <span
        title={`${item.badge} ${item.hint}`}
        className={`ml-auto min-w-[22px] px-1.5 py-0.5 text-[11px] font-semibold text-center rounded-full tabular-nums ${
          urgent ? "bg-[#B4532A] text-white" : active ? "bg-[#F1EBE2] text-[#8A6E58]" : "bg-[#EFE9DF] text-[#7A7A7A]"
        }`}
      >
        {item.badge > 99 ? "99+" : item.badge}
      </span>
    );
  };

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden sticky top-0 z-30 flex items-center justify-between bg-white text-[#222222] px-4 py-3 border-b border-[#EFECE5]">
        <span className="font-serif text-lg">WHY NOT YOU · Admin</span>
        <button onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu" className="relative p-1 hover:text-[#A38771]">
          {!!overview?.newBookings && !isOpen && <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-[#B4532A]" />}
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
      </div>

      {isOpen && <div className="fixed inset-0 bg-[#222222]/40 z-40 md:hidden" onClick={() => setIsOpen(false)} />}

      <aside
        className={`fixed md:sticky md:top-0 inset-y-0 left-0 z-50 w-64 h-screen bg-[#F6F2EB] border-r border-[#E9E3D8] text-[#222222] transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        } flex flex-col`}
      >
        <div className="px-5 pt-6 pb-5 border-b border-[#E9E3D8]">
          <p className="font-serif text-xl tracking-tight">WHY NOT YOU</p>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A38771] mt-0.5">Admin panel</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {groups.map((g) => (
            <div key={g.label}>
              <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#A09A90]">{g.label}</p>
              <ul className="space-y-0.5">
                {g.items.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.end}
                      onClick={() => setIsOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-sm text-[13.5px] transition-colors ${
                          isActive
                            ? "bg-white text-[#222222] font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.04)] border border-[#E9E3D8]"
                            : "text-[#555] border border-transparent hover:bg-white/70 hover:text-[#222222]"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className={isActive ? "text-[#A38771]" : "text-[#8C857A]"}>
                            <Icon d={ICONS[item.icon]} />
                          </span>
                          <span className="truncate">{item.title}</span>
                          {renderBadge(item, isActive)}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-[#E9E3D8]">
          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 bg-[#222222] hover:bg-[#444] text-[#F9F6F0] py-2.5 rounded-sm text-xs font-semibold uppercase tracking-[0.14em] group"
          >
            <svg className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to website
          </Link>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

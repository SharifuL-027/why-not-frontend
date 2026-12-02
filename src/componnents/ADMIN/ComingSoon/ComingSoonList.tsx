import { useEffect, useState } from "react";
import { Pagination, useClientPage } from "../ui/AdminUI";
import { Link } from "react-router-dom";
import {
  fetchComingSoonAdminList,
  setComingSoonStatus,
  deleteComingSoon,
  type ComingSoonAssessment,
} from "../../api/comingSoon";

const BASE = "/dashboard/admin/why-not-you/coming-soon";

export default function ComingSoonList() {
  const [rows, setRows] = useState<ComingSoonAssessment[]>([]);
  const paged = useClientPage(rows, 10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busySlug, setBusySlug] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetchComingSoonAdminList()
      .then((d) => {
        setRows(d);
        setError("");
      })
      .catch((err) => setError(err.message || "Failed to load the list."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggle = async (r: ComingSoonAssessment) => {
    setBusySlug(r.slug);
    try {
      const updated = await setComingSoonStatus(r.slug, r.status === "active" ? "draft" : "active");
      setRows((prev) => prev.map((x) => (x.slug === r.slug ? updated : x)));
    } catch (err: any) {
      alert(err.message || "Failed to change status.");
    } finally {
      setBusySlug(null);
    }
  };

  const handleDelete = async (r: ComingSoonAssessment) => {
    if (!confirm(`Delete "${r.name?.en || r.name?.bn}"? This cannot be undone.`)) return;
    setBusySlug(r.slug);
    try {
      await deleteComingSoon(r.slug);
      setRows((prev) => prev.filter((x) => x.slug !== r.slug));
    } catch (err: any) {
      alert(err.message || "Failed to delete.");
    } finally {
      setBusySlug(null);
    }
  };

  if (loading) return <div className="p-8 text-[#4A4A4A] font-medium tracking-wide">Loading...</div>;
  if (error) return <div className="p-8 text-red-500 font-medium">{error}</div>;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-0 font-sans pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#222222] tracking-wide">
          Coming Soon Assessments
        </h1>
        <Link
          to={`${BASE}/create`}
          className="bg-[#222222] hover:bg-[#A38771] text-[#F9F6F0] font-bold text-xs uppercase tracking-widest px-6 py-3.5 transition-colors duration-300 rounded-sm shadow-sm whitespace-nowrap text-center"
        >
          + New Assessment
        </Link>
      </div>
      <p className="text-sm text-[#7A7A7A] mb-8 max-w-2xl">
        Published assessments appear on the Online Assessment page only as a cover image with a
        "Coming Soon" label. Visitors cannot see or answer the questions. They become available once
        the report work is done.
      </p>

      {rows.length === 0 ? (
        <div className="bg-white border border-[#EFECE5] rounded-sm p-12 text-center text-[#4A4A4A] text-sm shadow-sm">
          No coming soon assessments yet.
        </div>
      ) : (
        <div className="bg-white border border-[#EFECE5] rounded-sm shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-[#F9F6F0] text-[#4A4A4A] text-xs uppercase tracking-widest border-b border-[#EFECE5]">
              <tr>
                <th className="px-6 py-4 font-bold">Cover</th>
                <th className="px-6 py-4 font-bold">Name</th>
                <th className="px-6 py-4 font-bold">Questions</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {paged.pageItems.map((r) => (
                <tr key={r._id} className="hover:bg-[#F9F6F0]/50 transition-colors">
                  <td className="px-6 py-3">
                    {r.coverImage ? (
                      <img src={r.coverImage} alt="" className="w-20 h-[60px] object-cover rounded-sm border border-[#EFECE5]" />
                    ) : (
                      <div className="w-20 h-[60px] rounded-sm border border-dashed border-[#D9D2C5] text-[10px] text-[#A09A90] flex items-center justify-center">
                        No cover
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-3 font-bold text-[#222222]">
                    <div>{r.name?.en || r.name?.bn}</div>
                    <div className="text-xs text-gray-400 font-mono mt-0.5">{r.slug}</div>
                  </td>
                  <td className="px-6 py-3 text-[#4A4A4A] font-bold">{r.questions?.length || 0}</td>
                  <td className="px-6 py-3">
                    <button
                      disabled={busySlug === r.slug}
                      onClick={() => handleToggle(r)}
                      title={r.status === "active" ? "Click to move back to draft" : "Click to publish"}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-sm uppercase tracking-widest transition-colors shadow-sm disabled:opacity-50 ${
                        r.status === "active"
                          ? "bg-[#222222] text-[#F9F6F0] hover:bg-[#4A4A4A]"
                          : "bg-amber-500/10 text-amber-800 border border-amber-500/30 hover:bg-amber-500/20"
                      }`}
                    >
                      {r.status === "active" ? "Published" : "Draft"}
                    </button>
                  </td>
                  <td className="px-6 py-3 text-right space-x-5">
                    <Link
                      to={`${BASE}/${r.slug}`}
                      className="text-[#A38771] hover:text-[#222222] text-xs font-bold uppercase tracking-widest transition-colors"
                    >
                      Edit & Questions
                    </Link>
                    <button
                      disabled={busySlug === r.slug}
                      onClick={() => handleDelete(r)}
                      className="text-red-500 hover:text-red-700 text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={paged.page} totalPages={paged.totalPages} total={paged.total} onPage={paged.setPage} />
        </div>
      )}
    </div>
  );
}

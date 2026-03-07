import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import { useDeleteTurfMutation, useGetTurfsQuery } from "../services/turfApi";
import { isApprovedOwner } from "../utils/accessControl";

const getOwnerIdCandidates = (turf) =>
  [
    turf?.owner?.id,
    turf?.owner_id,
    turf?.owner,
    turf?.created_by?.id,
    turf?.created_by_id,
    turf?.user?.id,
    turf?.user_id,
    turf?.added_by?.id,
    turf?.added_by_id,
  ]
    .filter((v) => v != null)
    .map((v) => String(v));

export default function OwnerTurfs() {
  const user = useSelector((state) => state.auth.user);
  const ownerId = user?.id ?? user?.user_id;
  const { data: turfsData } = useGetTurfsQuery();
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [actionError, setActionError] = useState("");
  const [deleteTurf, { isLoading: isDeleting }] = useDeleteTurfMutation();

  const turfs = useMemo(() => {
    if (Array.isArray(turfsData)) return turfsData;
    if (Array.isArray(turfsData?.turfs)) return turfsData.turfs;
    if (Array.isArray(turfsData?.results)) return turfsData.results;
    return [];
  }, [turfsData]);

  const ownedTurfs = useMemo(
    () =>
      turfs.filter((turf) => {
        const ids = getOwnerIdCandidates(turf);
        return ownerId && ids.includes(String(ownerId));
      }),
    [ownerId, turfs]
  );

  const filteredTurfs = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return ownedTurfs.filter((turf) => {
      const matchesSearch =
        !query ||
        String(turf?.name || "").toLowerCase().includes(query) ||
        String(turf?.location || turf?.address?.city || "")
          .toLowerCase()
          .includes(query);
      const turfStatus = String(turf?.status || "").toLowerCase();
      const matchesStatus = !statusFilter || turfStatus === String(statusFilter).toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [ownedTurfs, searchText, statusFilter]);

  if (!user) return <Navigate to="/" replace />;
  if (!isApprovedOwner(user)) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
        <p className="text-gray-600 mt-2">Only approved owners can access this page.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50 pt-10">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">My Turfs</h1>
            <p className="text-slate-600">View and manage your turfs.</p>
          </div>
          <div className="flex gap-2">
            <Link
              to="/owner/dashboard"
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Back Dashboard
            </Link>
            {/* <Link
              to="/owner/add-turf"
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Add Turf
            </Link> */}
          </div>
        </div>

        {actionError && <p className="mt-4 text-sm text-red-600">{actionError}</p>}

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search by turf name or location"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
            />
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 px-2 py-2">
              <button
                type="button"
                onClick={() => setStatusFilter("")}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  statusFilter === ""
                    ? "bg-slate-900 text-white"
                    : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("active")}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  statusFilter === "active"
                    ? "bg-emerald-700 text-white"
                    : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                Active
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("inactive")}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  statusFilter === "inactive"
                    ? "bg-rose-700 text-white"
                    : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                Inactive
              </button>
            </div>
          </div>

          {filteredTurfs.length === 0 ? (
            <p className="text-sm text-slate-500">No owned turfs found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-180 text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2">ID</th>
                    <th className="py-2">Name</th>
                    <th className="py-2">Location</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTurfs.map((t) => (
                    <tr key={t.id} className="border-b border-slate-100">
                      <td className="py-3 font-semibold text-slate-900">#{t.id}</td>
                      <td className="py-3 text-slate-700">{t.name || "-"}</td>
                      <td className="py-3 text-slate-600">{t.location || t.address?.city || "-"}</td>
                      <td className="py-3 text-slate-600">{t.status || "-"}</td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-2">
                          <Link
                            to={`/owner/turfs/${t.id}`}
                            className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            View Detail
                          </Link>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={async () => {
                              setActionError("");
                              const ok = window.confirm(`Delete turf "${t.name || "this turf"}"?`);
                              if (!ok) return;
                              try {
                                await deleteTurf(t.id).unwrap();
                              } catch (err) {
                                const msg =
                                  err?.data?.detail || err?.data?.message || "Failed to delete turf.";
                                setActionError(msg);
                              }
                            }}
                            className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                          >
                            {isDeleting ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

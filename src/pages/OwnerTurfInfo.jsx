import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router-dom";
import { useGetTurfDetailQuery, useGetTurfsQuery, useUpdateTurfMutation } from "../services/turfApi";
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

const getErrorMessage = (err, fallback) => {
  const detail = err?.data?.detail;
  if (typeof detail === "string" && detail.trim()) return detail;
  if (Array.isArray(detail)) return detail.join(", ");
  if (detail && typeof detail === "object") {
    const first = Object.values(detail).flat().filter(Boolean)[0];
    if (typeof first === "string" && first.trim()) return first;
  }
  const message = err?.data?.message;
  if (typeof message === "string" && message.trim()) return message;
  return fallback;
};

export default function OwnerTurfInfo() {
  const user = useSelector((state) => state.auth.user);
  const ownerId = user?.id ?? user?.user_id;
  const { turfId } = useParams();

  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [turfEditDraft, setTurfEditDraft] = useState({});

  const { data: turfsData, isLoading: isTurfsLoading } = useGetTurfsQuery();
  const {
    data: turfDetail,
    isLoading: isDetailLoading,
    isError: isDetailError,
    refetch: refetchTurfDetail,
  } = useGetTurfDetailQuery(turfId, { skip: !turfId });

  const [updateTurf, { isLoading: isSavingTurf }] = useUpdateTurfMutation();

  const turfs = useMemo(() => {
    if (Array.isArray(turfsData)) return turfsData;
    if (Array.isArray(turfsData?.turfs)) return turfsData.turfs;
    if (Array.isArray(turfsData?.results)) return turfsData.results;
    return [];
  }, [turfsData]);

  const turfFromList = useMemo(
    () => turfs.find((t) => String(t?.id) === String(turfId)) || null,
    [turfId, turfs]
  );

  const isOwnerOfTurf = useMemo(() => {
    if (!ownerId) return false;
    const fromDetail = turfDetail ? getOwnerIdCandidates(turfDetail) : [];
    const fromList = turfFromList ? getOwnerIdCandidates(turfFromList) : [];
    return [...fromDetail, ...fromList].includes(String(ownerId));
  }, [ownerId, turfDetail, turfFromList]);

  const turfEdit = useMemo(
    () => ({
      name: turfEditDraft?.name ?? turfDetail?.name ?? "",
      location: turfEditDraft?.location ?? turfDetail?.location ?? "",
      open_time:
        turfEditDraft?.open_time ??
        String(turfDetail?.open_time || "").slice(0, 5),
      close_time:
        turfEditDraft?.close_time ??
        String(turfDetail?.close_time || "").slice(0, 5),
      status: turfEditDraft?.status ?? turfDetail?.status ?? "active",
    }),
    [turfDetail, turfEditDraft]
  );

  if (!user) return <Navigate to="/" replace />;
  if (!isApprovedOwner(user)) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
        <p className="text-gray-600 mt-2">Only approved owners can access this page.</p>
      </div>
    );
  }

  if (!isDetailLoading && !isTurfsLoading && turfDetail && !isOwnerOfTurf) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
        <p className="text-gray-600 mt-2">This turf does not belong to your account.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50 pt-10">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">Turf Detail</h1>
          <div className="flex gap-2">
            <Link
              to={`/owner/turfs/${turfId}`}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Back
            </Link>
            <button
              type="button"
              onClick={() => refetchTurfDetail()}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>
        </div>

        {actionError && <p className="mt-4 text-sm text-red-600">{actionError}</p>}

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {actionNotice && <p className="mb-3 text-xs font-semibold text-emerald-700">{actionNotice}</p>}
          {isDetailLoading ? (
            <p className="text-sm text-slate-500">Loading turf detail...</p>
          ) : isDetailError ? (
            <p className="text-sm text-red-600">Failed to load turf detail.</p>
          ) : !turfDetail ? (
            <p className="text-sm text-slate-500">Turf not found.</p>
          ) : (
            <div className="space-y-6">
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-160 text-left text-sm">
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <th className="w-56 bg-slate-50 px-4 py-3 font-semibold text-slate-700">Turf ID</th>
                      <td className="px-4 py-3 text-slate-700">#{turfDetail.id}</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <th className="bg-slate-50 px-4 py-3 font-semibold text-slate-700">Name</th>
                      <td className="px-4 py-3 text-slate-700">{turfDetail.name || "-"}</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <th className="bg-slate-50 px-4 py-3 font-semibold text-slate-700">Location</th>
                      <td className="px-4 py-3 text-slate-700">{turfDetail.location || "-"}</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <th className="bg-slate-50 px-4 py-3 font-semibold text-slate-700">Open Time</th>
                      <td className="px-4 py-3 text-slate-700">{turfDetail.open_time || "-"}</td>
                    </tr>
                    <tr>
                      <th className="bg-slate-50 px-4 py-3 font-semibold text-slate-700">Close Time</th>
                      <td className="px-4 py-3 text-slate-700">{turfDetail.close_time || "-"}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold text-slate-700">
                  Turf Name
                  <input
                    value={turfEdit.name}
                    onChange={(e) => setTurfEditDraft((prev) => ({ ...prev, name: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Location
                  <input
                    value={turfEdit.location}
                    onChange={(e) => setTurfEditDraft((prev) => ({ ...prev, location: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Open Time
                  <input
                    type="time"
                    value={turfEdit.open_time}
                    onChange={(e) => setTurfEditDraft((prev) => ({ ...prev, open_time: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Close Time
                  <input
                    type="time"
                    value={turfEdit.close_time}
                    onChange={(e) => setTurfEditDraft((prev) => ({ ...prev, close_time: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </label>
                <div>
                  <p className="text-sm font-semibold text-slate-700">Status</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setTurfEditDraft((prev) => ({ ...prev, status: "active" }))}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        turfEdit.status === "active"
                          ? "bg-emerald-700 text-white"
                          : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      Active
                    </button>
                    <button
                      type="button"
                      onClick={() => setTurfEditDraft((prev) => ({ ...prev, status: "inactive" }))}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        turfEdit.status === "inactive"
                          ? "bg-rose-700 text-white"
                          : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      Inactive
                    </button>
                  </div>
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    disabled={isSavingTurf}
                    onClick={async () => {
                      setActionError("");
                      setActionNotice("");
                      try {
                        await updateTurf({ turfId: turfDetail.id, ...turfEdit }).unwrap();
                        setActionNotice("Turf updated.");
                        await refetchTurfDetail();
                        setTurfEditDraft({});
                      } catch (err) {
                        setActionError(getErrorMessage(err, "Failed to update turf."));
                      }
                    }}
                    className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    {isSavingTurf ? "Saving..." : "Save Turf"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

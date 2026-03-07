import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  useCreateGroundMutation,
  useDeleteGroundMutation,
  useGetGroundsQuery,
  useGetTurfDetailQuery,
  useGetTurfsQuery,
  useUpdateGroundMutation,
} from "../services/turfApi";
import { isApprovedOwner } from "../utils/accessControl";

const sportOptions = [
  "badminton",
  "basketball",
  "cricket",
  "football",
  "cricket_football",
  "tennis",
];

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

const getGroundTurfId = (ground) =>
  String(ground?.turf_id ?? ground?.turf?.id ?? ground?.turf ?? "");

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

export default function OwnerTurfGrounds() {
  const user = useSelector((state) => state.auth.user);
  const ownerId = user?.id ?? user?.user_id;
  const { turfId } = useParams();

  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [editingGroundId, setEditingGroundId] = useState(null);
  const [groundEdit, setGroundEdit] = useState({
    name: "",
    sport_type: "badminton",
    price_per_hour: "",
  });
  const [newGround, setNewGround] = useState({
    name: "",
    sport_type: "badminton",
    price_per_hour: "",
  });

  const { data: turfsData, isLoading: isTurfsLoading } = useGetTurfsQuery();
  const { data: turfDetail, isLoading: isDetailLoading } = useGetTurfDetailQuery(turfId, {
    skip: !turfId,
  });
  const { data: groundsData, refetch: refetchGrounds } = useGetGroundsQuery(
    { turfId },
    { skip: !turfId }
  );

  const [createGround, { isLoading: isAddingGround }] = useCreateGroundMutation();
  const [updateGround, { isLoading: isSavingGround }] = useUpdateGroundMutation();
  const [deleteGround, { isLoading: isDeletingGround }] = useDeleteGroundMutation();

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

  const detailGrounds = useMemo(() => {
    const fromDetail = [
      ...(Array.isArray(turfDetail?.grounds) ? turfDetail.grounds : []),
      ...(Array.isArray(turfDetail?.grounds_list) ? turfDetail.grounds_list : []),
      ...(Array.isArray(turfDetail?.ground_set) ? turfDetail.ground_set : []),
    ];
    const fromApi = Array.isArray(groundsData)
      ? groundsData
      : Array.isArray(groundsData?.results)
      ? groundsData.results
      : Array.isArray(groundsData?.grounds)
      ? groundsData.grounds
      : [];
    const merged = [...fromDetail, ...fromApi];
    const map = new Map();
    merged.forEach((g, idx) => {
      const key = String(g?.id ?? g?.ground_id ?? `idx-${idx}`);
      if (!map.has(key)) map.set(key, g);
    });
    return Array.from(map.values()).filter((g) => {
      const tid = getGroundTurfId(g);
      return !tid || tid === String(turfId);
    });
  }, [groundsData, turfDetail, turfId]);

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
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">All Grounds</h1>
          <div className="flex gap-2">
            <Link
              to={`/owner/turfs/${turfId}`}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Back
            </Link>
            <button
              type="button"
              onClick={() => refetchGrounds()}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>
        </div>

        {actionError && <p className="mt-4 text-sm text-red-600">{actionError}</p>}
        {actionNotice && <p className="mt-4 text-sm font-semibold text-emerald-700">{actionNotice}</p>}

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h4 className="text-sm font-semibold text-slate-900">Add New Ground</h4>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <input
              value={newGround.name}
              onChange={(e) => setNewGround((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Ground name"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <select
              value={newGround.sport_type}
              onChange={(e) => setNewGround((prev) => ({ ...prev, sport_type: e.target.value }))}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              {sportOptions.map((sport) => (
                <option key={sport} value={sport}>
                  {sport.replace(/_/g, " ")}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              value={newGround.price_per_hour}
              onChange={(e) => setNewGround((prev) => ({ ...prev, price_per_hour: e.target.value }))}
              placeholder="Price per hour"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="button"
            disabled={isAddingGround}
            onClick={async () => {
              setActionError("");
              setActionNotice("");
              if (!newGround.name || !newGround.sport_type || !newGround.price_per_hour) {
                setActionError("Fill all new ground fields.");
                return;
              }
              try {
                await createGround({
                  turf: Number(turfId),
                  name: newGround.name,
                  sport_type: newGround.sport_type,
                  price_per_hour: Number(newGround.price_per_hour),
                }).unwrap();
                setActionNotice("Ground added.");
                setNewGround({ name: "", sport_type: newGround.sport_type, price_per_hour: "" });
                await refetchGrounds();
              } catch (err) {
                setActionError(getErrorMessage(err, "Failed to add ground."));
              }
            }}
            className="mt-3 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
          >
            {isAddingGround ? "Adding..." : "Add Ground"}
          </button>
        </div>

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-900">Grounds</h4>
          {detailGrounds.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">No grounds found.</p>
          ) : (
            <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full min-w-180 text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Sport</th>
                    <th className="px-4 py-3">Price/Hour</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {detailGrounds.map((ground) => {
                    const isEditing = String(editingGroundId) === String(ground.id);
                    return (
                      <tr key={ground.id} className="border-b border-slate-100">
                        <td className="px-4 py-3 font-semibold text-slate-900">#{ground.id}</td>
                        <td className="px-4 py-3 text-slate-700">
                          {isEditing ? (
                            <input
                              value={groundEdit.name}
                              onChange={(e) => setGroundEdit((prev) => ({ ...prev, name: e.target.value }))}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                            />
                          ) : (
                            ground.name || "-"
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {isEditing ? (
                            <select
                              value={groundEdit.sport_type}
                              onChange={(e) =>
                                setGroundEdit((prev) => ({ ...prev, sport_type: e.target.value }))
                              }
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                            >
                              {sportOptions.map((sport) => (
                                <option key={sport} value={sport}>
                                  {sport.replace(/_/g, " ")}
                                </option>
                              ))}
                            </select>
                          ) : (
                            ground.sport_type || "-"
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {isEditing ? (
                            <input
                              type="number"
                              min="0"
                              value={groundEdit.price_per_hour}
                              onChange={(e) =>
                                setGroundEdit((prev) => ({ ...prev, price_per_hour: e.target.value }))
                              }
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                            />
                          ) : (
                            `Rs. ${ground.price_per_hour ?? "-"}`
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {isEditing ? (
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={isSavingGround}
                                onClick={async () => {
                                  setActionError("");
                                  setActionNotice("");
                                  try {
                                    await updateGround({
                                      groundId: ground.id,
                                      name: groundEdit.name,
                                      sport_type: groundEdit.sport_type,
                                      price_per_hour: Number(groundEdit.price_per_hour),
                                    }).unwrap();
                                    setActionNotice("Ground updated.");
                                    setEditingGroundId(null);
                                    await refetchGrounds();
                                  } catch (err) {
                                    setActionError(getErrorMessage(err, "Failed to update ground."));
                                  }
                                }}
                                className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                              >
                                {isSavingGround ? "Saving..." : "Save"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingGroundId(null)}
                                className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingGroundId(ground.id);
                                  setGroundEdit({
                                    name: ground.name || "",
                                    sport_type: ground.sport_type || "badminton",
                                    price_per_hour: String(ground.price_per_hour ?? ""),
                                  });
                                }}
                                className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                Edit Ground
                              </button>
                              <button
                                type="button"
                                disabled={isDeletingGround}
                                onClick={async () => {
                                  setActionError("");
                                  setActionNotice("");
                                  const ok = window.confirm(
                                    `Delete ground "${ground?.name || `#${ground?.id}`}"?`
                                  );
                                  if (!ok) return;
                                  try {
                                    await deleteGround(ground.id).unwrap();
                                    setActionNotice("Ground deleted.");
                                    await refetchGrounds();
                                  } catch (err) {
                                    setActionError(getErrorMessage(err, "Failed to delete ground."));
                                  }
                                }}
                                className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                              >
                                {isDeletingGround ? "Deleting..." : "Delete Ground"}
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

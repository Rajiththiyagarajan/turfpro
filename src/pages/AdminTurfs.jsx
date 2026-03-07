import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import {
  useDeleteTurfMutation,
  useGetTurfsQuery,
  useGetUserProfileQuery,
  useGetUsersQuery,
} from "../services/turfApi";

const getOwnerName = (owner) => {
  if (!owner) return "-";
  if (typeof owner === "string") return owner;
  if (typeof owner === "number") return `#${owner}`;
  return (
    owner.full_name ||
    `${owner.first_name || ""} ${owner.last_name || ""}`.trim() ||
    owner.name ||
    owner.username ||
    owner.email ||
    `#${owner.id || "-"}`
  );
};

const extractEntityId = (value) => {
  if (value == null) return null;
  if (typeof value === "number") return String(value);
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? trimmed : null;
  }
  if (typeof value === "object") {
    const candidate =
      value.id ?? value.user_id ?? value.owner_id ?? value.created_by_id ?? value.pk;
    return candidate != null ? String(candidate) : null;
  }
  return null;
};

const resolveTurfOwnerName = (turf, usersById) => {
  const directName = [
    turf?.owner_name,
    turf?.owner_full_name,
    turf?.owner_username,
    turf?.owner_email,
    turf?.owner?.full_name,
    turf?.owner?.name,
    turf?.owner?.username,
    turf?.owner?.email,
    turf?.owner_user?.full_name,
    turf?.owner_user?.name,
    turf?.owner_user?.username,
    turf?.owner_user?.email,
  ].find((v) => typeof v === "string" && v.trim());
  if (directName) return directName;

  if (turf?.owner && typeof turf.owner === "object") {
    return getOwnerName(turf.owner);
  }

  const ownerIds = [
    turf?.owner_id,
    turf?.owner,
    turf?.owner?.id,
    turf?.created_by_id,
    turf?.created_by,
    turf?.created_by?.id,
    turf?.user_id,
    turf?.user,
    turf?.user?.id,
    turf?.added_by_id,
    turf?.added_by,
    turf?.added_by?.id,
    turf?.owner_user?.id,
    turf?.created_by_user?.id,
    turf?.added_by_user?.id,
  ]
    .map(extractEntityId)
    .filter(Boolean);

  for (const ownerId of ownerIds) {
    const ownerFromUsers = usersById.get(ownerId);
    if (ownerFromUsers) return getOwnerName(ownerFromUsers);
  }

  if (ownerIds.length > 0) return `#${ownerIds[0]}`;
  return "-";
};

export default function AdminTurfs() {
  const user = useSelector((state) => state.auth.user);
  const [searchParams] = useSearchParams();
  const [actionError, setActionError] = useState("");

  const {
    data: turfsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetTurfsQuery();
  const [deleteTurf, { isLoading: isDeleting }] = useDeleteTurfMutation();
  const { data: usersData } = useGetUsersQuery();
  const { data: profileData } = useGetUserProfileQuery();

  const turfs = useMemo(() => {
    if (Array.isArray(turfsData)) return turfsData;
    if (Array.isArray(turfsData?.turfs)) return turfsData.turfs;
    if (Array.isArray(turfsData?.results)) return turfsData.results;
    return [];
  }, [turfsData]);
  const users = useMemo(() => {
    if (Array.isArray(usersData)) return usersData;
    if (Array.isArray(usersData?.users)) return usersData.users;
    if (Array.isArray(usersData?.results)) return usersData.results;
    return [];
  }, [usersData]);
  const usersById = useMemo(
    () => new Map(users.map((u) => [String(u.id), u])),
    [users]
  );
  const usersFromProfile = useMemo(() => {
    if (Array.isArray(profileData?.users)) return profileData.users;
    if (Array.isArray(profileData?.results)) return profileData.results;
    if (Array.isArray(profileData)) return profileData;
    return [];
  }, [profileData]);
  const turfOwnerByTurfId = useMemo(() => {
    const map = new Map();
    usersFromProfile.forEach((u) => {
      const candidates = [
        u?.turfs,
        u?.owned_turfs,
        u?.turf_set,
        u?.owner_turfs,
      ];
      candidates.forEach((list) => {
        if (!Array.isArray(list)) return;
        list.forEach((turf) => {
          const turfId = turf?.id ?? turf?.turf_id ?? turf;
          if (turfId != null && !map.has(String(turfId))) {
            map.set(String(turfId), u);
          }
        });
      });
    });
    return map;
  }, [usersFromProfile]);
  const ownerFilterId = String(searchParams.get("ownerId") || "").trim();
  const filteredTurfs = useMemo(() => {
    if (!ownerFilterId) return turfs;
    return turfs.filter((t) => {
      const ids = [
        t?.owner_id,
        t?.owner?.id,
        t?.owner,
        t?.user_id,
        t?.user?.id,
        t?.created_by_id,
        t?.created_by?.id,
        t?.added_by_id,
        t?.added_by?.id,
      ]
        .map(extractEntityId)
        .filter(Boolean);
      if (ids.includes(ownerFilterId)) return true;
      const ownerFromProfile = turfOwnerByTurfId.get(String(t?.id));
      const ownerFromProfileId = extractEntityId(ownerFromProfile?.id ?? ownerFromProfile?.user_id);
      return ownerFromProfileId === ownerFilterId;
    });
  }, [ownerFilterId, turfOwnerByTurfId, turfs]);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (user.role !== "admin") {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
        <p className="text-gray-600 mt-2">Admin access only.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50 pt-10">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
            Admin
          </p>
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">Turfs</h1>
          <p className="text-slate-600">
            View all turfs and fetch single turf detail.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap gap-2">
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Dashboard
            </Link>
            <button
              type="button"
              onClick={() => {
                setActionError("");
                refetch();
              }}
              className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Refresh List
            </button>
          </div>
          {actionError && (
            <p className="mt-3 text-sm text-red-600">{actionError}</p>
          )}

          {isLoading ? (
            <p className="mt-4 text-sm text-slate-500">Loading turfs...</p>
          ) : isError ? (
            <p className="mt-4 text-sm text-red-600">
              Failed to load turfs.
              {error?.status ? ` Status: ${error.status}.` : ""}
            </p>
          ) : filteredTurfs.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No turfs found.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-190 text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2">ID</th>
                    <th className="py-2">Name</th>
                    <th className="py-2">Location</th>
                    <th className="py-2">Owner</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTurfs.map((t) => (
                    <tr key={t.id} className="border-b border-slate-100">
                      <td className="py-3 font-semibold text-slate-900">#{t.id}</td>
                      <td className="py-3 text-slate-700">{t.name || "-"}</td>
                      <td className="py-3 text-slate-600">
                        {t.location || t.address?.city || "-"}
                      </td>
                      <td className="py-3 text-slate-600">
                        {resolveTurfOwnerName(t, usersById) !== "-"
                          ? resolveTurfOwnerName(t, usersById)
                          : getOwnerName(turfOwnerByTurfId.get(String(t.id)))}
                      </td>
                      <td className="py-3 text-slate-600">{t.status || "-"}</td>
                      <td className="py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/admin/turfs/${t.id}`}
                            className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            View Turf
                          </Link>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={async () => {
                              setActionError("");
                              const ok = window.confirm(
                                `Delete turf "${t.name || `#${t.id}`}"?`
                              );
                              if (!ok) return;
                              try {
                                await deleteTurf(t.id).unwrap();
                                refetch();
                              } catch (err) {
                                const msg =
                                  err?.data?.detail ||
                                  err?.data?.message ||
                                  "Failed to delete turf.";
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

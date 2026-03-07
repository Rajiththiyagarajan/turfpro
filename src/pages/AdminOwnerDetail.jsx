import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  useAdminAllBookingsQuery,
  useAdminPatchUserMutation,
  useAdminReviewOwnerRequestMutation,
  useGetTurfsQuery,
  useGetUserByIdQuery,
  useGetUserProfileQuery,
} from "../services/turfApi";
import {
  getOwnerRequestStatus,
  isOwnerCandidate,
} from "../utils/accessControl";

const collectIds = (...values) =>
  values
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .filter((v) => v != null)
    .map((v) => String(v));

const normalizeId = (value) => {
  if (value == null) return null;
  if (typeof value === "object") {
    const nested =
      value?.id ??
      value?.application_id ??
      value?.request_id ??
      value?.owner_application_id ??
      value?.owner_request_id ??
      value?.pk ??
      value?.url ??
      null;
    return normalizeId(nested);
  }
  const asString = String(value).trim();
  if (!asString) return null;
  const fromUrlTail = asString.match(/\/(\d+)\/?$/);
  if (fromUrlTail) return fromUrlTail[1];
  return asString;
};

const getOwnerRequestId = (u) =>
  normalizeId(
    u?.owner_request_id ??
      u?.request_id ??
      u?.ownerRequest?.id ??
      u?.ownerRequest?.request_id ??
      u?.owner_request?.id ??
      u?.owner_request?.request_id ??
      u?.owner_request?.owner_request_id ??
      u?.owner_request?.pk ??
      u?.owner_request?.url ??
      u?.owner_application_id ??
      u?.application_id ??
      u?.owner_application?.id ??
      u?.owner_application?.application_id ??
      u?.owner_application?.owner_application_id ??
      u?.owner_application?.pk ??
      u?.owner_application?.url ??
      u?.ownerApplication?.id ??
      u?.ownerApplication?.application_id ??
      null
  );

const buildFallbackPatchPayloads = (status) => {
  const normalizedStatus = String(status || "").toLowerCase();
  if (normalizedStatus === "approved") {
    return [
      {
        owner_request_status: "approved",
        request_status: "approved",
        owner_status: "approved",
        requested_role: "owner",
        role: "owner",
        is_owner: true,
      },
    ];
  }

  return [
    {
      owner_request_status: normalizedStatus,
      request_status: normalizedStatus,
      owner_status: normalizedStatus,
      requested_role: "owner",
      role: "user",
      is_owner: false,
      owner_requested: true,
    },
    {
      owner_request_status: normalizedStatus,
      request_status: normalizedStatus,
      owner_status: normalizedStatus,
      requested_role: "owner",
      role: "owner",
      is_owner: false,
      owner_requested: true,
    },
  ];
};

export default function AdminOwnerDetail() {
  const user = useSelector((state) => state.auth.user);
  const { ownerId } = useParams();
  const [statusValue, setStatusValue] = useState("");
  const [actionError, setActionError] = useState("");

  const {
    data: profileData,
    isLoading: isProfileLoading,
    refetch: refetchProfile,
  } = useGetUserProfileQuery();
  const { data: ownerUserDetail, refetch: refetchOwnerUser } =
    useGetUserByIdQuery(ownerId, {
      skip: !ownerId,
    });

  const {
    data: turfsData,
    refetch: refetchTurfs,
  } = useGetTurfsQuery();

  const { refetch: refetchBookings } = useAdminAllBookingsQuery();

  const [reviewOwner, { isLoading: isUpdating }] =
    useAdminReviewOwnerRequestMutation();
  const [patchUser] = useAdminPatchUserMutation();

  const users = useMemo(() => {
    if (Array.isArray(profileData?.users)) return profileData.users;
    if (Array.isArray(profileData?.results)) return profileData.results;
    if (Array.isArray(profileData)) return profileData;
    return [];
  }, [profileData]);

  const fallbackOwner = useMemo(
    () =>
      users.find(
        (u) => isOwnerCandidate(u) && String(u.id) === String(ownerId)
      ) ?? null,
    [ownerId, users]
  );

  const owner = useMemo(
    () =>
      fallbackOwner ??
      ownerUserDetail ??
      null,
    [fallbackOwner, ownerUserDetail]
  );

  const allTurfs = useMemo(() => {
    if (Array.isArray(turfsData)) return turfsData;
    if (Array.isArray(turfsData?.turfs)) return turfsData.turfs;
    if (Array.isArray(turfsData?.results)) return turfsData.results;
    return [];
  }, [turfsData]);

  const ownerTurfsFromUserDetail = useMemo(() => {
    const detail = ownerUserDetail || {};
    const candidates = [
      detail?.turfs,
      detail?.owned_turfs,
      detail?.turf_set,
      detail?.grounds,
      detail?.owner_turfs,
      detail?.results,
    ];
    for (const value of candidates) {
      if (Array.isArray(value) && value.length > 0) return value;
    }
    return [];
  }, [ownerUserDetail]);

  const turfs = useMemo(() => {
    const ownerIds = new Set(
      collectIds(ownerId, owner?.id, owner?.user_id, owner?.owner_id, owner?.pk)
    );
    if (ownerIds.size === 0) return [];

    const isOwnerTurf = (t) => {
      const turfOwnerOrCreatorIds = collectIds(
        t?.owner_id,
        t?.owner?.id,
        t?.owner,
        t?.user_id,
        t?.user?.id,
        t?.created_by_id,
        t?.created_by?.id,
        t?.added_by_id,
        t?.added_by?.id
      );
      return turfOwnerOrCreatorIds.some((id) => ownerIds.has(String(id)));
    };

    const matched = allTurfs.filter(isOwnerTurf);
    if (matched.length > 0) return matched;
    return ownerTurfsFromUserDetail.filter(isOwnerTurf);
  }, [allTurfs, owner, ownerId, ownerTurfsFromUserDetail]);

  const isLoading = isProfileLoading && !owner;

  const requestStatus = useMemo(() => {
    const status =
      getOwnerRequestStatus(owner) ??
      (owner?.role === "admin" ? "approved" : "pending") ??
      "-";
    return String(status).toLowerCase();
  }, [owner]);

  const accountStatus = useMemo(() => {
    const status =
      owner?.status ??
      (owner?.is_active === true
        ? "active"
        : owner?.is_active === false
          ? "inactive"
          : "-");
    return String(status);
  }, [owner]);

  const displayName =
    owner?.full_name ||
    `${owner?.first_name || ""} ${owner?.last_name || ""}`.trim() ||
    owner?.email ||
    owner?.phone ||
    "User";

  const handleUpdate = async () => {
    setActionError("");
    const nextStatus = statusValue || requestStatus;
    const targetUserId = owner?.id || ownerId;
    const targetRequestId = getOwnerRequestId(owner) ?? targetUserId;

    const readLatestStatus = async () => {
      const [, ownerRes] = await Promise.all([
        refetchProfile(),
        refetchOwnerUser(),
      ]);
      return getOwnerRequestStatus(ownerRes?.data ?? ownerUserDetail ?? owner);
    };

    try {
      await reviewOwner({
        userId: targetUserId,
        requestId: targetRequestId,
        status: nextStatus,
      }).unwrap();

      let latestOwnerStatus = await readLatestStatus();
      if (latestOwnerStatus !== String(nextStatus)) {
        const fallbackPayloads = buildFallbackPatchPayloads(nextStatus);
        for (const payload of fallbackPayloads) {
          await patchUser({
            userId: targetUserId,
            ...payload,
          }).unwrap();
          latestOwnerStatus = await readLatestStatus();
          if (latestOwnerStatus === String(nextStatus)) break;
        }
      }

      if (latestOwnerStatus !== String(nextStatus)) {
        setActionError(
          `Status was not saved by backend. Current status is "${latestOwnerStatus || "unknown"}".`
        );
      }
      setStatusValue("");
    } catch (err) {
      const msg =
        err?.data?.detail ||
        err?.data?.message ||
        "Failed to update status.";
      setActionError(msg);
    }
  };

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
    <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50 ">
      <div className=" mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
            Admin
          </p>
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Owner #{ownerId}
          </h1>
          <p className="text-slate-600">Review owner details and activity.</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-2 ">
          <Link
            to="/admin/owners"
            className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back to Owners
          </Link>
          <button
            type="button"
            onClick={() =>
              Promise.all([
                refetchProfile(),
                refetchOwnerUser(),
                refetchTurfs(),
                refetchBookings(),
              ])
            }
            className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>

        {actionError && (
          <p className="mt-3 text-sm text-red-600">{actionError}</p>
        )}

        {isLoading ? (
          <p className="mt-4 text-sm text-slate-500">Loading...</p>
        ) : !owner ? (
          <p className="mt-4 text-sm text-slate-500">Owner not found.</p>
        ) : (
          <>
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-2">
                <p className="text-lg font-semibold text-slate-900">
                  {displayName}
                </p>
                <p className="text-sm text-slate-600">
                  <span className="font-semibold text-slate-700">Email:</span>{" "}
                  {owner?.email || "-"}
                </p>
                <p className="text-sm text-slate-600">
                  <span className="font-semibold text-slate-700">Phone:</span>{" "}
                  {owner?.phone || "-"}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${requestStatus === "approved"
                      ? "bg-emerald-100 text-emerald-700"
                      : requestStatus === "rejected"
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-700"
                      }`}
                  >
                    {requestStatus}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${accountStatus === "active"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-200 text-slate-700"
                      }`}
                  >
                    {accountStatus}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-700">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="ownerStatus"
                      value="approved"
                      checked={(statusValue || requestStatus) === "approved"}
                      onChange={(e) => setStatusValue(e.target.value)}
                    />
                    Approve
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="ownerStatus"
                      value="rejected"
                      checked={(statusValue || requestStatus) === "rejected"}
                      onChange={(e) => setStatusValue(e.target.value)}
                    />
                    Reject
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="ownerStatus"
                      value="pending"
                      checked={(statusValue || requestStatus) === "pending"}
                      onChange={(e) => setStatusValue(e.target.value)}
                    />
                    Pending
                  </label>
                  <button
                    type="button"
                    onClick={handleUpdate}
                    disabled={isUpdating}
                    className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    Update
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-3">

              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <h3 className="text-lg font-semibold text-slate-900">Turfs</h3>
                  <Link
                    to={`/admin/turfs?ownerId=${encodeURIComponent(String(ownerId || ""))}`}
                    className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Open Turfs
                  </Link>
                </div>
                {turfs.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">No turfs found.</p>
                ) : (
                  <p className="mt-4 text-sm text-slate-500">total turf {turfs.length}</p>
                )}
              </div>

              {/* <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <h3 className="text-lg font-semibold text-slate-900">Bookings</h3>
                  <Link
                    to="/admin/bookings"
                    className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Open Bookings
                  </Link>
                </div>
                <p className="mt-4 text-sm text-slate-600">
                  {visibleBookings.length} bookings found. Open the bookings page to view full
                  details and slot-level information.
                </p>
              </div> */}
            </div>


          </>
        )}
      </div>
    </div>
  );
}

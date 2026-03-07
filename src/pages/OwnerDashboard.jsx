import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import {
  useGetTurfsQuery,
  useGetBookingsQuery,
} from "../services/turfApi";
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

export default function OwnerDashboard() {
  const user = useSelector((state) => state.auth.user);
  const { data: turfsData, isLoading: isTurfsLoading } = useGetTurfsQuery();
  const { data: bookingsData = [], isLoading: isBookingsLoading } = useGetBookingsQuery();
  const ownerId = user?.id ?? user?.user_id;
  const turfs = useMemo(() => {
    if (Array.isArray(turfsData)) return turfsData;
    if (Array.isArray(turfsData?.turfs)) return turfsData.turfs;
    if (Array.isArray(turfsData?.results)) return turfsData.results;
    return [];
  }, [turfsData]);
  const ownedTurfs = useMemo(
    () => {
      if (!Array.isArray(turfs)) return [];
      return turfs.filter((t) => {
        const ownerCandidates = getOwnerIdCandidates(t);
        return ownerId && ownerCandidates.includes(String(ownerId));
      });
    },
    [turfs, ownerId]
  );
  const ownedTurfIds = useMemo(
    () => new Set(ownedTurfs.map((t) => String(t.id))),
    [ownedTurfs]
  );

  const bookings = useMemo(
    () =>
      Array.isArray(bookingsData)
        ? bookingsData
        : Array.isArray(bookingsData?.bookings)
        ? bookingsData.bookings
        : Array.isArray(bookingsData?.results)
        ? bookingsData.results
        : [],
    [bookingsData]
  );

  const ownerBookings = useMemo(
    () =>
      bookings.filter((b) => {
        const turfId = b.turf?.id ?? b.turf_id ?? b.turf;
        return turfId != null && ownedTurfIds.has(String(turfId));
      }),
    [bookings, ownedTurfIds]
  );

  const pendingBookings = useMemo(
    () => ownerBookings.filter((b) => b.status === "pending"),
    [ownerBookings]
  );
  const isDashboardLoading = isTurfsLoading || isBookingsLoading;

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (!isApprovedOwner(user)) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
        <p className="text-gray-600 mt-2">
          Only approved owners can access this page.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
            Control Center
          </p>
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Owner Dashboard
          </h1>
          <p className="text-slate-600">
            View your turfs, turf details, and booking activity.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Turfs</h3>
                <p className="text-sm text-slate-500">
                  {isDashboardLoading ? "Loading..." : `${ownedTurfs.length} total turfs`}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                T
              </div>
            </div>
            <Link
              to="/owner/turfs"
              className="mt-4 inline-flex items-center gap-3 rounded-full border border-slate-300 bg-gray-200 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              View Turfs
            </Link>
          </div>

          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Bookings</h3>
                <p className="text-sm text-slate-500">
                  {isDashboardLoading ? "Loading..." : `${ownerBookings.length} total bookings`}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                B
              </div>
            </div>
            <Link
              to="/owner/bookings"
              className="mt-4 inline-flex items-center gap-3 rounded-full border border-slate-300 bg-gray-200 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              View Bookings
            </Link>
          </div>

          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Pending Bookings</h3>
                <p className="text-sm text-slate-500">
                  {isDashboardLoading
                    ? "Loading..."
                    : `${pendingBookings.length} pending bookings`}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                P
              </div>
            </div>
            <Link
              to="/owner/bookings/pending"
              className="mt-4 inline-flex items-center gap-3 rounded-full border border-slate-300 bg-gray-200 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              View Pending
            </Link>
          </div>
        </div>


      </div>
    </div>
  );
}

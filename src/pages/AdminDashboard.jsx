import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import {
  useGetUserProfileQuery,
  useGetTurfsQuery,
  // useAdminAllBookingsQuery,
} from "../services/turfApi";
import { getOwnerRequestStatus, isOwnerCandidate } from "../utils/accessControl";

export default function AdminDashboard() {
  const user = useSelector((state) => state.auth.user);
  const { data } = useGetUserProfileQuery();
  const { data: turfs = [] } = useGetTurfsQuery();
  // const { data: adminBookings } = useAdminAllBookingsQuery();

  const users = useMemo(
    () => (Array.isArray(data?.users) ? data.users : []),
    [data]
  );
  const ownerUsers = users.filter(
    (u) => u.role !== "admin" && isOwnerCandidate(u)
  );
  const pendingOwners = ownerUsers.filter(
    (u) => getOwnerRequestStatus(u) === "pending"
  );
  // const bookings = Array.isArray(adminBookings?.bookings)
    // ? adminBookings.bookings
    // : [];
  // const pendingBookings = bookings.filter((b) => b.status === "pending");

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
            Control Center
          </p>
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Admin Dashboard
          </h1>
          <p className="text-slate-600">
            Manage users, owners, turfs, and platform activity.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Users</h3>
                <p className="text-sm text-slate-500">
                  {users.length} total users
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                U
              </div>
            </div>
            <Link
              to="/admin/users"
              className="mt-4 inline-flex items-center gap-3 rounded-full border border-slate-300 bg-gray-200 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              View Users
            </Link>
          </div>

          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Turfs</h3>
                <p className="text-sm text-slate-500">
                  {turfs.length} total turfs
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                T
              </div>
            </div>
            <Link
              to="/admin/turfs"
              className="mt-4 inline-flex items-center gap-3 rounded-full border border-slate-300 bg-gray-200 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              View Turfs
            </Link>
          </div>

          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Owners</h3>
                <p className="text-sm text-slate-500">
                  {ownerUsers.length} owners · {pendingOwners.length} pending
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                O
              </div>
            </div>
            <Link
              to="/admin/owners"
              className="mt-4 inline-flex items-center gap-3 rounded-full border border-slate-300 bg-gray-200 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              View Owners
            </Link>
          </div>
        </div>

        {/* <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h4 className="text-sm font-semibold text-slate-500 uppercase">
              Bookings
            </h4>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {bookings.length}
            </p>
            <p className="text-sm text-slate-500">
              {pendingBookings.length} pending
            </p>
            <Link
              to="/admin/bookings"
              className="mt-4 inline-flex items-center gap-3 rounded-full border border-slate-300 bg-gray-200 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              View Bookings
            </Link>
          </div>
        </div> */}

      </div>
    </div>
  );
}




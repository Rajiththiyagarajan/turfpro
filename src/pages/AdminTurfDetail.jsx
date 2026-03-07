import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router-dom";
import { useAdminAllBookingsQuery, useGetGroundsQuery, useGetTurfDetailQuery } from "../services/turfApi";

const normalizeId = (value) => {
  if (value == null) return null;
  if (typeof value === "object") {
    const nested = value?.id ?? value?.booking_id ?? value?.bookingId ?? value?.pk ?? null;
    if (nested == null) return null;
    return normalizeId(nested);
  }
  const asString = String(value).trim();
  if (!asString) return null;
  const fromUrlTail = asString.match(/\/(\d+)\/?$/);
  if (fromUrlTail) return fromUrlTail[1];
  return asString;
};

const getBookingTurfId = (booking) =>
  normalizeId(
    booking?.turf?.id ??
      booking?.turf_id ??
      booking?.turf ??
      booking?.booking?.turf?.id ??
      booking?.booking?.turf_id ??
      booking?.booking?.turf ??
      null,
  );
const getGroundTurfId = (ground) =>
  normalizeId(
    ground?.turf?.id ??
      ground?.turf_id ??
      ground?.turf ??
      ground?.turf_detail?.id ??
      ground?.turf_detail ??
      null,
  );
const getGroundKey = (ground) => {
  const groundId = normalizeId(ground?.id ?? ground?.ground_id ?? null);
  if (groundId) return `id:${groundId}`;
  const name = String(ground?.name ?? ground?.ground_name ?? "").trim().toLowerCase();
  const sport = String(ground?.sport_type ?? ground?.sport ?? "").trim().toLowerCase();
  if (!name && !sport) return "";
  return `meta:${name}|${sport}`;
};

export default function AdminTurfDetail() {
  const user = useSelector((state) => state.auth.user);
  const { turfId } = useParams();

  const { data: turf, isLoading } = useGetTurfDetailQuery(turfId, {
    skip: !turfId,
  });
  const { data: groundsData } = useGetGroundsQuery(
    { turfId: normalizeId(turfId) },
    { skip: !turfId },
  );
  const { data: adminBookingsData } = useAdminAllBookingsQuery();
  const totalGrounds = useMemo(() => {
    const normalizedTurfId = String(normalizeId(turfId) || "");
    const groundsFromTurf = [
      ...(Array.isArray(turf?.grounds) ? turf.grounds : []),
      ...(Array.isArray(turf?.grounds_list) ? turf.grounds_list : []),
    ];
    const groundsFromApi = Array.isArray(groundsData)
      ? groundsData
      : Array.isArray(groundsData?.results)
        ? groundsData.results
        : Array.isArray(groundsData?.grounds)
          ? groundsData.grounds
          : [];
    const grounds = [...groundsFromTurf, ...groundsFromApi].filter((ground) => {
      const groundTurfId = getGroundTurfId(ground);
      if (!groundTurfId) return true;
      return String(groundTurfId) === normalizedTurfId;
    });
    const keys = new Set();
    grounds.forEach((ground) => {
      const key = getGroundKey(ground);
      if (key) keys.add(key);
    });
    return keys.size;
  }, [turf, groundsData, turfId]);
  const turfBookingsCount = useMemo(() => {
    const all = Array.isArray(adminBookingsData?.bookings)
      ? adminBookingsData.bookings
      : Array.isArray(adminBookingsData?.results)
        ? adminBookingsData.results
        : Array.isArray(adminBookingsData)
          ? adminBookingsData
          : [];
    const normalizedTurfId = String(normalizeId(turfId) || "");
    return all.filter(
      (booking) => String(getBookingTurfId(booking) || "") === normalizedTurfId,
    ).length;
  }, [adminBookingsData, turfId]);

  if (!user) return <Navigate to="/" replace />;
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Turf Admin Panel
            </h1>
            <div className="flex ">
              <h3 className="text-3xl font-bold text-slate-900 sm:text-4xl">
                {`Name: ${turf?.name}`}
              </h3>
              <p className="text-slate-700 ml-5">
                {isLoading ? "Loading turf..." : ` #${turfId}`}
              </p>
            </div>
          </div>
          <Link
            to="/admin/turfs"
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Back to Turfs
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Turf Details
            </h3>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {totalGrounds}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Grounds
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Open complete turf information, address, sports, and grounds.
            </p>
            <Link
              to={`/admin/turfs/${turfId}/info`}
              className="mt-4 inline-flex rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              View Turf Details
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Bookings</h3>
            <p className="mt-2 text-2xl font-bold text-blue-700">
              {turfBookingsCount}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Bookings
            </p>
            <p className="mt-2 text-sm text-slate-600">
              View all bookings for this turf and open booking detail pages.
            </p>
            <Link
              to={`/admin/turfs/${turfId}/bookings`}
              className="mt-4 inline-flex rounded-full bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
            >
              View Bookings
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Booking Slots
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Check date-wise slot status and booking references for this turf.
            </p>
            <Link
              to={`/admin/turfs/${turfId}/slots`}
              className="mt-4 inline-flex rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              View Slot Details
            </Link>
          </div>
          
        </div>
      </div>
    </div>
  );
}

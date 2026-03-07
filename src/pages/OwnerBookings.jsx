import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useLocation } from "react-router-dom";
import {
  useGetBookingsQuery,
  useGetTurfsQuery,
  useUpdateBookingStatusMutation,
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

const normalizeStatus = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const toTitle = (value) => {
  const normalized = normalizeStatus(value);
  if (!normalized) return "-";
  return normalized.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
};

const isPendingBookingStatus = (status) => {
  const normalized = normalizeStatus(status);
  return (
    normalized === "pending" ||
    normalized === "pending_confirmation" ||
    normalized === "payment_submitted" ||
    normalized === "payment_pending_approval" ||
    normalized === "waiting_approval"
  );
};

const getBookingSportLabel = (booking) => {
  const candidates = [
    booking?.sport_type,
    booking?.sport,
    booking?.ground?.sport_type,
    booking?.ground?.sport,
    booking?.booked_slots?.[0]?.sport_type,
    booking?.booked_slots?.[0]?.sport,
    booking?.booked_slots?.[0]?.slot?.sport_type,
    booking?.booked_slots?.[0]?.slot?.sport,
  ];
  for (const candidate of candidates) {
    const text = String(candidate || "").trim();
    if (text) return toTitle(text);
  }
  return "-";
};

const toCount = (value) => {
  if (Array.isArray(value)) return value.length;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const text = value.trim();
    if (!text) return 0;
    if (/^\d+$/.test(text)) return Number(text);
    if (text.includes(",")) {
      return text
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean).length;
    }
  }
  return 0;
};

const getBookedSlotsCount = (booking) => {
  const candidates = [
    booking?.booked_slots,
    booking?.slots,
    booking?.slot_ids,
    booking?.slot_count,
    booking?.booked_slot_count,
    booking?.total_slots,
  ];
  for (const candidate of candidates) {
    const count = toCount(candidate);
    if (count > 0) return count;
  }
  return 0;
};

export default function OwnerBookings() {
  const user = useSelector((state) => state.auth.user);
  const ownerId = user?.id ?? user?.user_id;
  const location = useLocation();
  const isPendingView = location.pathname.endsWith("/pending");
  const [searchText, setSearchText] = useState("");
  const [selectedTurfId, setSelectedTurfId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [actionError, setActionError] = useState("");
  const [activeBookingId, setActiveBookingId] = useState(null);

  const { data: turfsData } = useGetTurfsQuery();
  const { data: bookingsData = [], refetch: refetchBookings } = useGetBookingsQuery();
  const [updateBookingStatus, { isLoading: isUpdatingStatus }] =
    useUpdateBookingStatusMutation();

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

  const visibleBookings = useMemo(
    () =>
      isPendingView
        ? ownerBookings.filter((b) => isPendingBookingStatus(b.status))
        : ownerBookings,
    [isPendingView, ownerBookings]
  );

  const filteredBookings = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return visibleBookings.filter((booking) => {
      const turfId = String(booking?.turf?.id ?? booking?.turf_id ?? booking?.turf ?? "");
      const bookingDate = String(booking?.date || booking?.booking_date || "");
      const turfName = String(booking?.turf?.name || booking?.turf_name || "").toLowerCase();
      const userName = String(
        booking?.user?.full_name || booking?.user?.email || booking?.user_name || ""
      ).toLowerCase();
      const sportName = getBookingSportLabel(booking).toLowerCase();

      const matchesSearch =
        !query ||
        turfName.includes(query) ||
        userName.includes(query) ||
        sportName.includes(query);
      const matchesTurf = !selectedTurfId || turfId === String(selectedTurfId);
      const matchesDate = !selectedDate || bookingDate.startsWith(selectedDate);

      return matchesSearch && matchesTurf && matchesDate;
    });
  }, [searchText, selectedDate, selectedTurfId, visibleBookings]);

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
            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              {isPendingView ? "Pending Bookings" : "My Bookings"}
            </h1>
            <p className="text-slate-600">Manage bookings for your turfs.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/owner/dashboard"
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Back Dashboard
            </Link>
            <Link
              to="/owner/bookings"
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                !isPendingView
                  ? "bg-slate-900 text-white"
                  : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
              }`}
            >
              All Bookings
            </Link>
            <Link
              to="/owner/bookings/pending"
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                isPendingView
                  ? "bg-slate-900 text-white"
                  : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
              }`}
            >
              Pending
            </Link>
          </div>
        </div>

        {actionError && <p className="mt-4 text-sm text-red-600">{actionError}</p>}

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Turf Detail</h3>
          {ownedTurfs.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No owned turfs found.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-180 text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2">ID</th>
                    <th className="py-2">Turf ID</th>
                    <th className="py-2">Name</th>
                    <th className="py-2">Location</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ownedTurfs.map((t, idx) => (
                    <tr key={t.id} className="border-b border-slate-100">
                      <td className="py-3 text-slate-700">{idx + 1}</td>
                      <td className="py-3 font-semibold text-slate-900">#{t.id}</td>
                      <td className="py-3 text-slate-700">{t.name || "-"}</td>
                      <td className="py-3 text-slate-700">{t.location || t.address?.city || "-"}</td>
                      <td className="py-3 text-slate-700">{t.status || "-"}</td>
                      <td className="py-3">
                        <Link
                          to={`/owner/bookings/slots/${t.id}`}
                          className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          View Slots
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search by turf or user"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
            />
            <select
              value={selectedTurfId}
              onChange={(e) => setSelectedTurfId(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
            >
              <option value="">All turfs</option>
              {ownedTurfs.map((turf) => (
                <option key={turf.id} value={String(turf.id)}>
                  #{turf.id} {turf.name || "Unnamed Turf"}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
            />
          </div>
          {filteredBookings.length === 0 ? (
            <p className="text-sm text-slate-500">No bookings found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-190 text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2">Booking ID</th>
                    <th className="py-2">User</th>
                    <th className="py-2">Date</th>
                    <th className="py-2">Sport</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Booked Slots</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((b) => {
                    const bookingDate = b.date || b.booking_date || "-";
                    const turfId = b.turf?.id ?? b.turf_id ?? b.turf ?? "";
                    const sportLabel = getBookingSportLabel(b);
                    const bookedSlots = getBookedSlotsCount(b);
                    const canOpenDetail = turfId && bookingDate !== "-";
                    const viewDetailUrl = `/owner/bookings/slots/${turfId}?date=${encodeURIComponent(
                      String(bookingDate),
                    )}&sport=${encodeURIComponent(String(sportLabel).toLowerCase())}&bookingId=${encodeURIComponent(
                      String(b.id || ""),
                    )}`;

                    return (
                      <tr key={b.id} className="border-b border-slate-100">
                        <td className="py-3 font-semibold text-slate-900">#{b.id}</td>
                      <td className="py-3 text-slate-600">
                        {b.user?.full_name || b.user?.email || b.user_name || "User"}
                      </td>
                        <td className="py-3 text-slate-600">{bookingDate}</td>
                        <td className="py-3 text-slate-600">{sportLabel}</td>
                        <td className="py-3 text-slate-600">{toTitle(b.status)}</td>
                        <td className="py-3 text-slate-600">{bookedSlots}</td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-2">
                          {canOpenDetail ? (
                            <Link
                              to={viewDetailUrl}
                              className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              View Detail
                            </Link>
                          ) : (
                            <span className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-400">
                              View Detail
                            </span>
                          )}
                          <button
                            type="button"
                            disabled={
                              isUpdatingStatus ||
                              activeBookingId === b.id ||
                              normalizeStatus(b.status) === "approved"
                            }
                            onClick={async () => {
                              setActionError("");
                              setActiveBookingId(b.id);
                              try {
                                await updateBookingStatus({
                                  bookingId: b.id,
                                  status: "approved",
                                }).unwrap();
                                await refetchBookings();
                              } catch (err) {
                                const msg =
                                  err?.data?.detail ||
                                  err?.data?.message ||
                                  "Failed to approve booking.";
                                setActionError(msg);
                              } finally {
                                setActiveBookingId(null);
                              }
                            }}
                            className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={
                              isUpdatingStatus ||
                              activeBookingId === b.id ||
                              normalizeStatus(b.status) === "rejected"
                            }
                            onClick={async () => {
                              setActionError("");
                              setActiveBookingId(b.id);
                              try {
                                await updateBookingStatus({
                                  bookingId: b.id,
                                  status: "rejected",
                                }).unwrap();
                                await refetchBookings();
                              } catch (err) {
                                const msg =
                                  err?.data?.detail ||
                                  err?.data?.message ||
                                  "Failed to reject booking.";
                                setActionError(msg);
                              } finally {
                                setActiveBookingId(null);
                              }
                            }}
                            className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                          >
                            Reject
                          </button>
                        </div>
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

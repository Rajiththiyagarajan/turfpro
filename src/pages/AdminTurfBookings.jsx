import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  useAdminAllBookingsQuery,
  useGetGroundsQuery,
  useGetTurfDetailQuery,
  useGetUsersQuery,
} from "../services/turfApi";
import { deriveSportFromBooking } from "../utils/bookingHelpers";

const normalizeId = (value) => {
  if (value == null) return null;
  if (typeof value === "object") {
    const nested =
      value?.id ?? value?.booking_id ?? value?.bookingId ?? value?.pk ?? value?.url ?? null;
    if (nested == null) return null;
    return normalizeId(nested);
  }
  const asString = String(value).trim();
  if (!asString) return null;
  const fromUrlTail = asString.match(/\/(\d+)\/?$/);
  if (fromUrlTail) return fromUrlTail[1];
  return asString;
};

const toTitle = (value) => {
  if (!value) return "-";
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};
const normalizeSportKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_");

const getBookingId = (booking) =>
  normalizeId(
    booking?.id ??
      booking?.booking_id ??
      booking?.bookingId ??
      booking?.booking?.id ??
      booking?.booking?.booking_id ??
      null
  );

const getBookingTurfId = (booking) =>
  normalizeId(
    booking?.turf?.id ??
      booking?.turf_id ??
      booking?.turf ??
      booking?.booking?.turf?.id ??
      booking?.booking?.turf_id ??
      booking?.booking?.turf ??
      null
  );

const getBookingUser = (booking) => {
  const user = booking?.user ?? booking?.customer ?? booking?.booking?.user ?? null;
  if (!user) return "-";
  if (typeof user === "string") return user;
  return user.full_name || user.username || user.email || user.phone || `#${user.id || "-"}`;
};

const getBookingUserId = (booking) =>
  normalizeId(
    booking?.user?.id ??
      booking?.user_id ??
      booking?.customer?.id ??
      booking?.customer_id ??
      booking?.booking?.user?.id ??
      booking?.booking?.user_id ??
      null
  );

const getBookingStatus = (booking) =>
  booking?.status ?? booking?.booking_status ?? booking?.booking?.status ?? "-";

const getPaymentStatus = (booking) =>
  booking?.payment_status ??
  booking?.payment_state ??
  booking?.payment?.state ??
  booking?.payment?.transaction_status ??
  booking?.payment?.status ??
  booking?.payment?.payment_status ??
  booking?.booking?.payment_status ??
  booking?.booking?.payment?.status ??
  booking?.booking?.payment?.state ??
  booking?.booking?.payment?.transaction_status ??
  (booking?.is_paid === true || booking?.payment_completed === true
    ? "paid"
    : null) ??
  (booking?.payment ? "pending" : null) ??
  "-";

const getDisplayBookingStatus = (booking) => {
  const bookingStatus = String(getBookingStatus(booking)).trim().toLowerCase();
  const paymentStatus = String(getPaymentStatus(booking)).trim().toLowerCase();
  if (
    bookingStatus === "approved" &&
    (paymentStatus === "pending" ||
      paymentStatus === "approved" ||
      paymentStatus === "waiting_approval")
  ) {
    return "approved";
  }
  return bookingStatus;
};

const getBookingDate = (booking) =>
  String(booking?.date ?? booking?.booking_date ?? booking?.booking?.date ?? "-").slice(0, 10);

const getBookingSport = (booking) => deriveSportFromBooking(booking);
const getBookingSportFromRecord = (booking) =>
  normalizeSportKey(
    booking?.sport_type ??
      booking?.sport ??
      booking?.booking?.sport_type ??
      booking?.booking?.sport ??
      booking?.ground?.sport_type ??
      booking?.ground?.sport ??
      booking?.booking?.ground?.sport_type ??
      booking?.booking?.ground?.sport ??
      booking?.booked_slots?.[0]?.sport_type ??
      booking?.booked_slots?.[0]?.sport ??
      booking?.booked_slots?.[0]?.slot?.sport_type ??
      booking?.booked_slots?.[0]?.slot?.sport ??
      ""
  );
const getBookingGroundId = (booking) =>
  normalizeId(
    booking?.ground?.id ??
      booking?.ground_id ??
      booking?.ground ??
      booking?.booking?.ground?.id ??
      booking?.booking?.ground_id ??
      booking?.booking?.ground ??
      null
  );

const toCount = (value) => {
  if (Array.isArray(value)) return value.length;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return 0;
    if (/^\d+$/.test(trimmed)) return Number(trimmed);
    if (trimmed.includes(",")) {
      return trimmed
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean).length;
    }
  }
  return 0;
};

const getBookedSlotsCount = (booking) => {
  const candidates = [
    booking?.booked_slots,
    booking?.booking?.booked_slots,
    booking?.slots,
    booking?.booking?.slots,
    booking?.slot_ids,
    booking?.booking?.slot_ids,
    booking?.slot_count,
    booking?.booking?.slot_count,
    booking?.booked_slot_count,
    booking?.booking?.booked_slot_count,
    booking?.total_slots,
    booking?.booking?.total_slots,
  ];

  for (const candidate of candidates) {
    const count = toCount(candidate);
    if (count > 0) return count;
  }
  return 0;
};

export default function AdminTurfBookings() {
  const user = useSelector((state) => state.auth.user);
  const { turfId } = useParams();

  const { data: turf } = useGetTurfDetailQuery(turfId, { skip: !turfId });
  const { data: groundsData } = useGetGroundsQuery(
    { turfId: normalizeId(turfId) },
    { skip: !turfId }
  );
  const { data: adminBookingsData, isLoading, isError, error } = useAdminAllBookingsQuery();
  const { data: usersData } = useGetUsersQuery();

  const bookings = useMemo(() => {
    const all = Array.isArray(adminBookingsData?.bookings)
      ? adminBookingsData.bookings
      : Array.isArray(adminBookingsData?.results)
      ? adminBookingsData.results
      : Array.isArray(adminBookingsData)
      ? adminBookingsData
      : [];

    return all.filter((booking) => String(getBookingTurfId(booking)) === String(normalizeId(turfId)));
  }, [adminBookingsData, turfId]);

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
  const groundSportById = useMemo(() => {
    const map = new Map();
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
    const grounds = [...groundsFromTurf, ...groundsFromApi];
    grounds.forEach((ground) => {
      const groundId = normalizeId(ground?.id ?? ground?.ground_id ?? null);
      if (!groundId) return;
      const sport = normalizeSportKey(ground?.sport_type ?? ground?.sport);
      if (!sport) return;
      map.set(String(groundId), sport);
    });
    return map;
  }, [turf, groundsData]);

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
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            to={`/admin/turfs/${turfId}`}
            className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {"<-"} Back to Turf Panel
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Bookings: {`${turf?.name}  #${turfId }`}
          </h1>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {isLoading ? (
            <p className="text-sm text-slate-500">Loading bookings...</p>
          ) : isError ? (
            <p className="text-sm text-red-600">
              Failed to load bookings.
              {error?.status ? ` Status: ${error.status}.` : ""}
            </p>
          ) : bookings.length === 0 ? (
            <p className="text-sm text-slate-500">No bookings found for this turf.</p>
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
                  {bookings.map((booking, index) => {
                    const bookingId = getBookingId(booking);
                    const bookingDate = getBookingDate(booking);
                    const bookingGroundId = getBookingGroundId(booking);
                    const sportFromGround = bookingGroundId
                      ? groundSportById.get(String(bookingGroundId)) || ""
                      : "";
                    const bookingSport =
                      sportFromGround ||
                      getBookingSportFromRecord(booking) ||
                      (bookingGroundId
                        ? ""
                        : normalizeSportKey(getBookingSport(booking))) ||
                      "";
                    const bookingSportLabel = bookingSport ? toTitle(bookingSport) : "-";
                    const bookingUserId = getBookingUserId(booking);
                    const userFromUsers = bookingUserId ? usersById.get(String(bookingUserId)) : null;
                    const bookingUserName = userFromUsers
                      ? userFromUsers.full_name ||
                        userFromUsers.username ||
                        userFromUsers.email ||
                        userFromUsers.phone ||
                        `#${userFromUsers.id || "-"}`
                      : getBookingUser(booking);
                    const bookedSlots = getBookedSlotsCount(booking);

                    return (
                      <tr key={`${bookingId || "row"}-${index}`} className="border-b border-slate-100">
                        <td className="py-3 font-semibold text-slate-900">#{bookingId || "-"}</td>
                        <td className="py-3 text-slate-700">{bookingUserName}</td>
                        <td className="py-3 text-slate-700">{bookingDate}</td>
                        <td className="py-3 text-slate-700">{bookingSportLabel}</td>
                        <td className="py-3 text-slate-700">
                          {toTitle(getDisplayBookingStatus(booking))}
                        </td>
                        <td className="py-3 text-slate-700">{bookedSlots}</td>
                        <td className="py-3">
                          {bookingId ? (
                            <Link
                              to={`/admin/turfs/${encodeURIComponent(
                                String(turfId || "")
                              )}/slots?date=${encodeURIComponent(bookingDate)}&sport=${encodeURIComponent(
                                bookingSport
                              )}&bookingId=${encodeURIComponent(
                                String(bookingId)
                              )}&bookingUser=${encodeURIComponent(
                                String(bookingUserName || "")
                              )}&bookingStatus=${encodeURIComponent(
                                String(getDisplayBookingStatus(booking) || "")
                              )}&bookedSlots=${encodeURIComponent(String(bookedSlots))}`}
                              className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              View Detail
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-400">N/A</span>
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

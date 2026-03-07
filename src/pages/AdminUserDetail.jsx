import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  useAdminAllBookingsQuery,
  useGetTurfsQuery,
  useGetUserByIdQuery,
} from "../services/turfApi";
import { getOwnerRequestStatus } from "../utils/accessControl";

const normalizeId = (value) => {
  if (value == null) return null;
  if (typeof value === "object") {
    const nested =
      value?.id ??
      value?.user_id ??
      value?.booking_id ??
      value?.bookingId ??
      value?.pk ??
      value?.url ??
      null;
    if (nested == null) return null;
    return normalizeId(nested);
  }
  const asString = String(value).trim();
  if (!asString) return null;
  const fromUrlTail = asString.match(/\/(\d+)\/?$/);
  if (fromUrlTail) return fromUrlTail[1];
  return asString;
};

const getDisplayName = (u) =>
  u?.full_name ||
  `${u?.first_name || ""} ${u?.last_name || ""}`.trim() ||
  u?.username ||
  "User";

const getBookingId = (booking) =>
  normalizeId(
    booking?.id ??
      booking?.booking_id ??
      booking?.bookingId ??
      booking?.booking?.id ??
      booking?.booking?.booking_id ??
      null
  );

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

const getBookingTurfId = (booking) =>
  normalizeId(
    booking?.turf?.id ??
      booking?.turf_id ??
      booking?.turf ??
      booking?.booking?.turf?.id ??
      booking?.booking?.turf_id ??
      booking?.booking?.turf ??
      booking?.ground?.turf?.id ??
      booking?.ground?.turf_id ??
      booking?.booking?.ground?.turf?.id ??
      booking?.booking?.ground?.turf_id ??
      null
  );

const normalizeBookingStatus = (value, fallback = "pending") => {
  const raw = String(value || "")
    .trim()
    .toLowerCase();
  if (!raw || raw === "booked" || raw === "active") return fallback;
  return raw;
};

const getBookingStatus = (booking) =>
  normalizeBookingStatus(
    booking?.status ??
      booking?.booking_status ??
      booking?.booking?.status ??
      booking?.booking?.booking_status ??
      booking?.booking_detail?.status ??
      booking?.booking_detail?.booking_status ??
      "pending",
    "pending"
  );

const getBookingDate = (booking) =>
  String(booking?.date ?? booking?.booking_date ?? booking?.booking?.date ?? "-").slice(0, 10);

const getTurfName = (booking, turfNameById) => {
  const directName =
    booking?.turf?.name ??
    booking?.turf_name ??
    booking?.booking?.turf?.name ??
    booking?.booking?.turf_name ??
    booking?.ground?.turf?.name ??
    booking?.booking?.ground?.turf?.name ??
    null;

  if (directName) return directName;

  const turfId = getBookingTurfId(booking);
  if (turfId && turfNameById.has(String(turfId))) {
    return turfNameById.get(String(turfId));
  }

  return turfId ? `#${turfId}` : "-";
};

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

const getPaymentMethod = (booking) => {
  const directCandidates = [
    booking?.payment_method,
    booking?.payment_mode,
    booking?.payment_provider,
    booking?.payment?.mode,
    booking?.payment?.method,
    booking?.payment?.provider,
    booking?.payment?.type,
    booking?.payment?.channel,
    booking?.payment?.instrument,
    booking?.payment?.payment_method,
    booking?.booking?.payment_method,
    booking?.booking?.payment_mode,
    booking?.booking?.payment_provider,
    booking?.booking?.payment?.method,
    booking?.booking?.payment?.mode,
    booking?.booking?.payment?.provider,
    booking?.booking?.payment?.type,
    booking?.booking?.payment?.channel,
    booking?.booking?.payment?.instrument,
    booking?.payment?.upi_id ? "upi" : null,
    booking?.booking?.payment?.upi_id ? "upi" : null,
  ];

  for (const candidate of directCandidates) {
    if (candidate != null && String(candidate).trim() !== "") return candidate;
  }

  const paymentCollections = [
    ...(Array.isArray(booking?.payments) ? booking.payments : []),
    ...(Array.isArray(booking?.payment_details) ? booking.payment_details : []),
    ...(Array.isArray(booking?.booking?.payments) ? booking.booking.payments : []),
    ...(Array.isArray(booking?.booking?.payment_details)
      ? booking.booking.payment_details
      : []),
  ];

  for (const payment of paymentCollections) {
    const method =
      payment?.method ??
      payment?.mode ??
      payment?.provider ??
      payment?.type ??
      payment?.channel ??
      payment?.instrument ??
      payment?.payment_method ??
      (payment?.upi_id ? "upi" : null) ??
      null;
    if (method != null && String(method).trim() !== "") return method;
  }

  const hasPaymentSignal = Boolean(
    booking?.payment_status ||
      booking?.payment_state ||
      booking?.booking?.payment_status ||
      booking?.payment ||
      booking?.booking?.payment ||
      booking?.payment_id ||
      booking?.booking?.payment_id ||
      paymentCollections.length > 0 ||
      booking?.is_paid === true ||
      booking?.payment_completed === true
  );
  return hasPaymentSignal ? "offline" : "-";
};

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

const parseAmount = (value) => {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const getBookingTotal = (booking) => {
  const candidates = [
    booking?.total_price,
    booking?.total_amount,
    booking?.grand_total,
    booking?.total,
    booking?.amount,
    booking?.final_amount,
    booking?.booking?.total_price,
    booking?.booking?.total_amount,
    booking?.booking?.grand_total,
    booking?.booking?.total,
    booking?.booking?.amount,
    booking?.booking?.final_amount,
    booking?.payment?.amount,
    booking?.payment?.total,
    booking?.payment?.total_amount,
    booking?.payment?.amount_paid,
    booking?.booking?.payment?.amount,
    booking?.booking?.payment?.total,
    booking?.booking?.payment?.total_amount,
    booking?.booking?.payment?.amount_paid,
  ];

  for (const candidate of candidates) {
    const amount = parseAmount(candidate);
    if (amount != null) return amount;
  }
  return null;
};

const isPaidBooking = (booking) => {
  const paymentStatus = String(getPaymentStatus(booking)).toLowerCase();
  return (
    paymentStatus === "paid" ||
    paymentStatus === "success" ||
    paymentStatus === "completed" ||
    booking?.is_paid === true ||
    booking?.payment_completed === true
  );
};

const toTitle = (value) =>
  String(value || "-")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const getDisplayRole = (u) => {
  if (u?.role === "admin") return "admin";
  const ownerStatus = getOwnerRequestStatus(u);
  if (ownerStatus === "approved") return "owner";
  if (ownerStatus) return `owner (${ownerStatus})`;
  return u?.role || "-";
};

export default function AdminUserDetail() {
  const user = useSelector((state) => state.auth.user);
  const { userId } = useParams();
  const normalizedUserId = normalizeId(userId);
  const [statusFilter, setStatusFilter] = useState("all");

  const {
    data: userDetail,
    isLoading: isUserLoading,
    isError: isUserError,
    error: userError,
    refetch: refetchUser,
  } = useGetUserByIdQuery(normalizedUserId, {
    skip: !normalizedUserId,
  });

  const {
    data: adminBookingsData,
    isLoading: isBookingsLoading,
    isError: isBookingsError,
    error: bookingsError,
    refetch: refetchBookings,
  } = useAdminAllBookingsQuery();
  const { data: turfsData } = useGetTurfsQuery();

  const turfs = useMemo(() => {
    if (Array.isArray(turfsData)) return turfsData;
    if (Array.isArray(turfsData?.turfs)) return turfsData.turfs;
    if (Array.isArray(turfsData?.results)) return turfsData.results;
    return [];
  }, [turfsData]);

  const turfNameById = useMemo(() => {
    const map = new Map();
    turfs.forEach((turf) => {
      const turfId = normalizeId(turf?.id ?? turf?.turf_id ?? null);
      if (!turfId) return;
      const turfName = turf?.name ?? turf?.title ?? "";
      if (turfName) map.set(String(turfId), String(turfName));
    });
    return map;
  }, [turfs]);

  const allBookings = useMemo(() => {
    if (Array.isArray(adminBookingsData?.bookings)) return adminBookingsData.bookings;
    if (Array.isArray(adminBookingsData?.results)) return adminBookingsData.results;
    if (Array.isArray(adminBookingsData)) return adminBookingsData;
    return [];
  }, [adminBookingsData]);

  const userBookings = useMemo(
    () =>
      allBookings.filter(
        (booking) =>
          normalizedUserId &&
          String(getBookingUserId(booking) || "") === String(normalizedUserId)
      ),
    [allBookings, normalizedUserId]
  );

  const stats = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    let paid = 0;
    userBookings.forEach((booking) => {
      const status = String(getBookingStatus(booking)).toLowerCase();
      if (status === "pending") pending += 1;
      if (status === "approved") approved += 1;
      if (status === "rejected") rejected += 1;
      if (isPaidBooking(booking)) paid += 1;
    });
    return {
      total: userBookings.length,
      pending,
      approved,
      rejected,
      paid,
    };
  }, [userBookings]);

  const visibleBookings = useMemo(() => {
    if (statusFilter === "all") return userBookings;
    if (statusFilter === "paid") {
      return userBookings.filter((booking) => isPaidBooking(booking));
    }
    return userBookings.filter((booking) => getBookingStatus(booking) === statusFilter);
  }, [userBookings, statusFilter]);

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
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
              Admin
            </p>
            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              User Detail
            </h1>
            <p className="text-slate-600">
              Bookings and payment summary for this user.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/admin/users"
              className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Users
            </Link>
            <button
              type="button"
              onClick={() => {
                refetchUser();
                refetchBookings();
              }}
              className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {isUserLoading ? (
            <p className="text-sm text-slate-500">Loading user detail...</p>
          ) : isUserError ? (
            <p className="text-sm text-red-600">
              Failed to load user detail.
              {userError?.status ? ` Status: ${userError.status}.` : ""}
            </p>
          ) : (
            <div className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
              <p>
                <span className="font-semibold text-slate-900">ID:</span> #
                {userDetail?.id ?? normalizedUserId}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Role:</span>{" "}
                {getDisplayRole(userDetail)}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Name:</span>{" "}
                {getDisplayName(userDetail)}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Email:</span>{" "}
                {userDetail?.email || "-"}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Phone:</span>{" "}
                {userDetail?.phone || userDetail?.mobile || "-"}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Status:</span>{" "}
                {userDetail?.is_active === false ? "inactive" : "active"}
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`rounded-xl border p-4 text-left shadow-sm hover:cursor-pointer ${
              statusFilter === "all"
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-900"
            }`}
          >
            <p
              className={`text-xs font-semibold uppercase ${
                statusFilter === "all" ? "text-slate-200" : "text-slate-500"
              }`}
            >
              Total Bookings
            </p>
            <p
              className={`mt-1 text-2xl font-bold ${
                statusFilter === "all" ? "text-white" : "text-slate-900"
              }`}
            >
              {stats.total}
            </p>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("pending")}
            className={`rounded-xl border p-4 text-left shadow-sm hover:cursor-pointer ${
              statusFilter === "pending"
                ? "border-amber-700 bg-amber-700 text-white"
                : "border-amber-200 bg-amber-50 text-amber-900"
            }`}
          >
            <p
              className={`text-xs font-semibold uppercase ${
                statusFilter === "pending" ? "text-amber-100" : "text-amber-700"
              }`}
            >
              Pending
            </p>
            <p
              className={`mt-1 text-2xl font-bold ${
                statusFilter === "pending" ? "text-white" : "text-amber-800"
              }`}
            >
              {stats.pending}
            </p>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("approved")}
            className={`rounded-xl border p-4 text-left shadow-sm hover:cursor-pointer ${
              statusFilter === "approved"
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            <p
              className={`text-xs font-semibold uppercase ${
                statusFilter === "approved"
                  ? "text-emerald-100"
                  : "text-emerald-700"
              }`}
            >
              Approved
            </p>
            <p
              className={`mt-1 text-2xl font-bold ${
                statusFilter === "approved" ? "text-white" : "text-emerald-800"
              }`}
            >
              {stats.approved}
            </p>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("rejected")}
            className={`rounded-xl border p-4 text-left shadow-sm hover:cursor-pointer ${
              statusFilter === "rejected"
                ? "border-rose-700 bg-rose-700 text-white"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            <p
              className={`text-xs font-semibold uppercase ${
                statusFilter === "rejected" ? "text-rose-100" : "text-rose-700"
              }`}
            >
              Rejected
            </p>
            <p
              className={`mt-1 text-2xl font-bold ${
                statusFilter === "rejected" ? "text-white" : "text-rose-800"
              }`}
            >
              {stats.rejected}
            </p>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("paid")}
            className={`rounded-xl border p-4 text-left shadow-sm hover:cursor-pointer ${
              statusFilter === "paid"
                ? "border-blue-700 bg-blue-700 text-white"
                : "border-blue-200 bg-blue-50 text-blue-900"
            }`}
          >
            <p
              className={`text-xs font-semibold uppercase ${
                statusFilter === "paid" ? "text-blue-100" : "text-blue-700"
              }`}
            >
              Paid
            </p>
            <p
              className={`mt-1 text-2xl font-bold ${
                statusFilter === "paid" ? "text-white" : "text-blue-800"
              }`}
            >
              {stats.paid}
            </p>
          </button>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Bookings & Payments
          </h2>
          {isBookingsLoading ? (
            <p className="mt-3 text-sm text-slate-500">Loading bookings...</p>
          ) : isBookingsError ? (
            <p className="mt-3 text-sm text-red-600">
              Failed to load bookings.
              {bookingsError?.status ? ` Status: ${bookingsError.status}.` : ""}
            </p>
          ) : visibleBookings.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              No {statusFilter === "all" ? "" : `${statusFilter} `}bookings
              found for this user.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-220 text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2">Booking ID</th>
                    <th className="py-2">Turf</th>
                    <th className="py-2">Date</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Total</th>
                    <th className="py-2">Payment Status</th>
                    <th className="py-2">Payment Method</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleBookings.map((booking, index) => {
                    const bookingId = getBookingId(booking);
                    const paymentStatus = getPaymentStatus(booking);
                    const paymentMethod = getPaymentMethod(booking);
                    const bookingTotal = getBookingTotal(booking);
                    return (
                      <tr
                        key={`${bookingId || "row"}-${index}`}
                        className="border-b border-slate-100"
                      >
                        <td className="py-3 font-semibold text-slate-900">
                          #{bookingId || "-"}
                        </td>
                        <td className="py-3 text-slate-700">
                          {getTurfName(booking, turfNameById)}
                        </td>
                        <td className="py-3 text-slate-700">
                          {getBookingDate(booking)}
                        </td>
                        <td className="py-3 text-slate-700">
                          {toTitle(getDisplayBookingStatus(booking))}
                        </td>
                        <td className="py-3 text-slate-700">
                          {bookingTotal != null ? `Rs. ${bookingTotal}` : "-"}
                        </td>
                        <td className="py-3 text-slate-700">
                          {toTitle(paymentStatus)}
                        </td>
                        <td className="py-3 text-slate-700">
                          {toTitle(paymentMethod)}
                        </td>
                        <td className="py-3">
                          {bookingId ? (
                            <Link
                              to={`/admin/bookings/${bookingId}`}
                              className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              View Booking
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

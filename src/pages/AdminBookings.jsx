import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import {
  useAdminAllBookingsQuery,
  useAdminUpdateBookingStatusMutation,
  useGetBookingFullQuery,
  useGetSlotsWithBookingDetailsQuery,
  useGetTurfsQuery,
  useUpdateBookingStatusMutation,
} from "../services/turfApi";

const toYmd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

const normalizeTime = (time) => {
  if (!time || typeof time !== "string") return "-";
  const parts = time.split(":");
  if (parts.length < 2) return "-";
  return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
};

const to12Hour = (time) => {
  const normalized = normalizeTime(time);
  if (normalized === "-") return "-";
  const [h, m] = normalized.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2, "0")} ${suffix}`;
};

const toTitle = (value) => {
  if (!value) return "-";
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const normalizeBookingStatus = (value, fallback = "pending") => {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw || raw === "booked" || raw === "active") return fallback;
  return raw;
};

const normalizeId = (value) => {
  if (value == null) return null;
  if (typeof value === "object") {
    const nested =
      value?.id ??
      value?.booking_id ??
      value?.bookingId ??
      value?.pk ??
      value?.url ??
      value?.href ??
      value?.resource_uri ??
      null;
    if (nested == null) return null;
    return normalizeId(nested);
  }
  const asString = String(value).trim();
  if (!asString) return null;
  if (/^\d+$/.test(asString)) return asString;
  const fromUrlTail = asString.match(/\/(\d+)\/?$/);
  if (fromUrlTail) return fromUrlTail[1];
  return asString;
};

const getBookingIdFromRecord = (record) =>
  normalizeId(
    record?.id ??
      record?.booking_id ??
      record?.bookingId ??
      record?.booking ??
      record?.booking?.id ??
      record?.booking?.booking_id ??
      record?.booking?.bookingId ??
      record?.booking_detail?.booking ??
      record?.booking_detail?.booking_id ??
      record?.booking_detail?.booking?.id ??
      null
  );

const getTurfIdFromRecord = (record) =>
  normalizeId(
    record?.turf?.id ??
      record?.turf_id ??
      record?.turf ??
      record?.booking?.turf?.id ??
      record?.booking?.turf_id ??
      record?.booking?.turf ??
      null
  );

const getBookingIdFromSlot = (slot) =>
  normalizeId(
    slot?.booking_detail?.id ??
      slot?.booking_detail?.booking_id ??
      slot?.booking_detail?.booking?.id ??
      slot?.booking_detail?.booking ??
      slot?.bookingDetail?.id ??
      slot?.bookingDetail?.booking_id ??
      slot?.bookingDetail?.booking?.id ??
      slot?.bookingDetail?.booking ??
      slot?.booking_id ??
      slot?.booking?.id ??
      null
  );

const getSlotId = (slot) => slot?.slot_id ?? slot?.id ?? null;
const getSlotStart = (slot) => slot?.start || slot?.slot_start || slot?.start_time || "";
const getSlotEnd = (slot) => slot?.end || slot?.slot_end || slot?.end_time || "";
const makeSlotTimeKey = (start, end) => `${normalizeTime(start)}__${normalizeTime(end)}`;

const formatDisplayDate = (ymd) => {
  if (!ymd) return "-";
  const [y, m, d] = String(ymd).split("-");
  if (!y || !m || !d) return ymd;
  return `${d}-${m}-${y}`;
};

const toYmdFromDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

const toYmdFromUtcDate = (date) =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(
    date.getUTCDate()
  ).padStart(2, "0")}`;

const bookingDateMatchesSelectedDate = (bookingDate, selectedDate) => {
  if (!selectedDate || !bookingDate) return true;
  const raw = String(bookingDate);
  if (raw.startsWith(String(selectedDate))) return true;

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return false;

  return (
    toYmdFromDate(parsed) === String(selectedDate) ||
    toYmdFromUtcDate(parsed) === String(selectedDate)
  );
};

export default function AdminBookings() {
  const user = useSelector((state) => state.auth.user);
  const { bookingId: routeBookingId } = useParams();
  const [searchParams] = useSearchParams();
  const initialTurfId = (searchParams.get("turfId") || "").trim();
  const initialDate = (searchParams.get("date") || "").trim();
  const initialSport = (searchParams.get("sport") || "").trim();
  const [selectedTurfId, setSelectedTurfId] = useState(() => initialTurfId);
  const [selectedDate, setSelectedDate] = useState(() =>
    /^\d{4}-\d{2}-\d{2}$/.test(initialDate) ? initialDate : toYmd(new Date())
  );
  const [selectedSport, setSelectedSport] = useState(() => initialSport);
  const [actionError, setActionError] = useState("");
  const [activeBookingDetail, setActiveBookingDetail] = useState(null);
  const [isBookingPopupOpen, setIsBookingPopupOpen] = useState(false);
  const [manualBookingId, setManualBookingId] = useState("");

  const {
    data: turfsData,
    isLoading: isTurfsLoading,
    isError: isTurfsError,
  } = useGetTurfsQuery();

  const turfs = useMemo(() => {
    if (Array.isArray(turfsData)) return turfsData;
    if (Array.isArray(turfsData?.turfs)) return turfsData.turfs;
    if (Array.isArray(turfsData?.results)) return turfsData.results;
    return [];
  }, [turfsData]);
  const { data: adminBookingsData, refetch: refetchAdminBookings } =
    useAdminAllBookingsQuery();
  const adminBookings = useMemo(() => {
    if (Array.isArray(adminBookingsData?.bookings)) return adminBookingsData.bookings;
    if (Array.isArray(adminBookingsData?.results)) return adminBookingsData.results;
    if (Array.isArray(adminBookingsData)) return adminBookingsData;
    return [];
  }, [adminBookingsData]);
  const bookingById = useMemo(() => {
    const map = new Map();
    for (const booking of adminBookings) {
      const id = getBookingIdFromRecord(booking);
      if (id != null) map.set(String(id), booking);
    }
    return map;
  }, [adminBookings]);
  const routeBooking = useMemo(
    () => (routeBookingId ? bookingById.get(String(routeBookingId)) ?? null : null),
    [bookingById, routeBookingId]
  );
  const bookingIdBySlotId = useMemo(() => {
    const map = new Map();
    const selectedTurfNorm = normalizeId(selectedTurfId);
    for (const booking of adminBookings) {
      const bookingId = getBookingIdFromRecord(booking);
      if (bookingId == null) continue;
      const turfId = getTurfIdFromRecord(booking);
      const bookingDate = booking?.date ?? booking?.booking_date;
      if (selectedTurfNorm && String(turfId) !== String(selectedTurfNorm)) continue;
      if (!bookingDateMatchesSelectedDate(bookingDate, selectedDate)) {
        continue;
      }
      const bookedSlots = Array.isArray(booking?.booked_slots) ? booking.booked_slots : [];
      for (const bs of bookedSlots) {
        const slotId = bs?.slot_id ?? bs?.slot?.id ?? bs?.id ?? null;
        if (slotId != null) map.set(String(slotId), String(bookingId));
      }
    }
    return map;
  }, [adminBookings, selectedDate, selectedTurfId]);
  const bookingIdBySlotTimeKey = useMemo(() => {
    const map = new Map();
    const selectedTurfNorm = normalizeId(selectedTurfId);
    for (const booking of adminBookings) {
      const bookingId = getBookingIdFromRecord(booking);
      if (bookingId == null) continue;
      const turfId = getTurfIdFromRecord(booking);
      const bookingDate = booking?.date ?? booking?.booking_date;
      if (selectedTurfNorm && String(turfId) !== String(selectedTurfNorm)) continue;
      if (!bookingDateMatchesSelectedDate(bookingDate, selectedDate)) {
        continue;
      }
      const bookedSlots = Array.isArray(booking?.booked_slots) ? booking.booked_slots : [];
      for (const bs of bookedSlots) {
        const start = bs?.slot_start ?? bs?.slot?.slot_start ?? bs?.start ?? "";
        const end = bs?.slot_end ?? bs?.slot?.slot_end ?? bs?.end ?? "";
        const key = makeSlotTimeKey(start, end);
        if (key !== "-__-") map.set(key, String(bookingId));
      }
    }
    return map;
  }, [adminBookings, selectedDate, selectedTurfId]);
  // const bookingIdBySlotIdAnyDate = useMemo(() => {
  //   const map = new Map();
  //   const selectedTurfNorm = normalizeId(selectedTurfId);
  //   for (const booking of adminBookings) {
  //     const bookingId = getBookingIdFromRecord(booking);
  //     if (bookingId == null) continue;
  //     const turfId = getTurfIdFromRecord(booking);
  //     if (selectedTurfNorm && String(turfId) !== String(selectedTurfNorm)) continue;
  //     const bookedSlots = Array.isArray(booking?.booked_slots) ? booking.booked_slots : [];
  //     for (const bs of bookedSlots) {
  //       const slotId = bs?.slot_id ?? bs?.slot?.id ?? bs?.id ?? null;
  //       if (slotId != null && !map.has(String(slotId))) {
  //         map.set(String(slotId), String(bookingId));
  //       }
  //     }
  //   }
  //   return map;
  // }, [adminBookings, selectedTurfId]);
  // const bookingIdBySlotTimeKeyAnyDate = useMemo(() => {
  //   const map = new Map();
  //   const selectedTurfNorm = normalizeId(selectedTurfId);
  //   for (const booking of adminBookings) {
  //     const bookingId = getBookingIdFromRecord(booking);
  //     if (bookingId == null) continue;
  //     const turfId = getTurfIdFromRecord(booking);
  //     if (selectedTurfNorm && String(turfId) !== String(selectedTurfNorm)) continue;
  //     const bookedSlots = Array.isArray(booking?.booked_slots) ? booking.booked_slots : [];
  //     for (const bs of bookedSlots) {
  //       const start = bs?.slot_start ?? bs?.slot?.slot_start ?? bs?.start ?? "";
  //       const end = bs?.slot_end ?? bs?.slot?.slot_end ?? bs?.end ?? "";
  //       const key = makeSlotTimeKey(start, end);
  //       if (key !== "-__-" && !map.has(key)) map.set(key, String(bookingId));
  //     }
  //   }
  //   return map;
  // }, [adminBookings, selectedTurfId]);
  const bookingCandidates = useMemo(() => {
    const selectedTurfNorm = normalizeId(selectedTurfId);
    return adminBookings.filter((booking) => {
      const id = getBookingIdFromRecord(booking);
      if (id == null) return false;
      const turfId = getTurfIdFromRecord(booking);
      const bookingDate =
        booking?.date ??
        booking?.booking_date ??
        booking?.booking?.date ??
        booking?.booking?.booking_date;
      if (selectedTurfNorm && String(turfId) !== String(selectedTurfNorm)) return false;
      if (!bookingDateMatchesSelectedDate(bookingDate, selectedDate)) {
        return false;
      }
      return true;
    });
  }, [adminBookings, selectedDate, selectedTurfId]);

  const turfSports = useMemo(() => {
    const turf = turfs.find((x) => String(x.id) === String(selectedTurfId));
    if (!turf) return [];
    const fromTurf = Array.isArray(turf.sports) ? turf.sports : [];
    const fromSportType = turf.sport_type ? [turf.sport_type] : [];
    const fromGrounds = Array.isArray(turf.grounds)
      ? turf.grounds.map((g) => g?.sport_type).filter(Boolean)
      : [];
    const unique = Array.from(
      new Set(
        [...fromTurf, ...fromSportType, ...fromGrounds]
          .map((s) => String(s || "").trim())
          .filter(Boolean)
      )
    );
    return unique;
  }, [selectedTurfId, turfs]);

  const effectiveSport = selectedSport || turfSports[0] || "";
  const selectedTurf = useMemo(
    () => turfs.find((t) => String(t.id) === String(selectedTurfId)) || null,
    [selectedTurfId, turfs]
  );

  const {
    data: slotData,
    isLoading: isSlotsLoading,
    isError: isSlotsError,
    refetch: refetchSlots,
  } = useGetSlotsWithBookingDetailsQuery(
    {
      turfId: selectedTurfId,
      date: selectedDate,
      sport: effectiveSport,
    },
    {
      skip: !selectedTurfId || !selectedDate || !effectiveSport,
    }
  );
  const [updateBookingStatus, { isLoading: isUpdatingBooking }] =
    useUpdateBookingStatusMutation();
  const [adminUpdateBookingStatus, { isLoading: isAdminUpdatingBooking }] =
    useAdminUpdateBookingStatusMutation();

  const slots = useMemo(
    () => (Array.isArray(slotData?.slots) ? slotData.slots : []),
    [slotData]
  );
  const defaultFallbackBookingId =
    bookingCandidates.length === 1
      ? String(getBookingIdFromRecord(bookingCandidates[0]) ?? "")
      : "";
  const effectiveManualBookingId = manualBookingId || defaultFallbackBookingId;
  const resolvedBookingId = String(activeBookingDetail?.id ?? effectiveManualBookingId ?? "");
  const requestedBookingId = normalizeId(resolvedBookingId || manualBookingId);
  const {
    data: bookingFullData,
    isFetching: isBookingFullLoading,
    isError: isBookingFullError,
    refetch: refetchBookingFull,
  } = useGetBookingFullQuery(requestedBookingId, {
    skip: !isBookingPopupOpen || !requestedBookingId,
  });
  const fullBooking = useMemo(() => {
    if (!bookingFullData) return null;
    if (typeof bookingFullData === "object" && bookingFullData.booking) {
      return bookingFullData.booking;
    }
    return bookingFullData;
  }, [bookingFullData]);
  const popupBookingUser =
    fullBooking?.user ?? fullBooking?.customer ?? activeBookingDetail?.user ?? null;
  const popupBookingDate =
    String(
      fullBooking?.date ??
        fullBooking?.booking_date ??
        activeBookingDetail?.date ??
        selectedDate
    ).slice(0, 10) || selectedDate;
  const popupBookingStatus = normalizeBookingStatus(
    activeBookingDetail?.status ??
      fullBooking?.status ??
      fullBooking?.booking_status ??
      "pending",
    "pending"
  );
  const bookedCount = slots.filter((s) => Boolean(s.is_booked)).length;
  const availableCount = Math.max(slots.length - bookedCount, 0);

  useEffect(() => {
    if (!routeBookingId || !routeBooking) return;
    const frameId = requestAnimationFrame(() => {
      const turfId = routeBooking?.turf?.id ?? routeBooking?.turf_id ?? routeBooking?.turf;
      const bookingDateRaw = routeBooking?.date ?? routeBooking?.booking_date ?? "";
      const bookingDate = String(bookingDateRaw || "").slice(0, 10);

      if (turfId != null) setSelectedTurfId(String(turfId));
      if (bookingDate) setSelectedDate(bookingDate);

      setActiveBookingDetail({
        id: String(routeBooking?.id ?? routeBooking?.booking_id ?? routeBookingId),
        status: routeBooking?.status ?? "pending",
        date: bookingDate || selectedDate,
        user: routeBooking?.user ?? null,
      });
      setManualBookingId("");
    });
    return () => cancelAnimationFrame(frameId);
  }, [routeBooking, routeBookingId, selectedDate]);

  const handleChangeBookingStatus = async (nextStatus) => {
    if (!resolvedBookingId) return;
    setActionError("");
    const previousStatus = activeBookingDetail?.status;
    setActiveBookingDetail((prev) =>
      prev ? { ...prev, id: resolvedBookingId, status: nextStatus } : prev
    );
    try {
      let updated = false;
      let lastErr = null;
      const attempts = [
        () =>
          updateBookingStatus({
            bookingId: resolvedBookingId,
            status: nextStatus,
          }).unwrap(),
        () =>
          updateBookingStatus({
            bookingId: resolvedBookingId,
            booking_status: nextStatus,
          }).unwrap(),
        () =>
          adminUpdateBookingStatus({
            bookingId: resolvedBookingId,
            status: nextStatus,
          }).unwrap(),
        () =>
          adminUpdateBookingStatus({
            bookingId: resolvedBookingId,
            booking_status: nextStatus,
          }).unwrap(),
      ];
      for (const attempt of attempts) {
        try {
          await attempt();
          updated = true;
          break;
        } catch (err) {
          lastErr = err;
        }
      }
      if (!updated) {
        throw lastErr || new Error("Failed to update booking status.");
      }
      if (resolvedBookingId) refetchBookingFull();
      refetchSlots();
      refetchAdminBookings();
    } catch (err) {
      setActiveBookingDetail((prev) =>
        prev ? { ...prev, status: previousStatus ?? prev.status } : prev
      );
      const msg =
        err?.data?.detail ||
        err?.data?.message ||
        "Failed to update booking status.";
      setActionError(msg);
    }
  };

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
            to="/admin/turfs"
            className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {"<-"} Back to Ground
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Slots Detail: {selectedTurf?.name || "Ground"}
          </h1>
        </div>

        <div className="mb-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-center">
          <h4 className="text-base font-semibold text-sky-900">
            Date: <strong>{formatDisplayDate(selectedDate)}</strong>
          </h4>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Select Turf
                </label>
                <select
                  value={selectedTurfId}
                  onChange={(e) => {
                    setSelectedTurfId(e.target.value);
                    setSelectedSport("");
                    setActiveBookingDetail(null);
                    setManualBookingId("");
                  }}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="">Select turf</option>
                  {turfs.map((t) => (
                    <option key={t.id} value={t.id}>
                      #{t.id} {t.name || "Unnamed Turf"}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Select Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Sport
                </label>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                  {effectiveSport ? toTitle(effectiveSport) : "Select turf first"}
                </div>
                {turfSports.length > 1 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {turfSports.map((sport) => {
                      const isActive = String(sport) === String(effectiveSport);
                      return (
                        <button
                          key={sport}
                          type="button"
                          onClick={() => setSelectedSport(String(sport))}
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            isActive
                              ? "bg-blue-600 text-white"
                              : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {toTitle(sport)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setActionError("");
                  refetchSlots();
                  refetchAdminBookings();
                }}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Show Slots
              </button>
              <Link
                to="/admin/dashboard"
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Dashboard
              </Link>
            </div>
            {actionError && (
              <p className="mt-3 text-sm text-red-600">{actionError}</p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-1 text-sm text-slate-700">
              <strong>Turf:</strong> {selectedTurf?.name || "-"}
            </p>
            <p className="mb-1 text-sm text-slate-700">
              <strong>Sport:</strong> {toTitle(effectiveSport || selectedTurf?.sport_type)}
            </p>
            <p className="text-sm text-slate-700">
              <strong>Total Slots:</strong> {slots.length}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
                Booked: {bookedCount}
              </p>
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
                Available: {availableCount}
              </p>
            </div>
          </div>
          {(isTurfsLoading || isSlotsLoading) && (
            <p className="mt-4 text-sm text-slate-500">Loading...</p>
          )}
          {(isTurfsError || isSlotsError) && (
            <p className="mt-4 text-sm text-red-600">
              Some data failed to load. Try refresh.
            </p>
          )}
        </div>

        <div className="mt-2">

          {!selectedTurfId || !effectiveSport ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              No slots
            </div>
          ) : slots.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              No slots generated for this ground.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {slots.map((s, idx) => {
                const bookingDetail = s.booking_detail ?? s.bookingDetail ?? null;
                const directBookingId = getBookingIdFromSlot(s);
                const mappedBookingIdBySlot = getSlotId(s)
                  ? bookingIdBySlotId.get(String(getSlotId(s)))
                  : null;
                const mappedBookingIdByTime = bookingIdBySlotTimeKey.get(
                  makeSlotTimeKey(getSlotStart(s), getSlotEnd(s))
                );
                const bookingId =
                  directBookingId ??
                  normalizeId(mappedBookingIdBySlot) ??
                  normalizeId(mappedBookingIdByTime) ??
                  null;
                const mappedBookingStatus = bookingId
                  ? bookingById.get(String(bookingId))?.status
                  : null;
                const liveStatus =
                  bookingId && String(bookingId) === String(activeBookingDetail?.id)
                    ? activeBookingDetail?.status
                    : null;
                const rawStatus =
                  liveStatus ??
                  mappedBookingStatus ??
                  bookingDetail?.status ??
                  bookingDetail?.booking_status ??
                  s.status ??
                  (s.is_booked ? "pending" : "active");
                const isBooked = Boolean(bookingDetail) || Boolean(s.is_booked);

                return (
                  <div
                    key={`${s.slot_id || s.id || idx}-${s.start || s.slot_start || idx}`}
                    className="rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm"
                  >
                    <p className="mb-2 text-sm font-semibold text-slate-900">
                      {to12Hour(s.start || s.slot_start || s.start_time)} -{" "}
                      {to12Hour(s.end || s.slot_end || s.end_time)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {isBooked ? (
                        <>
                          <span className="mx-auto rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                            Booked
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const slotDate =
                                String(
                                  bookingDetail?.date ??
                                    bookingDetail?.booking_date ??
                                    selectedDate
                                ).slice(0, 10) || selectedDate;
                              const slotUser =
                                bookingDetail?.user ??
                                (bookingId ? bookingById.get(String(bookingId))?.user : null) ??
                                null;
                              setActiveBookingDetail({
                                id: bookingId ? String(bookingId) : null,
                                status: normalizeBookingStatus(rawStatus, "pending"),
                                date: slotDate,
                                user: slotUser,
                              });
                              setManualBookingId("");
                              setIsBookingPopupOpen(true);
                            }}
                            className="mx-auto rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                          >
                            View Details
                          </button>
                          <div className="mx-auto rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">
                            {toTitle(normalizeBookingStatus(rawStatus, "pending"))}
                          </div>
                          {bookingId && (
                            <div className="mx-auto mt-1 flex flex-wrap justify-center gap-1">
                              <button
                                type="button"
                                disabled={isUpdatingBooking}
                                onClick={async () => {
                                  setActionError("");
                                  try {
                                    let updated = false;
                                    let lastErr = null;
                                    const attempts = [
                                      () =>
                                        updateBookingStatus({
                                          bookingId,
                                          status: "pending",
                                        }).unwrap(),
                                      () =>
                                        updateBookingStatus({
                                          bookingId,
                                          booking_status: "pending",
                                        }).unwrap(),
                                      () =>
                                        adminUpdateBookingStatus({
                                          bookingId,
                                          status: "pending",
                                        }).unwrap(),
                                      () =>
                                        adminUpdateBookingStatus({
                                          bookingId,
                                          booking_status: "pending",
                                        }).unwrap(),
                                    ];
                                    for (const attempt of attempts) {
                                      try {
                                        await attempt();
                                        updated = true;
                                        break;
                                      } catch (err) {
                                        lastErr = err;
                                      }
                                    }
                                    if (!updated) throw lastErr || new Error("Failed");
                                    refetchSlots();
                                    refetchAdminBookings();
                                    setActiveBookingDetail((prev) =>
                                      prev ? { ...prev, id: bookingId, status: "pending" } : prev
                                    );
                                  } catch (err) {
                                    const msg =
                                      err?.data?.detail ||
                                      err?.data?.message ||
                                      "Failed to update booking status.";
                                    setActionError(msg);
                                  }
                                }}
                                className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-60"
                              >
                                Pending
                              </button>
                              <button
                                type="button"
                                disabled={isUpdatingBooking}
                                onClick={async () => {
                                  setActionError("");
                                  try {
                                    let updated = false;
                                    let lastErr = null;
                                    const attempts = [
                                      () =>
                                        updateBookingStatus({
                                          bookingId,
                                          status: "approved",
                                        }).unwrap(),
                                      () =>
                                        updateBookingStatus({
                                          bookingId,
                                          booking_status: "approved",
                                        }).unwrap(),
                                      () =>
                                        adminUpdateBookingStatus({
                                          bookingId,
                                          status: "approved",
                                        }).unwrap(),
                                      () =>
                                        adminUpdateBookingStatus({
                                          bookingId,
                                          booking_status: "approved",
                                        }).unwrap(),
                                    ];
                                    for (const attempt of attempts) {
                                      try {
                                        await attempt();
                                        updated = true;
                                        break;
                                      } catch (err) {
                                        lastErr = err;
                                      }
                                    }
                                    if (!updated) throw lastErr || new Error("Failed");
                                    refetchSlots();
                                    refetchAdminBookings();
                                    setActiveBookingDetail((prev) =>
                                      prev ? { ...prev, id: bookingId, status: "approved" } : prev
                                    );
                                  } catch (err) {
                                    const msg =
                                      err?.data?.detail ||
                                      err?.data?.message ||
                                      "Failed to update booking status.";
                                    setActionError(msg);
                                  }
                                }}
                                className="rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                disabled={isUpdatingBooking}
                                onClick={async () => {
                                  setActionError("");
                                  try {
                                    let updated = false;
                                    let lastErr = null;
                                    const attempts = [
                                      () =>
                                        updateBookingStatus({
                                          bookingId,
                                          status: "rejected",
                                        }).unwrap(),
                                      () =>
                                        updateBookingStatus({
                                          bookingId,
                                          booking_status: "rejected",
                                        }).unwrap(),
                                      () =>
                                        adminUpdateBookingStatus({
                                          bookingId,
                                          status: "rejected",
                                        }).unwrap(),
                                      () =>
                                        adminUpdateBookingStatus({
                                          bookingId,
                                          booking_status: "rejected",
                                        }).unwrap(),
                                    ];
                                    for (const attempt of attempts) {
                                      try {
                                        await attempt();
                                        updated = true;
                                        break;
                                      } catch (err) {
                                        lastErr = err;
                                      }
                                    }
                                    if (!updated) throw lastErr || new Error("Failed");
                                    refetchSlots();
                                    refetchAdminBookings();
                                    setActiveBookingDetail((prev) =>
                                      prev ? { ...prev, id: bookingId, status: "rejected" } : prev
                                    );
                                  } catch (err) {
                                    const msg =
                                      err?.data?.detail ||
                                      err?.data?.message ||
                                      "Failed to update booking status.";
                                    setActionError(msg);
                                  }
                                }}
                                className="rounded-full border border-rose-300 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </>
                      ) : (
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            rawStatus === "active"
                              ? "bg-emerald-100 text-emerald-700"
                              : rawStatus === "blocked"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {toTitle(rawStatus)}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      ID: {s.slot_id || s.id || "-"}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* <div
          id="booking-detail"
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h3 className="text-lg font-semibold text-slate-900">Booking Detail</h3>
          <div className="mt-3 space-y-3 text-sm text-slate-700">
            <p>
              <strong>Booking ID:</strong> #
              {(currentBookingDetail.id ?? effectiveManualBookingId) || "-"}
            </p>
            <p>
              <strong>User:</strong>{" "}
              {currentBookingDetail?.user?.full_name ||
                currentBookingDetail?.user?.email ||
                currentBookingDetail?.user?.phone ||
                "User"}
            </p>
            <p>
              <strong>Date:</strong>{" "}
              {currentBookingDetail.date || currentBookingDetail.booking_date || selectedDate}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              {toTitle(normalizeBookingStatus(currentBookingDetail.status, "pending"))}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={isUpdatingBooking || !resolvedBookingId}
                  onClick={async () => {
                    setActionError("");
                    try {
                      await updateBookingStatus({
                        bookingId: resolvedBookingId,
                        status: "pending",
                      }).unwrap();
                      setActiveBookingDetail((prev) =>
                        prev ? { ...prev, id: resolvedBookingId, status: "pending" } : prev
                      );
                      refetchSlots();
                      refetchAdminBookings();
                    } catch (err) {
                      const msg =
                        err?.data?.detail ||
                        err?.data?.message ||
                        "Failed to update booking status.";
                      setActionError(msg);
                    }
                  }}
                  className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-60"
                >
                  Pending
                </button>
                <button
                  type="button"
                  disabled={isUpdatingBooking || !resolvedBookingId}
                  onClick={async () => {
                    setActionError("");
                    try {
                      await updateBookingStatus({
                        bookingId: resolvedBookingId,
                        status: "approved",
                      }).unwrap();
                      setActiveBookingDetail((prev) =>
                        prev ? { ...prev, id: resolvedBookingId, status: "approved" } : prev
                      );
                      refetchSlots();
                      refetchAdminBookings();
                    } catch (err) {
                      const msg =
                        err?.data?.detail ||
                        err?.data?.message ||
                        "Failed to update booking status.";
                      setActionError(msg);
                    }
                  }}
                  className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={isUpdatingBooking || !resolvedBookingId}
                  onClick={async () => {
                    setActionError("");
                    try {
                      await updateBookingStatus({
                        bookingId: resolvedBookingId,
                        status: "rejected",
                      }).unwrap();
                      setActiveBookingDetail((prev) =>
                        prev ? { ...prev, id: resolvedBookingId, status: "rejected" } : prev
                      );
                      refetchSlots();
                      refetchAdminBookings();
                    } catch (err) {
                      const msg =
                        err?.data?.detail ||
                        err?.data?.message ||
                        "Failed to update booking status.";
                      setActionError(msg);
                    }
                  }}
                  className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                >
                  Reject
                </button>
            </div>
            {!resolvedBookingId && (
              <p className="text-xs text-amber-700">
                Booking ID not available for this slot, so status update is disabled.
              </p>
            )}
          </div>
        </div> */}

        {isBookingPopupOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Booking Detail</h3>
                <button
                  type="button"
                  onClick={() => setIsBookingPopupOpen(false)}
                  className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
              <div className="space-y-3 text-sm text-slate-700">
                <p>
                  <strong>Booking ID:</strong> #
                  {(activeBookingDetail?.id ?? effectiveManualBookingId) || "-"}
                </p>
                <p>
                  <strong>User:</strong>{" "}
                  {popupBookingUser?.full_name ||
                    popupBookingUser?.email ||
                    popupBookingUser?.phone ||
                    "User"}
                </p>
                <p>
                  <strong>Date:</strong>{" "}
                  {popupBookingDate}
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  {toTitle(popupBookingStatus)}
                </p>
                {isBookingFullLoading && (
                  <p className="text-xs text-slate-500">Loading full booking details...</p>
                )}
                {isBookingFullError && (
                  <p className="text-xs text-amber-700">
                    Failed to load full booking details for this booking.
                  </p>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isUpdatingBooking || isAdminUpdatingBooking || !resolvedBookingId}
                    onClick={() => handleChangeBookingStatus("pending")}
                    className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-60"
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    disabled={isUpdatingBooking || isAdminUpdatingBooking || !resolvedBookingId}
                    onClick={() => handleChangeBookingStatus("approved")}
                    className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={isUpdatingBooking || isAdminUpdatingBooking || !resolvedBookingId}
                    onClick={() => handleChangeBookingStatus("rejected")}
                    className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                  >
                    Reject
                  </button>
                </div>
                {!resolvedBookingId && (
                  <p className="text-xs text-amber-700">
                    Booking ID not available for this slot, so status update is disabled.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

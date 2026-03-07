import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  useGetBookingsQuery,
  useGetGroundsQuery,
  useGetSlotsWithBookingDetailsQuery,
  useGetTurfDetailQuery,
  useGetTurfsQuery,
  useUpdateBookingStatusMutation,
} from "../services/turfApi";
import { isApprovedOwner } from "../utils/accessControl";

const toYmd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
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
  const raw = String(value || "")
    .trim()
    .toLowerCase();
  if (!raw || raw === "booked" || raw === "active") return fallback;
  return raw;
};
const normalizeSportKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_");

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

const getBookingIdFromSlot = (slot) =>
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
  null;

const getSlotId = (slot) => slot?.slot_id ?? slot?.id ?? null;
const getSlotStart = (slot) =>
  slot?.start || slot?.slot_start || slot?.start_time || "";
const getSlotEnd = (slot) =>
  slot?.end || slot?.slot_end || slot?.end_time || "";
const makeSlotTimeKey = (start, end) =>
  `${normalizeTime(start)}__${normalizeTime(end)}`;

export default function OwnerBookingSlots() {
  const user = useSelector((state) => state.auth.user);
  const ownerId = user?.id ?? user?.user_id;
  const { turfId: routeTurfId } = useParams();
  const [selectedTurfId] = useState(() => String(routeTurfId || ""));
  const [selectedDate, setSelectedDate] = useState(() => toYmd(new Date()));
  const [selectedSport, setSelectedSport] = useState("");
  const [actionError, setActionError] = useState("");

  const { data: turfsData } = useGetTurfsQuery();
  const { data: bookingsData = [], refetch: refetchBookings } =
    useGetBookingsQuery();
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
    [ownerId, turfs],
  );

  const selectedTurf = useMemo(
    () =>
      ownedTurfs.find((t) => String(t.id) === String(selectedTurfId)) || null,
    [ownedTurfs, selectedTurfId],
  );
  const { data: selectedTurfDetail } = useGetTurfDetailQuery(selectedTurfId, {
    skip: !selectedTurfId,
  });
  const { data: groundsData } = useGetGroundsQuery(
    { turfId: selectedTurfId },
    { skip: !selectedTurfId },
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
    [bookingsData],
  );

  const ownedTurfIds = useMemo(
    () => new Set(ownedTurfs.map((t) => String(t.id))),
    [ownedTurfs],
  );
  const ownerBookings = useMemo(
    () =>
      bookings.filter((b) => {
        const turfId = b.turf?.id ?? b.turf_id ?? b.turf;
        return turfId != null && ownedTurfIds.has(String(turfId));
      }),
    [bookings, ownedTurfIds],
  );
  const turfSports = useMemo(() => {
    if (!selectedTurfId) return [];
    const fromSelected = selectedTurf?.sport_type
      ? [String(selectedTurf.sport_type)]
      : [];
    const fromSelectedGrounds = Array.isArray(selectedTurf?.grounds)
      ? selectedTurf.grounds
          .map((g) => g?.sport_type)
          .filter(Boolean)
          .map(String)
      : [];
    const fromDetail = selectedTurfDetail?.sport_type
      ? [String(selectedTurfDetail.sport_type)]
      : [];
    const fromDetailGrounds = [
      ...(Array.isArray(selectedTurfDetail?.grounds)
        ? selectedTurfDetail.grounds
        : []),
      ...(Array.isArray(selectedTurfDetail?.grounds_list)
        ? selectedTurfDetail.grounds_list
        : []),
      ...(Array.isArray(selectedTurfDetail?.ground_set)
        ? selectedTurfDetail.ground_set
        : []),
    ]
      .map((g) => g?.sport_type)
      .filter(Boolean)
      .map(String);
    const fromGroundsApi = (
      Array.isArray(groundsData)
        ? groundsData
        : Array.isArray(groundsData?.results)
          ? groundsData.results
          : Array.isArray(groundsData?.grounds)
            ? groundsData.grounds
            : []
    )
      .filter((g) => {
        const tid = String(g?.turf_id ?? g?.turf?.id ?? g?.turf ?? "");
        return !tid || tid === String(selectedTurfId);
      })
      .map((g) => g?.sport_type)
      .filter(Boolean)
      .map(String);
    const fromBookings = ownerBookings
      .filter(
        (b) =>
          String(b?.turf?.id ?? b?.turf_id ?? b?.turf ?? "") ===
          String(selectedTurfId),
      )
      .flatMap((b) => {
        const direct = b?.sport_type ? [String(b.sport_type)] : [];
        const fromSlots = Array.isArray(b?.booked_slots)
          ? b.booked_slots
              .map(
                (bs) =>
                  bs?.sport_type ??
                  bs?.slot?.sport_type ??
                  bs?.slot?.ground?.sport_type,
              )
              .filter(Boolean)
              .map(String)
          : [];
        return [...direct, ...fromSlots];
      });
    return Array.from(
      new Set(
        [
          ...fromSelected,
          ...fromSelectedGrounds,
          ...fromDetail,
          ...fromDetailGrounds,
          ...fromGroundsApi,
          ...fromBookings,
        ]
          .map((s) => s.trim())
          .filter(Boolean),
      ),
    );
  }, [
    groundsData,
    ownerBookings,
    selectedTurf,
    selectedTurfDetail,
    selectedTurfId,
  ]);
  const sportButtonOptions = turfSports;
  const effectiveSport = selectedSport || sportButtonOptions[0] || "";

  const bookingById = useMemo(() => {
    const map = new Map();
    ownerBookings.forEach((b) => {
      const id = b?.id ?? b?.booking_id;
      if (id != null) map.set(String(id), b);
    });
    return map;
  }, [ownerBookings]);

  const bookingIdBySlotId = useMemo(() => {
    const map = new Map();
    const normalizedEffectiveSport = normalizeSportKey(effectiveSport);
    ownerBookings.forEach((b) => {
      const bookingId = b?.id ?? b?.booking_id;
      if (bookingId == null) return;
      const turfId = b?.turf?.id ?? b?.turf_id ?? b?.turf;
      const bookingDate = b?.date ?? b?.booking_date;
      const bookingSport = normalizeSportKey(
        b?.sport_type ??
          b?.sport ??
          b?.ground?.sport_type ??
          b?.ground?.sport ??
          b?.booked_slots?.[0]?.sport_type ??
          b?.booked_slots?.[0]?.sport ??
          b?.booked_slots?.[0]?.slot?.sport_type ??
          b?.booked_slots?.[0]?.slot?.sport ??
          "",
      );
      if (
        normalizedEffectiveSport &&
        bookingSport &&
        bookingSport !== normalizedEffectiveSport
      ) {
        return;
      }
      if (selectedTurfId && String(turfId) !== String(selectedTurfId)) return;
      if (
        selectedDate &&
        bookingDate &&
        !String(bookingDate).startsWith(String(selectedDate))
      ) {
        return;
      }
      const bookedSlots = Array.isArray(b?.booked_slots) ? b.booked_slots : [];
      bookedSlots.forEach((bs) => {
        const slotId = bs?.slot_id ?? bs?.slot?.id ?? bs?.id ?? null;
        if (slotId != null) map.set(String(slotId), String(bookingId));
      });
    });
    return map;
  }, [effectiveSport, ownerBookings, selectedDate, selectedTurfId]);

  const bookingIdBySlotTimeKey = useMemo(() => {
    const map = new Map();
    const normalizedEffectiveSport = normalizeSportKey(effectiveSport);
    ownerBookings.forEach((b) => {
      const bookingId = b?.id ?? b?.booking_id;
      if (bookingId == null) return;
      const turfId = b?.turf?.id ?? b?.turf_id ?? b?.turf;
      const bookingDate = b?.date ?? b?.booking_date;
      const bookingSport = normalizeSportKey(
        b?.sport_type ??
          b?.sport ??
          b?.ground?.sport_type ??
          b?.ground?.sport ??
          b?.booked_slots?.[0]?.sport_type ??
          b?.booked_slots?.[0]?.sport ??
          b?.booked_slots?.[0]?.slot?.sport_type ??
          b?.booked_slots?.[0]?.slot?.sport ??
          "",
      );
      if (
        normalizedEffectiveSport &&
        bookingSport &&
        bookingSport !== normalizedEffectiveSport
      ) {
        return;
      }
      if (selectedTurfId && String(turfId) !== String(selectedTurfId)) return;
      if (
        selectedDate &&
        bookingDate &&
        !String(bookingDate).startsWith(String(selectedDate))
      ) {
        return;
      }
      const bookedSlots = Array.isArray(b?.booked_slots) ? b.booked_slots : [];
      bookedSlots.forEach((bs) => {
        const start = bs?.slot_start ?? bs?.slot?.slot_start ?? bs?.start ?? "";
        const end = bs?.slot_end ?? bs?.slot?.slot_end ?? bs?.end ?? "";
        const key = makeSlotTimeKey(start, end);
        if (key !== "-__-") map.set(key, String(bookingId));
      });
    });
    return map;
  }, [effectiveSport, ownerBookings, selectedDate, selectedTurfId]);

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
    },
  );

  const slots = useMemo(
    () => (Array.isArray(slotData?.slots) ? slotData.slots : []),
    [slotData],
  );
  const slotBookedCount = slots.filter((s) => Boolean(s.is_booked)).length;
  const slotAvailableCount = Math.max(slots.length - slotBookedCount, 0);

  if (!user) return <Navigate to="/" replace />;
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
    <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50 pt-10">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Slot Filter & Approve
          </h1>
          <div className="flex gap-2">
            <Link
              to="/owner/bookings"
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Back
            </Link>
            <button
              type="button"
              onClick={() => {
                refetchBookings();
                if (selectedTurfId && selectedDate && effectiveSport)
                  refetchSlots();
              }}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>
        </div>

        {actionError && (
          <p className="mt-4 text-sm text-red-600">{actionError}</p>
        )}

        <div className="mt-6 rounded-2xl border border-slate-00 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start">
            <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 sm:w-fit">
              {selectedTurf
                ? `#${selectedTurf.id} ${selectedTurf.name || "Unnamed Turf"}`
                : "Turf not selected"}
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none sm:w-fit"
            />
            <div className="w-fit flex rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
              {/* {effectiveSport ? toTitle(effectiveSport) : "Select turf first"} */}
              <p>Sports:</p>
              {selectedTurfId && (
                <div className="ml-3 ">
                  {sportButtonOptions.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No sports configured for this turf.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {sportButtonOptions.map((sport) => {
                        const isActive =
                          String(sport) === String(effectiveSport);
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
              )}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:max-w-sm">
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
              Booked: {slotBookedCount}
            </p>
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
              Available: {slotAvailableCount}
            </p>
          </div>

          {!selectedTurfId ? (
            <p className="mt-3 text-sm text-slate-500">
              Select turf and sport to view slots.
            </p>
          ) : isSlotsLoading ? (
            <p className="mt-3 text-sm text-slate-500">Loading slots...</p>
          ) : isSlotsError ? (
            <p className="mt-3 text-sm text-red-600">Failed to load slots.</p>
          ) : slots.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              No slot records for selected date and sport.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {slots.map((s, idx) => {
                const bookingDetail =
                  s.booking_detail ?? s.bookingDetail ?? null;
                const directBookingId = getBookingIdFromSlot(s);
                const bookingId =
                  (directBookingId != null &&
                  bookingById.has(String(directBookingId))
                    ? String(directBookingId)
                    : null) ??
                  (getSlotId(s)
                    ? bookingIdBySlotId.get(String(getSlotId(s)))
                    : null) ??
                  bookingIdBySlotTimeKey.get(
                    makeSlotTimeKey(getSlotStart(s), getSlotEnd(s)),
                  ) ??
                  null;
                const mappedBookingStatus = bookingId
                  ? bookingById.get(String(bookingId))?.status
                  : null;
                const rawStatus =
                  mappedBookingStatus ??
                  bookingDetail?.status ??
                  s.status ??
                  (s.is_booked ? "pending" : "active");
                const normalizedStatus = normalizeBookingStatus(
                  rawStatus,
                  "pending",
                );
                const isMappedBooked = Boolean(
                  (getSlotId(s)
                    ? bookingIdBySlotId.get(String(getSlotId(s)))
                    : null) ??
                    bookingIdBySlotTimeKey.get(
                      makeSlotTimeKey(getSlotStart(s), getSlotEnd(s)),
                    ),
                );
                const isBooked =
                  Boolean(bookingDetail) || Boolean(s.is_booked) || isMappedBooked;
                const canApprove =
                  isBooked &&
                  bookingId &&
                  String(normalizedStatus).toLowerCase() === "pending";

                return (
                  <div
                    key={`${s.slot_id || s.id || idx}-${getSlotStart(s)}-${getSlotEnd(s)}`}
                    className="rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm"
                  >
                    <p className="mb-2 text-sm font-semibold text-slate-900">
                      {to12Hour(getSlotStart(s))} - {to12Hour(getSlotEnd(s))}
                    </p>
                    {isBooked ? (
                      <>
                        <span className="mx-auto rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                          Booked
                        </span>
                        <div className="mx-auto mt-2 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">
                          {toTitle(normalizedStatus)}
                        </div>
                        {canApprove && (
                          <button
                            type="button"
                            disabled={isUpdatingStatus}
                            onClick={async () => {
                              setActionError("");
                              try {
                                await updateBookingStatus({
                                  bookingId,
                                  status: "approved",
                                }).unwrap();
                                await Promise.all([
                                  refetchBookings(),
                                  refetchSlots(),
                                ]);
                              } catch (err) {
                                const msg =
                                  err?.data?.detail ||
                                  err?.data?.message ||
                                  "Failed to approve booking.";
                                setActionError(msg);
                              }
                            }}
                            className="mx-auto mt-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                          >
                            Approve Pending
                          </button>
                        )}
                      </>
                    ) : (
                      <span className="mx-auto rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                        Available
                      </span>
                    )}
                    <p className="mt-2 text-xs text-slate-500">
                      ID: {s.slot_id || s.id || "-"}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

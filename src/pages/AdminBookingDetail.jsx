import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import {
  useAdminAllBookingsQuery,
  useGetBookingFullQuery,
  useGetSlotsWithBookingDetailsQuery,
  useGetTurfDetailQuery,
  useGetTurfsQuery,
  useGetUsersQuery,
} from "../services/turfApi";
import { deriveSportFromBooking, getSportFromSlotArray } from "../utils/bookingHelpers";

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

const toDisplayText = (value) => {
  if (value == null || value === "") return "-";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "-";
};

const normalizeBookingStatus = (value, fallback = "pending") => {
  const raw = String(value || "")
    .trim()
    .toLowerCase();
  if (!raw || raw === "booked" || raw === "active") return fallback;
  return raw;
};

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
  if (!user) {
    return (
      booking?.user_name ??
      booking?.customer_name ??
      booking?.booking?.user_name ??
      booking?.booking?.customer_name ??
      "-"
    );
  }
  if (typeof user === "string") {
    const trimmed = user.trim();
    if (!trimmed) return "-";
    if (/^\d+$/.test(trimmed)) return "-";
    return trimmed;
  }
  if (typeof user === "number") return "-";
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
      booking?.booking?.customer?.id ??
      booking?.booking?.customer_id ??
      booking?.user ??
      booking?.customer ??
      booking?.booking?.user ??
      booking?.booking?.customer ??
      null
  );

const getSlotStart = (slot) =>
  slot?.slot_start ?? slot?.start ?? slot?.slot?.slot_start ?? slot?.slot?.start ?? "-";
const getSlotEnd = (slot) =>
  slot?.slot_end ?? slot?.end ?? slot?.slot?.slot_end ?? slot?.slot?.end ?? "-";
const getSlotId = (slot) => slot?.slot_id ?? slot?.slot?.id ?? slot?.id ?? null;
const getSlotSport = (slot) =>
  slot?.sport_type ?? slot?.sport ?? slot?.slot?.sport_type ?? slot?.slot?.sport ?? null;
const getSlotGroundName = (slot) =>
  slot?.ground?.name ??
  slot?.slot?.ground?.name ??
  slot?.ground_name ??
  slot?.slot?.ground_name ??
  null;
const asArray = (value) => (Array.isArray(value) ? value : []);
const normalizeSportKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_");
const getBookingIdFromSlot = (slot) =>
  normalizeId(
    slot?.booking_detail?.booking_id ??
      slot?.booking_detail?.bookingId ??
      slot?.booking_detail?.booking?.id ??
      slot?.booking_detail?.booking ??
      slot?.bookingDetail?.booking_id ??
      slot?.bookingDetail?.bookingId ??
      slot?.bookingDetail?.booking?.id ??
      slot?.bookingDetail?.booking ??
      slot?.booking_id ??
      slot?.booking?.id ??
      null
  );

const extractSlots = (bookingPayload, booking, fallbackBooking) => {
  const candidates = [
    ...asArray(bookingPayload?.booked_slots),
    ...asArray(bookingPayload?.slots),
    ...asArray(bookingPayload?.booking_slots),
    ...asArray(booking?.booked_slots),
    ...asArray(booking?.slots),
    ...asArray(booking?.booking_slots),
    ...asArray(booking?.booking?.booked_slots),
    ...asArray(booking?.booking?.slots),
    ...asArray(fallbackBooking?.booked_slots),
    ...asArray(fallbackBooking?.slots),
    ...asArray(fallbackBooking?.booking?.booked_slots),
    ...asArray(fallbackBooking?.booking?.slots),
  ];

  const map = new Map();
  candidates.forEach((slot, index) => {
    const key = String(
      slot?.id ??
        slot?.slot_id ??
        slot?.slot?.id ??
        `${getSlotStart(slot)}-${getSlotEnd(slot)}-${index}`
    );
    if (!map.has(key)) map.set(key, slot);
  });
  return Array.from(map.values());
};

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

const getBookedSlotsCount = (...records) => {
  const candidates = [];
  records.forEach((record) => {
    if (!record || typeof record !== "object") return;
    candidates.push(
      record?.booked_slots,
      record?.slots,
      record?.booking_slots,
      record?.slot_ids,
      record?.slot_count,
      record?.slots_count,
      record?.booked_slot_count,
      record?.booked_slots_count,
      record?.total_slots,
      record?.booking?.booked_slots,
      record?.booking?.slots,
      record?.booking?.booking_slots,
      record?.booking?.slot_ids,
      record?.booking?.slot_count,
      record?.booking?.slots_count,
      record?.booking?.booked_slot_count,
      record?.booking?.booked_slots_count,
      record?.booking?.total_slots
    );
  });

  for (const candidate of candidates) {
    const count = toCount(candidate);
    if (count > 0) return count;
  }

  return 0;
};

const getSlotIdsFromRecords = (...records) => {
  const ids = [];

  records.forEach((record) => {
    if (!record || typeof record !== "object") return;

    const slotIds = [
      ...(Array.isArray(record?.slot_ids) ? record.slot_ids : []),
      ...(Array.isArray(record?.booking?.slot_ids) ? record.booking.slot_ids : []),
    ];
    slotIds.forEach((id) => {
      const normalized = normalizeId(id);
      if (normalized) ids.push(String(normalized));
    });

    const bookedSlots = [
      ...(Array.isArray(record?.booked_slots) ? record.booked_slots : []),
      ...(Array.isArray(record?.booking?.booked_slots) ? record.booking.booked_slots : []),
    ];
    bookedSlots.forEach((slot) => {
      const slotId = normalizeId(slot?.slot_id ?? slot?.slot?.id ?? slot?.id ?? null);
      if (slotId) ids.push(String(slotId));
    });
  });

  return Array.from(new Set(ids));
};

const isBookedSlot = (slot) =>
  Boolean(
    slot?.is_booked ||
      slot?.booking_detail ||
      slot?.bookingDetail ||
      slot?.booking_id ||
      slot?.booking?.id ||
      slot?.booking?.booking_id
  );

export default function AdminBookingDetail() {
  const user = useSelector((state) => state.auth.user);
  const { bookingId } = useParams();
  const [searchParams] = useSearchParams();
  const queryTurfId = normalizeId(searchParams.get("turfId"));
  const queryDate = String(searchParams.get("date") || "").trim();
  const querySport = String(searchParams.get("sport") || "").trim();

  const normalizedBookingId = normalizeId(bookingId);
  const { data: bookingFullData, isLoading, isError, error } = useGetBookingFullQuery(
    normalizedBookingId,
    { skip: !normalizedBookingId }
  );
  const { data: adminBookingsData } = useAdminAllBookingsQuery();
  const { data: usersData } = useGetUsersQuery();
  const { data: turfsData } = useGetTurfsQuery();

  const allBookings = useMemo(() => {
    if (Array.isArray(adminBookingsData?.bookings)) return adminBookingsData.bookings;
    if (Array.isArray(adminBookingsData?.results)) return adminBookingsData.results;
    if (Array.isArray(adminBookingsData)) return adminBookingsData;
    return [];
  }, [adminBookingsData]);

  const fallbackBooking = useMemo(() => {
    if (!normalizedBookingId) return null;
    return (
      allBookings.find((booking) => String(getBookingId(booking)) === String(normalizedBookingId)) ||
      null
    );
  }, [allBookings, normalizedBookingId]);

  const bookingPayload = useMemo(() => {
    if (!bookingFullData || typeof bookingFullData !== "object") return null;
    return bookingFullData;
  }, [bookingFullData]);

  const fullBooking = useMemo(() => {
    if (!bookingFullData) return null;
    if (typeof bookingFullData === "object" && bookingFullData.booking) {
      return bookingFullData.booking;
    }
    return bookingFullData;
  }, [bookingFullData]);

  const booking = fullBooking || fallbackBooking;
  const turfId = getBookingTurfId(booking) || queryTurfId;
  const turfs = useMemo(() => {
    if (Array.isArray(turfsData)) return turfsData;
    if (Array.isArray(turfsData?.turfs)) return turfsData.turfs;
    if (Array.isArray(turfsData?.results)) return turfsData.results;
    return [];
  }, [turfsData]);
  const turfNameById = useMemo(() => {
    const map = new Map();
    turfs.forEach((turf) => {
      const id = normalizeId(turf?.id ?? turf?.turf_id ?? null);
      if (!id) return;
      const name = turf?.name ?? turf?.title ?? "";
      if (name) map.set(String(id), String(name));
    });
    return map;
  }, [turfs]);
  const users = useMemo(() => {
    if (Array.isArray(usersData)) return usersData;
    if (Array.isArray(usersData?.users)) return usersData.users;
    if (Array.isArray(usersData?.results)) return usersData.results;
    return [];
  }, [usersData]);
  const usersById = useMemo(() => {
    const map = new Map();
    users.forEach((u) => {
      if (u?.id == null) return;
      map.set(String(u.id), u);
    });
    return map;
  }, [users]);
  const bookingUser = useMemo(() => {
    const direct = getBookingUser(booking);
    if (direct && direct !== "-") return direct;
    const userId = getBookingUserId(booking);
    if (!userId) return "-";
    const userFromUsers = usersById.get(String(userId));
    if (!userFromUsers) return `#${userId}`;
    return (
      userFromUsers.full_name ||
      userFromUsers.username ||
      userFromUsers.email ||
      userFromUsers.phone ||
      `#${userFromUsers.id || userId}`
    );
  }, [booking, usersById]);
  const directSlots = useMemo(
    () => extractSlots(bookingPayload, booking, fallbackBooking),
    [bookingPayload, booking, fallbackBooking]
  );
  const bookingDate =
    String(booking?.date ?? booking?.booking_date ?? booking?.booking?.date ?? queryDate).slice(
      0,
      10
    ) || "";
  const sportFromDirectSlots = getSportFromSlotArray(directSlots);
  const sportFromPayload = deriveSportFromBooking(bookingPayload);
  const sportFromBooking = deriveSportFromBooking(booking);
  const preferredSport =
    sportFromDirectSlots || sportFromPayload || sportFromBooking || querySport || null;
  const { data: turfDetail } = useGetTurfDetailQuery(turfId, { skip: !turfId });
  const turfName =
    booking?.turf?.name ||
    booking?.turf_name ||
    booking?.booking?.turf?.name ||
    booking?.booking?.turf_name ||
    turfDetail?.name ||
    turfDetail?.title ||
    turfNameById.get(String(turfId || "")) ||
    null;
  const turfSports = useMemo(() => {
    const values = [
      turfDetail?.sport_type,
      turfDetail?.sport,
      ...(Array.isArray(turfDetail?.sports) ? turfDetail.sports : []),
    ]
      .map((s) => String(s || "").trim())
      .filter(Boolean);
    return Array.from(new Set(values));
  }, [turfDetail]);
  const normalizedTurfSports = useMemo(
    () =>
      Array.from(
        new Set(
          turfSports
            .map((sport) => normalizeSportKey(sport))
            .filter(Boolean)
        )
      ),
    [turfSports]
  );
  const preferredSportNormalized = normalizeSportKey(preferredSport);
  const effectiveSport = preferredSportNormalized || String(normalizedTurfSports[0] || "").trim();
  const shouldSkipSlotQueries = !turfId || !bookingDate || directSlots.length > 0;
  const { data: slotDataPreferred } = useGetSlotsWithBookingDetailsQuery(
    {
      turfId,
      date: bookingDate,
      sport: effectiveSport,
    },
    {
      skip: shouldSkipSlotQueries || !effectiveSport,
    }
  );
  const { data: slotDataBadminton } = useGetSlotsWithBookingDetailsQuery(
    {
      turfId,
      date: bookingDate,
      sport: "badminton",
    },
    {
      skip: shouldSkipSlotQueries,
    }
  );
  const { data: slotDataBasketball } = useGetSlotsWithBookingDetailsQuery(
    {
      turfId,
      date: bookingDate,
      sport: "basketball",
    },
    {
      skip: shouldSkipSlotQueries,
    }
  );
  const { data: slotDataCricket } = useGetSlotsWithBookingDetailsQuery(
    {
      turfId,
      date: bookingDate,
      sport: "cricket",
    },
    {
      skip: shouldSkipSlotQueries,
    }
  );
  const { data: slotDataFootball } = useGetSlotsWithBookingDetailsQuery(
    {
      turfId,
      date: bookingDate,
      sport: "football",
    },
    {
      skip: shouldSkipSlotQueries,
    }
  );
  const { data: slotDataCricketFootball } = useGetSlotsWithBookingDetailsQuery(
    {
      turfId,
      date: bookingDate,
      sport: "cricket_football",
    },
    {
      skip: shouldSkipSlotQueries,
    }
  );
  const { data: slotDataTennis } = useGetSlotsWithBookingDetailsQuery(
    {
      turfId,
      date: bookingDate,
      sport: "tennis",
    },
    {
      skip: shouldSkipSlotQueries,
    }
  );
  const fallbackSlots = useMemo(() => {
    const toSlots = (data) =>
      Array.isArray(data?.slots)
        ? data.slots
        : Array.isArray(data?.results)
        ? data.results
        : [];
    const combined = [
      ...toSlots(slotDataPreferred),
      ...toSlots(slotDataBadminton),
      ...toSlots(slotDataBasketball),
      ...toSlots(slotDataCricket),
      ...toSlots(slotDataFootball),
      ...toSlots(slotDataCricketFootball),
      ...toSlots(slotDataTennis),
    ];

    const map = new Map();
    combined.forEach((slot, index) => {
      const key = String(getSlotId(slot) ?? `${getSlotStart(slot)}-${getSlotEnd(slot)}-${index}`);
      if (!map.has(key)) map.set(key, slot);
    });
    const deduped = Array.from(map.values());

    const matchedByBookingId = deduped.filter(
      (slot) => String(getBookingIdFromSlot(slot) || "") === String(normalizedBookingId || "")
    );
    if (matchedByBookingId.length > 0) return matchedByBookingId;

    // Safe fallback: if this is the only booking for same turf+date, treat booked slots as this booking.
    const sameTurfDateBookings = allBookings.filter((b) => {
      const bTurfId = String(getBookingTurfId(b) || "");
      const bDate = String(b?.date ?? b?.booking_date ?? b?.booking?.date ?? "").slice(0, 10);
      return bTurfId === String(turfId || "") && bDate === String(bookingDate || "");
    });
    if (sameTurfDateBookings.length === 1) {
      return deduped.filter((slot) => isBookedSlot(slot));
    }
    const bookedByDay = deduped.filter((slot) => isBookedSlot(slot));
    if (bookedByDay.length > 0) return bookedByDay;
    return [];
  }, [
    allBookings,
    bookingDate,
    normalizedBookingId,
    slotDataBadminton,
    slotDataBasketball,
    slotDataCricket,
    slotDataCricketFootball,
    slotDataFootball,
    slotDataPreferred,
    slotDataTennis,
    turfId,
  ]);
  const slots = directSlots.length > 0 ? directSlots : fallbackSlots;
  const fallbackSlotCount = useMemo(
    () => getBookedSlotsCount(bookingPayload, booking, fallbackBooking),
    [bookingPayload, booking, fallbackBooking]
  );
  const totalSlots = slots.length > 0 ? slots.length : fallbackSlotCount;
  const bookingStatus = normalizeBookingStatus(
    booking?.status ?? booking?.booking_status ?? booking?.booking?.status ?? "pending",
    "pending"
  );
  const bookingIdForSlots = getBookingId(booking) || normalizedBookingId || "";
  const fallbackSlotIds = useMemo(
    () => getSlotIdsFromRecords(bookingPayload, booking, fallbackBooking),
    [bookingPayload, booking, fallbackBooking]
  );
  const slotCards = useMemo(() => {
    if (slots.length > 0) return slots;
    if (fallbackSlotIds.length > 0) {
      return fallbackSlotIds.map((id, index) => ({
        id: id || `fallback-${index + 1}`,
        slot_id: id || `fallback-${index + 1}`,
        __fallback: true,
      }));
    }
    if (totalSlots > 0) {
      return Array.from({ length: totalSlots }, (_, index) => ({
        id: `fallback-${index + 1}`,
        slot_id: `fallback-${index + 1}`,
        __fallback: true,
      }));
    }
    return [];
  }, [slots, fallbackSlotIds, totalSlots]);
  const slotIdsForSlotsLink = useMemo(() => {
    const ids = new Set();
    fallbackSlotIds.forEach((id) => {
      if (id != null && String(id).trim() !== "") ids.add(String(id));
    });
    if (ids.size === 0) {
      slots.forEach((slot) => {
        const slotId = getSlotId(slot);
        if (slotId != null && String(slotId).trim() !== "") ids.add(String(slotId));
      });
    }
    return Array.from(ids);
  }, [fallbackSlotIds, slots]);
  const slotsPageLink =
    turfId && bookingDate
      ? `/admin/turfs/${turfId}/slots?date=${encodeURIComponent(
          bookingDate
        )}&sport=${encodeURIComponent(effectiveSport || "")}&bookingId=${encodeURIComponent(
          String(bookingIdForSlots || "")
        )}&bookingUser=${encodeURIComponent(
          String(bookingUser || "")
        )}&bookingStatus=${encodeURIComponent(
          String(bookingStatus || "")
        )}&bookedSlots=${encodeURIComponent(String(totalSlots || 0))}&slotIds=${encodeURIComponent(
          slotIdsForSlotsLink.join(",")
        )}`
      : null;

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
            to={turfId ? `/admin/turfs/${turfId}/bookings` : "/admin/bookings"}
            className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {"<-"} Back to Bookings
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Booking Detail #{normalizedBookingId || "-"}
          </h1>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {isLoading ? (
            <p className="text-sm text-slate-500">Loading booking details...</p>
          ) : isError && !booking ? (
            <p className="text-sm text-red-600">
              Failed to load booking details.
              {error?.status ? ` Status: ${error.status}.` : ""}
            </p>
          ) : !booking ? (
            <p className="text-sm text-slate-500">Booking not found.</p>
          ) : (
            <div className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-base font-semibold text-slate-900">Booking Info</h3>
                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    <p>
                      <strong>Booking ID:</strong> #{getBookingId(booking) || normalizedBookingId}
                    </p>
                    <p>
                      <strong>User:</strong> {bookingUser}
                    </p>
                    <p>
                      <strong>Date:</strong>{" "}
                      {String(
                        booking?.date ?? booking?.booking_date ?? booking?.booking?.date ?? "-"
                      ).slice(0, 10)}
                    </p>
                    <p>
                      <strong>Status:</strong>{" "}
                      {toTitle(bookingStatus)}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-base font-semibold text-slate-900">Turf Info</h3>
                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    <p>
                      <strong>Turf ID:</strong> {turfId ? `#${turfId}` : "-"}
                    </p>
                    <p>
                      <strong>Turf Name:</strong> {toDisplayText(turfName || (turfId ? `#${turfId}` : "-"))}
                    </p>
                    <p>
                      <strong>Total Slots:</strong> {totalSlots}
                    </p>
                    {slotsPageLink && (
                      <Link
                        to={slotsPageLink}
                        className="inline-flex rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Open Turf Slots For This Booking
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              {/* <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="text-base font-semibold text-slate-900">Booked Slots</h3>
                {slotCards.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">No slots linked to this booking.</p>
                ) : (
                  <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {slotCards.map((slot, index) => (
                      <div
                        key={String(slot?.id ?? slot?.slot_id ?? `slot-${index}`)}
                        className="rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm"
                      >
                        <p className="mb-2 text-sm font-semibold text-slate-900">
                          {toDisplayText(getSlotStart(slot))} - {toDisplayText(getSlotEnd(slot))}
                        </p>
                        <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                          Booked
                        </span>
                        <p className="mt-2 text-xs text-slate-500">
                          Slot ID: {getSlotId(slot) ?? "-"}
                        </p>
                        <p className="text-xs text-slate-500">
                          Sport: {toTitle(getSlotSport(slot))}
                        </p>
                        <p className="text-xs text-slate-500">
                          Ground: {toDisplayText(getSlotGroundName(slot))}
                        </p>
                        {slot?.__fallback && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            Slot timing details unavailable in booking response.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div> */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

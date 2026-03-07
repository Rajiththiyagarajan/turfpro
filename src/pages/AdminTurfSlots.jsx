import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import {
  useAdminAllBookingsQuery,
  useAdminUpdateBookingStatusMutation,
  useGetBookingFullQuery,
  useGetSlotsQuery,
  useGetSlotsWithBookingDetailsQuery,
  useGetTurfDetailQuery,
  useUpdateBookingStatusMutation,
} from "../services/turfApi";
import { deriveSportFromBooking } from "../utils/bookingHelpers";

const toYmd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const toYmdFromUtcDate = (d) =>
  `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;

const normalizeDateYmd = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return "";

  const ymdMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymdMatch) {
    const [, y, m, d] = ymdMatch;
    return `${y}-${m}-${d}`;
  }

  const dmyMatch = raw.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch;
    return `${y}-${m}-${d}`;
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";

  return toYmd(parsed);
};

const bookingDateMatchesSelectedDate = (bookingDate, selectedDate) => {
  if (!selectedDate || !bookingDate) return true;
  const selected = normalizeDateYmd(selectedDate);
  if (!selected) return false;
  const raw = String(bookingDate).trim();
  if (raw.startsWith(selected)) return true;
  const normalized = normalizeDateYmd(raw);
  if (normalized === selected) return true;

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return false;
  return toYmdFromUtcDate(parsed) === selected;
};

const normalizeTime = (value) => {
  if (!value || typeof value !== "string") return "-";
  const parts = value.split(":");
  if (parts.length < 2) return "-";
  return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
};

const timeToMinutes = (value) => {
  const normalized = normalizeTime(value);
  if (normalized === "-") return NaN;
  const [h, m] = normalized.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return NaN;
  return h * 60 + m;
};

const to12Hour = (value) => {
  const normalized = normalizeTime(value);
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

const normalizeId = (value) => {
  if (value == null) return null;
  if (typeof value === "object") {
    const nested =
      value?.id ?? value?.booking_id ?? value?.bookingId ?? value?.pk ?? null;
    if (nested == null) return null;
    return normalizeId(nested);
  }
  const asString = String(value).trim();
  if (!asString) return null;
  const fromUrlTail = asString.match(/\/(\d+)\/?$/);
  if (fromUrlTail) return fromUrlTail[1];
  return asString;
};

const getSlotStart = (slot) =>
  slot?.start || slot?.slot_start || slot?.start_time || "";
const getSlotEnd = (slot) =>
  slot?.end || slot?.slot_end || slot?.end_time || "";
const makeSlotTimeKey = (start, end) =>
  `${normalizeTime(start)}__${normalizeTime(end)}`;
const makeSlotIdentityKey = (slot, fallback = "") => {
  const normalizedId = normalizeId(slot?.slot_id ?? slot?.id ?? null);
  if (normalizedId != null) return `id:${normalizedId}`;
  const timeKey = makeSlotTimeKey(getSlotStart(slot), getSlotEnd(slot));
  if (timeKey !== "-__-") return `time:${timeKey}`;
  return `fallback:${fallback}`;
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
      null,
  );

const getBookingTurfIdFromRecord = (record) =>
  normalizeId(
    record?.turf?.id ??
      record?.turf_id ??
      record?.turf ??
      record?.booking?.turf?.id ??
      record?.booking?.turf_id ??
      record?.booking?.turf ??
      null,
  );

const getBookingDateFromRecord = (record) =>
  normalizeDateYmd(
    record?.date ??
      record?.booking_date ??
      record?.booking?.date ??
      record?.booking?.booking_date ??
      "",
  ) ||
  String(
    record?.date ??
      record?.booking_date ??
      record?.booking?.date ??
      record?.booking?.booking_date ??
      "",
  ).slice(0, 10);
const getBookingStatusFromRecord = (record) =>
  normalizeBookingStatus(
    record?.status ??
      record?.booking_status ??
      record?.booking?.status ??
      "pending",
    "pending",
  );
const getPaymentStatusFromRecord = (record) =>
  record?.payment_status ??
  record?.payment_state ??
  record?.payment?.state ??
  record?.payment?.transaction_status ??
  record?.payment?.status ??
  record?.payment?.payment_status ??
  record?.booking?.payment_status ??
  record?.booking?.payment?.status ??
  record?.booking?.payment?.state ??
  record?.booking?.payment?.transaction_status ??
  (record?.is_paid === true || record?.payment_completed === true
    ? "paid"
    : null) ??
  (record?.payment ? "pending" : null) ??
  "-";
const getDisplayBookingStatusFromRecord = (record) => {
  const bookingStatus = String(getBookingStatusFromRecord(record))
    .trim()
    .toLowerCase();
  const paymentStatus = String(getPaymentStatusFromRecord(record))
    .trim()
    .toLowerCase();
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
const getBookingSportFromRecord = (record) =>
  normalizeSportKey(
    record?.sport_type ??
      record?.sport ??
      record?.booking?.sport_type ??
      record?.booking?.sport ??
      record?.booked_slots?.[0]?.sport_type ??
      record?.booked_slots?.[0]?.sport ??
      record?.booked_slots?.[0]?.slot?.sport_type ??
      record?.booked_slots?.[0]?.slot?.sport ??
      "",
  );
const getBookingUserFromRecord = (record) => {
  const bookingUser =
    record?.user ?? record?.customer ?? record?.booking?.user ?? null;
  if (!bookingUser) return "-";
  if (typeof bookingUser === "string") return bookingUser;
  return (
    bookingUser.full_name ||
    bookingUser.username ||
    bookingUser.email ||
    bookingUser.phone ||
    `#${bookingUser.id || "-"}`
  );
};
const getBookedSlotsCountFromRecord = (record) => {
  const fromRoot = Array.isArray(record?.booked_slots)
    ? record.booked_slots.length
    : 0;
  if (fromRoot > 0) return fromRoot;
  const fromNested = Array.isArray(record?.booking?.booked_slots)
    ? record.booking.booked_slots.length
    : 0;
  if (fromNested > 0) return fromNested;
  const slotCount = Number(
    record?.slot_count ??
      record?.booking?.slot_count ??
      record?.booked_slot_count ??
      record?.booking?.booked_slot_count ??
      0,
  );
  return Number.isFinite(slotCount) ? slotCount : 0;
};

const getSlotRefsFromBookingRecord = (record) => {
  const bookedSlots = Array.isArray(record?.booked_slots)
    ? record.booked_slots
    : Array.isArray(record?.booking?.booked_slots)
      ? record.booking.booked_slots
      : [];
  if (bookedSlots.length > 0) return bookedSlots;
  return [record];
};

const getSlotRefId = (slotRef) => {
  if (slotRef?.slot_id != null) return slotRef.slot_id;
  if (slotRef?.slotId != null) return slotRef.slotId;
  if (slotRef?.slot?.id != null) return slotRef.slot.id;
  if (slotRef?.slot?.pk != null) return slotRef.slot.pk;
  return normalizeId(slotRef?.slot);
};

const getSlotIdsFromBookingRecord = (record) => {
  if (!record || typeof record !== "object") return [];
  const ids = [];

  const slotIds = [
    ...(Array.isArray(record?.slot_ids) ? record.slot_ids : []),
    ...(Array.isArray(record?.booking?.slot_ids) ? record.booking.slot_ids : []),
  ];
  slotIds.forEach((slotId) => {
    const normalized = normalizeId(slotId);
    if (normalized != null) ids.push(String(normalized));
  });

  const slotRefs = getSlotRefsFromBookingRecord(record);
  slotRefs.forEach((slotRef) => {
    const slotId = getSlotRefId(slotRef);
    if (slotId != null) ids.push(String(slotId));
  });

  return Array.from(new Set(ids));
};

const getSlotTimeKeysFromBookingRecord = (record) => {
  if (!record || typeof record !== "object") return [];
  const keys = [];
  const slotRefs = getSlotRefsFromBookingRecord(record);

  const pushSlotKey = (startValue, endValue) => {
    const start = normalizeTime(startValue);
    const end = normalizeTime(endValue);
    if (start === "-" || end === "-") return;
    const startMin = timeToMinutes(start);
    const endMin = timeToMinutes(end);
    if (
      !Number.isFinite(startMin) ||
      !Number.isFinite(endMin) ||
      endMin <= startMin
    ) {
      return;
    }

    // Expand broader booking ranges into 30-minute slot keys.
    for (let minute = startMin; minute < endMin; minute += 30) {
      const slotStartHour = Math.floor(minute / 60);
      const slotStartMinute = minute % 60;
      const nextMinute = minute + 30;
      const slotEndHour = Math.floor(nextMinute / 60);
      const slotEndMinute = nextMinute % 60;
      const slotStart = `${String(slotStartHour).padStart(2, "0")}:${String(
        slotStartMinute,
      ).padStart(2, "0")}`;
      const slotEnd = `${String(slotEndHour).padStart(2, "0")}:${String(
        slotEndMinute,
      ).padStart(2, "0")}`;
      keys.push(makeSlotTimeKey(slotStart, slotEnd));
    }
  };

  if (slotRefs.length > 0) {
    slotRefs.forEach((slotRef) => {
      const start =
        slotRef?.slot_start ??
        slotRef?.slot?.slot_start ??
        slotRef?.start ??
        slotRef?.start_time ??
        null;
      const end =
        slotRef?.slot_end ??
        slotRef?.slot?.slot_end ??
        slotRef?.end ??
        slotRef?.end_time ??
        null;
      pushSlotKey(start, end);
    });
  }

  if (keys.length > 0) return Array.from(new Set(keys));

  pushSlotKey(
    record?.slot_start ?? record?.start ?? record?.start_time,
    record?.slot_end ?? record?.end ?? record?.end_time,
  );
  pushSlotKey(
    record?.booking?.slot_start ??
      record?.booking?.start ??
      record?.booking?.start_time,
    record?.booking?.slot_end ??
      record?.booking?.end ??
      record?.booking?.end_time,
  );

  return Array.from(new Set(keys));
};

const isSlotMarkedBooked = (slot) =>
  Boolean(
    slot?.is_booked ||
      slot?.booking_detail ||
      slot?.bookingDetail ||
      slot?.booking_id ||
      slot?.booking?.id ||
      slot?.booking?.booking_id ||
      String(slot?.status || "")
        .trim()
        .toLowerCase() === "booked",
  );
const isSlotMarkedBlocked = (slot) =>
  String(
    slot?.booking_detail?.status ??
      slot?.booking_detail?.booking_status ??
      slot?.bookingDetail?.status ??
      slot?.bookingDetail?.booking_status ??
      slot?.status ??
      "",
  )
    .trim()
    .toLowerCase() === "blocked";

export default function AdminTurfSlots() {
  const user = useSelector((state) => state.auth.user);
  const { turfId } = useParams();
  const [searchParams] = useSearchParams();
  const initialDate = String(searchParams.get("date") || "").trim();
  const initialSportRaw = String(searchParams.get("sport") || "").trim();
  const normalizedInitialSport = normalizeSportKey(initialSportRaw);
  const queryBookingId = normalizeId(searchParams.get("bookingId"));
  const queryBookingUser = String(searchParams.get("bookingUser") || "").trim();
  const queryBookingStatus = String(
    searchParams.get("bookingStatus") || "",
  ).trim();
  const queryBookedSlots = Number(
    String(searchParams.get("bookedSlots") || "").trim() || 0,
  );
  const querySlotIdsRaw = String(searchParams.get("slotIds") || "").trim();
  const normalizedInitialDate = normalizeDateYmd(initialDate);
  const [selectedDate, setSelectedDate] = useState(() =>
    normalizedInitialDate || toYmd(new Date()),
  );
  const [selectedSport, setSelectedSport] = useState("");
  const [seededSportFromBooking, setSeededSportFromBooking] = useState(false);
  const [seededDateFromBooking, setSeededDateFromBooking] = useState(false);
  const [slotActionError, setSlotActionError] = useState("");
  const [slotStatusOverrides, setSlotStatusOverrides] = useState({});
  const [isSlotPopupOpen, setIsSlotPopupOpen] = useState(false);
  const [activeSlot, setActiveSlot] = useState(null);
  const { data: bookingFullData } = useGetBookingFullQuery(queryBookingId, {
    skip: !queryBookingId,
  });
  const bookingFull = useMemo(() => {
    if (!bookingFullData) return null;
    if (typeof bookingFullData === "object" && bookingFullData.booking) {
      return bookingFullData.booking;
    }
    return bookingFullData;
  }, [bookingFullData]);
  const bookingFullDate =
    normalizeDateYmd(
      bookingFull?.date ??
        bookingFull?.booking_date ??
        bookingFull?.booking?.date ??
        "",
    ) ||
    String(
      bookingFull?.date ??
        bookingFull?.booking_date ??
        bookingFull?.booking?.date ??
        "",
    ).slice(0, 10);
  const bookingFullSport = deriveSportFromBooking(bookingFull);

  const { data: turf, isLoading: isTurfLoading } = useGetTurfDetailQuery(
    turfId,
    {
      skip: !turfId,
    },
  );

  const turfSports = useMemo(() => {
    const fromTurf = [
      turf?.sport_type,
      turf?.sport,
      ...(Array.isArray(turf?.sports) ? turf.sports : []),
    ]
      .map((s) => String(s || "").trim())
      .filter(Boolean);

    const grounds = [
      ...(Array.isArray(turf?.grounds) ? turf.grounds : []),
      ...(Array.isArray(turf?.grounds_list) ? turf.grounds_list : []),
    ];

    const fromGrounds = grounds
      .map((g) => g?.sport_type ?? g?.sport)
      .map((s) => String(s || "").trim())
      .filter(Boolean);

    return Array.from(new Set([...fromTurf, ...fromGrounds]));
  }, [turf]);

  useEffect(() => {
    if (!turfSports.length) return;
    if (seededSportFromBooking) return;
    if (selectedSport) return;
    const match =
      turfSports.find(
        (sport) => normalizeSportKey(sport) === normalizedInitialSport,
      ) ||
      (initialSportRaw && turfSports.includes(initialSportRaw)
        ? initialSportRaw
        : null) ||
      turfSports[0] ||
      "";
    setSelectedSport(match);
  }, [
    turfSports,
    normalizedInitialSport,
    initialSportRaw,
    selectedSport,
    seededSportFromBooking,
  ]);

  useEffect(() => {
    if (!bookingFullDate) return;
    if (seededDateFromBooking) return;
    setSelectedDate(bookingFullDate);
    setSeededDateFromBooking(true);
  }, [bookingFullDate, seededDateFromBooking]);

  useEffect(() => {
    if (!bookingFullSport) return;
    if (seededSportFromBooking) return;
    setSelectedSport(bookingFullSport);
    setSeededSportFromBooking(true);
  }, [bookingFullSport, seededSportFromBooking]);

  const bookingScopedSport = bookingFullSport || initialSportRaw || "";
  const effectiveSport = queryBookingId
    ? bookingScopedSport || selectedSport || turfSports[0] || ""
    : selectedSport || turfSports[0] || "";
  const visibleSports = queryBookingId
    ? effectiveSport
      ? [effectiveSport]
      : []
    : turfSports;

  const {
    data: slotData,
    isLoading: isSlotsLoading,
    isError: isSlotsError,
    error: slotsError,
    refetch: refetchSlots,
  } = useGetSlotsWithBookingDetailsQuery(
    {
      turfId,
      date: selectedDate,
      sport: effectiveSport,
    },
    {
      skip: !turfId || !selectedDate || !effectiveSport,
    },
  );

  const slots = useMemo(
    () => (Array.isArray(slotData?.slots) ? slotData.slots : []),
    [slotData],
  );
  const { data: allSlotsData } = useGetSlotsQuery();
  const allSlots = useMemo(() => {
    if (Array.isArray(allSlotsData?.slots)) return allSlotsData.slots;
    if (Array.isArray(allSlotsData?.results)) return allSlotsData.results;
    if (Array.isArray(allSlotsData)) return allSlotsData;
    return [];
  }, [allSlotsData]);
  const scopedStaticSlots = useMemo(() => {
    const normalizedSport = normalizeSportKey(effectiveSport);
    return allSlots.filter((slot) => {
      const slotTurfId = normalizeId(slot?.turf_id ?? slot?.turf?.id ?? slot?.turf);
      if (String(slotTurfId || "") !== String(turfId || "")) return false;
      if (!normalizedSport) return true;
      const slotSport = normalizeSportKey(slot?.sport_type ?? slot?.sport ?? "");
      return !slotSport || slotSport === normalizedSport;
    });
  }, [allSlots, turfId, effectiveSport]);
  const mergedSlots = useMemo(() => {
    const merged = [];
    const seen = new Set();
    const pushUnique = (slot, idxPrefix) => {
      const key = makeSlotIdentityKey(slot, `${idxPrefix}-${merged.length}`);
      if (seen.has(key)) return;
      seen.add(key);
      merged.push(slot);
    };
    slots.forEach((slot, idx) => pushUnique(slot, `api-${idx}`));
    scopedStaticSlots.forEach((slot, idx) => pushUnique(slot, `static-${idx}`));
    return merged.sort((a, b) => {
      const aStart = timeToMinutes(getSlotStart(a));
      const bStart = timeToMinutes(getSlotStart(b));
      if (Number.isFinite(aStart) && Number.isFinite(bStart) && aStart !== bStart) {
        return aStart - bStart;
      }
      const aEnd = timeToMinutes(getSlotEnd(a));
      const bEnd = timeToMinutes(getSlotEnd(b));
      if (Number.isFinite(aEnd) && Number.isFinite(bEnd) && aEnd !== bEnd) {
        return aEnd - bEnd;
      }
      return String(makeSlotIdentityKey(a)).localeCompare(String(makeSlotIdentityKey(b)));
    });
  }, [slots, scopedStaticSlots]);
  const { data: adminBookingsData } = useAdminAllBookingsQuery();
  const adminBookings = useMemo(() => {
    if (Array.isArray(adminBookingsData?.bookings))
      return adminBookingsData.bookings;
    if (Array.isArray(adminBookingsData?.results))
      return adminBookingsData.results;
    if (Array.isArray(adminBookingsData)) return adminBookingsData;
    return [];
  }, [adminBookingsData]);
  const selectedBooking = useMemo(() => {
    if (!queryBookingId) return null;
    return (
      adminBookings.find(
        (booking) =>
          String(getBookingIdFromRecord(booking)) === String(queryBookingId),
      ) || null
    );
  }, [adminBookings, queryBookingId]);
  const querySlotIds = useMemo(
    () =>
      querySlotIdsRaw
        .split(",")
        .map((id) => String(id || "").trim())
        .filter(Boolean),
    [querySlotIdsRaw],
  );
  const bookingFullSlotIds = useMemo(
    () => getSlotIdsFromBookingRecord(bookingFull),
    [bookingFull],
  );
  const selectedBookingSlotIds = useMemo(
    () => getSlotIdsFromBookingRecord(selectedBooking),
    [selectedBooking],
  );
  const bookingFullSlotTimeKeys = useMemo(
    () => getSlotTimeKeysFromBookingRecord(bookingFull),
    [bookingFull],
  );
  const selectedBookingSlotTimeKeys = useMemo(
    () => getSlotTimeKeysFromBookingRecord(selectedBooking),
    [selectedBooking],
  );
  const explicitBookedSlotIdSet = useMemo(
    () =>
      new Set([
        ...querySlotIds.map((id) => String(id)),
        ...bookingFullSlotIds.map((id) => String(id)),
        ...selectedBookingSlotIds.map((id) => String(id)),
      ]),
    [querySlotIds, bookingFullSlotIds, selectedBookingSlotIds],
  );
  const explicitBookedSlotTimeKeySet = useMemo(
    () =>
      new Set([
        ...bookingFullSlotTimeKeys.map((key) => String(key)),
        ...selectedBookingSlotTimeKeys.map((key) => String(key)),
      ]),
    [bookingFullSlotTimeKeys, selectedBookingSlotTimeKeys],
  );
  const displayBookingId =
    getBookingIdFromRecord(selectedBooking) || queryBookingId || "-";
  const displayBookingUser = (() => {
    const fromRecord = getBookingUserFromRecord(selectedBooking);
    if (fromRecord && fromRecord !== "-") return fromRecord;
    return queryBookingUser || "-";
  })();
  const displayBookingDate =
    bookingFullDate ||
    getBookingDateFromRecord(selectedBooking) ||
    selectedDate ||
    "-";
  const displayBookingSport = (() => {
    if (bookingFullSport) return bookingFullSport;
    const fromRecord = getBookingSportFromRecord(selectedBooking);
    if (fromRecord && fromRecord !== "-") return fromRecord;
    if (selectedSport) return selectedSport;
    if (effectiveSport) return effectiveSport;
    return initialSportRaw || "-";
  })();
  const displayBookingStatus = (() => {
    const fromRecord = getDisplayBookingStatusFromRecord(selectedBooking);
    if (fromRecord && fromRecord !== "-") return fromRecord;
    return normalizeBookingStatus(queryBookingStatus || "pending", "pending");
  })();
  const displayBookedSlots = (() => {
    const fromRecord = getBookedSlotsCountFromRecord(selectedBooking);
    if (fromRecord > 0) return fromRecord;
    if (explicitBookedSlotIdSet.size > 0) return explicitBookedSlotIdSet.size;
    return Number.isFinite(queryBookedSlots) ? queryBookedSlots : 0;
  })();
  const bookingCandidates = useMemo(
    () =>
      adminBookings.filter((booking) => {
        const bookingTurfId = getBookingTurfIdFromRecord(booking);
        const bookingDate = getBookingDateFromRecord(booking);
        const normalizedEffectiveSport = normalizeSportKey(effectiveSport);
        const bookingSport = getBookingSportFromRecord(booking);
        const sportMatches =
          !normalizedEffectiveSport ||
          !bookingSport ||
          bookingSport === normalizedEffectiveSport;
        return (
          String(bookingTurfId || "") === String(turfId || "") &&
          bookingDateMatchesSelectedDate(bookingDate, selectedDate) &&
          sportMatches
        );
      }),
    [adminBookings, selectedDate, turfId, effectiveSport],
  );
  const fallbackSingleBookingId =
    bookingCandidates.length === 1
      ? String(getBookingIdFromRecord(bookingCandidates[0]) || "")
      : "";
  const bookingIdBySlotId = useMemo(() => {
    const map = new Map();
    bookingCandidates.forEach((booking) => {
      const bookingId = getBookingIdFromRecord(booking);
      if (!bookingId) return;
      const slotIds = getSlotIdsFromBookingRecord(booking);
      slotIds.forEach((slotId) => {
        if (slotId != null) map.set(String(slotId), String(bookingId));
      });
      const slotRefs = getSlotRefsFromBookingRecord(booking);
      slotRefs.forEach((slotRef) => {
        const slotId = getSlotRefId(slotRef);
        if (slotId != null) map.set(String(slotId), String(bookingId));
      });
    });
    return map;
  }, [bookingCandidates]);
  const bookingIdBySlotTimeKey = useMemo(() => {
    const map = new Map();
    bookingCandidates.forEach((booking) => {
      const bookingId = getBookingIdFromRecord(booking);
      if (!bookingId) return;
      const slotRefs = getSlotRefsFromBookingRecord(booking);
      slotRefs.forEach((slotRef) => {
        const start =
          slotRef?.slot_start ??
          slotRef?.slot?.slot_start ??
          slotRef?.start ??
          booking?.slot_start ??
          "";
        const end =
          slotRef?.slot_end ??
          slotRef?.slot?.slot_end ??
          slotRef?.end ??
          booking?.slot_end ??
          "";
        const key = makeSlotTimeKey(start, end);
        if (key !== "-__-") map.set(key, String(bookingId));
      });
    });
    return map;
  }, [bookingCandidates]);
  const bookingStatusById = useMemo(() => {
    const map = new Map();
    bookingCandidates.forEach((booking) => {
      const bookingId = getBookingIdFromRecord(booking);
      if (!bookingId) return;
      map.set(String(bookingId), getDisplayBookingStatusFromRecord(booking));
    });
    return map;
  }, [bookingCandidates]);
  const resolveSlotBookingId = useCallback((slot, start, end) => {
    const directBookingId = normalizeId(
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
        null,
    );
    if (directBookingId) return directBookingId;
    if (slot?.slot_id != null) {
      const matched = bookingIdBySlotId.get(String(slot.slot_id));
      if (matched) return matched;
    }
    if (slot?.id != null) {
      const matched = bookingIdBySlotId.get(String(slot.id));
      if (matched) return matched;
    }
    const timeKey = makeSlotTimeKey(start, end);
    const fromTime = bookingIdBySlotTimeKey.get(timeKey);
    if (fromTime) return fromTime;
    return normalizeId(fallbackSingleBookingId) ?? null;
  }, [bookingIdBySlotId, bookingIdBySlotTimeKey, fallbackSingleBookingId]);
  const slotMetadata = useMemo(() => {
    return mergedSlots.map((slot, idx) => {
      const start = getSlotStart(slot);
      const end = getSlotEnd(slot);
      const slotKey = String(
        slot?.slot_id ?? slot?.id ?? `${start}-${end}-${idx}`,
      );
      const normalizedSlotId = normalizeId(slot?.slot_id ?? slot?.id ?? null);
      const normalizedSlotTimeKey = makeSlotTimeKey(start, end);
      const mappedBookingBySlotRef =
        (slot?.slot_id != null
          ? bookingIdBySlotId.get(String(slot.slot_id))
          : null) ??
        (slot?.id != null ? bookingIdBySlotId.get(String(slot.id)) : null) ??
        null;
      const mappedBookingByTime =
        bookingIdBySlotTimeKey.get(makeSlotTimeKey(start, end)) ?? null;
      const isMappedBooked = Boolean(mappedBookingBySlotRef || mappedBookingByTime);
      const isExplicitBooked =
        normalizedSlotId != null &&
        explicitBookedSlotIdSet.has(String(normalizedSlotId));
      const isExplicitBookedByTime =
        explicitBookedSlotTimeKeySet.has(normalizedSlotTimeKey);
      let bookingId = resolveSlotBookingId(slot, start, end);
      if (!bookingId && (isExplicitBooked || isExplicitBookedByTime) && queryBookingId) {
        bookingId = String(queryBookingId);
      }
      const rawStatus =
        slotStatusOverrides[slotKey] ??
        (bookingId ? bookingStatusById.get(String(bookingId)) : null) ??
        slot?.booking_detail?.status ??
        slot?.booking_detail?.booking_status ??
        slot?.bookingDetail?.status ??
        slot?.bookingDetail?.booking_status ??
        slot?.status ??
        (isSlotMarkedBooked(slot) || isExplicitBooked || isExplicitBookedByTime
          ? "pending"
          : "active");
      const status = normalizeBookingStatus(rawStatus, "pending");
      const isBlocked = isSlotMarkedBlocked(slot) || status === "blocked";
      return {
        slot,
        slotKey,
        bookingId: bookingId ? String(bookingId) : null,
        start,
        end,
        isBooked:
          isSlotMarkedBooked(slot) ||
          isExplicitBooked ||
          isExplicitBookedByTime ||
          isMappedBooked,
        isBlocked,
        status,
      };
    });
  }, [
    mergedSlots,
    bookingIdBySlotId,
    bookingIdBySlotTimeKey,
    bookingStatusById,
    slotStatusOverrides,
    explicitBookedSlotIdSet,
    explicitBookedSlotTimeKeySet,
    queryBookingId,
    resolveSlotBookingId,
  ]);
  const bookingSlotKeys = useMemo(() => {
    const map = new Map();
    slotMetadata.forEach(({ bookingId, slotKey }) => {
      if (!bookingId) return;
      const key = String(bookingId);
      const existing = map.get(key) ?? [];
      map.set(key, [...existing, slotKey]);
    });
    return map;
  }, [slotMetadata]);
  const bookedCountFromCandidates = useMemo(() => {
    if (!bookingCandidates.length) return 0;
    const total = bookingCandidates.reduce(
      (sum, booking) => sum + getBookedSlotsCountFromRecord(booking),
      0,
    );
    return Number.isFinite(total) ? total : 0;
  }, [bookingCandidates]);
  const bookedCount = useMemo(() => {
    const fromSlots = slotMetadata.filter((slot) => slot.isBooked).length;
    if (fromSlots > 0) return fromSlots;
    if (bookedCountFromCandidates > 0) {
      return Math.min(
        bookedCountFromCandidates,
        mergedSlots.length || bookedCountFromCandidates,
      );
    }
    if (queryBookingId && displayBookedSlots > 0) {
      return Math.min(displayBookedSlots, mergedSlots.length || displayBookedSlots);
    }
    return fromSlots;
  }, [
    slotMetadata,
    bookedCountFromCandidates,
    queryBookingId,
    displayBookedSlots,
    mergedSlots.length,
  ]);
  const blockedCount = useMemo(
    () => slotMetadata.filter((slot) => slot.isBlocked).length,
    [slotMetadata],
  );
  const unavailableCount = useMemo(
    () => slotMetadata.filter((slot) => slot.isBooked || slot.isBlocked).length,
    [slotMetadata],
  );
  const availableCount = Math.max(mergedSlots.length - unavailableCount, 0);
  const [updateBookingStatus, { isLoading: isUpdatingBooking }] =
    useUpdateBookingStatusMutation();
  const [adminUpdateBookingStatus, { isLoading: isAdminUpdatingBooking }] =
    useAdminUpdateBookingStatusMutation();

  const handleChangeBookingStatus = async (bookingId, slotKey, nextStatus) => {
    if (!bookingId) return;
    setSlotActionError("");
    const normalizedBookingId = String(bookingId);
    const impactedKeys = bookingSlotKeys.get(normalizedBookingId) ?? [slotKey];
    const previousStatuses = {};
    impactedKeys.forEach((key) => {
      previousStatuses[key] = slotStatusOverrides[key];
    });
    setSlotStatusOverrides((prev) => {
      const next = { ...prev };
      impactedKeys.forEach((key) => {
        next[key] = nextStatus;
      });
      return next;
    });
    setActiveSlot((prev) => (prev ? { ...prev, status: nextStatus } : prev));
    try {
      let updated = false;
      let lastErr = null;
      const attempts = [
        () => updateBookingStatus({ bookingId, status: nextStatus }).unwrap(),
        () =>
          updateBookingStatus({
            bookingId,
            booking_status: nextStatus,
          }).unwrap(),
        () =>
          adminUpdateBookingStatus({ bookingId, status: nextStatus }).unwrap(),
        () =>
          adminUpdateBookingStatus({
            bookingId,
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
      if (!updated)
        throw lastErr || new Error("Failed to update booking status.");
      refetchSlots();
    } catch (err) {
      setSlotStatusOverrides((prev) => {
        const next = { ...prev };
        impactedKeys.forEach((key) => {
          if (previousStatuses[key] == null) {
            delete next[key];
          } else {
            next[key] = previousStatuses[key];
          }
        });
        return next;
      });
      setActiveSlot((prev) => {
        if (!prev) return prev;
        const original = previousStatuses[slotKey];
        return { ...prev, status: original ?? prev.status };
      });
      const msg =
        err?.data?.detail ||
        err?.data?.message ||
        "Failed to update booking status.";
      setSlotActionError(msg);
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
            to={`/admin/turfs/${turfId}`}
            className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {"<-"} Back to Turf Panel
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Booking Slots:{" "}
            {isTurfLoading ? "Loading..." : turf?.name || `Turf #${turfId}`}
          </h1>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {(selectedBooking || queryBookingId) && (
            <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Booking Detailm
              </h3>
              <div className="mt-2 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                <p>
                  <strong>Booking ID:</strong> #{displayBookingId}
                </p>
                <p>
                  <strong>User:</strong> {displayBookingUser}
                </p>
                <p>
                  <strong>Date:</strong> {displayBookingDate}
                </p>
                <p>
                  <strong>Sport:</strong> {toTitle(displayBookingSport)}
                </p>
                <p>
                  <strong>Status:</strong> {toTitle(displayBookingStatus)}
                </p>
                <p>
                  <strong>Booked Slots:</strong> {displayBookedSlots}
                </p>
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <div>
              <p className="mb-1 text-sm font-semibold text-slate-700">
                Date
              </p>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  const nextDate = String(e.target.value || "").trim();
                  if (/^\d{4}-\d{2}-\d{2}$/.test(nextDate)) {
                    setSelectedDate(nextDate);
                  }
                }}
                disabled={Boolean(queryBookingId)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
              />
              {queryBookingId && (
                <p className="mt-1 text-xs text-slate-500">
                  Date is fixed for this booking.
                </p>
              )}
            </div>
            <div className="min-w-60">
              <p className="mb-3 text-sm font-semibold text-slate-700">
                Select Sport
              </p>
              <div className="flex flex-wrap gap-2">
                {visibleSports.length === 0 ? (
                  <span className="text-xs text-slate-500">
                    No sports configured.
                  </span>
                ) : (
                  visibleSports.map((sport) => {
                    const active = String(sport) === String(effectiveSport);
                    return (
                      <button
                        key={sport}
                        type="button"
                        onClick={() => {
                          if (!queryBookingId) setSelectedSport(String(sport));
                        }}
                        disabled={Boolean(queryBookingId)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          active
                            ? "bg-blue-600 text-white"
                            : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {toTitle(sport)}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:max-w-md">
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
              Booked: {bookedCount}
            </p>
            <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
              Blocked: {blockedCount}
            </p>
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
              Available: {availableCount}
            </p>
          </div>

          {isSlotsLoading ? (
            <p className="mt-4 text-sm text-slate-500">Loading slots...</p>
          ) : isSlotsError ? (
            <p className="mt-4 text-sm text-red-600">
              Failed to load slot details.
              {slotsError?.status ? ` Status: ${slotsError.status}.` : ""}
            </p>
          ) : mergedSlots.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No slot records found for selected date and sport.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {slotMetadata.map(
                (
                  {
                    slot,
                    slotKey,
                    bookingId,
                    start,
                    end,
                    isBooked,
                    isBlocked,
                    status,
                  },
                  idx,
                ) => {
                  const slotDisplayId = slot?.slot_id ?? slot?.id ?? "-";
                  return (
                    <div
                      key={`${slotDisplayId}-${start}-${end}-${idx}`}
                      className={`rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm ${
                        isBlocked ? "opacity-70" : ""
                      }`}
                    >
                      <p className="mb-2 text-sm font-semibold text-slate-900">
                        {to12Hour(start)} - {to12Hour(end)}
                      </p>

                      {isBlocked ? (
                        <div className="space-y-2">
                          <span className="rounded-full bg-slate-700 px-3 py-1 text-xs font-semibold text-white">
                            Blocked
                          </span>
                          <div className="text-xs font-semibold text-slate-600">
                            State: Blocked
                          </div>
                          <button
                            type="button"
                            disabled
                            className="cursor-not-allowed rounded-lg border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500"
                          >
                            Disabled
                          </button>
                        </div>
                      ) : isBooked ? (
                        <div className="space-y-2">
                          <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                            Booked
                          </span>
                          <div className="text-xs font-semibold text-sky-700">
                            State: {toTitle(status)}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSlotActionError("");
                              setActiveSlot({
                                slotKey,
                                slotId: slotDisplayId,
                                bookingId: bookingId || null,
                                status,
                                time: `${to12Hour(start)} - ${to12Hour(end)}`,
                              });
                              setIsSlotPopupOpen(true);
                            }}
                            className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                          >
                            View
                          </button>
                        </div>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                          Available
                        </span>
                      )}

                      <p className="mt-2 text-xs text-slate-500">
                        Slot ID: {slotDisplayId}
                      </p>
                    </div>
                  );
                },
              )}
            </div>
          )}
        </div>
      </div>

      {isSlotPopupOpen && activeSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">
                Slot Detail
              </h3>
              <button
                type="button"
                onClick={() => setIsSlotPopupOpen(false)}
                className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
            <div className="space-y-2 text-sm text-slate-700">
              <p>
                <strong>Slot ID:</strong> {activeSlot.slotId}
              </p>
              <p>
                <strong>Time:</strong> {activeSlot.time}
              </p>
              <p>
                <strong>Booking ID:</strong>{" "}
                {activeSlot.bookingId ? `#${activeSlot.bookingId}` : "-"}
              </p>
              <p>
                <strong>State:</strong> {toTitle(activeSlot.status)}
              </p>
              {slotActionError && (
                <p className="text-xs text-rose-700">{slotActionError}</p>
              )}
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  disabled={
                    isUpdatingBooking ||
                    isAdminUpdatingBooking ||
                    !activeSlot.bookingId
                  }
                  onClick={() =>
                    handleChangeBookingStatus(
                      activeSlot.bookingId,
                      activeSlot.slotKey,
                      "pending",
                    )
                  }
                  className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-60"
                >
                  Pending
                </button>
                <button
                  type="button"
                  disabled={
                    isUpdatingBooking ||
                    isAdminUpdatingBooking ||
                    !activeSlot.bookingId
                  }
                  onClick={() =>
                    handleChangeBookingStatus(
                      activeSlot.bookingId,
                      activeSlot.slotKey,
                      "approved",
                    )
                  }
                  className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={
                    isUpdatingBooking ||
                    isAdminUpdatingBooking ||
                    !activeSlot.bookingId
                  }
                  onClick={() =>
                    handleChangeBookingStatus(
                      activeSlot.bookingId,
                      activeSlot.slotKey,
                      "rejected",
                    )
                  }
                  className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                >
                  Reject
                </button>
              </div>
              {!activeSlot.bookingId && (
                <p className="text-xs text-amber-700">
                  Booking ID not available for this slot, so state update is
                  disabled.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

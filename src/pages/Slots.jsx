import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { openAuthModal } from "../features/auth/authSlice";
import {
  useGetTurfsQuery,
  useGetSlotsQuery,
  useGetSlotsWithBookingDetailsQuery,
} from "../services/turfApi";

/* ---------- Helpers ---------- */

// Generate 30 min slots (12:00, 12:30, 13:00, 13:30 ...)
const generateSlots = (startHour = 12, endHour = 23) => {
  const slots = [];
  for (let h = startHour; h <= endHour; h++) {
    slots.push(`${String(h).padStart(2, "0")}:00`);
    slots.push(`${String(h).padStart(2, "0")}:30`);
  }
  return slots;
};

const generateSlotsFromRange = (openTime, closeTime) => {
  const open = normalizeTime(openTime);
  const close = normalizeTime(closeTime);
  if (!open || !close) return [];
  const openMinutes = timeToMinutes(open);
  const closeMinutes = timeToMinutes(close);
  if (!Number.isFinite(openMinutes) || !Number.isFinite(closeMinutes)) return [];
  if (closeMinutes <= openMinutes) return [];

  const slots = [];
  for (let m = openMinutes; m < closeMinutes; m += 30) {
    const h = Math.floor(m / 60);
    const min = String(m % 60).padStart(2, "0");
    slots.push(`${String(h).padStart(2, "0")}:${min}`);
  }
  return slots;
};

const getNext7Days = () =>
  Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

const to12Hour = (time) => {
  let [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m === 0 ? "00" : m} ${ampm}`;
};

const timeToMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

const toYmd = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

const normalizeTime = (time) => {
  if (!time || typeof time !== "string") return null;
  const parts = time.split(":");
  if (parts.length < 2) return null;
  const hour = String(Number(parts[0])).padStart(2, "0");
  const minute = parts[1].padStart(2, "0");
  return `${hour}:${minute}`;
};


const matchesSport = (selectedSport, slotSport, slotSports) => {
  if (!selectedSport) return true;
  const selected = String(selectedSport);
  if (slotSport != null) return String(slotSport) === selected;
  if (Array.isArray(slotSports)) {
    return slotSports.map(String).includes(selected);
  }
  return false;
};

// ✅ NEW: Get end time options for popup (as buttons)
const getEndTimeOptions = (startTime, allSlots, closeTime) => {
  if (!startTime) return [];

  const sorted = [...allSlots].sort(
    (a, b) => timeToMinutes(a.time) - timeToMinutes(b.time)
  );

  const startIndex = sorted.findIndex((s) => s.time === startTime);
  if (startIndex === -1) return [];

  const options = [];

  // Minimum booking 1 hour = 2 slots (30+30)
  // Only allow 1-hour increments (2 slots)
  for (let i = startIndex + 2; i <= sorted.length; i += 2) {
    const rangeSlots = sorted.slice(startIndex, i);

    // If any slot in between is booked, stop generating further end times
    if (rangeSlots.some((s) => s.disabled)) break;

    if (i < sorted.length) {
      options.push(sorted[i].time);
    } else if (closeTime) {
      options.push(closeTime);
    }
  }

  return options;
};

/* ---------- Component ---------- */
function Slots() {
  const dispatch = useDispatch();
  const authAccess = useSelector((state) => state.auth.access);
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();
  const turfId = searchParams.get("turf");
  const sport = searchParams.get("sport");

  const token = authAccess || localStorage.getItem("access");

  const {
    data: slotsData = [],
    isLoading,
    isError,
    error: slotsError,
    refetch: refetchSlots,
  } = useGetSlotsQuery();

  const { data: turfsData = [] } = useGetTurfsQuery();

  const slotsFallback = generateSlots();
  const days = getNext7Days();

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });

  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [popupSlot, setPopupSlot] = useState(null);

  // ✅ NEW: End time state for popup
  const [popupEndTime, setPopupEndTime] = useState("");
  const [pendingAuthSelection, setPendingAuthSelection] = useState(null);


  const selectedYmd = selectedDate ? toYmd(selectedDate) : null;

  const selectedTurf = useMemo(() => {
    if (!turfId || !Array.isArray(turfsData)) return null;
    return (
      turfsData.find((turf) => String(turf.id) === String(turfId)) || null
    );
  }, [turfsData, turfId]);

  // IMPORTANT: Removed token from skip so slots show for all users
  const {
    data: slotsDetailsData,
    isLoading: isDetailsLoading,
    isError: isDetailsError,
    error: slotsDetailsError,
    refetch: refetchDetails,
  } = useGetSlotsWithBookingDetailsQuery(
    { turfId, date: selectedYmd, sport },
    { skip: !turfId || !selectedYmd || !sport }
  );

  const prevToken = useRef(token);

  useEffect(() => {
    if (!prevToken.current && token) {
      refetchSlots();
      if (turfId && selectedYmd && sport) {
        refetchDetails();
      }
    }
    prevToken.current = token;
  }, [token, refetchSlots, refetchDetails, turfId, selectedYmd, sport]);


  // Normalize slots
  const normalizedSlots = useMemo(() => {
    if (slotsDetailsData?.slots && selectedYmd) {
      return slotsDetailsData.slots
        .map((slot) => {
          const slotSport =
            slot.sport_type ?? slot.sport ?? slot.game ?? slot.sport_name ?? null;
          const slotSports = Array.isArray(slot.sports) ? slot.sports : null;

          const hasSportInfo =
            slotSport != null || (Array.isArray(slotSports) && slotSports.length);
          // slots_with_booking_details is already sport-filtered, so accept
          // slots that do not carry sport metadata.
          if (hasSportInfo && !matchesSport(sport, slotSport, slotSports)) {
            return null;
          }

          const startTime =
            normalizeTime(slot.start) ||
            normalizeTime(slot.slot_start) ||
            normalizeTime(slot.start_time);

          const endTime =
            normalizeTime(slot.end) ||
            normalizeTime(slot.slot_end) ||
            normalizeTime(slot.end_time);

          if (!startTime) return null;

          return {
            id:
              slot.slot_id ??
              slot.id ??
              `${selectedYmd}-${startTime}-${endTime ?? "na"}`,
            date: selectedYmd,
            startTime,
            endTime,
            isBooked: Boolean(slot.is_booked),
          };
        })
        .filter(Boolean);
    }

    if (!Array.isArray(slotsData)) return [];

    return slotsData
      .map((slot) => {
        const date = slot.date || slot.slot_date || slot.booking_date;
        const slotSport =
          slot.sport_type ?? slot.sport ?? slot.game ?? slot.sport_name ?? null;
        const slotSports = Array.isArray(slot.sports) ? slot.sports : null;

        const startTime =
          normalizeTime(slot.start_time) ||
          normalizeTime(slot.start) ||
          normalizeTime(slot.from_time) ||
          normalizeTime(slot.slot_time) ||
          normalizeTime(slot.time);

        const endTime =
          normalizeTime(slot.end_time) ||
          normalizeTime(slot.end) ||
          normalizeTime(slot.to_time);

        const slotTurfId = slot.turf_id ?? slot.turf ?? slot.turfId ?? null;

        const isBooked =
          slot.is_booked ??
          slot.booked ??
          (typeof slot.status === "string" && slot.status !== "available");

        if (!date || !startTime) return null;
        if (turfId && String(slotTurfId) !== String(turfId)) return null;
        if (!matchesSport(sport, slotSport, slotSports)) return null;

        return {
          id:
            slot.id ??
            slot.slot_id ??
            `${date}-${startTime}-${endTime ?? "na"}`,
          date,
          startTime,
          endTime,
          isBooked: Boolean(isBooked),
        };
      })
      .filter(Boolean);
  }, [slotsDetailsData, selectedYmd, slotsData, turfId, sport]);

  const slotsForSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    const ymd = toYmd(selectedDate);
    const now = new Date();
    const todayYmd = toYmd(now);
    const isToday = ymd === todayYmd;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const openTime = normalizeTime(selectedTurf?.open_time);
    const closeTime = normalizeTime(selectedTurf?.close_time);
    const openMinutes = openTime ? timeToMinutes(openTime) : null;
    const closeMinutes = closeTime ? timeToMinutes(closeTime) : null;

    return normalizedSlots
      .filter((slot) => slot.date === ymd)
      .map((slot) => ({
        time: slot.startTime,
        disabled: slot.isBooked,
      }))
      .filter((slot) => {
        const minutes = timeToMinutes(slot.time);
        if (openMinutes != null && minutes < openMinutes) return false;
        if (closeMinutes != null && minutes >= closeMinutes) return false;
        if (isToday && minutes <= nowMinutes) return false;
        return true;
      });
  }, [normalizedSlots, selectedDate, selectedTurf]);

  const slots =
    slotsForSelectedDate.length > 0
      ? slotsForSelectedDate
      : (generateSlotsFromRange(
        selectedTurf?.open_time,
        selectedTurf?.close_time
      ).length
        ? generateSlotsFromRange(
          selectedTurf?.open_time,
          selectedTurf?.close_time
        )
        : slotsFallback)
        .map((time) => ({ time, disabled: false }))
        .filter((slot) => {
          if (!selectedDate) return true;
          const now = new Date();
          const todayYmd = toYmd(now);
          const isToday = toYmd(selectedDate) === todayYmd;
          const minutes = timeToMinutes(slot.time);

          const openTime = normalizeTime(selectedTurf?.open_time);
          const closeTime = normalizeTime(selectedTurf?.close_time);
          const openMinutes = openTime ? timeToMinutes(openTime) : null;
          const closeMinutes = closeTime ? timeToMinutes(closeTime) : null;

          if (openMinutes != null && minutes < openMinutes) return false;
          if (closeMinutes != null && minutes >= closeMinutes) return false;
          if (isToday) {
            const nowMinutes = now.getHours() * 60 + now.getMinutes();
            if (minutes <= nowMinutes) return false;
          }
          return true;
        });

  const hasDetailsSlots =
    Array.isArray(slotsDetailsData?.slots) &&
    slotsDetailsData.slots.length > 0;

  const hasBaseSlots = Array.isArray(slotsData) && slotsData.length > 0;

  const hasAnySlots = slotsForSelectedDate.length > 0;

  const showFallbackNotice =
    !isLoading &&
    !hasAnySlots &&
    (isError || !hasBaseSlots);

  const isDetailsUnauthorized = slotsDetailsError?.status === 401;
  const showDetailsWarning =
    isDetailsError &&
    !isDetailsLoading &&
    !hasDetailsSlots &&
    !isDetailsUnauthorized;

  const handleDateSelect = (day) => {
    setSelectedDate(day);
    setStart(null);
    setEnd(null);
    setPopupSlot(null);
    setPopupEndTime("");
    setError("");
    setSuccess("");
  };

  // ✅ UPDATED: Open popup when user clicks a slot
  const handleSlotSelect = (time) => {
    if (!sport) {
      setError("Please select a sport type first.");
      return;
    }
    setError("");
    setSuccess("");

    const slotObj = slots.find((s) => s.time === time);

    if (slotObj?.disabled) {
      setError("This slot is already booked.");
      return;
    }

    const endOptions = getEndTimeOptions(
      time,
      slots,
      normalizeTime(selectedTurf?.close_time)
    );

    if (endOptions.length === 0) {
      setError("No available end time for this slot.");
      return;
    }

    setPopupSlot({
      startTime: time,
    });

    // Default = first available end time (minimum 1 hr)
    setPopupEndTime(endOptions[0]);
  };

  const getSelectedSlotIds = React.useCallback((startTime, endTime) => {
    if (!selectedDate || !startTime || !endTime) return [];

    const ymd = toYmd(selectedDate);

    return normalizedSlots
      .filter((slot) => slot.date === ymd)
      .filter((slot) => {
        const slotStart = timeToMinutes(slot.startTime);

        return (
          slotStart >= timeToMinutes(startTime) &&
          slotStart < timeToMinutes(endTime)
        );
      })
      .map((slot) => slot.id)
      .filter((id) => String(id).match(/^\d+$/))
      .map((id) => Number(id));
  }, [normalizedSlots, selectedDate]);

  const getSlotIdFromDetailsByStart = React.useCallback((startTime) => {
    const details = slotsDetailsData?.slots;
    if (!Array.isArray(details)) return null;
    for (const slot of details) {
      const slotStart =
        normalizeTime(slot.start) ||
        normalizeTime(slot.slot_start) ||
        normalizeTime(slot.start_time);
      if (slotStart && slotStart === startTime) {
        return slot.slot_id ?? slot.id ?? null;
      }
    }
    return null;
  }, [slotsDetailsData]);

  const getSlotIdFromDetailsByEnd = React.useCallback((endTime) => {
    const details = slotsDetailsData?.slots;
    if (!Array.isArray(details)) return null;
    for (const slot of details) {
      const slotEnd =
        normalizeTime(slot.end) ||
        normalizeTime(slot.slot_end) ||
        normalizeTime(slot.end_time);
      if (slotEnd && slotEnd === endTime) {
        return slot.slot_id ?? slot.id ?? null;
      }
    }
    return null;
  }, [slotsDetailsData]);

  const getSlotIdsFromDetailsRange = React.useCallback((startTime, endTime) => {
    const details = slotsDetailsData?.slots;
    if (!Array.isArray(details)) return [];
    const startMin = timeToMinutes(startTime);
    const endMin = timeToMinutes(endTime);
    if (!Number.isFinite(startMin) || !Number.isFinite(endMin)) return [];

    return details
      .map((slot) => {
        const slotStart =
          normalizeTime(slot.start) ||
          normalizeTime(slot.slot_start) ||
          normalizeTime(slot.start_time);
        if (!slotStart) return null;
        const slotStartMin = timeToMinutes(slotStart);
        if (slotStartMin < startMin || slotStartMin >= endMin) return null;
        const id = slot.slot_id ?? slot.id ?? null;
        return id;
      })
      .filter((id) => id != null)
      .map((id) => Number(id))
      .filter((id) => Number.isFinite(id));
  }, [slotsDetailsData]);

  const getSlotIdsFromBaseSlotsRange = React.useCallback((startTime, endTime) => {
    if (!Array.isArray(slotsData)) return [];
    const startMin = timeToMinutes(startTime);
    const endMin = timeToMinutes(endTime);
    if (!Number.isFinite(startMin) || !Number.isFinite(endMin)) return [];

    return slotsData
      .filter((slot) => {
        const slotTurfId = slot.turf_id ?? slot.turf ?? slot.turfId ?? null;
        if (turfId && String(slotTurfId) !== String(turfId)) return false;
        const slotSport =
          slot.sport_type ?? slot.sport ?? slot.game ?? slot.sport_name ?? null;
        if (!matchesSport(sport, slotSport, slot.sports)) return false;
        return true;
      })
      .map((slot) => {
        const slotStart =
          normalizeTime(slot.slot_start) ||
          normalizeTime(slot.start) ||
          normalizeTime(slot.start_time);
        if (!slotStart) return null;
        const slotStartMin = timeToMinutes(slotStart);
        if (slotStartMin < startMin || slotStartMin >= endMin) return null;
        return slot.id ?? slot.slot_id ?? null;
      })
      .filter((id) => id != null)
      .map((id) => Number(id))
      .filter((id) => Number.isFinite(id));
  }, [slotsData, turfId, sport]);

  const findSlotIdByStart = React.useCallback((ymd, startTime) => {
    const match = normalizedSlots.find(
      (slot) => slot.date === ymd && slot.startTime === startTime
    );
    return match?.id ?? null;
  }, [normalizedSlots]);

  const findSlotIdByEnd = React.useCallback((ymd, endTime) => {
    const match = normalizedSlots.find(
      (slot) => slot.date === ymd && slot.endTime === endTime
    );
    return match?.id ?? null;
  }, [normalizedSlots]);
  const fetchSlotIdsForRange = React.useCallback(async (ymd, startTime, endTime) => {
    const accessToken = localStorage.getItem("access");
    if (!accessToken || !turfId || !sport) return [];

    try {
      const params = new URLSearchParams({
        turf_id: String(turfId),
        date: ymd,
        sport: String(sport),
      });
      const res = await fetch(
        `https://turf-python-project.onrender.com/api/slot-bookings/?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      if (!res.ok) return [];
      const data = await res.json();
      const details = data?.slots;
      if (!Array.isArray(details)) return [];

      const startMin = timeToMinutes(startTime);
      const endMin = timeToMinutes(endTime);
      if (!Number.isFinite(startMin) || !Number.isFinite(endMin)) return [];

      return details
        .map((slot) => {
          const slotStart =
            normalizeTime(slot.start) ||
            normalizeTime(slot.slot_start) ||
            normalizeTime(slot.start_time);
          if (!slotStart) return null;
          const slotStartMin = timeToMinutes(slotStart);
          if (slotStartMin < startMin || slotStartMin >= endMin) return null;
          return slot.slot_id ?? slot.id ?? null;
        })
        .filter((id) => id != null)
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id));
    } catch {
      return [];
    }
  }, [turfId, sport]);

  // ✅ UPDATED: Confirm booking button in popup
  const handleConfirmBookingPopup = React.useCallback(async () => {
    setError("");
    setSuccess("");

    if (!popupSlot?.startTime || !popupEndTime) {
      setError("Select start and end time.");
      return;
    }

    if (!turfId) {
      setError("Missing turf id in URL.");
      return;
    }

    const token = localStorage.getItem("access");

    if (!token) {
      dispatch(openAuthModal());
      setError("Please login to confirm booking.");
      setPendingAuthSelection({
        startTime: popupSlot.startTime,
        endTime: popupEndTime,
      });
      setPopupSlot(null);
      setPopupEndTime("");
      return;
    }

    let slotIds = getSelectedSlotIds(popupSlot.startTime, popupEndTime);
    if (slotIds.length === 0) {
      slotIds = getSlotIdsFromDetailsRange(
        popupSlot.startTime,
        popupEndTime
      );
    }

    setStart(popupSlot.startTime);
    setEnd(popupEndTime);

    setPopupSlot(null);
    setPopupEndTime("");

    const ymd = toYmd(selectedDate);
    if (slotIds.length === 0) {
      slotIds = await fetchSlotIdsForRange(
        ymd,
        popupSlot.startTime,
        popupEndTime
      );
    }
    if (slotIds.length === 0) {
      slotIds = getSlotIdsFromBaseSlotsRange(
        popupSlot.startTime,
        popupEndTime
      );
    }

    const startSlotId =
      findSlotIdByStart(ymd, popupSlot.startTime) ||
      getSlotIdFromDetailsByStart(popupSlot.startTime) ||
      slotIds[0];
    const endSlotId =
      findSlotIdByEnd(ymd, popupEndTime) ||
      getSlotIdFromDetailsByEnd(popupEndTime) ||
      slotIds[slotIds.length - 1];

    if (!startSlotId || !endSlotId) {
      setError("Slots not available for the selected time.");
      return;
    }

    const previewParams = new URLSearchParams({
      turf: String(turfId),
      sport: String(sport),
      date: ymd,
      start: popupSlot.startTime,
      end: popupEndTime,
      start_slot_id: String(startSlotId),
      end_slot_id: String(endSlotId),
      slot_ids: slotIds.join(","),
    });

    navigate(`/booking/preview?${previewParams.toString()}`, {
      state: {
        turfId,
        sport,
        date: ymd,
        startTime: popupSlot.startTime,
        endTime: popupEndTime,
        startSlotId,
        endSlotId,
        slotIds,
      },
    });
  }, [
    dispatch,
    fetchSlotIdsForRange,
    findSlotIdByEnd,
    findSlotIdByStart,
    getSelectedSlotIds,
    getSlotIdFromDetailsByEnd,
    getSlotIdFromDetailsByStart,
    getSlotIdsFromBaseSlotsRange,
    getSlotIdsFromDetailsRange,
    navigate,
    popupEndTime,
    popupSlot,
    selectedDate,
    sport,
    turfId,
  ]);

  useEffect(() => {
    if (token && pendingAuthSelection) {
      const { startTime, endTime } = pendingAuthSelection;
      setTimeout(() => {
        setPendingAuthSelection(null);
        setError("");
        setSuccess("");
        setPopupSlot({ startTime });
        setPopupEndTime(endTime);
        setTimeout(() => {
          handleConfirmBookingPopup();
        }, 0);
      }, 0);
    }
  }, [token, pendingAuthSelection, handleConfirmBookingPopup]);

  const sportOptions = [
    { label: "Badminton", value: "badminton" },
    { label: "Basketball", value: "basketball" },
    { label: "Cricket", value: "cricket" },
    { label: "Football", value: "football" },
    { label: "Cricket & Football", value: "cricket_football" },
    { label: "Tennis", value: "tennis" },
  ];

  const turfSports = Array.isArray(selectedTurf?.sports)
    ? selectedTurf.sports.map(String)
    : [];

  const availableSportOptions = turfSports.length
    ? sportOptions.filter((option) =>
      turfSports.includes(String(option.value))
    )
    : [];

  const handleSportChange = (value) => {
    const next = new URLSearchParams(searchParams);
    next.set("sport", value);
    setSearchParams(next);
  };

  const selectedSportLabel =
    sportOptions.find((option) => option.value === sport)?.label || sport || "";

  return (
    <div
      className="min-h-screen relative bg-gray-900"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1593766788306-28561086694e?auto=format&fit=crop&w=1470&q=80')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/50"></div>

      {/* Content */}
      <div className="relative max-w-5xl mx-auto pt-25 p-6 text-white">


        <h2 className="text-3xl font-semibold mb-6 tracking-wide">
          Book Your Slot
        </h2>

        {/* ---------- Sport Selector ---------- */}
        {availableSportOptions.length > 0 && (
          <div className="mb-5">
            <p className="text-sm text-green-300 mb-2 font-semibold">
              Select Sport Type
            </p>

            <div className="flex flex-wrap gap-2">
              {availableSportOptions.map((option) => (
                <label
                  key={option.value}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer border transition
                    ${sport === option.value
                      ? "bg-green-600 border-green-500 text-white"
                      : "bg-white/10 border-white/20 hover:bg-white/20"
                    }`}
                >
                  <input
                    type="radio"
                    name="sport"
                    value={option.value}
                    checked={sport === option.value}
                    onChange={() => handleSportChange(option.value)}
                    className="accent-green-500"
                  />
                  <span className="text-sm font-medium">{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {sport && (
          <p className="text-sm text-green-300 mb-2 font-semibold">
            Booking For: {selectedSportLabel}
          </p>
        )}

        {/* ---------- Date Selector ---------- */}
        <div className="flex gap-4 overflow-x-auto mb-6 p-2">
          {days.map((day, i) => {
            const active =
              selectedDate?.toDateString() === day.toDateString();

            return (
              <button
                key={i}
                onClick={() => handleDateSelect(day)}
                className={`min-w-22.5 px-4 py-3 rounded-xl text-center backdrop-blur-md transition
                  ${active
                    ? "bg-green-600 text-white scale-105"
                    : "bg-white/10 hover:bg-white/20"
                  }`}
              >
                <div className="text-sm opacity-80">
                  {day.toLocaleDateString("en-IN", { weekday: "short" })}
                </div>
                <div className="text-lg font-semibold">{day.getDate()}</div>
              </button>
            );
          })}
        </div>

        {/* ---------- Error ---------- */}
        {error && (
          <div className="mb-4 bg-red-500/20 border border-red-400/30 px-4 py-3 rounded-xl text-sm">
            Warning: {error}
          </div>
        )}
        {success && (
          <div className="mb-4 bg-green-500/20 border border-green-400/30 px-4 py-3 rounded-xl text-sm">
            {success}
          </div>
        )}

        {/* ---------- Slots ---------- */}
        <div
          className={`grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 transition ${(!selectedDate || !sport) && "opacity-40 pointer-events-none"
            }`}
        >
          {slots.map((slot) => {
            const time = slot.time;

            return (
              <button
                key={time}
                onClick={() => handleSlotSelect(time)}
                disabled={slot.disabled}
                className={`py-3 rounded-xl text-sm font-medium transition-all duration-200
                  ${slot.disabled
                    ? "bg-white/5 text-white/50 cursor-not-allowed"
                    : "bg-white/10 hover:bg-white/20"
                  }`}
              >
                {to12Hour(time)}
              </button>
            );
          })}
        </div>

        {(isLoading || isDetailsLoading) && (
          <p className="mt-6 text-sm opacity-80">Loading slots...</p>
        )}

        {!sport && (
          <p className="mt-6 text-sm text-yellow-300">
            Select a sport to load available slots.
          </p>
        )}

        {showFallbackNotice && (
          <p className="mt-6 text-sm text-red-300">
            Could not load slots from the server. Showing default times.
            {(slotsDetailsError?.status || slotsError?.status) && (
              <span className="ml-2">
                Status: {slotsDetailsError?.status || slotsError?.status}.
              </span>
            )}
          </p>
        )}

        {showDetailsWarning && (
          <p className="mt-2 text-sm text-yellow-300">
            Live booking status is unavailable right now.
            {slotsDetailsError?.status && (
              <span className="ml-2">Status: {slotsDetailsError.status}.</span>
            )}
          </p>
        )}

        {/* ---------- POPUP SLOT CONFIRM ---------- */}
        {popupSlot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4">
            <div className="w-full max-w-md max-h-screen overflow-y-auto rounded-2xl bg-white text-gray-900 p-4 sm:p-6 shadow-xl">
              {/* <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">
                Select End Time
              </h3> */}

              {/* <p className="text-sm text-gray-600 mb-3 sm:mb-4">
                Choose your ending time:
              </p> */}

              {/* Start Time */}
              {/* <div className="mb-3 sm:mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Start Time
                </p>
                <div className="p-3 rounded-lg bg-gray-100 font-semibold">
                  {to12Hour(popupSlot.startTime)}
                </div>
              </div> */}



              {/* Duration */}
              {popupEndTime && (
                <div className="p-2 sm:p-3 bg-gray-100 rounded-xl mb-4 sm:mb-5">
                  <p className="text-sm text-gray-600">Selected Time Range:</p>
                  <p className="text-lg font-semibold">
                    {to12Hour(popupSlot.startTime)} - {to12Hour(popupEndTime)}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    Duration:{" "}
                    {(timeToMinutes(popupEndTime) -
                      timeToMinutes(popupSlot.startTime)) /
                      60}{" "}
                    hr
                  </p>
                </div>
              )}

              {/* End Time Buttons */}
              <div className="mb-4 sm:mb-5">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  End Time
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {getEndTimeOptions(
                    popupSlot.startTime,
                    slots,
                    normalizeTime(selectedTurf?.close_time)
                  ).map((t) => (
                    <button
                      key={t}
                      onClick={() => setPopupEndTime(t)}
                      className={`py-2 rounded-lg text-sm font-semibold transition
                        ${popupEndTime === t
                          ? "bg-green-600 text-white"
                          : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                        }`}
                    >
                      {to12Hour(t)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration */}
              {/* {popupEndTime && (
                <div className="p-3 sm:p-4 bg-gray-100 rounded-xl mb-4 sm:mb-5">
                  <p className="text-sm text-gray-600">Selected Time Range:</p>
                  <p className="text-lg font-semibold">
                    {to12Hour(popupSlot.startTime)} - {to12Hour(popupEndTime)}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    Duration:{" "}
                    {(timeToMinutes(popupEndTime) -
                      timeToMinutes(popupSlot.startTime)) /
                      60}{" "}
                    hr
                  </p>
                </div>
              )} */}

              <div className="flex gap-3">
                <button
                  onClick={handleConfirmBookingPopup}
                  disabled={!popupEndTime}
                  className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-60"
                >
                  Confirm Booking
                </button>

                <button
                  onClick={() => {
                    setPopupSlot(null);
                    setPopupEndTime("");
                  }}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------- SUMMARY ---------- */}
        {selectedDate && start && end && (
          <div className="mt-10 p-6 rounded-2xl bg-white/10 backdrop-blur-lg border border-white/20 animate-fadeUp">
            <h3 className="text-xl font-semibold mb-4">Booking Summary</h3>

            <div className="flex justify-between opacity-90">
              <span>Date</span>
              <span>
                {selectedDate.toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "short",
                })}
              </span>
            </div>

            <div className="flex justify-between mt-2 opacity-90">
              <span>Time</span>
              <span>
                {to12Hour(start)} – {to12Hour(end)}
              </span>
            </div>

            <div className="flex justify-between font-semibold mt-4">
              <span>Duration</span>
              <span>{(timeToMinutes(end) - timeToMinutes(start)) / 60} hr</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Slots;

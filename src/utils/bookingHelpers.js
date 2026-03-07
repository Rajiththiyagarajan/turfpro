const firstNonEmptyValue = (...values) => {
  for (const value of values) {
    if (value == null) continue;
    const normalized = String(value).trim();
    if (normalized) return normalized;
  }
  return "";
};

export const getSportFromSlot = (slot) =>
  firstNonEmptyValue(
    slot?.sport_type,
    slot?.sport,
    slot?.slot?.sport_type,
    slot?.slot?.sport,
    slot?.slot?.ground?.sport_type,
    slot?.slot?.ground?.sport,
    slot?.ground?.sport_type,
    slot?.ground?.sport
  );

export const getSportFromSlotArray = (slots) => {
  if (!Array.isArray(slots)) return "";
  for (const slot of slots) {
    const sport = getSportFromSlot(slot);
    if (sport) return sport;
  }
  return "";
};

export const deriveSportFromBooking = (booking) => {
  if (!booking) return "";
  const slotCollections = [
    booking?.booked_slots,
    booking?.booking?.booked_slots,
    booking?.slots,
    booking?.booking?.slots,
    booking?.booking_slots,
    booking?.booking?.booking_slots,
  ];
  for (const collection of slotCollections) {
    const sport = getSportFromSlotArray(collection);
    if (sport) return sport;
  }

  return firstNonEmptyValue(
    booking?.sport_type,
    booking?.sport,
    booking?.booking?.sport_type,
    booking?.booking?.sport,
    booking?.booking_detail?.sport_type,
    booking?.booking_detail?.sport,
    booking?.sports?.[0],
    booking?.turf?.sport_type,
    booking?.turf?.sport,
    booking?.ground?.sport_type,
    booking?.ground?.sport
  );
};

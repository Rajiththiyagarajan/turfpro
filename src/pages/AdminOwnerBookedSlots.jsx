import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import {
  useAdminAllBookingsQuery,
  useGetTurfsQuery,
  useGetUserByIdQuery,
  useGetUserProfileQuery,
} from "../services/turfApi";
import { isOwnerCandidate } from "../utils/accessControl";

const toYmd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

const normalizeTime = (value) => {
  if (!value || typeof value !== "string") return "-";
  const parts = value.split(":");
  if (parts.length < 2) return "-";
  return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
};

const to12Hour = (value) => {
  const time = normalizeTime(value);
  if (time === "-") return "-";
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2, "0")} ${suffix}`;
};

const collectIds = (...values) =>
  values
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .filter((v) => v != null)
    .map((v) => String(v));

const normalizeText = (value) => String(value || "").trim().toLowerCase();

const getNestedId = (value) => {
  if (!value) return null;
  if (typeof value === "number" || typeof value === "string") return String(value);
  if (typeof value === "object") {
    return (
      (value.id != null && String(value.id)) ||
      (value.user_id != null && String(value.user_id)) ||
      (value.owner_id != null && String(value.owner_id)) ||
      null
    );
  }
  return null;
};

const getRecordTurfId = (record) =>
  String(
    record?.turf_id ??
      record?.turf?.id ??
      record?.turf ??
      record?.slot?.ground?.turf_id ??
      record?.slot?.ground?.turf?.id ??
      ""
  );

const buildOwnerSignals = (owner, ownerId) => ({
  ids: new Set(
    collectIds(
      ownerId,
      owner?.id,
      owner?.user_id,
      owner?.owner_id,
      owner?.pk,
      owner?.created_by_id,
      owner?.created_by?.id
    )
  ),
  emails: new Set(
    [owner?.email, owner?.user?.email, owner?.owner_email]
      .map(normalizeText)
      .filter(Boolean)
  ),
  phones: new Set(
    [owner?.phone, owner?.mobile, owner?.user?.phone, owner?.owner_phone]
      .map(normalizeText)
      .filter(Boolean)
  ),
  usernames: new Set(
    [owner?.username, owner?.user?.username, owner?.owner_name]
      .map(normalizeText)
      .filter(Boolean)
  ),
});

const extractSignals = (record) => {
  const ids = new Set();
  const emails = new Set();
  const phones = new Set();
  const usernames = new Set();
  const visited = new Set();

  const walk = (node, depth = 0, keyHint = "") => {
    if (node == null || depth > 3) return;
    if (typeof node === "object") {
      if (visited.has(node)) return;
      visited.add(node);
    }

    if (Array.isArray(node)) {
      node.forEach((item) => walk(item, depth + 1, keyHint));
      return;
    }

    if (typeof node === "object") {
      for (const [k, v] of Object.entries(node)) {
        const key = String(k).toLowerCase();
        if (v == null) continue;

        if (/(owner|user|created|creator|added)/.test(key) && /id$/.test(key)) {
          ids.add(String(v));
        }
        if (key === "id" && /(owner|user|created|creator|added)/.test(keyHint)) {
          ids.add(String(v));
        }
        if (key.includes("email")) emails.add(normalizeText(v));
        if (key.includes("phone") || key.includes("mobile")) phones.add(normalizeText(v));
        if (key.includes("username") || key.includes("owner_name")) {
          usernames.add(normalizeText(v));
        }
        walk(v, depth + 1, key);
      }
      return;
    }

    if (typeof node === "string" || typeof node === "number") {
      const value = String(node);
      if (/^\d+$/.test(value) && /(owner|user|created|creator|added)/.test(keyHint)) {
        ids.add(value);
      }
    }
  };

  walk(record);
  return { ids, emails, phones, usernames };
};

const signalsMatch = (ownerSignals, recordSignals) =>
  [...recordSignals.ids].some((v) => ownerSignals.ids.has(String(v))) ||
  [...recordSignals.emails].some((v) => ownerSignals.emails.has(normalizeText(v))) ||
  [...recordSignals.phones].some((v) => ownerSignals.phones.has(normalizeText(v))) ||
  [...recordSignals.usernames].some((v) => ownerSignals.usernames.has(normalizeText(v)));

export default function AdminOwnerBookedSlots() {
  const user = useSelector((state) => state.auth.user);
  const { ownerId } = useParams();
  const [searchParams] = useSearchParams();
  const urlTurfId = searchParams.get("turfId") || "";
  const urlDate = searchParams.get("date") || "";

  const [selectedTurfId, setSelectedTurfId] = useState(urlTurfId);
  const [selectedDate, setSelectedDate] = useState(urlDate || toYmd(new Date()));

  const { data: profileData, isLoading: isProfileLoading } = useGetUserProfileQuery();
  const { data: ownerUserDetail } = useGetUserByIdQuery(ownerId, {
    skip: !ownerId,
  });
  const { data: turfsData, isLoading: isTurfsLoading } = useGetTurfsQuery();
  const { data: adminBookingsData, isLoading: isBookingsLoading } =
    useAdminAllBookingsQuery();

  const users = useMemo(() => {
    if (Array.isArray(profileData?.users)) return profileData.users;
    if (Array.isArray(profileData?.results)) return profileData.results;
    if (Array.isArray(profileData)) return profileData;
    return [];
  }, [profileData]);

  const fallbackOwner = useMemo(
    () =>
      users.find((u) => isOwnerCandidate(u) && String(u.id) === String(ownerId)) ??
      null,
    [ownerId, users]
  );
  const owner = useMemo(() => fallbackOwner ?? ownerUserDetail ?? null, [
    fallbackOwner,
    ownerUserDetail,
  ]);

  const allTurfs = useMemo(() => {
    if (Array.isArray(turfsData)) return turfsData;
    if (Array.isArray(turfsData?.turfs)) return turfsData.turfs;
    if (Array.isArray(turfsData?.results)) return turfsData.results;
    return [];
  }, [turfsData]);

  const turfs = useMemo(() => {
    const ownerSignals = buildOwnerSignals(owner, ownerId);
    return allTurfs.filter((t) => {
      const directIds = collectIds(
        t?.owner_id,
        t?.owner?.id,
        t?.owner,
        t?.user_id,
        t?.user?.id,
        t?.created_by_id,
        t?.created_by?.id,
        t?.added_by_id,
        getNestedId(t?.owner),
        getNestedId(t?.created_by)
      );
      const hasDirectMatch = directIds.some((id) => ownerSignals.ids.has(String(id)));
      return hasDirectMatch || signalsMatch(ownerSignals, extractSignals(t));
    });
  }, [allTurfs, owner, ownerId]);

  const activeTurfId = selectedTurfId || String(turfs[0]?.id || "");

  const allBookings = useMemo(() => {
    if (Array.isArray(adminBookingsData?.bookings)) return adminBookingsData.bookings;
    if (Array.isArray(adminBookingsData?.results)) return adminBookingsData.results;
    if (Array.isArray(adminBookingsData)) return adminBookingsData;
    return [];
  }, [adminBookingsData]);

  const bookings = useMemo(() => {
    const ownerSignals = buildOwnerSignals(owner, ownerId);
    const byOwnerSignal = allBookings.filter((b) =>
      signalsMatch(ownerSignals, extractSignals(b))
    );
    if (byOwnerSignal.length > 0) return byOwnerSignal;

    const turfIds = new Set(
      turfs
        .map((t) => t?.id)
        .filter((id) => id != null)
        .map((id) => String(id))
    );
    return allBookings.filter((b) => {
      const turfId = getRecordTurfId(b);
      return turfId && turfIds.has(turfId);
    });
  }, [allBookings, owner, ownerId, turfs]);

  const bookedSlots = useMemo(() => {
    const byTurf = activeTurfId
      ? bookings.filter((b) => getRecordTurfId(b) === String(activeTurfId))
      : bookings;
    const byDate = byTurf.filter((b) => {
      const dateValue = String(b?.date || b?.booking_date || "");
      return !selectedDate || dateValue.startsWith(selectedDate);
    });

    return byDate.flatMap((b, bookingIndex) => {
      const bookingDate = b?.date || b?.booking_date || "-";
      const bookingId = b?.id ?? b?.booking_id ?? `booking-${bookingIndex + 1}`;
      const turfName = b?.turf?.name || b?.turf_name || `#${getRecordTurfId(b) || "-"}`;
      const userName = b?.user?.full_name || b?.user?.email || b?.user_name || "User";
      const slots = Array.isArray(b?.booked_slots) ? b.booked_slots : [];
      return slots.map((slot, slotIndex) => ({
        key: `${bookingId}-${slot?.slot_id ?? slot?.id ?? slotIndex}`,
        bookingId,
        bookingStatus: b?.status || "-",
        bookingDate,
        turfId: getRecordTurfId(b),
        turfName,
        userName,
        groundName: slot?.slot?.ground?.name || slot?.ground_name || "-",
        start: slot?.slot?.slot_start || slot?.slot_start || slot?.start || "-",
        end: slot?.slot?.slot_end || slot?.slot_end || slot?.end || "-",
        slotId: slot?.slot_id ?? slot?.slot?.id ?? slot?.id ?? "-",
      }));
    });
  }, [activeTurfId, bookings, selectedDate]);

  if (!user) return <Navigate to="/" replace />;
  if (user.role !== "admin") {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
        <p className="text-gray-600 mt-2">Admin access only.</p>
      </div>
    );
  }

  if (isProfileLoading || isTurfsLoading || isBookingsLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16">
        <p className="text-sm text-slate-500">Loading booked slots...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
              Admin
            </p>
            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Owner Booked Slots
            </h1>
            <p className="text-slate-600">
              Owner #{ownerId} - full booked slot details for selected turf/date.
            </p>
          </div>
          <Link
            to={`/admin/owners/${ownerId}`}
            className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back to Owner Detail
          </Link>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-slate-700">Turf</label>
              <select
                value={selectedTurfId}
                onChange={(e) => setSelectedTurfId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {turfs.length === 0 && <option value="">No turf</option>}
                {turfs.map((t) => (
                  <option key={t.id} value={t.id}>
                    #{t.id} {t.name || "Unnamed Turf"}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-slate-900">Booked Slot Details</h3>
            <p className="text-sm text-slate-500">{bookedSlots.length} slots</p>
          </div>

          {bookedSlots.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No booked slots found for the selected filters.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {bookedSlots.map((row) => (
                <article
                  key={row.key}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <p className="text-xs font-semibold text-slate-500">Slot #{row.slotId}</p>
                  <p className="mt-1 text-sm text-slate-700">
                    Time: {to12Hour(row.start)} - {to12Hour(row.end)}
                  </p>
                  <p className="text-sm text-slate-700">Ground: {row.groundName}</p>
                  <p className="text-sm text-slate-700">Turf: {row.turfName}</p>
                  <p className="text-sm text-slate-700">Date: {row.bookingDate}</p>
                  <p className="text-sm text-slate-700">Booking: #{row.bookingId}</p>
                  <p className="text-sm text-slate-700">Booking Status: {row.bookingStatus}</p>
                  <p className="text-sm text-slate-700">User: {row.userName}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      to={`/admin/bookings/${row.bookingId}`}
                      className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Open Booking Detail
                    </Link>
                    {row.turfId ? (
                      <Link
                        to={`/admin/turfs/${row.turfId}`}
                        className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Open Turf Detail
                      </Link>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useGetBookingFullQuery } from "../services/turfApi";

const getPendingBooking = (bookingId) => {
  try {
    const raw = localStorage.getItem("pendingBooking");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (String(parsed.bookingId) !== String(bookingId)) return null;
    return parsed;
  } catch {
    return null;
  }
};

const normalizeTime = (time) => {
  if (!time) return null;
  const parts = String(time).split(":");
  if (parts.length < 2) return null;
  const hour = String(Number(parts[0])).padStart(2, "0");
  const minute = parts[1].padStart(2, "0");
  return `${hour}:${minute}`;
};

const getTimeRangeFromSlots = (slots) => {
  if (!Array.isArray(slots) || slots.length === 0) return "";
  const normalized = slots
    .map((slot) => ({
      start:
        normalizeTime(slot.slot_start) ||
        normalizeTime(slot.start) ||
        normalizeTime(slot.start_time),
      end:
        normalizeTime(slot.slot_end) ||
        normalizeTime(slot.end) ||
        normalizeTime(slot.end_time),
    }))
    .filter((slot) => slot.start && slot.end)
    .sort((a, b) => (a.start > b.start ? 1 : -1));

  if (!normalized.length) return "";
  return `${normalized[0].start} - ${normalized[normalized.length - 1].end}`;
};

function BookingSuccess() {
  const { bookingId } = useParams();
  const pendingBooking = useMemo(
    () => getPendingBooking(bookingId),
    [bookingId]
  );

  const [details, setDetails] = useState({
    bookingId,
    turf: pendingBooking?.turfName || "",
    date: pendingBooking?.date || "",
    time:
      pendingBooking?.startTime && pendingBooking?.endTime
        ? `${pendingBooking.startTime} - ${pendingBooking.endTime}`
        : "",
    total: pendingBooking?.totalAmount
      ? String(pendingBooking.totalAmount)
      : "",
    payment: "",
  });
  const [error, setError] = useState("");

  const {
    data: bookingFullData,
    isError,
    error: bookingError,
  } = useGetBookingFullQuery(bookingId, { skip: !bookingId });

  React.useEffect(() => {
    if (!bookingFullData || pendingBooking) return;
    const booking = bookingFullData?.booking || bookingFullData || {};
    const slots = booking?.slots || [];
    setDetails((prev) => ({
      ...prev,
      bookingId: booking?.id || prev.bookingId,
      turf: booking?.turf?.name || booking?.turf_name || prev.turf,
      date: booking?.date || prev.date,
      time: getTimeRangeFromSlots(slots) || prev.time,
      total: booking?.total_price ? String(booking.total_price) : prev.total,
      payment: booking?.payment_status || prev.payment,
    }));
  }, [bookingFullData, pendingBooking]);

  React.useEffect(() => {
    if (isError) {
      const message =
        bookingError?.data?.detail ||
        bookingError?.data?.message ||
        "Could not load booking details.";
      setError(message);
    }
  }, [isError, bookingError]);

  return (
    <div className="min-h-screen bg-gray-900 text-white pt-10 ">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h2 className="text-3xl font-semibold mb-4">Booked Approved</h2>

        {error && (
          <div className="mb-4 bg-red-500/20 border border-red-400/30 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
          <p className="text-sm text-white/80">
            <span className="font-semibold">Booking ID:</span>{" "}
            {details.bookingId || "--"}
          </p>
          <p className="text-sm text-white/80 mt-2">
            <span className="font-semibold">Turf:</span> {details.turf || "--"}
          </p>
          <p className="text-sm text-white/80 mt-2">
            <span className="font-semibold">Date:</span> {details.date || "--"}
          </p>
          <p className="text-sm text-white/80 mt-2">
            <span className="font-semibold">Time:</span> {details.time || "--"}
          </p>
          <p className="text-sm text-white/80 mt-2">
            <span className="font-semibold">Total:</span>{" "}
            {details.total ? `INR ${details.total}` : "INR --"}
          </p>
          {details.payment && (
            <p className="text-sm text-white/80 mt-2">
              <span className="font-semibold">Payment:</span> {details.payment}
            </p>
          )}
        </div>

        <Link
          to="/book"
          className="inline-block mt-6 border border-white/30 text-white px-4 py-2 rounded-lg hover:bg-white/10 transition"
        >
          Back to Turfs
        </Link>
      </div>
    </div>
  );
}

export default BookingSuccess;

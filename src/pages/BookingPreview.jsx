import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { openAuthModal } from "../features/auth/authSlice";
import { useGetTurfsQuery } from "../services/turfApi";

const API_BASE = "https://turf-python-project.onrender.com/";

const toNumber = (value) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const timeToMinutes = (time) => {
  if (!time) return null;
  const [h, m] = String(time).split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
};

const getDurationHours = (startTime, endTime) => {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  if (start == null || end == null || end <= start) return null;
  return (end - start) / 60;
};

const getPricePerHour = (turf, sport) => {
  if (!turf) return null;
  if (Array.isArray(turf.grounds) && sport) {
    const ground = turf.grounds.find(
      (g) => String(g.sport_type) === String(sport)
    );
    if (ground?.price_per_hour) return toNumber(ground.price_per_hour);
  }
  if (turf.price_per_hour) return toNumber(turf.price_per_hour);
  if (turf.ground_price) return toNumber(turf.ground_price);
  return null;
};

function BookingPreview() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const auth = useSelector((state) => state.auth);
  const user = auth.user || {};
  const token = auth.access || localStorage.getItem("access");

  const { data: turfs = [] } = useGetTurfsQuery();
  const [turfDetail, setTurfDetail] = useState(null);

  const state = location.state || {};
  const turfId = state.turfId || searchParams.get("turf");
  const sport = state.sport || searchParams.get("sport");
  const date = state.date || searchParams.get("date");
  const startTime = state.startTime || searchParams.get("start");
  const endTime = state.endTime || searchParams.get("end");
  const startSlotId = state.startSlotId || searchParams.get("start_slot_id");
  const endSlotId = state.endSlotId || searchParams.get("end_slot_id");
  const slotIdsFromState = Array.isArray(state.slotIds) ? state.slotIds : [];
  const slotIdsFromQuery = (searchParams.get("slot_ids") || "")
    .split(",")
    .map((id) => Number(id))
    .filter((id) => Number.isFinite(id));
  const slotIds = slotIdsFromState.length
    ? slotIdsFromState
    : slotIdsFromQuery;

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentBookingId, setPaymentBookingId] = useState(null);
  const [paymentInfo, setPaymentInfo] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);

  const selectedTurf = useMemo(() => {
    if (!turfId) return null;
    return turfs.find((t) => String(t.id) === String(turfId)) || null;
  }, [turfs, turfId]);

  useEffect(() => {
    let isMounted = true;

    const fetchTurfDetail = async () => {
      if (!turfId) return;
      try {
        const res = await fetch(`${API_BASE}api/turfs/${turfId}/`);
        const data = await res.json();
        if (isMounted) setTurfDetail(data);
      } catch {
        // ignore, fallback to list data
      }
    };

    fetchTurfDetail();
    return () => {
      isMounted = false;
    };
  }, [turfId]);

  const durationHours = getDurationHours(startTime, endTime);
  const pricePerHour = getPricePerHour(turfDetail || selectedTurf, sport);
  const totalAmount =
    pricePerHour && durationHours ? Math.round(pricePerHour * durationHours) : null;

  const handleConfirm = async () => {
    setError("");

    if (!token) {
      dispatch(openAuthModal());
      setError("Please login to confirm booking.");
      return;
    }

    if (!turfId || !startSlotId || !endSlotId || !date || !slotIds.length) {
      setError("Missing booking details. Please re-select your slot.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}api/bookings/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          turf: Number(turfId),
          slots: slotIds,
          box_number: 1,
          date: String(date),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message =
          data?.detail ||
          data?.message ||
          "Failed to confirm booking. Please try again.";
        if (
          res.status === 401 ||
          String(message).toLowerCase().includes("token")
        ) {
          dispatch(openAuthModal());
        }
        setError(message);
        return;
      }

      const bookingId = data?.id ?? data?.booking?.id;

      if (!bookingId) {
        setError("Booking created, but could not determine booking id.");
        return;
      }

      localStorage.setItem(
        "pendingBooking",
        JSON.stringify({
          bookingId,
          turfId,
          turfName: selectedTurf?.name || "",
          sport,
          date,
          startTime,
          endTime,
          pricePerHour,
          totalAmount,
          slotIds,
        })
      );

      setPaymentBookingId(bookingId);
      setShowPayment(true);
    } catch {
      setError("Failed to confirm booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentSubmit = async () => {
    setError("");
    setPaymentInfo("");
    if (!paymentBookingId) {
      setError("Missing booking id.");
      return;
    }
    if (!token) {
      setError("Please login to continue.");
      return;
    }

    setPaymentLoading(true);
    try {
      const body = new URLSearchParams({
        mode: "upi",
        provider: "upi",
      });

      await fetch(`${API_BASE}payment/${paymentBookingId}/new/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${token}`,
        },
        body,
        credentials: "include",
      });

      setPaymentInfo("Payment submitted successfully. Waiting for admin confirmation.");
      setShowPayment(false);

      navigate(`/booking/${paymentBookingId}/success`);
    } catch {
      setError("Payment submission failed. Please try again.");
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white pt-10">
      <div className="max-w-4xl mx-auto px-4 py-10 ">
        <h2 className="text-3xl font-semibold mb-6">Confirm Your Booking</h2>

        {error && (
          <div className="mb-4 bg-red-500/20 border border-red-400/30 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        <div className="bg-white/10 border border-white/20 rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-2">User Details</h3>
            <div className="text-sm text-white/80 space-y-1">
              <p>
                <span className="font-semibold">Name:</span>{" "}
                {user.full_name || `${user.first_name || ""} ${user.last_name || ""}`.trim() || "--"}
              </p>
              <p>
                <span className="font-semibold">Email:</span> {user.email || "--"}
              </p>
              <p>
                <span className="font-semibold">Phone:</span> {user.phone || "--"}
              </p>
            </div>
          </div>

          <hr className="border-white/20" />

          <div>
            <h3 className="text-lg font-semibold mb-2">Booking Details</h3>
            <div className="text-sm text-white/80 space-y-1">
              <p>
                <span className="font-semibold">Turf:</span>{" "}
                {selectedTurf?.name || "--"}
              </p>
              <p>
                <span className="font-semibold">Sport:</span> {sport || "--"}
              </p>
              <p>
                <span className="font-semibold">Date:</span> {date || "--"}
              </p>
              <p>
                <span className="font-semibold">Time:</span>{" "}
                {startTime && endTime ? `${startTime} - ${endTime}` : "--"}
              </p>
              <p>
                <span className="font-semibold">Price:</span>{" "}
                {pricePerHour ? `INR ${pricePerHour}/hour` : "INR --/hour"}
              </p>
            </div>
          </div>

          <hr className="border-white/20" />

          <div className="text-lg font-semibold text-green-300">
            Total Amount: {totalAmount ? `INR ${totalAmount}` : "INR --"}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={submitting}
              className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition disabled:opacity-60"
            >
              {submitting ? "Confirming..." : "Confirm Booking"}
            </button>
            <button
              type="button"
              onClick={handleGoBack}
              className="flex-1 bg-gray-200 text-gray-900 py-3 rounded-lg hover:bg-gray-300 transition"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>

      {showPayment && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white text-gray-900 p-5 shadow-xl">
            <h5 className="text-lg font-semibold mb-2">Complete Payment</h5>
            {/* <p className="text-sm text-gray-600">UPI ID: turf@upi</p> */}

            <div className="flex items-center justify-center bg-gray-100 rounded-xl p-4 my-4">
              <img
                alt="UPI QR Code"
                className="h-40 w-40"
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=turf@upi&pn=TurfBooking&am=${totalAmount || ""}`}
              />
            </div>

            <p className="text-sm text-gray-600">
              Pay{" "}
              <span className="font-semibold">
                {totalAmount ? `INR ${totalAmount}` : "INR --"}
              </span>{" "}
              using any UPI app.
            </p>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={handlePaymentSubmit}
                disabled={paymentLoading}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-60"
              >
                {paymentLoading ? "Submitting..." : "I Have Paid"}
              </button>
              <button
                type="button"
                onClick={() => setShowPayment(false)}
                className="w-full bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              {paymentInfo && (
                <p className="text-sm text-green-700">{paymentInfo}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BookingPreview;

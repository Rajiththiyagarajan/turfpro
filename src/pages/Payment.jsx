import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";

const API_BASE = "https://turf-python-project.onrender.com/";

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

const extractValueAfterLabel = (doc, label) => {
  const strongs = Array.from(doc.querySelectorAll("strong"));
  for (const strong of strongs) {
    const text = strong.textContent?.trim().toLowerCase() || "";
    if (text.includes(label.toLowerCase())) {
      const next = strong.parentNode?.textContent || "";
      return next.replace(strong.textContent || "", "").trim();
    }
  }
  return "";
};

const parsePaymentHtml = (html) => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return {
    bookingId: extractValueAfterLabel(doc, "Booking ID").replace(/\D/g, ""),
    name: extractValueAfterLabel(doc, "Name"),
    turf: extractValueAfterLabel(doc, "Turf"),
    date: extractValueAfterLabel(doc, "Date"),
    total: extractValueAfterLabel(doc, "Total Amount").replace(/[^0-9.]/g, ""),
  };
};

function Payment() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth);
  const token = auth.access || localStorage.getItem("access");
  const user = auth.user || {};

  const pendingBooking = useMemo(
    () => getPendingBooking(bookingId),
    [bookingId]
  );

  const [details, setDetails] = useState({
    bookingId,
    name: user.full_name || "",
    turf: pendingBooking?.turfName || "",
    date: pendingBooking?.date || "",
    total: pendingBooking?.totalAmount ? String(pendingBooking.totalAmount) : "",
  });
  const [showPopup, setShowPopup] = useState(false);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchPaymentInfo = async () => {
      if (!bookingId || !token) return;
      try {
        const res = await fetch(`${API_BASE}payment/${bookingId}/new/`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        });
        const text = await res.text();
        const parsed = parsePaymentHtml(text);
        if (isMounted) {
          setDetails((prev) => ({
            ...prev,
            bookingId: parsed.bookingId || prev.bookingId,
            name: parsed.name || prev.name,
            turf: parsed.turf || prev.turf,
            date: parsed.date || prev.date,
            total: parsed.total || prev.total,
          }));
        }
      } catch {
        // ignore fetch errors, fallback to local data
      }
    };

    if (!pendingBooking) {
      fetchPaymentInfo();
    }

    return () => {
      isMounted = false;
    };
  }, [bookingId, token, pendingBooking]);

  const handlePaymentSubmit = async () => {
    setError("");
    setInfo("");
    if (!bookingId) {
      setError("Missing booking id.");
      return;
    }
    if (!token) {
      setError("Please login to continue.");
      return;
    }

    setLoading(true);
    try {
      const body = new URLSearchParams({
        mode: "upi",
        provider: "upi",
      });

      await fetch(`${API_BASE}payment/${bookingId}/new/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${token}`,
        },
        body,
        credentials: "include",
      });

      setInfo("Payment submitted successfully. Waiting for admin confirmation.");
      setShowPopup(false);

      navigate(`/booking/${bookingId}/success`);
    } catch {
      setError("Payment submission failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    //  Done. After “I Have Paid”, it will navigate to the success page and
    //  now shows “Booked Approved” as requested.
    //     BookingSuccess.jsx If you want the success page to display the real booking status (approved/pending) based on API data, I can add that too.
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h2 className="text-3xl font-semibold mb-6">Payment</h2>

        {error && (
          <div className="mb-4 bg-red-500/20 border border-red-400/30 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}
        {info && (
          <div className="mb-4 bg-green-500/20 border border-green-400/30 px-4 py-3 rounded-xl text-sm">
            {info}
          </div>
        )}

        <div className="bg-white/10 border border-white/20 rounded-2xl p-6 mb-6">
          <p className="text-sm text-white/80">
            <span className="font-semibold">Booking ID:</span>{" "}
            {details.bookingId || bookingId || "--"}
          </p>
          <p className="text-sm text-white/80 mt-2">
            <span className="font-semibold">Name:</span> {details.name || "--"}
          </p>
          <p className="text-sm text-white/80 mt-2">
            <span className="font-semibold">Turf:</span> {details.turf || "--"}
          </p>
          <p className="text-sm text-white/80 mt-2">
            <span className="font-semibold">Date:</span> {details.date || "--"}
          </p>
          <p className="text-sm text-white/80 mt-2">
            <span className="font-semibold">Total Amount:</span>{" "}
            <span className="text-green-300 font-semibold">
              {details.total ? `INR ${details.total}` : "INR --"}
            </span>
          </p>
          <p className="text-xs text-white/60 mt-3">
            Payment will be verified and approved by admin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPopup(true)}
          className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition"
        >
          Pay Now
        </button>
      </div>

      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white text-gray-900 p-5 shadow-xl">
            <h5 className="text-lg font-semibold mb-2">Complete Payment</h5>
            <p className="text-sm text-gray-600">UPI ID: turf@upi</p>

            <div className="flex items-center justify-center bg-gray-100 rounded-xl p-4 my-4">
              <img
                alt="UPI QR Code"
                className="h-40 w-40"
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=turf@upi&pn=TurfBooking&am=${details.total || ""}`}
              />
            </div>

            <p className="text-sm text-gray-600">
              Pay{" "}
              <span className="font-semibold">
                {details.total ? `INR ${details.total}` : "INR --"}
              </span>{" "}
              using any UPI app.
            </p>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={handlePaymentSubmit}
                disabled={loading}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-60"
              >
                {loading ? "Submitting..." : "I Have Paid"}
              </button>
              <button
                type="button"
                onClick={() => setShowPopup(false)}
                className="w-full bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payment;

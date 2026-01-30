import React, { useState } from "react";

/* ---------- Helpers ---------- */
const generateSlots = (start = 12, end = 23) => {
  const slots = [];
  for (let h = start; h <= end; h++) {
    slots.push(`${h}:00`);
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

/* ---------- Component ---------- */
function Slots() {
  const slots = generateSlots();
  const days = getNext7Days();

  const [selectedDate, setSelectedDate] = useState(null);
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(null);
  const [error, setError] = useState("");

  const handleDateSelect = (day) => {
    setSelectedDate(day);
    setStart(null);
    setEnd(null);
    setError("");
  };

  const handleSlotSelect = (time) => {
    setError("");

    // If clicked time is already start or end, let user change it
    if (time === start) {
      setStart(null);
      return;
    }
    if (time === end) {
      setEnd(null);
      return;
    }

    // If no start selected, pick start
    if (!start) {
      setStart(time);
      return;
    }

    if (!end) {
      const diff = timeToMinutes(time) - timeToMinutes(start);
      if (Math.abs(diff) < 60) {
        setError("Minimum booking is 1 hr");
        return;
      }
      if (diff > 0) {
        setEnd(time);
      } else {
        setEnd(start);
        setStart(time);
      }
      return;
    }

    // If both start & end exist, start a new selection
    setStart(time);
    setEnd(null);
  };

  const isInRange = (time) =>
    start &&
    end &&
    timeToMinutes(time) >= timeToMinutes(start) &&
    timeToMinutes(time) <= timeToMinutes(end);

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
      <div className="relative max-w-5xl mx-auto pt-[100px] p-6 text-white">
        <h2 className="text-3xl font-semibold mb-6 tracking-wide">
          Book Your Slot
        </h2>

        {/* ---------- Date Selector ---------- */}
        <div className="flex gap-4 overflow-x-auto pb-4 mb-6">
          {days.map((day, i) => {
            const active =
              selectedDate?.toDateString() === day.toDateString();

            return (
              <button
                key={i}
                onClick={() => handleDateSelect(day)}
                className={`min-w-[90px] px-4 py-3 rounded-xl text-center backdrop-blur-md transition
                  ${
                    active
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
            ⚠️ {error}
          </div>
        )}

        {/* ---------- Slots ---------- */}
        <div
          className={`grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 transition ${
            !selectedDate && "opacity-40 pointer-events-none"
          }`}
        >
          {slots.map((time) => {
            const isStart = time === start;
            const isEnd = time === end;

            return (
              <button
                key={time}
                onClick={() => handleSlotSelect(time)}
                className={`py-3 rounded-xl text-sm font-medium transition-all duration-200
                  ${
                    isStart || isEnd
                      ? "bg-green-600 scale-105"
                      : isInRange(time)
                      ? "bg-green-400/30"
                      : "bg-white/10 hover:bg-white/20"
                  }`}
              >
                {to12Hour(time)}
              </button>
            );
          })}
        </div>

        {/* ---------- Confirmation ---------- */}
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

            <button className="mt-6 w-full bg-green-600 hover:bg-green-700 py-3 rounded-xl transition">
              Confirm Booking
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Slots;

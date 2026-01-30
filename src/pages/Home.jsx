import React, { useEffect, useState } from "react";

function Home() {
  const [turfs, setTurfs] = useState([]);

  useEffect(() => {
    fetch("https://turf-python-project.onrender.com/api/turfs/")
      .then((res) => res.json())
      .then((data) => {
        const activeTurfs = data.filter(
          (turf) => turf.status === "active"
        );
        setTurfs(activeTurfs);
      })
      .catch((err) => console.error("API Error:", err));
  }, []);

  // FORMAT TIME SAFELY
  const formatTime = (time) => {
    if (!time) return "N/A";

    const parts = time.split(":");
    if (parts.length < 2) return "N/A";

    const hour = Number(parts[0]);
    const minute = parts[1];
    const suffix = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;

    return `${formattedHour}:${minute} ${suffix}`;
  };

  return (
    <div className="px-6 md:px-10 pt-28">

      {/* HERO SECTION */}
      <section
        className="relative h-[520px] rounded-3xl overflow-hidden bg-center bg-cover"
        style={{
          backgroundImage:
            "url('https://wallpaperaccess.com/full/3468697.jpg')",
        }}
      >
        <div className="absolute inset-0 bg-black/60 flex flex-col justify-center px-10 md:px-16 text-white">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Book Your Turf <br /> Play Your Game
          </h1>
          <p className="max-w-xl mb-6 opacity-90">
            Book premium turfs near you instantly.
          </p>
          <button className="bg-green-500 hover:bg-green-600 px-7 py-3 rounded-full w-fit font-semibold text-black">
            Book Now
          </button>
        </div>
      </section>

      {/* POPULAR TURFS */}
      <section className="mt-20">
        <h2 className="text-2xl font-semibold mb-8">
          Popular Turfs Near You
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

          {turfs.map((turf) => (
            <div
              key={turf.id}
              className="group relative h-[420px] rounded-3xl overflow-hidden shadow-xl"
            >

              {/* IMAGE */}
              <img
                src={turf.image || "https://via.placeholder.com/400"}
                alt={turf.name || "Turf"}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />

              {/* OVERLAY */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

              {/* TOP BADGES */}
              <div className="absolute top-4 left-4 flex gap-2">

                <span className="bg-green-500 text-black text-xs px-3 py-1 rounded-full font-semibold">
                  {(turf.sport_type || "SPORT").toUpperCase()}
                </span>

                <span className="bg-black/60 text-white text-xs px-3 py-1 rounded-full">
                  ⭐ {turf.average_rating ?? "New"}
                </span>

              </div>

              {/* CONTENT */}
              <div className="absolute bottom-0 w-full p-6 text-white">

                <h3 className="text-xl font-bold mb-1">
                  {turf.name || "Unnamed Turf"}
                </h3>

                <p className="text-sm opacity-90 mb-2">
                  📍 {turf.location || "Location not available"}
                </p>

                <div className="grid grid-cols-2 gap-2 text-sm opacity-95">
                  <p>
                    ⏰ {formatTime(turf.open_time)} -{" "}
                    {formatTime(turf.close_time)}
                  </p>

                  <p>
                    📦 Boxes: {turf.total_boxes ?? 0}
                  </p>
                </div>

                <div className="flex justify-between items-center mt-4">

                  <span className="text-lg font-bold">
                    ₹{turf.price_per_hour ?? "--"}/hr
                  </span>

                  <button className="bg-green-500 hover:bg-green-600 text-black font-semibold px-5 py-2 rounded-xl transition">
                    View Slots
                  </button>

                </div>

              </div>
            </div>
          ))}

        </div>

        {turfs.length === 0 && (
          <p className="text-center text-gray-500 mt-12">
            No turfs available right now
          </p>
        )}
      </section>

      {/* CTA */}
      <section className="mt-24 mb-24 bg-black text-white rounded-3xl p-12 text-center">
        <h2 className="text-3xl font-bold mb-4">
          Ready to Play?
        </h2>
        <p className="mb-6 opacity-90">
          Book your turf in seconds.
        </p>
        <button className="bg-green-500 px-9 py-3 rounded-full font-semibold text-black hover:bg-green-600">
          Find Turf
        </button>
      </section>

    </div>
  );
}

export default Home;

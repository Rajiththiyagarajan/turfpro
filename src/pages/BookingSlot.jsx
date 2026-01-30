import React, { useState } from "react";
import { MapPin, Loader, Navigation } from "lucide-react";

function BookingSlot() {
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [placeName, setPlaceName] = useState("");

  const turfs = [
    {
      id: 1,
      name: "Green Field Arena",
      area: "Nagercoil",
      lat: 8.1773,
      lng: 77.4344,
      price: "₹800/hr",
      sports: ["football", "cricket"],
      image:
        "https://images.unsplash.com/photo-1521412644187-c49fa049e84d",
    },
    {
      id: 2,
      name: "Elite Pro Turf",
      area: "Parakkai",
      lat: 8.1681,
      lng: 77.4073,
      price: "₹950/hr",
      sports: ["football"],
      image:
        "https://images.unsplash.com/photo-1509027572446-af8401acfdc3",
    },
    {
      id: 3,
      name: "Urban Kick Zone",
      area: "Vadasery",
      lat: 8.1937,
      lng: 77.4256,
      price: "₹750/hr",
      sports: ["cricket"],
      image:
        "https://images.unsplash.com/photo-1606925797300-0b35e9d1794e",
    },
  ];

  // Distance calculation
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) ** 2;

    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
  };

  const detectLocation = () => {
    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocation({ latitude, longitude });

        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
        );
        const data = await res.json();

        setPlaceName(
          data.address.city ||
            data.address.town ||
            data.address.village ||
            "Your Area"
        );

        setLoading(false);
      },
      () => setLoading(false)
    );
  };

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-white px-4 pt-24">
      {/* Header */}
      <div className="max-w-4xl mx-auto text-center mb-14">
        <h1 className="text-4xl md:text-5xl font-semibold">
          Discover Turfs Near You
        </h1>
        <p className="text-gray-400 mt-4 text-lg">
          Premium grounds • Real-time booking
        </p>
      </div>

      {/* Location Button */}
      {!location && (
        <div className="flex justify-center">
          <button
            onClick={detectLocation}
            className="flex items-center gap-3 px-8 py-4 rounded-full
            bg-white/10 backdrop-blur-xl border border-white/20
            hover:bg-white/20 transition"
          >
            {loading ? (
              <Loader className="animate-spin" />
            ) : (
              <MapPin />
            )}
            <span>
              {loading ? "Detecting location..." : "Use my location"}
            </span>
          </button>
        </div>
      )}

      {/* Current Location */}
      {location && (
        <div className="flex justify-center gap-2 mt-6 text-gray-300">
          <Navigation size={18} />
          <span>You are in {placeName}</span>
        </div>
      )}

      {/* Turf Cards */}
      {location && (
        <div className="max-w-6xl mx-auto mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {turfs.map((turf) => (
            <div
              key={turf.id}
              className="rounded-3xl overflow-hidden
              bg-white/10 backdrop-blur-xl border border-white/15
              hover:scale-[1.03] transition-all"
            >
              {/* Image */}
              <div className="h-44 relative">
                <img
                  src={turf.image}
                  alt={turf.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40" />
              </div>

              {/* Content */}
              <div className="p-6">
                <h2 className="text-xl font-semibold">
                  {turf.name}
                </h2>
                <p className="text-gray-400 text-sm">
                  {turf.area}
                </p>

                {/* Sports */}
                <div className="flex gap-3 mt-4 text-lg">
                  {turf.sports.includes("football") && <span>⚽</span>}
                  {turf.sports.includes("cricket") && <span>🏏</span>}
                </div>

                <div className="flex justify-between items-center mt-6">
                  <span className="text-sm text-gray-300">
                    📍{" "}
                    {getDistance(
                      location.latitude,
                      location.longitude,
                      turf.lat,
                      turf.lng
                    )}{" "}
                    km away
                  </span>
                  <span className="text-lg font-semibold">
                    {turf.price}
                  </span>
                </div>

                <button
                  className="mt-8 w-full py-3 rounded-xl
                  bg-white text-black font-medium
                  hover:bg-gray-200 transition"
                >
                  Book Slot
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BookingSlot;

import React, { useEffect, useRef, useState } from "react";
import { useGetTurfsQuery } from "../services/turfApi";


export default function TurfsList() {
  const { data: turfs = [], isLoading } = useGetTurfsQuery();

  const [userLocation, setUserLocation] = useState(null);
  const [cityName, setCityName] = useState("");
  const [selectedSport, setSelectedSport] = useState("all");
  const [searchCity, setSearchCity] = useState("");
  const [isSportOpen, setIsSportOpen] = useState(false);
  const sportDropdownRef = useRef(null);

  const sportOptions = [
    { value: "all", label: "All Sports" },
    { value: "cricket", label: "Cricket" },
    { value: "football", label: "Football" },
    { value: "pickleball", label: "Pickleball" },
    { value: "badminton", label: "Badminton" },
  ];

  /* ================= DISTANCE CALC ================= */
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371; // km

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) ** 2;

    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
  };

  /* ================= CURRENT LOCATION ================= */
  const useCurrentLocation = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported");
    navigator.geolocation.getCurrentPosition((pos) => {
      const location = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      };
      setUserLocation(location);
      localStorage.setItem("userLocation", JSON.stringify(location));
      setCityName("your location");
      setSearchCity("");
    });
  };

  /* ================= LOAD SAVED LOCATION ================= */
  useEffect(() => {
    const saved = localStorage.getItem("userLocation");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.lat && parsed?.lng) {
          setUserLocation(parsed);
          setCityName("your location");
          return;
        }
      } catch {
        // ignore invalid storage
      }
    }
    useCurrentLocation();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sportDropdownRef.current && !sportDropdownRef.current.contains(event.target)) {
        setIsSportOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ================= FILTER ================= */
  const filteredTurfs = turfs.filter((turf) => {
    const matchesSport = selectedSport === "all" || turf.sports?.includes(selectedSport);
    const matchesCity =
      searchCity === "" || turf.address.city.toLowerCase().includes(searchCity.toLowerCase());
    return matchesSport && matchesCity;
  });

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* ================= NAVBAR PLACEHOLDER ================= */}
      <header className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-col gap-4 py-4 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="text-2xl font-bold text-gray-800 text-center lg:text-left">
            Turfs Finder
          </h1>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              onClick={useCurrentLocation}
              className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition w-full sm:w-auto"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 11c.28 0 .53-.11.71-.29a1 1 0 0 0 0-1.42l-1-1a1 1 0 0 0-1.42 0l-1 1a1 1 0 0 0 0 1.42c.18.18.43.29.71.29h2z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 21c4.97 0 9-4.03 9-9s-4.03-9-9-9-9 4.03-9 9 4.03 9 9 9z"
                />
              </svg>
              Use Current Location
            </button>

            <div className="flex gap-2 w-full sm:w-auto">
              <input
                type="text"
                placeholder="Enter city"
                className="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 w-full sm:w-56"
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
              />
              
                
            </div>

            <div className="relative w-full sm:w-48" ref={sportDropdownRef}>
              <button
                type="button"
                onClick={() => setIsSportOpen((v) => !v)}
                className="w-full px-4 py-2 pr-10 rounded-lg border border-gray-300 bg-white text-gray-800 shadow-sm text-left focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                {sportOptions.find((o) => o.value === selectedSport)?.label || "All Sports"}
                <svg
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {isSportOpen && (
                <ul className="absolute z-50 mt-2 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
                  {sportOptions.map((option) => (
                    <li key={option.value}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSport(option.value);
                          setIsSportOpen(false);
                        }}
                        className={`block w-full px-4 py-2 text-left text-sm transition ${
                          selectedSport === option.value
                            ? "bg-green-50 text-green-700 font-semibold"
                            : "text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {option.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ================= HEADER TITLE ================= */}
      <div className="max-w-7xl mx-auto text-center py-6">
        
      </div>

      {/* ================= TURF GRID ================= */}
      <div className="max-w-7xl mx-auto px-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <p className="text-center text-lg col-span-full">Loading turfs...</p>
        ) : filteredTurfs.length === 0 ? (
          <p className="text-center text-lg col-span-full">No turfs found.</p>
        ) : (
          filteredTurfs.map((turf) => {
            const distance =
              userLocation &&
              calculateDistance(
                userLocation.lat,
                userLocation.lng,
                turf.address.latitude,
                turf.address.longitude
              );

            const isBookable =
              turf.status === "active" &&
              turf.open_time &&
              turf.close_time;

            return (
              <div
                key={turf.id}
                className="bg-white shadow-md rounded-2xl overflow-hidden border border-gray-200 hover:shadow-xl transition relative"
              >
                {/* IMAGE + BOOKABLE TAG */}
                <div className="relative">
                  <img
                    src={turf.image}
                    alt={turf.name}
                    className="h-48 w-full object-cover"
                  />
                  {isBookable && (
                    <span className="absolute top-3 left-3 bg-green-600 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg flex items-center gap-1">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      Bookable
                    </span>
                  )}
   <div className="absolute top-0 right-3 flex flex-wrap gap-2 mt-2">
  {turf.sports?.map((sport) => {
    let icon;
    switch (sport.toLowerCase()) {
      case "cricket":
        icon = (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M21 3l-2 2-4.5 4.5 2 2L21 3zM3 21l4.5-4.5L3 12v9h9l-3.5 3.5z" />
          </svg>
        );
        break;
      case "football":
        icon = (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 18h-2v-2h2v2zm0-4h-2V6h2v10z" />
          </svg>
        );
        break;
      case "badminton":
        icon = (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M21 2l-2 2-7 7-2-2 7-7 2-2zm-9 9l-7 7-3 1 1-3 7-7 2 2z" />
          </svg>
        );
        break;
      case "pickleball":
        icon = (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <circle cx="12" cy="12" r="10" />
          </svg>
        );
        break;
      default:
        icon = (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 2l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z" />
          </svg>
        );
    }

    return (
      <span
        key={sport}
        className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-800"
        title={sport}
      >
        {icon}
      </span>
    );
  })}
</div>

      

 
                </div>

                <div className="p-5 space-y-2">
                  <h2 className="text-xl font-semibold">{turf.name}</h2>
                  <p className="text-sm text-gray-500">
                    {turf.address.street_address}, {turf.address.city},{" "}
                    {turf.address.state}
                  </p>

                  <div className="flex justify-between items-center text-sm mt-2">
                    <span>🏟 {turf.total_boxes} Grounds</span>
                    <span className="text-yellow-500 font-medium">
                      ⭐ {turf.average_rating || "0.0"}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm mt-1">
                    <span>
                      ⏰ {turf.open_time} - {turf.close_time}
                    </span>
                    <span
                      className={`font-semibold ${
                        turf.status === "active"
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
                      {turf.status}
                    </span>
                  </div>

                  {distance && (
                    <p className="text-blue-600 font-semibold">
                      📍{distance} Km 
                    </p>
                  )}

                  {/* SPORTS */}
                  

                  {/* BOOK NOW BUTTON */}
                  {isBookable && (
                    <button className="mt-3 w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      Book Now
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

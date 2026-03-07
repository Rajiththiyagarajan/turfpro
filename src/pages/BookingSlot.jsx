import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  useGetTurfsQuery,
  useDeleteTurfMutation,
  useReplaceTurfMutation,
  // useUpdateBookingStatusMutation
} from "../services/turfApi";
import { canAccessOwnerFeatures, isApprovedOwner } from "../utils/accessControl";
import cricketIcon from "../assets/cricket.png";
import footballIcon from "../assets/foodball.png";
import basketballIcon from "../assets/basketball.png";
import badmintonIcon from "../assets/badminton.png";
import tennisIcon from "../assets/tennis.png";
import TurfReviewModal from "../components/TurfReviewModal";
import { computeReviewSummary, fetchTurfReviews } from "../services/reviewApi";

export default function TurfsList() {
  const authUser = useSelector((state) => state.auth.user);
  const canManageTurfs = canAccessOwnerFeatures(authUser);
  const currentUserId = String(
    authUser?.id ?? authUser?.user_id ?? authUser?.pk ?? "",
  );
  const {
    data: turfs = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useGetTurfsQuery();
  const [deleteTurf, { isLoading: isDeleting }] = useDeleteTurfMutation();
  const [replaceTurf, { isLoading: isUpdating }] = useReplaceTurfMutation();
  // const [updateBookingStatus, { isLoading: isUpdating }] =
  //   useUpdateBookingStatusMutation();
  // const [bookingIdInput, setBookingIdInput] = useState("");
  // const [bookingStatus, setBookingStatus] = useState("approved");
  // const [updateMessage, setUpdateMessage] = useState("");

  const [userLocation, setUserLocation] = useState(() => {
    // Initialize from localStorage if available (lazy initial state)
    const saved = localStorage.getItem("userLocation");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.lat && parsed?.lng) {
          return parsed;
        }
      } catch {
        // ignore invalid storage
      }
    }
    return null;
  });
  const [selectedSport, setSelectedSport] = useState("all");
  const [searchCity, setSearchCity] = useState("");
  const [isSportOpen, setIsSportOpen] = useState(false);
  const [activeReviewTurf, setActiveReviewTurf] = useState(null);
  const [reviewSummaryByTurf, setReviewSummaryByTurf] = useState({});
  const [deleteError, setDeleteError] = useState("");
  const [editTurfId, setEditTurfId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    location: "",
    open_time: "",
    close_time: "",
    status: "active",
  });
  const sportDropdownRef = useRef(null);

  const sportOptions = [
    { value: "all", label: "All Sports" },
    { value: "cricket", label: "Cricket" },
    { value: "football", label: "Football" },
    { value: "cricket_football", label: "Cricket & Football" },
    { value: "pickleball", label: "Pickleball" },
    { value: "badminton", label: "Badminton" },
    { value: "tennis", label: "Tennis" },
  ];
  const sportIconByName = {
    cricket: cricketIcon,
    football: footballIcon,
    soccer: footballIcon,
    basketball: basketballIcon,
    badminton: badmintonIcon,
    tennis: tennisIcon,
    pickleball: tennisIcon,
  };
  const getSportIcon = (sport) => {
    const key = String(sport || "")
      .toLowerCase()
      .trim();
    return sportIconByName[key] || null;
  };

  const pickId = (value) => {
    if (value == null) return null;
    if (typeof value === "number" || typeof value === "string") {
      return String(value);
    }
    if (typeof value === "object") {
      return String(value.id ?? value.user_id ?? value.owner_id ?? "");
    }
    return null;
  };

  const canManageThisTurf = (turf) => {
    if (authUser?.role === "admin") return true;
    if (!isApprovedOwner(authUser) || !currentUserId) return false;
    const ownerCandidates = [
      pickId(turf?.owner),
      pickId(turf?.created_by),
      pickId(turf?.user),
      pickId(turf?.added_by),
      pickId(turf?.owner_id),
      pickId(turf?.created_by_id),
      pickId(turf?.user_id),
      pickId(turf?.added_by_id),
    ].filter(Boolean);
    return ownerCandidates.includes(currentUserId);
  };

  /* ================= DISTANCE CALC ================= */
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371; // km

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
  };

  /* ================= CURRENT LOCATION ================= */
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported");
    navigator.geolocation.getCurrentPosition((pos) => {
      const location = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      };
      setUserLocation(location);
      localStorage.setItem("userLocation", JSON.stringify(location));
      setSearchCity("");
    });
  };

  /* ================= LOAD SAVED LOCATION ================= */
  useEffect(() => {
    // If no location was loaded from localStorage, try to get current location
    if (!userLocation) {
      handleUseCurrentLocation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        sportDropdownRef.current &&
        !sportDropdownRef.current.contains(event.target)
      ) {
        setIsSportOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const loadReviewSummaries = async () => {
      if (!Array.isArray(turfs) || turfs.length === 0) {
        if (!isCancelled) {
          setReviewSummaryByTurf({});
        }
        return;
      }

      const entries = await Promise.all(
        turfs.map(async (turf) => {
          try {
            const reviews = await fetchTurfReviews(turf.id);
            return [turf.id, computeReviewSummary(reviews)];
          } catch {
            return [
              turf.id,
              {
                average: Number(turf.average_rating) || 0,
                count: Number(turf.review_count) || 0,
              },
            ];
          }
        }),
      );

      if (!isCancelled) {
        setReviewSummaryByTurf((prev) => ({
          ...prev,
          ...Object.fromEntries(entries),
        }));
      }
    };

    loadReviewSummaries();
    return () => {
      isCancelled = true;
    };
  }, [turfs]);

  const handleReviewSummaryChange = useCallback((turfId, summary) => {
    if (!turfId) return;
    setReviewSummaryByTurf((prev) => ({
      ...prev,
      [turfId]: summary,
    }));
  }, []);

  /* ================= FILTER ================= */
  const filteredTurfs = turfs.filter((turf) => {
    const turfSports = Array.isArray(turf.sports)
      ? turf.sports
      : typeof turf.sport_type === "string" && turf.sport_type.trim()
        ? [turf.sport_type]
        : [];
    const normalizedSports = turfSports
      .map((sport) => String(sport).toLowerCase())
      .filter(Boolean);
    const matchesSport =
      selectedSport === "all" ||
      (selectedSport === "cricket_football"
        ? normalizedSports.includes("cricket") ||
          normalizedSports.includes("football") ||
          normalizedSports.includes("cricket_football")
        : normalizedSports.includes(selectedSport));

    const city =
      turf.address?.city ||
      (typeof turf.location === "string" ? turf.location : "");
    const matchesCity =
      searchCity === "" ||
      String(city).toLowerCase().includes(searchCity.toLowerCase());
    return matchesSport && matchesCity;
  });

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans pb-5">
      {/* ================= NAVBAR PLACEHOLDER ================= */}
      <header className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-col gap-4 py-4 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          {/* <h1 className="text-2xl font-bold text-gray-800 text-center lg:text-left">
            Turfs Finder
          </h1> */}

          <Link
            to="/"
            className="text-2xl font-bold text-gray-800 text-center lg:text-left"
          >
            Turfs Finder
          </Link>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              onClick={handleUseCurrentLocation}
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
                {sportOptions.find((o) => o.value === selectedSport)?.label ||
                  "All Sports"}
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
            {canManageTurfs && (
              <Link
                to="/add-turf"
                className="w-full sm:w-auto rounded-lg bg-slate-900 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-slate-800"
              >
                Add Turf
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* ================= HEADER TITLE ================= */}
      {/* <div className="max-w-7xl mx-auto text-center py-6 px-4">
        {canUpdateBookings && (
          <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 text-left">
            <h3 className="text-lg font-semibold mb-3">Update Booking Status</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="number"
                placeholder="Booking ID"
                value={bookingIdInput}
                onChange={(e) => setBookingIdInput(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <select
                value={bookingStatus}
                onChange={(e) => setBookingStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="approved">approved</option>
                <option value="pending">pending</option>
                <option value="rejected">rejected</option>
              </select>
              <button
                type="button"
                disabled={isUpdating || !bookingIdInput}
                onClick={async () => {
                  setUpdateMessage("");
                  try {
                    await updateBookingStatus({
                      bookingId: Number(bookingIdInput),
                      status: bookingStatus,
                    }).unwrap();
                    setUpdateMessage("Booking status updated.");
                  } catch (err) {
                    const msg =
                      err?.data?.detail ||
                      err?.data?.message ||
                      "Failed to update booking.";
                    setUpdateMessage(msg);
                  }
                }}
                className="bg-green-600 text-white rounded-lg px-4 py-2 hover:bg-green-700 transition disabled:opacity-60"
              >
                {isUpdating ? "Updating..." : "Update"}
              </button>
            </div>
            {updateMessage && (
              <p className="text-sm mt-3 text-gray-700">{updateMessage}</p>
            )}
          </div>
        )}
      </div> */}

      {/* ================= TURF GRID ================= */}
      <div className="max-w-7xl mx-auto px-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-5">
        {isLoading ? (
          <p className="text-center text-lg col-span-full">Loading turfs...</p>
        ) : isError ? (
          <div className="text-center text-lg col-span-full space-y-3">
            <p className="text-red-600">
              Could not load turfs from the server.
            </p>
            <p className="text-sm text-gray-500">
              {error?.status ? `Status: ${error.status}.` : ""}
              {error?.data?.detail ? ` ${error.data.detail}` : ""}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
            >
              Retry
            </button>
          </div>
        ) : filteredTurfs.length === 0 ? (
          <p className="text-center text-lg col-span-full">No turfs found.</p>
        ) : (
          filteredTurfs.map((turf) => {
            const canManageSelectedTurf = canManageThisTurf(turf);
            const hasCoords =
              typeof turf.address?.latitude === "number" &&
              typeof turf.address?.longitude === "number";
            const distance =
              userLocation && hasCoords
                ? calculateDistance(
                    userLocation.lat,
                    userLocation.lng,
                    turf.address.latitude,
                    turf.address.longitude,
                  )
                : null;

            const isBookable =
              turf.status === "active" && turf.open_time && turf.close_time;
            const turfSports = Array.isArray(turf.sports)
              ? turf.sports
              : typeof turf.sport_type === "string" && turf.sport_type.trim()
                ? [turf.sport_type]
                : [];
            const primarySport = turfSports[0] || "";
            const sportParam = primarySport
              ? `&sport=${encodeURIComponent(primarySport)}`
              : "";
            const reviewSummary = reviewSummaryByTurf[turf.id];
            const averageRating =
              reviewSummary && reviewSummary.count > 0
                ? reviewSummary.average
                : Number(turf.average_rating) || 0;
            const reviewCount =
              reviewSummary && reviewSummary.count > 0
                ? reviewSummary.count
                : Number(turf.review_count) || 0;
            const formattedAverageRating = Number.isInteger(averageRating)
              ? String(averageRating)
              : averageRating.toFixed(1);
            const reviewLabel = averageRating
              ? `${formattedAverageRating}/5`
              : "New";

            return (
              <div
                key={turf.id}
                className="bg-white shadow-md rounded-2xl overflow-hidden border border-gray-200 hover:shadow-xl transition relative"
              >
                {/* IMAGE + BOOKABLE TAG */}
                <div className="relative">
                  <img
                    src={turf.image || "https://via.placeholder.com/400"}
                    alt={turf.name || "Turf"}
                    className="h-48 w-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    {isBookable && (
                      <span className="bg-green-600 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg flex items-center gap-1">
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
                    <span className="rounded-full bg-black/65 px-3 py-1 text-sm font-semibold text-yellow-300 shadow">
                      ⭐ {reviewLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setActiveReviewTurf(turf);
                    }}
                    className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow hover:bg-white hover:cursor-pointer"
                  >
                    Review
                    <span className="ml-1 text-[11px] text-slate-600">
                      ({reviewCount})
                    </span>
                  </button>
                  <div className="absolute top-14 right-3 flex flex-wrap gap-2">
                    {turfSports.map((sport) => {
                      const iconSrc = getSportIcon(sport);
                      return (
                        <span
                          key={sport}
                          className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-800"
                          title={sport}
                        >
                          {iconSrc ? (
                            <img
                              src={iconSrc}
                              alt={sport}
                              className="w-5 h-5 object-contain"
                            />
                          ) : (
                            <span className="text-xs font-semibold">
                              {String(sport).slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <h2 className="text-xl font-semibold">{turf.name}</h2>
                  <p className="text-sm text-gray-500">
                    📍
                    {turf.address?.street_address ||
                      turf.location ||
                      "Address not available"}
                    , {turf.address?.city || "City N/A"},{" "}
                    {turf.address?.state || "State N/A"}
                  </p>
                  {/* <p className="text-sm text-gray-600">
                    📍 {turf.location || turf.address?.city || "Location not available"}
                  </p> */}

                  <div className="flex justify-between items-center text-sm mt-2">
                    <span>🏟 {turf.total_boxes} Grounds</span>
                    <span className="text-yellow-500 font-medium">
                      ⭐ {reviewLabel}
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
                    <Link
                      to={`/slot?turf=${turf.id}${sportParam}`}
                      className="mt-3 w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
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
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      Book Now
                    </Link>
                  )}

                  {canManageTurfs && canManageSelectedTurf && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!canManageSelectedTurf) {
                            setDeleteError("You can edit only your own turfs.");
                            return;
                          }
                          setEditTurfId(turf.id);
                          setEditForm({
                            name: turf.name || "",
                            location: turf.location || "",
                            open_time: turf.open_time || "",
                            close_time: turf.close_time || "",
                            status: turf.status || "active",
                          });
                        }}
                        className="rounded-lg border border-slate-200 bg-slate-50 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Edit Turf
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={async () => {
                          setDeleteError("");
                          if (!canManageSelectedTurf) {
                            setDeleteError(
                              "You can delete only your own turfs.",
                            );
                            return;
                          }
                          const ok = window.confirm(
                            `Delete turf "${turf.name || "this turf"}"?`,
                          );
                          if (!ok) return;
                          try {
                            await deleteTurf(turf.id).unwrap();
                            refetch();
                          } catch (err) {
                            const msg =
                              err?.data?.detail ||
                              err?.data?.message ||
                              "Failed to delete turf.";
                            setDeleteError(msg);
                          }
                        }}
                        className="rounded-lg border border-red-200 bg-red-50 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 transition disabled:opacity-60"
                      >
                        {isDeleting ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  )}

                  {deleteError && (
                    <p className="text-sm text-red-600">{deleteError}</p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <TurfReviewModal
        turf={activeReviewTurf}
        isOpen={Boolean(activeReviewTurf)}
        onClose={() => setActiveReviewTurf(null)}
        onSummaryChange={handleReviewSummaryChange}
      />

      {canManageTurfs && editTurfId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setEditTurfId(null)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-xl font-semibold text-gray-900">Edit Turf</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-gray-700">
                  Name
                </label>
                <input
                  type="text"
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-gray-700">
                  Location
                </label>
                <input
                  type="text"
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2"
                  value={editForm.location}
                  onChange={(e) =>
                    setEditForm({ ...editForm, location: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Open Time
                </label>
                <input
                  type="time"
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2"
                  value={editForm.open_time}
                  onChange={(e) =>
                    setEditForm({ ...editForm, open_time: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Close Time
                </label>
                <input
                  type="time"
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2"
                  value={editForm.close_time}
                  onChange={(e) =>
                    setEditForm({ ...editForm, close_time: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-gray-700">
                  Status
                </label>
                <select
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2"
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm({ ...editForm, status: e.target.value })
                  }
                >
                  <option value="active">active</option>
                  <option value="inactive">inactive</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditTurfId(null)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isUpdating}
                onClick={async () => {
                  setDeleteError("");
                  try {
                    const activeTurf = turfs.find(
                      (t) => String(t.id) === String(editTurfId),
                    );
                    if (!activeTurf || !canManageThisTurf(activeTurf)) {
                      setDeleteError("You can update only your own turfs.");
                      return;
                    }
                    await replaceTurf({
                      turfId: editTurfId,
                      name: editForm.name,
                      location: editForm.location,
                      open_time: editForm.open_time,
                      close_time: editForm.close_time,
                      status: editForm.status,
                    }).unwrap();
                    setEditTurfId(null);
                    refetch();
                  } catch (err) {
                    const msg =
                      err?.data?.detail ||
                      err?.data?.message ||
                      "Failed to update turf.";
                    setDeleteError(msg);
                  }
                }}
                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
              >
                {isUpdating ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

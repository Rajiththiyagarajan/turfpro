// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { Link } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import { openAuthModal } from "../features/auth/authSlice";
// import { canAccessOwnerFeatures, isApprovedOwner } from "../utils/accessControl";
// import TurfReviewModal from "../components/TurfReviewModal";
// import { computeReviewSummary, fetchTurfReviews } from "../services/reviewApi";

// function Home() {
//   const dispatch = useDispatch();
//   const user = useSelector((state) => state.auth.user);
//   const [turfs, setTurfs] = useState([]);
//   const [viewMode, setViewMode] = useState("all");
//   const [userLocation, setUserLocation] = useState(null);
//   const [activeReviewTurf, setActiveReviewTurf] = useState(null);
//   const [reviewSummaryByTurf, setReviewSummaryByTurf] = useState({});
//   const isAdminLoggedIn = user?.role === "admin";
//   const isOwnerLoggedIn = isApprovedOwner(user);
//   const canManageTurfs = canAccessOwnerFeatures(user);
//   const currentUserId = String(user?.id ?? user?.user_id ?? "");
//   const [loading, setLoading] = useState(true);

//   // useEffect(() => {
//   //   fetch("https://turf-python-project.onrender.com/api/turfs/")
//   //     .then((res) => res.json())
//   //     .then((data) => {
//   //       const list = Array.isArray(data)
//   //         ? data
//   //         : Array.isArray(data?.turfs)
//   //           ? data.turfs
//   //           : Array.isArray(data?.results)
//   //             ? data.results
//   //             : [];
//   //       const activeTurfs = list.filter((turf) => turf.status === "active");
//   //       setTurfs(activeTurfs);
//   //     })
//   //     .catch((err) => console.error("API Error:", err));
//   // }, []);

//   useEffect(() => {
//     setLoading(true);

//     fetch("https://turf-python-project.onrender.com/api/turfs/")
//       .then((res) => res.json())
//       .then((data) => {
//         const list = Array.isArray(data)
//           ? data
//           : Array.isArray(data?.turfs)
//             ? data.turfs
//             : Array.isArray(data?.results)
//               ? data.results
//               : [];

//         const activeTurfs = list.filter((turf) => turf.status === "active");
//         setTurfs(activeTurfs);
//       })
//       .catch((err) => console.error("API Error:", err))
//       .finally(() => setLoading(false));
//   }, []);

//   useEffect(() => {
//     setViewMode(isOwnerLoggedIn ? "owner" : "all");
//   }, [isOwnerLoggedIn]);

//   useEffect(() => {
//     let isCancelled = false;

//     const loadReviewSummaries = async () => {
//       if (!Array.isArray(turfs) || turfs.length === 0) {
//         if (!isCancelled) setReviewSummaryByTurf({});
//         return;
//       }

//       const entries = await Promise.all(
//         turfs.map(async (turf) => {
//           try {
//             const reviews = await fetchTurfReviews(turf.id);
//             return [turf.id, computeReviewSummary(reviews)];
//           } catch {
//             return [
//               turf.id,
//               {
//                 average: Number(turf.average_rating) || 0,
//                 count: Number(turf.review_count) || 0,
//               },
//             ];
//           }
//         }),
//       );

//       if (!isCancelled) {
//         setReviewSummaryByTurf((prev) => ({
//           ...prev,
//           ...Object.fromEntries(entries),
//         }));
//       }
//     };

//     loadReviewSummaries();
//     return () => {
//       isCancelled = true;
//     };
//   }, [turfs]);

//   const requestCurrentLocation = () => {
//     if (!navigator.geolocation) return;
//     navigator.geolocation.getCurrentPosition(
//       (pos) => {
//         setUserLocation({
//           lat: pos.coords.latitude,
//           lng: pos.coords.longitude,
//         });
//       },
//       () => {},
//       { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
//     );
//   };

//   useEffect(() => {
//     requestCurrentLocation();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const formatTime = (time) => {
//     if (!time) return "N/A";
//     const parts = time.split(":");
//     if (parts.length < 2) return "N/A";
//     const hour = Number(parts[0]);
//     const minute = parts[1];
//     const suffix = hour >= 12 ? "p.m." : "a.m.";
//     const formattedHour = hour % 12 || 12;
//     if (minute === "00") return `${formattedHour} ${suffix}`;
//     return `${formattedHour}:${minute} ${suffix}`;
//   };

//   const normalizeSports = (sports, fallback) => {
//     const list =
//       Array.isArray(sports) && sports.length > 0
//         ? sports
//         : typeof fallback === "string" && fallback.trim()
//           ? [fallback]
//           : [];
//     return list
//       .map((item) => String(item).replace(/_/g, " ").trim())
//       .filter(Boolean);
//   };

//   const pickId = (value) => {
//     if (value == null) return null;
//     if (typeof value === "number" || typeof value === "string") {
//       const raw = String(value).trim();
//       if (!raw) return null;
//       const fromUrlTail = raw.match(/\/(\d+)\/?$/);
//       return fromUrlTail ? fromUrlTail[1] : raw;
//     }
//     if (typeof value === "object") {
//       return pickId(
//         value.id ??
//           value.user_id ??
//           value.owner_id ??
//           value.created_by_id ??
//           value.added_by_id ??
//           value.pk ??
//           value.url ??
//           null,
//       );
//     }
//     return null;
//   };

//   const getOwnerIdCandidates = (turf) =>
//     [
//       pickId(turf?.owner),
//       pickId(turf?.created_by),
//       pickId(turf?.user),
//       pickId(turf?.added_by),
//       pickId(turf?.owner_id),
//       pickId(turf?.created_by_id),
//       pickId(turf?.user_id),
//       pickId(turf?.added_by_id),
//     ].filter(Boolean);

//   const getCoordinates = (turf) => {
//     const candidates = [
//       [turf?.address?.latitude, turf?.address?.longitude],
//       [turf?.address?.lat, turf?.address?.lng],
//       [turf?.latitude, turf?.longitude],
//       [turf?.lat, turf?.lng],
//       [turf?.geo?.lat, turf?.geo?.lng],
//     ];
//     for (const [latRaw, lngRaw] of candidates) {
//       const lat = Number(latRaw);
//       const lng = Number(lngRaw);
//       if (Number.isFinite(lat) && Number.isFinite(lng)) {
//         return { lat, lng };
//       }
//     }
//     return null;
//   };

//   const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
//     const toRad = (v) => (v * Math.PI) / 180;
//     const R = 6371;
//     const dLat = toRad(lat2 - lat1);
//     const dLon = toRad(lon2 - lon1);
//     const a =
//       Math.sin(dLat / 2) ** 2 +
//       Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
//     return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//   };

//   const turfsWithMeta = useMemo(() => {
//     return turfs.map((turf) => {
//       const ownerIds = getOwnerIdCandidates(turf);
//       const isOwnerTurf =
//         Boolean(isOwnerLoggedIn && currentUserId) &&
//         ownerIds.includes(String(currentUserId));
//       const coordinates = getCoordinates(turf);
//       const distanceKm =
//         userLocation && coordinates
//           ? calculateDistanceKm(
//               userLocation.lat,
//               userLocation.lng,
//               coordinates.lat,
//               coordinates.lng,
//             )
//           : null;
//       return {
//         ...turf,
//         _isOwnerTurf: isOwnerTurf,
//         _distanceKm: Number.isFinite(distanceKm) ? distanceKm : null,
//       };
//     });
//   }, [turfs, isOwnerLoggedIn, currentUserId, userLocation]);

//   const sortTurfs = (list) =>
//     [...list].sort((a, b) => {
//       if (isOwnerLoggedIn && a._isOwnerTurf !== b._isOwnerTurf) {
//         return a._isOwnerTurf ? -1 : 1;
//       }
//       if (a._distanceKm != null || b._distanceKm != null) {
//         if (a._distanceKm == null) return 1;
//         if (b._distanceKm == null) return -1;
//         if (a._distanceKm !== b._distanceKm)
//           return a._distanceKm - b._distanceKm;
//       }
//       return String(a?.name || "").localeCompare(String(b?.name || ""));
//     });

//   const visibleTurfs = useMemo(() => {
//     if (viewMode === "owner") {
//       return sortTurfs(turfsWithMeta.filter((turf) => turf._isOwnerTurf));
//     }
//     return sortTurfs(turfsWithMeta);
//   }, [turfsWithMeta, viewMode]);

//   const handleReviewSummaryChange = useCallback((turfId, summary) => {
//     if (!turfId || !summary) return;
//     setReviewSummaryByTurf((prev) => ({
//       ...prev,
//       [turfId]: summary,
//     }));
//   }, []);

//   return (
//     <div className="px-4 sm:px-6 md:px-10 pt-24 sm:pt-28">
//       {/* HERO */}
//       <section
//         className="relative min-h-[60vh] md:min-h-[75vh] rounded-3xl overflow-hidden bg-center bg-cover"
//         style={{
//           backgroundImage:
//             "url('https://wallpaperaccess.com/full/3468697.jpg')",
//         }}
//       >
//         <div className="absolute inset-0 bg-black/60 flex flex-col justify-center px-6 sm:px-10 md:px-16 text-white">
//           <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 leading-tight">
//             {isAdminLoggedIn ? (
//               <>
//                 Welcome Admin <br /> Manage Your Platform
//               </>
//             ) : isOwnerLoggedIn ? (
//               <>
//                 Welcome Owner <br /> Manage Your Turfs
//               </>
//             ) : (
//               <>
//                 Welcome to Turf Booking <br /> Explore Public Turfs
//               </>
//             )}
//           </h1>
//           <p className="max-w-xl mb-6 opacity-90 text-sm sm:text-base">
//             {isAdminLoggedIn
//               ? "Review users, owners, turfs, and bookings from your dashboard."
//               : isOwnerLoggedIn
//                 ? "Track your turfs, bookings, and update your turf details quickly."
//                 : "Register to manage turfs as owner."}
//           </p>
//           {isAdminLoggedIn ? (
//             <Link
//               to="/admin/dashboard"
//               className="bg-green-500 hover:bg-green-600 px-7 py-3 rounded-full w-full sm:w-fit font-semibold text-black"
//             >
//               Admin Dashboard
//             </Link>
//           ) : isOwnerLoggedIn ? (
//             <Link
//               to="/owner/dashboard"
//               className="bg-green-500 hover:bg-green-600 px-7 py-3 rounded-full w-full sm:w-fit font-semibold text-black"
//             >
//               Owner Dashboard
//             </Link>
//           ) : (
//             <button
//               type="button"
//               onClick={() => dispatch(openAuthModal())}
//               className="bg-green-500 hover:bg-green-600 px-7 py-3 rounded-full w-full sm:w-fit font-semibold text-black"
//             >
//               Login / Register
//             </button>
//           )}
//         </div>
//       </section>

//       {/* TURFS */}
//       <section className="mt-14 sm:mt-20">
//         <h2 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8">
//           All popular Turfs
//         </h2>

//         <div className="mb-6 flex flex-wrap items-center gap-2 sm:gap-3">
//           {isOwnerLoggedIn && (
//             <button
//               type="button"
//               onClick={() => setViewMode("owner")}
//               className={`rounded-full px-4 py-2 text-sm font-semibold ${
//                 viewMode === "owner"
//                   ? "bg-black text-white"
//                   : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
//               }`}
//             >
//               My Turfs
//             </button>
//           )}
//           <button
//             type="button"
//             onClick={() => setViewMode("all")}
//             className={`rounded-full px-4 py-2 text-sm font-semibold hover:cursor-pointer ${
//               viewMode === "all"
//                 ? "bg-black text-white"
//                 : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
//             }`}
//           >
//             All Turfs
//           </button>
//         </div>

//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
//           {visibleTurfs.map((turf) => {
//             const sportsList = normalizeSports(turf.sports, turf.sport_type);
//             const reviewSummary = reviewSummaryByTurf[turf.id];
//             const reviewCount =
//               reviewSummary && reviewSummary.count > 0
//                 ? reviewSummary.count
//                 : Number(turf.review_count) || 0;

//             return (
//               <div
//                 key={turf.id}
//                 className="group relative aspect-4/5 w-full rounded-3xl overflow-hidden shadow-xl"
//               >
//                 {/* IMAGE */}
//                 <img
//                   src={turf.image || "https://via.placeholder.com/400"}
//                   alt={turf.name || "Turf"}
//                   loading="lazy"
//                   className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
//                 />

//                 {/* OVERLAY */}
//                 <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent" />
//                 {/* TOP BADGES */}
//                 <div className="absolute top-4 left-4 flex gap-2">
//                   <span className="bg-green-500 text-black text-xs px-3 py-1 rounded-full font-semibold">
//                     {(turf.sport_type || "SPORT").toUpperCase()}
//                   </span>

//                   <span className="bg-black/60 text-white text-xs px-3 py-1 rounded-full">
//                     ⭐ {turf.average_rating ?? "New"}
//                   </span>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={(event) => {
//                     event.preventDefault();
//                     event.stopPropagation();
//                     setActiveReviewTurf(turf);
//                   }}
//                   className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow hover:bg-white hover:cursor-pointer"
//                 >
//                   Review
//                   <span className="ml-1 text-[11px] text-slate-600">
//                     ({reviewCount})
//                   </span>
//                 </button>

//                 {/* CONTENT */}
//                 <div className="absolute bottom-0 w-full p-4 sm:p-6 text-white">
//                   <h3 className="text-lg sm:text-xl font-bold">
//                     {turf.name || "Unnamed Turf"}
//                   </h3>
//                   <p className="mt-1 text-xs sm:text-sm opacity-90">
//                     📍 {turf.location || "Location not available"}
//                   </p>
//                   {turf._distanceKm != null && (
//                     <p className="mt-1 text-[11px] opacity-85">
//                       {turf._distanceKm.toFixed(1)} km away
//                     </p>
//                   )}
//                   <div className="grid grid-cols-2 gap-2 text-sm opacity-95">
//                     <p className="mt-1 text-xs sm:text-sm opacity-90">
//                       ⏰ {formatTime(turf.open_time)} -{" "}
//                       {formatTime(turf.close_time)}
//                     </p>

//                     <p>📦 Boxes: {turf.total_boxes ?? 0}</p>
//                   </div>

//                   <div className="mt-3 text-xs sm:text-sm">
//                     {/* <p className="font-semibold">Grounds & Prices:</p> */}
//                     <p className="font-semibold">Grounds</p>
//                     {sportsList.length === 0 ? (
//                       <p className="opacity-80">N/A</p>
//                     ) : (
//                       <div className="mt-1 flex gap-2">
//                         {sportsList.map((sport) => (
//                           <span
//                             key={`${turf.id}-${sport}`}
//                             className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between"
//                           >
//                             <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#000000]">
//                               {sport}
//                             </span>
//                           </span>
//                         ))}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         {visibleTurfs.length === 0 && (
//           <p className="text-center text-gray-500 mt-12">
//             {viewMode === "owner"
//               ? "No owner turfs found for your account."
//               : "No turfs available right now"}
//           </p>
//         )}
//       </section>

//       <TurfReviewModal
//         turf={activeReviewTurf}
//         isOpen={Boolean(activeReviewTurf)}
//         onClose={() => setActiveReviewTurf(null)}
//         onSummaryChange={handleReviewSummaryChange}
//       />

//       {/* CTA */}
//       <section className="mt-16 sm:mt-24 mb-16 sm:mb-24 bg-black text-white rounded-3xl p-8 sm:p-12 text-center">
//         <h2 className="text-2xl sm:text-3xl font-bold mb-4">
//           Add Your Turf in Seconds
//         </h2>
//         <p className="mb-6 opacity-90 text-sm sm:text-base">
//           {!user
//             ? "Login to your owner account. add and manage your turfs."
//             : "Great to have you here. Build and manage your turf space smoothly from one place."}
//         </p>
//         {canManageTurfs ? (
//           <Link
//             to="/owner/add-turf"
//             className="bg-green-500 px-9 py-3 rounded-full font-semibold text-black hover:bg-green-600 w-full sm:w-fit"
//           >
//             Add Turf
//           </Link>
//         ) : (
//           <button
//             type="button"
//             onClick={() => dispatch(openAuthModal())}
//             className="bg-green-500 px-9 py-3 rounded-full font-semibold text-black hover:bg-green-600 w-full sm:w-fit"
//           >
//             Login / Register
//           </button>
//         )}
//       </section>
//     </div>
//   );
// }

// export default Home;





















// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { Link } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import { openAuthModal } from "../features/auth/authSlice";
// import {
//   canAccessOwnerFeatures,
//   isApprovedOwner,
// } from "../utils/accessControl";
// import TurfReviewModal from "../components/TurfReviewModal";
// import { computeReviewSummary, fetchTurfReviews } from "../services/reviewApi";

// function Home() {
//   const dispatch = useDispatch();
//   const user = useSelector((state) => state.auth.user);
//   const [turfs, setTurfs] = useState([]);
//   const [viewMode, setViewMode] = useState("all"); // "all", "nearby", "owner"
//   const [userLocation, setUserLocation] = useState(null);
//   const [activeReviewTurf, setActiveReviewTurf] = useState(null);
//   const [reviewSummaryByTurf, setReviewSummaryByTurf] = useState({});
//   const isAdminLoggedIn = user?.role === "admin";
//   const isOwnerLoggedIn = isApprovedOwner(user);
//   const canManageTurfs = canAccessOwnerFeatures(user);
//   const currentUserId = String(user?.id ?? user?.user_id ?? "");
//   const [loading, setLoading] = useState(true);
//   const [locationError, setLocationError] = useState(false);

//   // Pagination states
//   const [visibleCount, setVisibleCount] = useState(10);
//   const [isLoadingMore, setIsLoadingMore] = useState(false);

//   useEffect(() => {
//     setLoading(true);

//     fetch("https://turf-python-project.onrender.com/api/turfs/")
//       .then((res) => res.json())
//       .then((data) => {
//         const list = Array.isArray(data)
//           ? data
//           : Array.isArray(data?.turfs)
//             ? data.turfs
//             : Array.isArray(data?.results)
//               ? data.results
//               : [];

//         const activeTurfs = list.filter((turf) => turf.status === "active");
//         setTurfs(activeTurfs);
//       })
//       .catch((err) => console.error("API Error:", err))
//       .finally(() => setLoading(false));
//   }, []);

//   useEffect(() => {
//     setViewMode(isOwnerLoggedIn ? "owner" : "all");
//   }, [isOwnerLoggedIn]);

//   // Reset pagination when view mode changes
//   useEffect(() => {
//     setVisibleCount(10);
//   }, [viewMode]);

//   useEffect(() => {
//     let isCancelled = false;

//     const loadReviewSummaries = async () => {
//       if (!Array.isArray(turfs) || turfs.length === 0) {
//         if (!isCancelled) setReviewSummaryByTurf({});
//         return;
//       }

//       const entries = await Promise.all(
//         turfs.map(async (turf) => {
//           try {
//             const reviews = await fetchTurfReviews(turf.id);
//             return [turf.id, computeReviewSummary(reviews)];
//           } catch {
//             return [
//               turf.id,
//               {
//                 average: Number(turf.average_rating) || 0,
//                 count: Number(turf.review_count) || 0,
//               },
//             ];
//           }
//         }),
//       );

//       if (!isCancelled) {
//         setReviewSummaryByTurf((prev) => ({
//           ...prev,
//           ...Object.fromEntries(entries),
//         }));
//       }
//     };

//     loadReviewSummaries();
//     return () => {
//       isCancelled = true;
//     };
//   }, [turfs]);

//   const requestCurrentLocation = () => {
//     if (!navigator.geolocation) {
//       setLocationError(true);
//       return;
//     }

//     setLocationError(false);
//     navigator.geolocation.getCurrentPosition(
//       (pos) => {
//         setUserLocation({
//           lat: pos.coords.latitude,
//           lng: pos.coords.longitude,
//         });
//         setLocationError(false);
//       },
//       (error) => {
//         console.error("Location error:", error);
//         setLocationError(true);
//       },
//       { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
//     );
//   };

//   useEffect(() => {
//     requestCurrentLocation();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const formatTime = (time) => {
//     if (!time) return "N/A";
//     const parts = time.split(":");
//     if (parts.length < 2) return "N/A";
//     const hour = Number(parts[0]);
//     const minute = parts[1];
//     const suffix = hour >= 12 ? "p.m." : "a.m.";
//     const formattedHour = hour % 12 || 12;
//     if (minute === "00") return `${formattedHour} ${suffix}`;
//     return `${formattedHour}:${minute} ${suffix}`;
//   };

//   const normalizeSports = (sports, fallback) => {
//     const list =
//       Array.isArray(sports) && sports.length > 0
//         ? sports
//         : typeof fallback === "string" && fallback.trim()
//           ? [fallback]
//           : [];
//     return list
//       .map((item) => String(item).replace(/_/g, " ").trim())
//       .filter(Boolean);
//   };

//   const pickId = (value) => {
//     if (value == null) return null;
//     if (typeof value === "number" || typeof value === "string") {
//       const raw = String(value).trim();
//       if (!raw) return null;
//       const fromUrlTail = raw.match(/\/(\d+)\/?$/);
//       return fromUrlTail ? fromUrlTail[1] : raw;
//     }
//     if (typeof value === "object") {
//       return pickId(
//         value.id ??
//           value.user_id ??
//           value.owner_id ??
//           value.created_by_id ??
//           value.added_by_id ??
//           value.pk ??
//           value.url ??
//           null,
//       );
//     }
//     return null;
//   };

//   const getOwnerIdCandidates = (turf) =>
//     [
//       pickId(turf?.owner),
//       pickId(turf?.created_by),
//       pickId(turf?.user),
//       pickId(turf?.added_by),
//       pickId(turf?.owner_id),
//       pickId(turf?.created_by_id),
//       pickId(turf?.user_id),
//       pickId(turf?.added_by_id),
//     ].filter(Boolean);

//   const getCoordinates = (turf) => {
//     const candidates = [
//       [turf?.address?.latitude, turf?.address?.longitude],
//       [turf?.address?.lat, turf?.address?.lng],
//       [turf?.latitude, turf?.longitude],
//       [turf?.lat, turf?.lng],
//       [turf?.geo?.lat, turf?.geo?.lng],
//     ];
//     for (const [latRaw, lngRaw] of candidates) {
//       const lat = Number(latRaw);
//       const lng = Number(lngRaw);
//       if (Number.isFinite(lat) && Number.isFinite(lng)) {
//         return { lat, lng };
//       }
//     }
//     return null;
//   };

//   const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
//     const toRad = (v) => (v * Math.PI) / 180;
//     const R = 6371;
//     const dLat = toRad(lat2 - lat1);
//     const dLon = toRad(lon2 - lon1);
//     const a =
//       Math.sin(dLat / 2) ** 2 +
//       Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
//     return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//   };

//   const turfsWithMeta = useMemo(() => {
//     return turfs.map((turf) => {
//       const ownerIds = getOwnerIdCandidates(turf);
//       const isOwnerTurf =
//         Boolean(isOwnerLoggedIn && currentUserId) &&
//         ownerIds.includes(String(currentUserId));
//       const coordinates = getCoordinates(turf);
//       const distanceKm =
//         userLocation && coordinates
//           ? calculateDistanceKm(
//               userLocation.lat,
//               userLocation.lng,
//               coordinates.lat,
//               coordinates.lng,
//             )
//           : null;
//       return {
//         ...turf,
//         _isOwnerTurf: isOwnerTurf,
//         _distanceKm: Number.isFinite(distanceKm) ? distanceKm : null,
//         _hasCoordinates: Boolean(coordinates),
//       };
//     });
//   }, [turfs, isOwnerLoggedIn, currentUserId, userLocation]);

//   const sortTurfs = (list) =>
//     [...list].sort((a, b) => {
//       if (
//         isOwnerLoggedIn &&
//         viewMode === "owner" &&
//         a._isOwnerTurf !== b._isOwnerTurf
//       ) {
//         return a._isOwnerTurf ? -1 : 1;
//       }
//       if (
//         viewMode === "nearby" &&
//         (a._distanceKm != null || b._distanceKm != null)
//       ) {
//         if (a._distanceKm == null) return 1;
//         if (b._distanceKm == null) return -1;
//         if (a._distanceKm !== b._distanceKm)
//           return a._distanceKm - b._distanceKm;
//       }
//       return String(a?.name || "").localeCompare(String(b?.name || ""));
//     });

//   const visibleTurfs = useMemo(() => {
//     let filtered = turfsWithMeta;

//     if (viewMode === "owner") {
//       filtered = turfsWithMeta.filter((turf) => turf._isOwnerTurf);
//     } else if (viewMode === "nearby") {
//       // For nearby, sort by distance first
//       filtered = turfsWithMeta.filter((turf) => turf._hasCoordinates);
//       if (userLocation) {
//         filtered = sortTurfs(filtered);
//       }
//     }
//     // For "all" mode, just return all turfs with default sorting
//     else {
//       filtered = turfsWithMeta;
//     }

//     return sortTurfs(filtered);
//   }, [turfsWithMeta, viewMode, userLocation]);

//   // Get paginated turfs
//   const paginatedTurfs = useMemo(() => {
//     return visibleTurfs.slice(0, visibleCount);
//   }, [visibleTurfs, visibleCount]);

//   const hasMoreTurfs = visibleTurfs.length > visibleCount;

//   const handleLoadMore = () => {
//     setIsLoadingMore(true);
//     // Simulate loading delay for better UX
//     setTimeout(() => {
//       setVisibleCount((prev) => prev + 10);
//       setIsLoadingMore(false);
//     }, 500);
//   };

//   const handleNearbyClick = () => {
//     if (!userLocation && !locationError) {
//       requestCurrentLocation();
//     }
//     setViewMode("nearby");
//   };

//   const handleReviewSummaryChange = useCallback((turfId, summary) => {
//     if (!turfId || !summary) return;
//     setReviewSummaryByTurf((prev) => ({
//       ...prev,
//       [turfId]: summary,
//     }));
//   }, []);

//   return (
//     <div className="px-4 sm:px-6 md:px-10 pt-24 sm:pt-28">
//       {/* HERO */}
//       <section
//         className="relative min-h-[60vh] md:min-h-[75vh] rounded-3xl overflow-hidden bg-center bg-cover"
//         style={{
//           backgroundImage:
//             "url('https://wallpaperaccess.com/full/3468697.jpg')",
//         }}
//       >
//         <div className="absolute inset-0 bg-black/60 flex flex-col justify-center px-6 sm:px-10 md:px-16 text-white">
//           <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 leading-tight">
//             {isAdminLoggedIn ? (
//               <>
//                 Welcome Admin <br /> Manage Your Platform
//               </>
//             ) : isOwnerLoggedIn ? (
//               <>
//                 Welcome Owner <br /> Manage Your Turfs
//               </>
//             ) : (
//               <>
//                 Welcome to Turf Booking <br /> Explore Public Turfs
//               </>
//             )}
//           </h1>
//           <p className="max-w-xl mb-6 opacity-90 text-sm sm:text-base">
//             {isAdminLoggedIn
//               ? "Review users, owners, turfs, and bookings from your dashboard."
//               : isOwnerLoggedIn
//                 ? "Track your turfs, bookings, and update your turf details quickly."
//                 : "Register to manage turfs as owner."}
//           </p>
//           {isAdminLoggedIn ? (
//             <Link
//               to="/admin/dashboard"
//               className="bg-green-500 hover:bg-green-600 px-7 py-3 rounded-full w-full sm:w-fit font-semibold text-black"
//             >
//               Admin Dashboard
//             </Link>
//           ) : isOwnerLoggedIn ? (
//             <Link
//               to="/owner/dashboard"
//               className="bg-green-500 hover:bg-green-600 px-7 py-3 rounded-full w-full sm:w-fit font-semibold text-black"
//             >
//               Owner Dashboard
//             </Link>
//           ) : (
//             <button
//               type="button"
//               onClick={() => dispatch(openAuthModal())}
//               className="bg-green-500 hover:bg-green-600 px-7 py-3 rounded-full w-full sm:w-fit font-semibold text-black"
//             >
//               Login / Register
//             </button>
//           )}
//         </div>
//       </section>

//       {/* TURFS */}
//       <section className="mt-14 sm:mt-20">
//         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8">
//           <h2 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-0">
//             {viewMode === "nearby" ? "Nearby Turfs" : "All popular Turfs"}
//           </h2>

//           {/* Results count */}
//           {!loading && visibleTurfs.length > 0 && (
//             <p className="text-sm text-gray-500">
//               Showing {Math.min(visibleCount, visibleTurfs.length)} of{" "}
//               {visibleTurfs.length} turfs
//             </p>
//           )}
//         </div>

//         <div className="mb-6 flex flex-wrap items-center gap-2 sm:gap-3">
//           <button
//             type="button"
//             onClick={() => setViewMode("all")}
//             className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
//               viewMode === "all"
//                 ? "bg-black text-white"
//                 : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
//             }`}
//           >
//             All Turfs
//           </button>

//           <button
//             type="button"
//             onClick={handleNearbyClick}
//             className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors flex items-center gap-1 ${
//               viewMode === "nearby"
//                 ? "bg-black text-white"
//                 : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
//             }`}
//           >
//             <span>📍</span> Nearby Turfs
//             {locationError && viewMode === "nearby" && (
//               <span
//                 className="ml-1 text-xs text-yellow-600"
//                 title="Location unavailable. Using default sorting."
//               >
//                 ⚠️
//               </span>
//             )}
//           </button>

//           {isOwnerLoggedIn && (
//             <button
//               type="button"
//               onClick={() => setViewMode("owner")}
//               className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
//                 viewMode === "owner"
//                   ? "bg-black text-white"
//                   : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
//               }`}
//             >
//               My Turfs
//             </button>
//           )}
//         </div>

//         {/* Location status message */}
//         {viewMode === "nearby" && locationError && (
//           <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
//             <p>📍 Unable to get your location. Showing all turfs instead.</p>
//             <button
//               onClick={requestCurrentLocation}
//               className="text-yellow-900 underline mt-1 hover:no-underline"
//             >
//               Try again
//             </button>
//           </div>
//         )}

//         {loading ? (
//           <div className="text-center py-12">
//             <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-green-500 border-r-transparent"></div>
//             <p className="mt-2 text-gray-600">Loading turfs...</p>
//           </div>
//         ) : (
//           <>
//             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
//               {paginatedTurfs.map((turf) => {
//                 const sportsList = normalizeSports(
//                   turf.sports,
//                   turf.sport_type,
//                 );
//                 const reviewSummary = reviewSummaryByTurf[turf.id];
//                 const reviewCount =
//                   reviewSummary && reviewSummary.count > 0
//                     ? reviewSummary.count
//                     : Number(turf.review_count) || 0;

//                 return (
//                   <div
//                     key={turf.id}
//                     className="group relative aspect-4/5 w-full rounded-3xl overflow-hidden shadow-xl"
//                   >
//                     {/* IMAGE */}
//                     <img
//                       src={turf.image || "https://via.placeholder.com/400"}
//                       alt={turf.name || "Turf"}
//                       loading="lazy"
//                       className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
//                     />

//                     {/* OVERLAY */}
//                     <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent" />

//                     {/* TOP BADGES */}
//                     <div className="absolute top-4 left-4 flex gap-2">
//                       <span className="bg-green-500 text-black text-xs px-3 py-1 rounded-full font-semibold">
//                         {(turf.sport_type || "SPORT").toUpperCase()}
//                       </span>

//                       <span className="bg-black/60 text-white text-xs px-3 py-1 rounded-full">
//                         ⭐ {turf.average_rating ?? "New"}
//                       </span>

//                       {/* Distance badge for nearby view */}
//                       {viewMode === "nearby" && turf._distanceKm != null && (
//                         <span className="bg-blue-500 text-white text-xs px-3 py-1 rounded-full">
//                           {turf._distanceKm.toFixed(1)} km
//                         </span>
//                       )}
//                     </div>

//                     <button
//                       type="button"
//                       onClick={(event) => {
//                         event.preventDefault();
//                         event.stopPropagation();
//                         setActiveReviewTurf(turf);
//                       }}
//                       className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow hover:bg-white hover:cursor-pointer"
//                     >
//                       Review
//                       <span className="ml-1 text-[11px] text-slate-600">
//                         ({reviewCount})
//                       </span>
//                     </button>

//                     {/* CONTENT */}
//                     <div className="absolute bottom-0 w-full p-4 sm:p-6 text-white">
//                       <h3 className="text-lg sm:text-xl font-bold">
//                         {turf.name || "Unnamed Turf"}
//                       </h3>
//                       <p className="mt-1 text-xs sm:text-sm opacity-90">
//                         📍 {turf.location || "Location not available"}
//                       </p>
//                       {turf._distanceKm != null && viewMode !== "nearby" && (
//                         <p className="mt-1 text-[11px] opacity-85">
//                           {turf._distanceKm.toFixed(1)} km away
//                         </p>
//                       )}
//                       <div className="grid grid-cols-2 gap-2 text-sm opacity-95">
//                         <p className="mt-1 text-xs sm:text-sm opacity-90">
//                           ⏰ {formatTime(turf.open_time)} -{" "}
//                           {formatTime(turf.close_time)}
//                         </p>

//                         <p>📦 Boxes: {turf.total_boxes ?? 0}</p>
//                       </div>

//                       <div className="mt-3 text-xs sm:text-sm">
//                         <p className="font-semibold">Grounds</p>
//                         {sportsList.length === 0 ? (
//                           <p className="opacity-80">N/A</p>
//                         ) : (
//                           <div className="mt-1 flex gap-2">
//                             {sportsList.map((sport) => (
//                               <span
//                                 key={`${turf.id}-${sport}`}
//                                 className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between"
//                               >
//                                 <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#000000]">
//                                   {sport}
//                                 </span>
//                               </span>
//                             ))}
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>

//             {/* Load More Button */}
//             {hasMoreTurfs && (
//               <div className="mt-10 text-center">
//                 <button
//                   onClick={handleLoadMore}
//                   disabled={isLoadingMore}
//                   className="px-8 py-3 bg-black text-white rounded-full font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
//                 >
//                   {isLoadingMore ? (
//                     <>
//                       <div className="h-4 w-4 animate-spin rounded-full border-2 border-solid border-white border-r-transparent"></div>
//                       Loading...
//                     </>
//                   ) : (
//                     "Show More Turfs"
//                   )}
//                 </button>
//               </div>
//             )}
//           </>
//         )}

//         {!loading && visibleTurfs.length === 0 && (
//           <p className="text-center text-gray-500 mt-12">
//             {viewMode === "owner"
//               ? "No owner turfs found for your account."
//               : viewMode === "nearby"
//                 ? "No turfs found nearby."
//                 : "No turfs available right now"}
//           </p>
//         )}
//       </section>

//       <TurfReviewModal
//         turf={activeReviewTurf}
//         isOpen={Boolean(activeReviewTurf)}
//         onClose={() => setActiveReviewTurf(null)}
//         onSummaryChange={handleReviewSummaryChange}
//       />

//       {/* CTA */}
//       <section className="mt-16 sm:mt-24 mb-16 sm:mb-24 bg-black text-white rounded-3xl p-8 sm:p-12 text-center">
//         <h2 className="text-2xl sm:text-3xl font-bold mb-4">
//           Add Your Turf in Seconds
//         </h2>
//         <p className="mb-6 opacity-90 text-sm sm:text-base">
//           {!user
//             ? "Login to your owner account. add and manage your turfs."
//             : "Great to have you here. Build and manage your turf space smoothly from one place."}
//         </p>
//         {canManageTurfs ? (
//           <Link
//             to="/owner/add-turf"
//             className="bg-green-500 px-9 py-3 rounded-full font-semibold text-black hover:bg-green-600 w-full sm:w-fit"
//           >
//             Add Turf
//           </Link>
//         ) : (
//           <button
//             type="button"
//             onClick={() => dispatch(openAuthModal())}
//             className="bg-green-500 px-9 py-3 rounded-full font-semibold text-black hover:bg-green-600 w-full sm:w-fit"
//           >
//             Login / Register
//           </button>
//         )}
//       </section>
//     </div>
//   );
// }

// export default Home;















// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { Link } from "react-router-dom";
// import TurfReviewModal from "../components/TurfReviewModal";
// import { computeReviewSummary, fetchTurfReviews } from "../services/reviewApi";

// const PAGE_SIZE = 12;
// const NEARBY_MAX_DISTANCE_KM = 20;

// const calculateDistance = (lat1, lon1, lat2, lon2) => {
//   if (
//     typeof lat1 !== "number" ||
//     typeof lon1 !== "number" ||
//     typeof lat2 !== "number" ||
//     typeof lon2 !== "number"
//   ) {
//     return null;
//   }

//   const toRad = (value) => (value * Math.PI) / 180;
//   const earthRadiusKm = 6371;

//   const dLat = toRad(lat2 - lat1);
//   const dLon = toRad(lon2 - lon1);

//   const a =
//     Math.sin(dLat / 2) ** 2 +
//     Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

//   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//   return Number((earthRadiusKm * c).toFixed(1));
// };

// const normalizeSports = (sports, fallback) => {
//   const list =
//     Array.isArray(sports) && sports.length > 0
//       ? sports
//       : typeof fallback === "string" && fallback.trim()
//         ? [fallback]
//         : [];

//   return list
//     .map((item) => String(item).replace(/_/g, " ").trim())
//     .filter(Boolean);
// };

// function Home() {
//   const [turfs, setTurfs] = useState([]);
//   const [userLocation, setUserLocation] = useState(null);
//   const [isLocating, setIsLocating] = useState(true);
//   const [page, setPage] = useState(1);
//   const [locationError, setLocationError] = useState(null);
//   const [activeReviewTurf, setActiveReviewTurf] = useState(null);
//   const [reviewSummaryByTurf, setReviewSummaryByTurf] = useState({});

//   useEffect(() => {
//     let isCancelled = false;

//     const loadReviewSummaries = async () => {
//       if (!Array.isArray(turfs) || turfs.length === 0) {
//         if (!isCancelled) {
//           setReviewSummaryByTurf({});
//         }
//         return;
//       }

//       const entries = await Promise.all(
//         turfs.map(async (turf) => {
//           try {
//             const reviews = await fetchTurfReviews(turf.id);
//             return [turf.id, computeReviewSummary(reviews)];
//           } catch {
//             return [
//               turf.id,
//               {
//                 average: Number(turf.average_rating) || 0,
//                 count: Number(turf.review_count) || 0,
//               },
//             ];
//           }
//         }),
//       );

//       if (!isCancelled) {
//         setReviewSummaryByTurf((prev) => ({
//           ...prev,
//           ...Object.fromEntries(entries),
//         }));
//       }
//     };

//     loadReviewSummaries();
//     return () => {
//       isCancelled = true;
//     };
//   }, [turfs]);

//   useEffect(() => {
//     let isCancelled = false;

//     const loadTurfs = async () => {
//       try {
//         const res = await fetch("https://turf-python-project.onrender.com/api/turfs/");
//         const text = await res.text();

//         let data = [];
//         try {
//           data = text ? JSON.parse(text) : [];
//         } catch {
//           const lowered = text.trim().toLowerCase();
//           if (lowered.startsWith("<!doctype") || lowered.startsWith("<html")) {
//             throw new Error("Turfs API returned HTML instead of JSON.");
//           }
//           throw new Error("Invalid JSON response from turfs API.");
//         }

//         if (!res.ok) {
//           throw new Error("Failed to load turfs.");
//         }

//         const list = Array.isArray(data) ? data : [];
//         const activeTurfs = list.filter((turf) => turf.status === "active");
//         if (!isCancelled) {
//           setTurfs(activeTurfs);
//         }
//       } catch (err) {
//         console.error("API Error:", err);
//         if (!isCancelled) {
//           setTurfs([]);
//         }
//       }
//     };

//     loadTurfs();
//     return () => {
//       isCancelled = true;
//     };
//   }, []);

//   const handleUseCurrentLocation = useCallback(() => {
//     setIsLocating(true);
//     setLocationError(null);
//     if (!navigator?.geolocation) {
//       setLocationError("Geolocation is not supported by your browser.");
//       setIsLocating(false);
//       return;
//     }

//     navigator.geolocation.getCurrentPosition(
//       (pos) => {
//         setUserLocation({
//           lat: pos.coords.latitude,
//           lng: pos.coords.longitude,
//         });
//         setIsLocating(false);
//         setPage(1);
//         localStorage.setItem(
//           "preferredLocation",
//           JSON.stringify({
//             lat: pos.coords.latitude,
//             lng: pos.coords.longitude,
//             timestamp: Date.now(),
//           }),
//         );
//       },
//       (err) => {
//         console.error("Location Error:", err);
//         const rawMessage = String(err?.message ?? "").trim();
//         const normalized = rawMessage.toLowerCase();
//         const message =
//           err?.code === 1
//             ? "Location permission was denied. You can still browse all turfs."
//             : err?.code === 3
//               ? "Location request timed out. Please try again."
//               : err?.code === 2 || normalized.includes("network service")
//                 ? "Couldn’t determine your location. Turn on Location Services and try again."
//                 : rawMessage ||
//                   "Unable to access your location. Please enable location permissions and try again.";
//         setLocationError(message);
//         setIsLocating(false);
//       },
//       {
//         enableHighAccuracy: false,
//         timeout: 12000,
//         maximumAge: 60_000,
//       },
//     );
//   }, []);

//   useEffect(() => {
//     handleUseCurrentLocation();
//   }, [handleUseCurrentLocation]);

//   const turfRecords = useMemo(() => {
//     return turfs.map((turf) => {
//       const latRaw = turf.address?.latitude;
//       const lngRaw = turf.address?.longitude;

//       const turfLat = latRaw ? parseFloat(latRaw) : null;
//       const turfLng = lngRaw ? parseFloat(lngRaw) : null;

//       const hasCoordinates =
//         turfLat !== null && turfLng !== null && !isNaN(turfLat);

//       const distance =
//         userLocation && hasCoordinates
//           ? calculateDistance(
//               userLocation.lat,
//               userLocation.lng,
//               turfLat,
//               turfLng,
//             )
//           : null;

//       const sportsList = normalizeSports(turf.sports, turf.sport_type);

//       return {
//         ...turf,
//         distance,
//         sportsList,
//         rating: Number(turf.average_rating) || 0,
//       };
//     });
//   }, [turfs, userLocation]);

//   const nearbyTurfs = useMemo(() => {
//     const withinRadius = turfRecords.filter(
//       (turf) =>
//         turf.distance !== null && turf.distance <= NEARBY_MAX_DISTANCE_KM,
//     );
//     return withinRadius.sort((a, b) => {
//       if (b.rating !== a.rating) {
//         return b.rating - a.rating;
//       }
//       return a.distance - b.distance;
//     });
//   }, [turfRecords]);

//   const ratingOrderedTurfs = useMemo(() => {
//     return [...turfRecords].sort((a, b) => {
//       if (b.rating !== a.rating) {
//         return b.rating - a.rating;
//       }
//       if (a.distance !== null && b.distance !== null) {
//         return a.distance - b.distance;
//       }
//       if (a.distance !== null) return -1;
//       if (b.distance !== null) return 1;
//       return 0;
//     });
//   }, [turfRecords]);

//   const activeList = userLocation
//     ? nearbyTurfs
//     : isLocating
//       ? []
//       : ratingOrderedTurfs;

//   const activeListLength = activeList.length;

//   useEffect(() => {
//     const timer = window.setTimeout(() => {
//       setPage(1);
//     }, 0);
//     return () => window.clearTimeout(timer);
//   }, [activeListLength]);

//   const visibleTurfs = activeList.slice(0, page * PAGE_SIZE);
//   const canShowMore = visibleTurfs.length < activeListLength;
//   const handleShowMore = () => {
//     setPage((prev) => prev + 1);
//   };
//   const handleReviewSummaryChange = useCallback((turfId, summary) => {
//     if (!turfId) return;
//     setReviewSummaryByTurf((prev) => ({
//       ...prev,
//       [turfId]: summary,
//     }));
//   }, []);

//   // FORMAT TIME SAFELY
//   const formatTime = (time) => {
//     if (!time) return "N/A";

//     const parts = time.split(":");
//     if (parts.length < 2) return "N/A";

//     const hour = Number(parts[0]);
//     const minute = parts[1];
//     const suffix = hour >= 12 ? "PM" : "AM";
//     const formattedHour = hour % 12 || 12;

//     return `${formattedHour}:${minute} ${suffix}`;
//   };

//   return (
//     <div className="px-6 md:px-10 pt-28">
//       {/* HERO SECTION */}
//       <section
//         className="relative h-130 rounded-3xl overflow-hidden bg-center bg-cover"
//         style={{
//           backgroundImage:
//             "url('https://wallpaperaccess.com/full/3468697.jpg')",
//         }}
//       >
//         <div className="absolute inset-0 bg-black/60 flex flex-col justify-center px-10 md:px-16 text-white">
//           <h1 className="text-4xl md:text-5xl font-bold mb-4">
//             Book Your Turf <br /> Play Your Game
//           </h1>
//           <p className="max-w-xl mb-6 opacity-90">
//             Book premium turfs near you instantly.
//           </p>
//           <Link
//             to="/book"
//             className="bg-green-500 hover:bg-green-600 px-7 py-3 rounded-full w-fit font-semibold text-black"
//           >
//             Book Now
//           </Link>
//         </div>
//       </section>

//       {/* POPULAR TURFS */}
//       <section className="mt-20">
//         <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-8">
//           <h2 className="text-2xl font-semibold">Popular Turfs Near You</h2>
//           <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
//             <button
//               type="button"
//               onClick={handleUseCurrentLocation}
//               className=" text-black bg-green-500  hover:bg-green-600 px-5 py-2 rounded-full font-semibold transition hover:cursor-pointer"
//             >
//               Use Current Location
//             </button>
//           </div>
//           {isLocating && (
//             <p className="text-sm text-slate-600 mt-2">Detecting your location...</p>
//           )}
//           {locationError && (
//             <p className="text-sm text-red-600 mt-2">{locationError}</p>
//           )}
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
//           {visibleTurfs.map((turf) => {
//             const primarySport = turf.primarySport || turf.sport_type || "";
//             const sportParam = primarySport
//               ? `&sport=${encodeURIComponent(primarySport)}`
//               : "";
//             const isBookable =
//               turf.status === "active" && turf.open_time && turf.close_time;
//             const reviewSummary = reviewSummaryByTurf[turf.id];
//             const averageRating =
//               reviewSummary && reviewSummary.count > 0
//                 ? reviewSummary.average
//                 : Number(turf.average_rating) || 0;
//             const reviewCount =
//               reviewSummary && reviewSummary.count > 0
//                 ? reviewSummary.count
//                 : Number(turf.review_count) || 0;
//             const formattedAverageRating = Number.isInteger(averageRating)
//               ? String(averageRating)
//               : averageRating.toFixed(1);
//             const reviewLabel = averageRating
//               ? `${formattedAverageRating}/5`
//               : "New";

//             return (
//               <div
//                 key={turf.id}
//                 className="group relative h-105 rounded-3xl overflow-hidden shadow-xl"
//               >
//                 {/* IMAGE */}
//                 <img
//                   src={turf.image || "https://via.placeholder.com/400"}
//                   alt={turf.name || "Turf"}
//                   className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
//                 />

//                 {/* OVERLAY */}
//                 <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-transparent" />

//                 {/* TOP BADGES */}
//                 <div className="absolute top-4 left-4 flex gap-2">
//                   <span className="bg-green-500 text-black text-xs px-3 py-1 rounded-full font-semibold">
//                     {(turf.sport_type || "SPORT").toUpperCase()}
//                   </span>
//                   <span className="bg-black/60 text-white text-xs px-3 py-1 rounded-full font-semibold">
//                     ⭐ {reviewLabel}
//                   </span>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={(event) => {
//                     event.preventDefault();
//                     event.stopPropagation();
//                     setActiveReviewTurf(turf);
//                   }}
//                   className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow hover:bg-white hover:cursor-pointer"
//                 >
//                   Review
//                   <span className="ml-1 text-[11px] text-slate-600">
//                     ({reviewCount})
//                   </span>
//                 </button>

//                 {/* CONTENT */}
//                 <div className="absolute bottom-0 w-full p-6 text-white">
//                   <h3 className="text-xl font-bold mb-1">
//                     {turf.name || "Unnamed Turf"}
//                   </h3>

//                   <p className="text-sm opacity-90 text-white mb-3">
//                     📍
//                     {turf.address?.street_address ||
//                       "Address not available"},{" "}
//                     {turf.address?.city || "City N/A"},{" "}
//                     {turf.address?.state || "State N/A"}, <br />
//                     <span className="ml-5">
//                       {turf.address?.district || "district N/A"},{" "}
//                       {/* {turf.location || "Location not available"},{" "} */}
//                       {turf.address?.pincode || "pincode N/A"}
//                     </span>
//                   </p>

//                   <div className="grid grid-cols-2 gap-2 text-sm opacity-95">
//                     <p>
//                       ⏰ {formatTime(turf.open_time)} To{" "}
//                       {formatTime(turf.close_time)}
//                     </p>

//                     <p>📦 Boxes: {turf.total_boxes ?? 0}</p>
//                   </div>

//                   <div className="flex justify-between items-center mt-2 ml-1 gap-2">
//                     <div className=" text-xs sm:text-sm">
//                       {/* <p className="font-semibold">Grounds & Prices:</p> */}
//                       <p className="font-semibold">Grounds:</p>
//                       {turf.sportsList.length === 0 ? (
//                         <p className="opacity-80">N/A</p>
//                       ) : (
//                         <div className="mt-1 flex gap-2">
//                           {turf.sportsList.map((sport) => (
//                             <span
//                               key={`${turf.id}-${sport}`}
//                               className="flex flex-col  items-start gap-2 sm:flex-row sm:items-center sm:justify-between"
//                             >
//                               <span className=" flex text-xs sm:text-xs pb-1 px-2 py-0.5 rounded-full bg-[#000000]">
//                                 {sport}
//                               </span>
//                             </span>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   </div>

//                   {/* <div className="flex justify-end mt-4 ">
//                   <button className="bg-linear-to-r from-green-500 to-emerald-600 hover:scale-105 text-white font-semibold px-6 py-2 rounded-xl shadow-md transition-all duration-300 hover:cursor-pointer ">
//                     View Slots
//                   </button>
//                 </div> */}
//                   <div className="flex justify-end ">
//                     <Link
//                       to={`/slot?turf=${turf.id}${sportParam}`}
//                       className={`mt-3 py-2 px-4 rounded-lg font-semibold transition flex items-center justify-center gap-2 whitespace-nowrap ${
//                         isBookable
//                           ? "bg-green-600 text-white hover:bg-green-700"
//                           : "bg-gray-300 text-gray-600 cursor-not-allowed pointer-events-none"
//                       }`}
//                       aria-disabled={!isBookable}
//                     >
//                       View Slots
//                     </Link>
//                   </div>
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         {!isLocating && activeListLength === 0 && (
//           <p className="text-center text-gray-500 mt-12">
//             {userLocation
//               ? "No turfs found near your current location."
//               : "No turfs available right now"}
//           </p>
//         )}

//         {canShowMore && (
//           <div className="mt-8 flex justify-center">
//             <button
//               type="button"
//               onClick={handleShowMore}
//               className="bg-green-500 hover:bg-green-600 text-black font-semibold px-6 py-2 rounded-full transition"
//             >
//               Show More
//             </button>
//           </div>
//         )}
//       </section>

//       {/* CTA */}
//       <section className="mt-24 mb-24 bg-black text-white rounded-3xl p-12 text-center">
//         <h2 className="text-3xl font-bold mb-4">Ready to Play?</h2>
//         <p className="mb-6 opacity-90">Book your turf in seconds.</p>
//         {/* <button className="bg-green-500 px-9 py-3 rounded-full font-semibold text-black hover:bg-green-600">
//           Find Turf
//         </button> */}

//         <Link
//           to="/book"
//           className="bg-green-500 px-9 py-3 rounded-full font-semibold text-black hover:bg-green-600"
//         >
//           Find Turf
//         </Link>
//       </section>

//       <TurfReviewModal
//         turf={activeReviewTurf}
//         isOpen={Boolean(activeReviewTurf)}
//         onClose={() => setActiveReviewTurf(null)}
//         onSummaryChange={handleReviewSummaryChange}
//       />
//     </div>
//   );
// }

// export default Home;

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import TurfReviewModal from "../components/TurfReviewModal";
import { computeReviewSummary, fetchTurfReviews } from "../services/reviewApi";

const PAGE_SIZE = 10; // Changed to 10 as requested
const NEARBY_MAX_DISTANCE_KM = 20;

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (
    typeof lat1 !== "number" ||
    typeof lon1 !== "number" ||
    typeof lat2 !== "number" ||
    typeof lon2 !== "number"
  ) {
    return null;
  }

  const toRad = (value) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((earthRadiusKm * c).toFixed(1));
};

const normalizeSports = (sports, fallback) => {
  const list =
    Array.isArray(sports) && sports.length > 0
      ? sports
      : typeof fallback === "string" && fallback.trim()
        ? [fallback]
        : [];

  return list
    .map((item) => String(item).replace(/_/g, " ").trim())
    .filter(Boolean);
};

function Home() {
  const [turfs, setTurfs] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(true);
  const [page, setPage] = useState(1);
  const [locationError, setLocationError] = useState(null);
  const [activeReviewTurf, setActiveReviewTurf] = useState(null);
  const [reviewSummaryByTurf, setReviewSummaryByTurf] = useState({});
  // New state to track which view is active: "nearby" (default) or "all"
  const [viewMode, setViewMode] = useState("nearby");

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

  useEffect(() => {
    let isCancelled = false;

    const loadTurfs = async () => {
      try {
        const res = await fetch(
          "https://turf-python-project.onrender.com/api/turfs/",
        );
        const text = await res.text();

        let data = [];
        try {
          data = text ? JSON.parse(text) : [];
        } catch {
          const lowered = text.trim().toLowerCase();
          if (lowered.startsWith("<!doctype") || lowered.startsWith("<html")) {
            throw new Error("Turfs API returned HTML instead of JSON.");
          }
          throw new Error("Invalid JSON response from turfs API.");
        }

        if (!res.ok) {
          throw new Error("Failed to load turfs.");
        }

        const list = Array.isArray(data) ? data : [];
        const activeTurfs = list.filter((turf) => turf.status === "active");
        if (!isCancelled) {
          setTurfs(activeTurfs);
        }
      } catch (err) {
        console.error("API Error:", err);
        if (!isCancelled) {
          setTurfs([]);
        }
      }
    };

    loadTurfs();
    return () => {
      isCancelled = true;
    };
  }, []);

  const handleUseCurrentLocation = useCallback(() => {
    setIsLocating(true);
    setLocationError(null);
    // Reset to nearby view when getting new location
    setViewMode("nearby");
    if (!navigator?.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setIsLocating(false);
        setPage(1);
        localStorage.setItem(
          "preferredLocation",
          JSON.stringify({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            timestamp: Date.now(),
          }),
        );
      },
      (err) => {
        console.error("Location Error:", err);
        const rawMessage = String(err?.message ?? "").trim();
        const normalized = rawMessage.toLowerCase();
        const message =
          err?.code === 1
            ? "Location permission was denied. You can still browse all turfs."
            : err?.code === 3
              ? "Location request timed out. Please try again."
              : err?.code === 2 || normalized.includes("network service")
                ? "Couldn’t determine your location. Turn on Location Services and try again."
                : rawMessage ||
                  "Unable to access your location. Please enable location permissions and try again.";
        setLocationError(message);
        setIsLocating(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 12000,
        maximumAge: 60_000,
      },
    );
  }, []);

  useEffect(() => {
    handleUseCurrentLocation();
  }, [handleUseCurrentLocation]);

  const turfRecords = useMemo(() => {
    return turfs.map((turf) => {
      const latRaw = turf.address?.latitude;
      const lngRaw = turf.address?.longitude;

      const turfLat = latRaw ? parseFloat(latRaw) : null;
      const turfLng = lngRaw ? parseFloat(lngRaw) : null;

      const hasCoordinates =
        turfLat !== null && turfLng !== null && !isNaN(turfLat);

      const distance =
        userLocation && hasCoordinates
          ? calculateDistance(
              userLocation.lat,
              userLocation.lng,
              turfLat,
              turfLng,
            )
          : null;

      const sportsList = normalizeSports(turf.sports, turf.sport_type);

      return {
        ...turf,
        distance,
        sportsList,
        rating: Number(turf.average_rating) || 0,
      };
    });
  }, [turfs, userLocation]);

  // Nearby turfs: filtered by distance, then sorted by rating (highest first), then distance (closest first)
  const nearbyTurfs = useMemo(() => {
    const withinRadius = turfRecords.filter(
      (turf) =>
        turf.distance !== null && turf.distance <= NEARBY_MAX_DISTANCE_KM,
    );
    return withinRadius.sort((a, b) => {
      // First by rating (highest first)
      if (b.rating !== a.rating) {
        return b.rating - a.rating;
      }
      // Then by distance (closest first)
      return a.distance - b.distance;
    });
  }, [turfRecords]);

  // All turfs: sorted by rating (highest first), then by distance (if available)
  const allTurfs = useMemo(() => {
    return [...turfRecords].sort((a, b) => {
      // First by rating (highest first)
      if (b.rating !== a.rating) {
        return b.rating - a.rating;
      }
      // Then by distance if both have it
      if (a.distance !== null && b.distance !== null) {
        return a.distance - b.distance;
      }
      // Turfs with distance come before those without
      if (a.distance !== null) return -1;
      if (b.distance !== null) return 1;
      return 0;
    });
  }, [turfRecords]);

  // Determine which list to display based on viewMode
  const activeList = useMemo(() => {
    // If we're in "all" mode, show all turfs sorted by rating
    if (viewMode === "all") {
      return allTurfs;
    }

    // If we have user location and we're in "nearby" mode, show nearby turfs
    if (userLocation && viewMode === "nearby") {
      return nearbyTurfs;
    }

    // If we don't have location yet but we're in nearby mode, show nothing while locating
    if (isLocating) {
      return [];
    }

    // Fallback: show all turfs sorted by rating
    return allTurfs;
  }, [viewMode, userLocation, nearbyTurfs, allTurfs, isLocating]);

  const activeListLength = activeList.length;

  // Reset page when view mode changes or location updates
  useEffect(() => {
    setPage(1);
  }, [viewMode, userLocation]);

  const visibleTurfs = activeList.slice(0, page * PAGE_SIZE);
  const canShowMore = visibleTurfs.length < activeListLength;

  const handleShowMore = () => {
    setPage((prev) => prev + 1);
  };

  // Handler for "All Turfs" button
  const handleShowAllTurfs = () => {
    setViewMode("all");
    setPage(1);
  };

  // Handler for "Nearby Turfs" button
  const handleShowNearbyTurfs = () => {
    setViewMode("nearby");
    setPage(1);
    // If we don't have location yet, try to get it
    if (!userLocation && !isLocating) {
      handleUseCurrentLocation();
    }
  };

  const handleReviewSummaryChange = useCallback((turfId, summary) => {
    if (!turfId) return;
    setReviewSummaryByTurf((prev) => ({
      ...prev,
      [turfId]: summary,
    }));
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
        className="relative h-130 rounded-3xl overflow-hidden bg-center bg-cover"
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
          <Link
            to="/book"
            className="bg-green-500 hover:bg-green-600 px-7 py-3 rounded-full w-fit font-semibold text-black"
          >
            Book Now
          </Link>
        </div>
      </section>

      {/* POPULAR TURFS */}
      <section className="mt-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-8">
          <h2 className="text-2xl font-semibold">
            {viewMode === "all" ? "All Turfs" : "Popular Turfs Near You"}
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {/* <button
              type="button"
              onClick={handleUseCurrentLocation}
              className={`text-black px-5 py-2 rounded-full font-semibold transition hover:cursor-pointer ${
                viewMode === "nearby"
                  ? "bg-green-600 text-white hover:bg-green-700"
                  : "bg-green-500 hover:bg-green-600"
              }`}
            >
              Use Current Location
            </button> */}
            <button
              type="button"
              onClick={handleShowNearbyTurfs}
              className={`px-5 py-2 rounded-full font-semibold transition hover:cursor-pointer ${
                viewMode === "nearby"
                  ? "bg-green-600 text-white"
                  : "bg-gray-200 text-gray-800 hover:bg-gray-300"
              }`}
            >
              Nearby Turfs
            </button>
            <button
              type="button"
              onClick={handleShowAllTurfs}
              className={`px-5 py-2 rounded-full font-semibold transition hover:cursor-pointer ${
                viewMode === "all"
                  ? "bg-green-600 text-white"
                  : "bg-gray-200 text-gray-800 hover:bg-gray-300"
              }`}
            >
              All Turfs
            </button>
          </div>
          {isLocating && viewMode === "nearby" && (
            <p className="text-sm text-slate-600 mt-2">
              Detecting your location...
            </p>
          )}
          {locationError && viewMode === "nearby" && (
            <p className="text-sm text-red-600 mt-2">{locationError}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {visibleTurfs.map((turf) => {
            const primarySport = turf.primarySport || turf.sport_type || "";
            const sportParam = primarySport
              ? `&sport=${encodeURIComponent(primarySport)}`
              : "";
            const isBookable =
              turf.status === "active" && turf.open_time && turf.close_time;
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
                className="group relative h-105 rounded-3xl overflow-hidden shadow-xl"
              >
                {/* IMAGE */}
                <img
                  src={turf.image || "https://via.placeholder.com/400"}
                  alt={turf.name || "Turf"}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />

                {/* OVERLAY */}
                <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-transparent" />

                {/* TOP BADGES */}
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="bg-green-500 text-black text-xs px-3 py-1 rounded-full font-semibold">
                    {(turf.sport_type || "SPORT").toUpperCase()}
                  </span>
                  <span className="bg-black/60 text-white text-xs px-3 py-1 rounded-full font-semibold">
                    ⭐ {reviewLabel}
                  </span>
                  {/* {turf.distance !== null && viewMode === "nearby" && (
                    <span className="bg-blue-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
                      {turf.distance} km
                    </span>
                  )} */}

                  {turf.distance !== null && (
                    <span className="bg-blue-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
                      {turf.distance} km
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setActiveReviewTurf(turf);
                  }}
                  className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow hover:bg-white hover:cursor-pointer"
                >
                  Review
                  <span className="ml-1 text-[11px] text-slate-600">
                    ({reviewCount})
                  </span>
                </button>

                {/* CONTENT */}
                <div className="absolute bottom-0 w-full p-6 text-white">
                  <h3 className="text-xl font-bold mb-1">
                    {turf.name || "Unnamed Turf"}
                  </h3>

                  <p className="text-sm opacity-90 text-white mb-3">
                    📍
                    {turf.address?.street_address ||
                      "Address not available"},{" "}
                    {turf.address?.city || "City N/A"},{" "}
                    {turf.address?.state || "State N/A"}, <br />
                    <span className="ml-5">
                      {turf.address?.district || "district N/A"},{" "}
                      {turf.address?.pincode || "pincode N/A"}
                    </span>
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-sm opacity-95">
                    <p>
                      ⏰ {formatTime(turf.open_time)} To{" "}
                      {formatTime(turf.close_time)}
                    </p>

                    <p>📦 Boxes: {turf.total_boxes ?? 0}</p>
                  </div>

                  <div className="flex justify-between items-center mt-2 ml-1 gap-2">
                    <div className="text-xs sm:text-sm">
                      <p className="font-semibold">Grounds:</p>
                      {turf.sportsList.length === 0 ? (
                        <p className="opacity-80">N/A</p>
                      ) : (
                        <div className="mt-1 flex gap-2">
                          {turf.sportsList.map((sport) => (
                            <span
                              key={`${turf.id}-${sport}`}
                              className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <span className="flex text-xs sm:text-xs pb-1 px-2 py-0.5 rounded-full bg-[#000000]">
                                {sport}
                              </span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end ">
                    <Link
                      to={`/slot?turf=${turf.id}${sportParam}`}
                      className={`mt-3 py-2 px-4 rounded-lg font-semibold transition flex items-center justify-center gap-2 whitespace-nowrap ${
                        isBookable
                          ? "bg-green-600 text-white hover:bg-green-700"
                          : "bg-gray-300 text-gray-600 cursor-not-allowed pointer-events-none"
                      }`}
                      aria-disabled={!isBookable}
                    >
                      View Slots
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {!isLocating && activeListLength === 0 && (
          <p className="text-center text-gray-500 mt-12">
            {viewMode === "nearby" && userLocation
              ? "No turfs found near your current location."
              : viewMode === "nearby" && !userLocation
                ? "Unable to detect your location. Please click 'Use Current Location' or try 'All Turfs'."
                : "No turfs available right now"}
          </p>
        )}

        {canShowMore && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={handleShowMore}
              className="bg-green-500 hover:bg-green-600 text-black font-semibold px-6 py-2 rounded-full transition"
            >
              Show More ({visibleTurfs.length} of {activeListLength})
            </button>
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="mt-24 mb-24 bg-black text-white rounded-3xl p-12 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Play?</h2>
        <p className="mb-6 opacity-90">Book your turf in seconds.</p>

        <Link
          to="/book"
          className="bg-green-500 px-9 py-3 rounded-full font-semibold text-black hover:bg-green-600"
        >
          Find Turf
        </Link>
      </section>

      <TurfReviewModal
        turf={activeReviewTurf}
        isOpen={Boolean(activeReviewTurf)}
        onClose={() => setActiveReviewTurf(null)}
        onSummaryChange={handleReviewSummaryChange}
      />
    </div>
  );
}

export default Home;
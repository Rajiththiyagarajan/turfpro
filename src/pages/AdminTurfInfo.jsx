// import React, { useEffect, useMemo, useState } from "react";
// import { useSelector } from "react-redux";
// import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
// import {
//   useCreateGroundMutation,
//   useDeleteGroundMutation,
//   useDeleteTurfMutation,
//   useGetGroundsQuery,
//   useGetTurfDetailQuery,
//   useUpdateGroundMutation,
//   useUpdateTurfMutation,
// } from "../services/turfApi";

// const toTitle = (value) => {
//   if (!value) return "-";
//   return String(value)
//     .replace(/_/g, " ")
//     .replace(/\b\w/g, (c) => c.toUpperCase());
// };

// const toDisplayText = (value) => {
//   if (value == null || value === "") return "-";
//   if (
//     typeof value === "string" ||
//     typeof value === "number" ||
//     typeof value === "boolean"
//   ) {
//     return String(value);
//   }
//   return "-";
// };

// const getAddressText = (address) => {
//   if (!address) return "-";
//   if (typeof address === "string") return address;
//   if (typeof address !== "object") return "-";

//   const parts = [
//     address.street_address,
//     address.district,
//     address.city,
//     address.state,
//     address.country,
//     address.pincode,
//   ]
//     .map((v) => String(v || "").trim())
//     .filter(Boolean);

//   return parts.length > 0 ? parts.join(", ") : "-";
// };

// const getGroundTurfId = (ground) =>
//   String(ground?.turf_id ?? ground?.turf?.id ?? ground?.turf ?? "");

// const firstPresent = (...values) =>
//   values.find((value) => value !== undefined && value !== null && value !== "");

// const getErrorMessage = (err, fallback) => {
//   const detail = err?.data?.detail;
//   if (typeof detail === "string" && detail.trim()) return detail;
//   if (Array.isArray(detail)) return detail.join(", ");
//   if (detail && typeof detail === "object") {
//     const first = Object.values(detail).flat().filter(Boolean)[0];
//     if (typeof first === "string" && first.trim()) return first;
//   }
//   const message = err?.data?.message;
//   if (typeof message === "string" && message.trim()) return message;
//   return fallback;
// };

// const parseSportsInput = (value) =>
//   Array.from(
//     new Set(
//       String(value || "")
//         .split(/[\n,]/)
//         .map((item) => item.trim())
//         .filter(Boolean),
//     ),
//   );

// const sportOptions = [
//   "badminton",
//   "basketball",
//   "cricket",
//   "football",
//   "cricket_football",
//   "tennis",
// ];

// export default function AdminTurfInfo() {
//   const user = useSelector((state) => state.auth.user);
//   const navigate = useNavigate();
//   const { turfId } = useParams();
//   const [actionError, setActionError] = useState("");
//   const [actionNotice, setActionNotice] = useState("");
//   const [groundActionError, setGroundActionError] = useState("");
//   const [groundActionNotice, setGroundActionNotice] = useState("");
//   const [newGroundForm, setNewGroundForm] = useState({
//     name: "",
//     sport_type: "badminton",
//     price_per_hour: "",
//   });
//   const [editingGroundId, setEditingGroundId] = useState(null);
//   const [groundEditForm, setGroundEditForm] = useState({
//     name: "",
//     sport_type: "badminton",
//     price_per_hour: "",
//   });
//   const [form, setForm] = useState({
//     name: "",
//     location: "",
//     status: "",
//     open_time: "",
//     close_time: "",
//     sports_input: "",
//     street_address: "",
//     district: "",
//     city: "",
//     state: "",
//     country: "",
//     pincode: "",
//     latitude: "",
//     longitude: "",
//     region: "",
//   });

//   const {
//     data: turf,
//     isLoading,
//     isError,
//     error,
//     refetch,
//   } = useGetTurfDetailQuery(turfId, { skip: !turfId });
//   const { data: groundsData, refetch: refetchGrounds } = useGetGroundsQuery(
//     { turfId },
//     { skip: !turfId },
//   );
//   const [updateTurf, { isLoading: isSaving }] = useUpdateTurfMutation();
//   const [deleteTurf, { isLoading: isDeleting }] = useDeleteTurfMutation();
//   const [createGround, { isLoading: isAddingGround }] =
//     useCreateGroundMutation();
//   const [updateGround, { isLoading: isSavingGround }] =
//     useUpdateGroundMutation();
//   const [deleteGround, { isLoading: isDeletingGround }] =
//     useDeleteGroundMutation();

//   useEffect(() => {
//     if (!turf) return;

//     const sportValues = [
//       ...(Array.isArray(turf?.sports) ? turf.sports : []),
//       turf?.sport_type,
//       turf?.sport,
//     ]
//       .map((s) => String(s || "").trim())
//       .filter(Boolean);

//     const uniqueSports = Array.from(new Set(sportValues));

//     setForm({
//       name: turf?.name || "",
//       location: turf?.location || "",
//       status: turf?.status || "",
//       open_time: turf?.open_time || "",
//       close_time: turf?.close_time || "",
//       sports_input: uniqueSports.join(", "),
//       street_address: turf?.address?.street_address || "",
//       district: turf?.address?.district || "",
//       city: turf?.address?.city || "",
//       state: turf?.address?.state || "",
//       country: turf?.address?.country || "",
//       pincode: turf?.address?.pincode || "",
//       latitude: (() => {
//         const value = firstPresent(
//           turf?.address?.latitude,
//           turf?.address?.lat,
//           turf?.latitude,
//           turf?.lat,
//         );
//         return value != null ? String(value) : "";
//       })(),
//       longitude: (() => {
//         const value = firstPresent(
//           turf?.address?.longitude,
//           turf?.address?.lng,
//           turf?.address?.lon,
//           turf?.longitude,
//           turf?.lng,
//           turf?.lon,
//         );
//         return value != null ? String(value) : "";
//       })(),
//       region:
//         firstPresent(
//           turf?.address?.region,
//           turf?.address?.region_name,
//           turf?.region,
//           turf?.region_name,
//         ) || "",
//     });
//   }, [turf]);

//   const grounds = useMemo(() => {
//     const fromDetail = [
//       ...(Array.isArray(turf?.grounds) ? turf.grounds : []),
//       ...(Array.isArray(turf?.grounds_list) ? turf.grounds_list : []),
//       ...(Array.isArray(turf?.ground_set) ? turf.ground_set : []),
//     ];

//     const fromApi = Array.isArray(groundsData)
//       ? groundsData
//       : Array.isArray(groundsData?.results)
//         ? groundsData.results
//         : Array.isArray(groundsData?.grounds)
//           ? groundsData.grounds
//           : [];

//     const merged = [...fromDetail, ...fromApi];
//     const map = new Map();

//     merged.forEach((ground, idx) => {
//       const key = String(ground?.id ?? ground?.ground_id ?? `idx-${idx}`);
//       if (!map.has(key)) map.set(key, ground);
//     });

//     return Array.from(map.values()).filter((ground) => {
//       const groundTurfId = getGroundTurfId(ground);
//       return !groundTurfId || groundTurfId === String(turfId);
//     });
//   }, [groundsData, turf, turfId]);

//   const sports = useMemo(() => {
//     const fromTurf = [
//       turf?.sport_type,
//       turf?.sport,
//       ...(Array.isArray(turf?.sports) ? turf.sports : []),
//     ]
//       .map((s) => String(s || "").trim())
//       .filter(Boolean);

//     const fromGrounds = grounds
//       .map((g) => g?.sport_type ?? g?.sport)
//       .map((s) => String(s || "").trim())
//       .filter(Boolean);

//     return Array.from(new Set([...fromTurf, ...fromGrounds]));
//   }, [grounds, turf]);

//   const handleUpdate = async () => {
//     setActionError("");
//     setActionNotice("");

//     const sportsList = parseSportsInput(form.sports_input);
//     const payload = {
//       name: form.name,
//       location: form.location,
//       status: form.status,
//       open_time: form.open_time,
//       close_time: form.close_time,
//       sport_type: sportsList[0] || turf?.sport_type || "",
//       sports: sportsList,
//       address: {
//         street_address: form.street_address,
//         district: form.district,
//         city: form.city,
//         state: form.state,
//         country: form.country,
//         pincode: form.pincode,
//         latitude: form.latitude,
//         longitude: form.longitude,
//         region: form.region,
//       },
//     };

//     try {
//       await updateTurf({ turfId, ...payload }).unwrap();
//       setActionNotice("Turf details updated.");
//       refetch();
//     } catch (err) {
//       setActionError(getErrorMessage(err, "Failed to update turf details."));
//     }
//   };

//   const handleDelete = async () => {
//     setActionError("");
//     setActionNotice("");
//     const ok = window.confirm(`Delete turf \"${turf?.name || `#${turfId}`}\"?`);
//     if (!ok) return;

//     try {
//       await deleteTurf(turfId).unwrap();
//       navigate("/admin/turfs");
//     } catch (err) {
//       setActionError(getErrorMessage(err, "Failed to delete turf."));
//     }
//   };

//   if (!user) return <Navigate to="/" replace />;
//   if (user.role !== "admin") {
//     return (
//       <div className="max-w-4xl mx-auto px-4 py-16 text-center">
//         <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
//         <p className="text-gray-600 mt-2">Admin access only.</p>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50 pt-10">
//       <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
//         <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
//           <Link
//             to={`/admin/turfs/${turfId}`}
//             className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//           >
//             {"<-"} Back to Turf Panel
//           </Link>
//           <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
//             Turf Details: {turf?.name || `#${turfId}`}
//           </h1>
//         </div>

//         {isLoading ? (
//           <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//             <p className="text-sm text-slate-500">Loading turf details...</p>
//           </div>
//         ) : isError ? (
//           <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 shadow-sm">
//             <p className="text-sm text-rose-700">
//               Failed to load turf details.
//               {error?.status ? ` Status: ${error.status}.` : ""}
//             </p>
//           </div>
//         ) : (
//           <div className="space-y-6">
//             <div className="grid gap-6 md:grid-cols-2">
//               <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//                 <h3 className="text-lg font-semibold text-slate-900">
//                   Basic Info
//                 </h3>
//                 <div className="mt-3 space-y-2 text-sm text-slate-700">
//                   <p>
//                     <strong>ID:</strong> #{turf?.id || turfId}
//                   </p>
//                   <p>
//                     <strong>Name:</strong> {toDisplayText(turf?.name)}
//                   </p>
//                   <p>
//                     <strong>Status:</strong> {toTitle(turf?.status)}
//                   </p>
//                   <p>
//                     <strong>Open Time:</strong> {toDisplayText(turf?.open_time)}
//                   </p>
//                   <p>
//                     <strong>Close Time:</strong>{" "}
//                     {toDisplayText(turf?.close_time)}
//                   </p>
//                 </div>
//               </div>

//               <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//                 <h3 className="text-lg font-semibold text-slate-900">
//                   Location
//                 </h3>
//                 <div className="mt-3 space-y-2 text-sm text-slate-700">
//                   <p>
//                     <strong>Location:</strong> {toDisplayText(turf?.location)}
//                   </p>
//                   <p>
//                     <strong>Address:</strong> {getAddressText(turf?.address)}
//                   </p>
//                   <p>
//                     <strong>City:</strong> {toDisplayText(turf?.address?.city)}
//                   </p>
//                   <p>
//                     <strong>State:</strong>{" "}
//                     {toDisplayText(turf?.address?.state)}
//                   </p>
//                   <p>
//                     <strong>Region:</strong>{" "}
//                     {toDisplayText(
//                       firstPresent(
//                         turf?.address?.region,
//                         turf?.address?.region_name,
//                         turf?.region,
//                         turf?.region_name,
//                         form.region,
//                       ),
//                     )}
//                   </p>
//                   <p>
//                     <strong>Latitude:</strong>{" "}
//                     {toDisplayText(
//                       firstPresent(
//                         turf?.address?.latitude,
//                         turf?.address?.lat,
//                         turf?.latitude,
//                         turf?.lat,
//                         form.latitude,
//                       ),
//                     )}
//                   </p>
//                   <p>
//                     <strong>Longitude:</strong>{" "}
//                     {toDisplayText(
//                       firstPresent(
//                         turf?.address?.longitude,
//                         turf?.address?.lng,
//                         turf?.address?.lon,
//                         turf?.longitude,
//                         turf?.lng,
//                         turf?.lon,
//                         form.longitude,
//                       ),
//                     )}
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//               <div className="flex items-center justify-between gap-3">
//                 <h3 className="text-lg font-semibold text-slate-900">
//                   Manage Turf
//                 </h3>
//                 <button
//                   type="button"
//                   disabled={isDeleting}
//                   onClick={handleDelete}
//                   className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
//                 >
//                   {isDeleting ? "Deleting..." : "Delete Turf"}
//                 </button>
//               </div>

//               {actionError && (
//                 <p className="mt-3 text-sm text-rose-700">{actionError}</p>
//               )}
//               {actionNotice && (
//                 <p className="mt-3 text-sm font-semibold text-emerald-700">
//                   {actionNotice}
//                 </p>
//               )}

//               <div className="mt-4 grid gap-4 sm:grid-cols-2">
//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Turf Name
//                   </span>
//                   <input
//                     value={form.name}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, name: e.target.value }))
//                     }
//                     placeholder="Turf name"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Location
//                   </span>
//                   <input
//                     value={form.location}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, location: e.target.value }))
//                     }
//                     placeholder="Location"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Status
//                   </span>
//                   <input
//                     value={form.status}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, status: e.target.value }))
//                     }
//                     placeholder="Status"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Sports
//                   </span>
//                   <input
//                     value={form.sports_input}
//                     onChange={(e) =>
//                       setForm((prev) => ({
//                         ...prev,
//                         sports_input: e.target.value,
//                       }))
//                     }
//                     placeholder="Sports (comma separated)"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Open Time
//                   </span>
//                   <input
//                     type="time"
//                     value={form.open_time}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, open_time: e.target.value }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Close Time
//                   </span>
//                   <input
//                     type="time"
//                     value={form.close_time}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, close_time: e.target.value }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Street Address
//                   </span>
//                   <input
//                     value={form.street_address}
//                     onChange={(e) =>
//                       setForm((prev) => ({
//                         ...prev,
//                         street_address: e.target.value,
//                       }))
//                     }
//                     placeholder="Street address"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     District
//                   </span>
//                   <input
//                     value={form.district}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, district: e.target.value }))
//                     }
//                     placeholder="District"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     City
//                   </span>
//                   <input
//                     value={form.city}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, city: e.target.value }))
//                     }
//                     placeholder="City"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     State
//                   </span>
//                   <input
//                     value={form.state}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, state: e.target.value }))
//                     }
//                     placeholder="State"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Country
//                   </span>
//                   <input
//                     value={form.country}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, country: e.target.value }))
//                     }
//                     placeholder="Country"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Pincode
//                   </span>
//                   <input
//                     value={form.pincode}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, pincode: e.target.value }))
//                     }
//                     placeholder="Pincode"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Latitude
//                   </span>
//                   <input
//                     type="number"
//                     step="0.000001"
//                     value={form.latitude}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, latitude: e.target.value }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Longitude
//                   </span>
//                   <input
//                     type="number"
//                     step="0.000001"
//                     value={form.longitude}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, longitude: e.target.value }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1 sm:col-span-2">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Region
//                   </span>
//                   <input
//                     value={form.region}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, region: e.target.value }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>
//               </div>

//               <button
//                 type="button"
//                 disabled={isSaving}
//                 onClick={handleUpdate}
//                 className="mt-4 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
//               >
//                 {isSaving ? "Updating..." : "Update Turf Details"}
//               </button>
//             </div>

//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//               <div className="flex flex-wrap items-center justify-between gap-3">
//                 <h3 className="text-lg font-semibold text-slate-900">
//                   Grounds
//                 </h3>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setGroundActionError("");
//                     setGroundActionNotice("");
//                     refetchGrounds();
//                   }}
//                   className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                 >
//                   Refresh Grounds
//                 </button>
//               </div>
//               {groundActionError && (
//                 <p className="mt-3 text-sm text-rose-700">
//                   {groundActionError}
//                 </p>
//               )}
//               {groundActionNotice && (
//                 <p className="mt-3 text-sm font-semibold text-emerald-700">
//                   {groundActionNotice}
//                 </p>
//               )}
//               <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
//                 <h4 className="text-sm font-semibold text-slate-900">
//                   Add New Ground
//                 </h4>
//                 <div className="mt-3 grid gap-3 sm:grid-cols-3">
//                   <input
//                     value={newGroundForm.name}
//                     onChange={(e) =>
//                       setNewGroundForm((prev) => ({
//                         ...prev,
//                         name: e.target.value,
//                       }))
//                     }
//                     placeholder="Ground name"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                   <select
//                     value={newGroundForm.sport_type}
//                     onChange={(e) =>
//                       setNewGroundForm((prev) => ({
//                         ...prev,
//                         sport_type: e.target.value,
//                       }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   >
//                     {sportOptions.map((sport) => (
//                       <option key={sport} value={sport}>
//                         {sport.replace(/_/g, " ")}
//                       </option>
//                     ))}
//                   </select>
//                   <input
//                     type="number"
//                     min="0"
//                     value={newGroundForm.price_per_hour}
//                     onChange={(e) =>
//                       setNewGroundForm((prev) => ({
//                         ...prev,
//                         price_per_hour: e.target.value,
//                       }))
//                     }
//                     placeholder="Price per hour"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </div>
//                 <button
//                   type="button"
//                   disabled={isAddingGround}
//                   onClick={async () => {
//                     setGroundActionError("");
//                     setGroundActionNotice("");
//                     if (
//                       !newGroundForm.name.trim() ||
//                       !newGroundForm.sport_type ||
//                       !newGroundForm.price_per_hour
//                     ) {
//                       setGroundActionError(
//                         "Please fill all new ground fields.",
//                       );
//                       return;
//                     }
//                     try {
//                       await createGround({
//                         turf: Number(turfId),
//                         name: newGroundForm.name.trim(),
//                         sport_type: newGroundForm.sport_type,
//                         price_per_hour: Number(newGroundForm.price_per_hour),
//                       }).unwrap();
//                       setGroundActionNotice("Ground added.");
//                       setNewGroundForm((prev) => ({
//                         ...prev,
//                         name: "",
//                         price_per_hour: "",
//                       }));
//                       refetchGrounds();
//                     } catch (err) {
//                       setGroundActionError(
//                         getErrorMessage(err, "Failed to add ground."),
//                       );
//                     }
//                   }}
//                   className="mt-3 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
//                 >
//                   {isAddingGround ? "Adding..." : "Add Ground"}
//                 </button>
//               </div>
//               {grounds.length === 0 ? (
//                 <p className="mt-3 text-sm text-slate-500">No grounds found.</p>
//               ) : (
//                 <div className="mt-4 overflow-x-auto">
//                   <table className="w-full min-w-190 text-left text-sm">
//                     <thead>
//                       <tr className="border-b border-slate-200 text-slate-500">
//                         <th className="py-2">ID</th>
//                         <th className="py-2">Name</th>
//                         <th className="py-2">Sport</th>
//                         <th className="py-2">Price/Hour</th>
//                         <th className="py-2">Action</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {grounds.map((ground, index) => (
//                         <tr
//                           key={String(
//                             ground?.id ?? ground?.ground_id ?? `row-${index}`,
//                           )}
//                           className="border-b border-slate-100"
//                         >
//                           <td className="py-3 font-semibold text-slate-900">
//                             #{ground?.id ?? ground?.ground_id ?? "-"}
//                           </td>
//                           <td className="py-3 text-slate-700">
//                             {String(editingGroundId) === String(ground?.id) ? (
//                               <input
//                                 value={groundEditForm.name}
//                                 onChange={(e) =>
//                                   setGroundEditForm((prev) => ({
//                                     ...prev,
//                                     name: e.target.value,
//                                   }))
//                                 }
//                                 className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                               />
//                             ) : (
//                               toDisplayText(ground?.name)
//                             )}
//                           </td>
//                           <td className="py-3 text-slate-700">
//                             {String(editingGroundId) === String(ground?.id) ? (
//                               <select
//                                 value={groundEditForm.sport_type}
//                                 onChange={(e) =>
//                                   setGroundEditForm((prev) => ({
//                                     ...prev,
//                                     sport_type: e.target.value,
//                                   }))
//                                 }
//                                 className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                               >
//                                 {sportOptions.map((sport) => (
//                                   <option key={sport} value={sport}>
//                                     {sport.replace(/_/g, " ")}
//                                   </option>
//                                 ))}
//                               </select>
//                             ) : (
//                               toTitle(ground?.sport_type || ground?.sport)
//                             )}
//                           </td>
//                           <td className="py-3 text-slate-700">
//                             {String(editingGroundId) === String(ground?.id) ? (
//                               <input
//                                 type="number"
//                                 min="0"
//                                 value={groundEditForm.price_per_hour}
//                                 onChange={(e) =>
//                                   setGroundEditForm((prev) => ({
//                                     ...prev,
//                                     price_per_hour: e.target.value,
//                                   }))
//                                 }
//                                 className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                               />
//                             ) : (
//                               (ground?.price_per_hour ?? "-")
//                             )}
//                           </td>
//                           <td className="py-3">
//                             {String(editingGroundId) === String(ground?.id) ? (
//                               <div className="flex flex-wrap gap-2">
//                                 <button
//                                   type="button"
//                                   disabled={isSavingGround}
//                                   onClick={async () => {
//                                     setGroundActionError("");
//                                     setGroundActionNotice("");
//                                     try {
//                                       await updateGround({
//                                         groundId: ground.id,
//                                         name: groundEditForm.name,
//                                         sport_type: groundEditForm.sport_type,
//                                         price_per_hour: Number(
//                                           groundEditForm.price_per_hour,
//                                         ),
//                                       }).unwrap();
//                                       setGroundActionNotice("Ground updated.");
//                                       setEditingGroundId(null);
//                                       refetchGrounds();
//                                     } catch (err) {
//                                       setGroundActionError(
//                                         getErrorMessage(
//                                           err,
//                                           "Failed to update ground.",
//                                         ),
//                                       );
//                                     }
//                                   }}
//                                   className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
//                                 >
//                                   {isSavingGround ? "Saving..." : "Save"}
//                                 </button>
//                                 <button
//                                   type="button"
//                                   onClick={() => setEditingGroundId(null)}
//                                   className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                                 >
//                                   Cancel
//                                 </button>
//                               </div>
//                             ) : (
//                               <div className="flex flex-wrap gap-2">
//                                 <button
//                                   type="button"
//                                   onClick={() => {
//                                     setEditingGroundId(ground.id);
//                                     setGroundEditForm({
//                                       name: ground?.name || "",
//                                       sport_type:
//                                         ground?.sport_type || "badminton",
//                                       price_per_hour: String(
//                                         ground?.price_per_hour ?? "",
//                                       ),
//                                     });
//                                   }}
//                                   className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                                 >
//                                   Edit
//                                 </button>
//                                 <button
//                                   type="button"
//                                   disabled={isDeletingGround}
//                                   onClick={async () => {
//                                     setGroundActionError("");
//                                     setGroundActionNotice("");
//                                     const ok = window.confirm(
//                                       `Delete ground "${ground?.name || `#${ground?.id}`}"?`,
//                                     );
//                                     if (!ok) return;
//                                     try {
//                                       await deleteGround(ground.id).unwrap();
//                                       setGroundActionNotice("Ground deleted.");
//                                       refetchGrounds();
//                                     } catch (err) {
//                                       setGroundActionError(
//                                         getErrorMessage(
//                                           err,
//                                           "Failed to delete ground.",
//                                         ),
//                                       );
//                                     }
//                                   }}
//                                   className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
//                                 >
//                                   {isDeletingGround ? "Deleting..." : "Delete"}
//                                 </button>
//                               </div>
//                             )}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// import React, { useEffect, useMemo, useState } from "react";
// import { useSelector } from "react-redux";
// import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
// import {
//   useCreateGroundMutation,
//   useDeleteGroundMutation,
//   useDeleteTurfMutation,
//   useGetGroundsQuery,
//   useGetTurfDetailQuery,
//   useUpdateGroundMutation,
//   useUpdateTurfMutation,
// } from "../services/turfApi";

// const toTitle = (value) => {
//   if (!value) return "-";
//   return String(value)
//     .replace(/_/g, " ")
//     .replace(/\b\w/g, (c) => c.toUpperCase());
// };

// const toDisplayText = (value) => {
//   if (value == null || value === "") return "-";
//   if (
//     typeof value === "string" ||
//     typeof value === "number" ||
//     typeof value === "boolean"
//   ) {
//     return String(value);
//   }
//   return "-";
// };

// const getAddressText = (address) => {
//   if (!address) return "-";
//   if (typeof address === "string") return address;
//   if (typeof address !== "object") return "-";

//   const parts = [
//     address.street_address,
//     address.district,
//     address.city,
//     address.state,
//     address.country,
//     address.pincode,
//   ]
//     .map((v) => String(v || "").trim())
//     .filter(Boolean);

//   return parts.length > 0 ? parts.join(", ") : "-";
// };

// const getGroundTurfId = (ground) =>
//   String(ground?.turf_id ?? ground?.turf?.id ?? ground?.turf ?? "");

// const firstPresent = (...values) =>
//   values.find((value) => value !== undefined && value !== null && value !== "");

// const getErrorMessage = (err, fallback) => {
//   const detail = err?.data?.detail;
//   if (typeof detail === "string" && detail.trim()) return detail;
//   if (Array.isArray(detail)) return detail.join(", ");
//   if (detail && typeof detail === "object") {
//     const first = Object.values(detail).flat().filter(Boolean)[0];
//     if (typeof first === "string" && first.trim()) return first;
//   }
//   const message = err?.data?.message;
//   if (typeof message === "string" && message.trim()) return message;
//   return fallback;
// };

// const parseSportsInput = (value) =>
//   Array.from(
//     new Set(
//       String(value || "")
//         .split(/[\n,]/)
//         .map((item) => item.trim())
//         .filter(Boolean),
//     ),
//   );

// const sportOptions = [
//   "badminton",
//   "basketball",
//   "cricket",
//   "football",
//   "cricket_football",
//   "tennis",
// ];

// export default function AdminTurfInfo() {
//   const user = useSelector((state) => state.auth.user);
//   const navigate = useNavigate();
//   const { turfId } = useParams();
//   const [actionError, setActionError] = useState("");
//   const [actionNotice, setActionNotice] = useState("");
//   const [groundActionError, setGroundActionError] = useState("");
//   const [groundActionNotice, setGroundActionNotice] = useState("");
//   const [newGroundForm, setNewGroundForm] = useState({
//     name: "",
//     sport_type: "badminton",
//     price_per_hour: "",
//   });
//   const [editingGroundId, setEditingGroundId] = useState(null);
//   const [groundEditForm, setGroundEditForm] = useState({
//     name: "",
//     sport_type: "badminton",
//     price_per_hour: "",
//   });
//   const [form, setForm] = useState({
//     name: "",
//     location: "",
//     status: "",
//     open_time: "",
//     close_time: "",
//     sports_input: "",
//     street_address: "",
//     district: "",
//     city: "",
//     state: "",
//     country: "",
//     pincode: "",
//     latitude: "",
//     longitude: "",
//     region: "",
//   });
//   const [imageFile, setImageFile] = useState(null);
//   const [imagePreview, setImagePreview] = useState("");

//   const {
//     data: turf,
//     isLoading,
//     isError,
//     error,
//     refetch,
//   } = useGetTurfDetailQuery(turfId, { skip: !turfId });
//   const { data: groundsData, refetch: refetchGrounds } = useGetGroundsQuery(
//     { turfId },
//     { skip: !turfId },
//   );
//   const [updateTurf, { isLoading: isSaving }] = useUpdateTurfMutation();
//   const [deleteTurf, { isLoading: isDeleting }] = useDeleteTurfMutation();
//   const [createGround, { isLoading: isAddingGround }] =
//     useCreateGroundMutation();
//   const [updateGround, { isLoading: isSavingGround }] =
//     useUpdateGroundMutation();
//   const [deleteGround, { isLoading: isDeletingGround }] =
//     useDeleteGroundMutation();

//   useEffect(() => {
//     if (!turf) return;

//     const sportValues = [
//       ...(Array.isArray(turf?.sports) ? turf.sports : []),
//       turf?.sport_type,
//       turf?.sport,
//     ]
//       .map((s) => String(s || "").trim())
//       .filter(Boolean);

//     const uniqueSports = Array.from(new Set(sportValues));

//     setForm({
//       name: turf?.name || "",
//       location: turf?.location || "",
//       status: turf?.status || "",
//       open_time: turf?.open_time || "",
//       close_time: turf?.close_time || "",
//       sports_input: uniqueSports.join(", "),
//       street_address: turf?.address?.street_address || "",
//       district: turf?.address?.district || "",
//       city: turf?.address?.city || "",
//       state: turf?.address?.state || "",
//       country: turf?.address?.country || "",
//       pincode: turf?.address?.pincode || "",
//       latitude: (() => {
//         const value = firstPresent(
//           turf?.address?.latitude,
//           turf?.address?.lat,
//           turf?.latitude,
//           turf?.lat,
//         );
//         return value != null ? String(value) : "";
//       })(),
//       longitude: (() => {
//         const value = firstPresent(
//           turf?.address?.longitude,
//           turf?.address?.lng,
//           turf?.address?.lon,
//           turf?.longitude,
//           turf?.lng,
//           turf?.lon,
//         );
//         return value != null ? String(value) : "";
//       })(),
//       region:
//         firstPresent(
//           turf?.address?.region,
//           turf?.address?.region_name,
//           turf?.region,
//           turf?.region_name,
//         ) || "",
//     });

//     // Set image preview if turf has image
//     if (turf?.image) {
//       setImagePreview(turf.image);
//     }
//   }, [turf]);

//   const grounds = useMemo(() => {
//     const fromDetail = [
//       ...(Array.isArray(turf?.grounds) ? turf.grounds : []),
//       ...(Array.isArray(turf?.grounds_list) ? turf.grounds_list : []),
//       ...(Array.isArray(turf?.ground_set) ? turf.ground_set : []),
//     ];

//     const fromApi = Array.isArray(groundsData)
//       ? groundsData
//       : Array.isArray(groundsData?.results)
//         ? groundsData.results
//         : Array.isArray(groundsData?.grounds)
//           ? groundsData.grounds
//           : [];

//     const merged = [...fromDetail, ...fromApi];
//     const map = new Map();

//     merged.forEach((ground, idx) => {
//       const key = String(ground?.id ?? ground?.ground_id ?? `idx-${idx}`);
//       if (!map.has(key)) map.set(key, ground);
//     });

//     return Array.from(map.values()).filter((ground) => {
//       const groundTurfId = getGroundTurfId(ground);
//       return !groundTurfId || groundTurfId === String(turfId);
//     });
//   }, [groundsData, turf, turfId]);

//   const sports = useMemo(() => {
//     const fromTurf = [
//       turf?.sport_type,
//       turf?.sport,
//       ...(Array.isArray(turf?.sports) ? turf.sports : []),
//     ]
//       .map((s) => String(s || "").trim())
//       .filter(Boolean);

//     const fromGrounds = grounds
//       .map((g) => g?.sport_type ?? g?.sport)
//       .map((s) => String(s || "").trim())
//       .filter(Boolean);

//     return Array.from(new Set([...fromTurf, ...fromGrounds]));
//   }, [grounds, turf]);

//   const handleImageChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       setImageFile(file);
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setImagePreview(reader.result);
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const getCurrentLocation = () => {
//     if (navigator.geolocation) {
//       navigator.geolocation.getCurrentPosition(
//         (position) => {
//           setForm((prev) => ({
//             ...prev,
//             latitude: position.coords.latitude.toString(),
//             longitude: position.coords.longitude.toString(),
//           }));
//           setActionNotice("Current location coordinates added.");
//         },
//         (error) => {
//           setActionError("Failed to get current location: " + error.message);
//         },
//       );
//     } else {
//       setActionError("Geolocation is not supported by your browser.");
//     }
//   };

//   const handleUpdate = async () => {
//     setActionError("");
//     setActionNotice("");

//     const sportsList = parseSportsInput(form.sports_input);

//     // Create FormData for image upload
//     const formData = new FormData();
//     formData.append("name", form.name);
//     formData.append("location", form.location);
//     formData.append("status", form.status);
//     formData.append("open_time", form.open_time);
//     formData.append("close_time", form.close_time);
//     formData.append("sport_type", sportsList[0] || turf?.sport_type || "");
//     formData.append("sports", JSON.stringify(sportsList));

//     // Append address fields
//     formData.append("address[street_address]", form.street_address);
//     formData.append("address[district]", form.district);
//     formData.append("address[city]", form.city);
//     formData.append("address[state]", form.state);
//     formData.append("address[country]", form.country);
//     formData.append("address[pincode]", form.pincode);
//     formData.append("address[latitude]", form.latitude);
//     formData.append("address[longitude]", form.longitude);
//     formData.append("address[region]", form.region);

//     // Append image if selected
//     if (imageFile) {
//       formData.append("image", imageFile);
//     }

//     try {
//       await updateTurf({ turfId, ...formData }).unwrap();
//       setActionNotice("Turf details updated.");
//       setImageFile(null); // Clear image file after successful upload
//       refetch();
//     } catch (err) {
//       setActionError(getErrorMessage(err, "Failed to update turf details."));
//     }
//   };

//   const handleDelete = async () => {
//     setActionError("");
//     setActionNotice("");
//     const ok = window.confirm(`Delete turf \"${turf?.name || `#${turfId}`}\"?`);
//     if (!ok) return;

//     try {
//       await deleteTurf(turfId).unwrap();
//       navigate("/admin/turfs");
//     } catch (err) {
//       setActionError(getErrorMessage(err, "Failed to delete turf."));
//     }
//   };

//   if (!user) return <Navigate to="/" replace />;
//   if (user.role !== "admin") {
//     return (
//       <div className="max-w-4xl mx-auto px-4 py-16 text-center">
//         <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
//         <p className="text-gray-600 mt-2">Admin access only.</p>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50 pt-10">
//       <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
//         <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
//           <Link
//             to={`/admin/turfs/${turfId}`}
//             className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//           >
//             {"<-"} Back to Turf Panel
//           </Link>
//           <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
//             Turf Details: {turf?.name || `#${turfId}`}
//           </h1>
//         </div>

//         {isLoading ? (
//           <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//             <p className="text-sm text-slate-500">Loading turf details...</p>
//           </div>
//         ) : isError ? (
//           <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 shadow-sm">
//             <p className="text-sm text-rose-700">
//               Failed to load turf details.
//               {error?.status ? ` Status: ${error.status}.` : ""}
//             </p>
//           </div>
//         ) : (
//           <div className="space-y-6">
//             <div className="grid gap-6 md:grid-cols-2">
//               <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//                 <h3 className="text-lg font-semibold text-slate-900">
//                   Basic Info
//                 </h3>
//                 <div className="mt-3 space-y-2 text-sm text-slate-700">
//                   <p>
//                     <strong>ID:</strong> #{turf?.id || turfId}
//                   </p>
//                   <p>
//                     <strong>Name:</strong> {toDisplayText(turf?.name)}
//                   </p>
//                   <p>
//                     <strong>Status:</strong> {toTitle(turf?.status)}
//                   </p>
//                   <p>
//                     <strong>Open Time:</strong> {toDisplayText(turf?.open_time)}
//                   </p>
//                   <p>
//                     <strong>Close Time:</strong>{" "}
//                     {toDisplayText(turf?.close_time)}
//                   </p>
//                 </div>
//               </div>

//               <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//                 <h3 className="text-lg font-semibold text-slate-900">
//                   Location
//                 </h3>
//                 <div className="mt-3 space-y-2 text-sm text-slate-700">
//                   <p>
//                     <strong>Location:</strong> {toDisplayText(turf?.location)}
//                   </p>
//                   <p>
//                     <strong>Address:</strong> {getAddressText(turf?.address)}
//                   </p>
//                   <p>
//                     <strong>City:</strong> {toDisplayText(turf?.address?.city)}
//                   </p>
//                   <p>
//                     <strong>District:</strong>{" "}
//                     {toDisplayText(turf?.address?.district)}
//                   </p>
//                   <p>
//                     <strong>State:</strong>{" "}
//                     {toDisplayText(turf?.address?.state)}
//                   </p>
//                   <p>
//                     <strong>Region:</strong>{" "}
//                     {toDisplayText(
//                       firstPresent(
//                         turf?.address?.region,
//                         turf?.address?.region_name,
//                         turf?.region,
//                         turf?.region_name,
//                         form.region,
//                       ),
//                     )}
//                   </p>
//                   <p>
//                     <strong>Latitude:</strong>{" "}
//                     {toDisplayText(
//                       firstPresent(
//                         turf?.address?.latitude,
//                         turf?.address?.lat,
//                         turf?.latitude,
//                         turf?.lat,
//                         form.latitude,
//                       ),
//                     )}
//                   </p>
//                   <p>
//                     <strong>Longitude:</strong>{" "}
//                     {toDisplayText(
//                       firstPresent(
//                         turf?.address?.longitude,
//                         turf?.address?.lng,
//                         turf?.address?.lon,
//                         turf?.longitude,
//                         turf?.lng,
//                         turf?.lon,
//                         form.longitude,
//                       ),
//                     )}
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//               <div className="flex items-center justify-between gap-3">
//                 <h3 className="text-lg font-semibold text-slate-900">
//                   Manage Turf
//                 </h3>
//                 <button
//                   type="button"
//                   disabled={isDeleting}
//                   onClick={handleDelete}
//                   className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
//                 >
//                   {isDeleting ? "Deleting..." : "Delete Turf"}
//                 </button>
//               </div>

//               {actionError && (
//                 <p className="mt-3 text-sm text-rose-700">{actionError}</p>
//               )}
//               {actionNotice && (
//                 <p className="mt-3 text-sm font-semibold text-emerald-700">
//                   {actionNotice}
//                 </p>
//               )}

//               {/* Image Upload Section */}
//               <div className="mt-4 border-b border-slate-200 pb-4">
//                 <h4 className="text-sm font-semibold text-slate-900 mb-3">
//                   Turf Image
//                 </h4>
//                 <div className="flex items-start gap-4">
//                   {imagePreview && (
//                     <div className="w-32 h-32 rounded-lg overflow-hidden border border-slate-200">
//                       <img
//                         src={imagePreview}
//                         alt="Turf preview"
//                         className="w-full h-full object-cover"
//                       />
//                     </div>
//                   )}
//                   <div className="flex-1">
//                     <input
//                       type="file"
//                       accept="image/*"
//                       onChange={handleImageChange}
//                       className="block w-full text-sm text-slate-500
//                         file:mr-4 file:py-2 file:px-4
//                         file:rounded-full file:border-0
//                         file:text-sm file:font-semibold
//                         file:bg-slate-50 file:text-slate-700
//                         hover:file:bg-slate-100"
//                     />
//                     <p className="text-xs text-slate-500 mt-2">
//                       Upload a new image to replace the existing one
//                     </p>
//                   </div>
//                 </div>
//               </div>

//               <div className="mt-4 grid gap-4 sm:grid-cols-2">
//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Turf Name
//                   </span>
//                   <input
//                     value={form.name}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, name: e.target.value }))
//                     }
//                     placeholder="Turf name"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Location
//                   </span>
//                   <input
//                     value={form.location}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, location: e.target.value }))
//                     }
//                     placeholder="Location"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Status
//                   </span>
//                   <input
//                     value={form.status}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, status: e.target.value }))
//                     }
//                     placeholder="Status"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Sports
//                   </span>
//                   <input
//                     value={form.sports_input}
//                     onChange={(e) =>
//                       setForm((prev) => ({
//                         ...prev,
//                         sports_input: e.target.value,
//                       }))
//                     }
//                     placeholder="Sports (comma separated)"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Open Time
//                   </span>
//                   <input
//                     type="time"
//                     value={form.open_time}
//                     onChange={(e) =>
//                       setForm((prev) => ({
//                         ...prev,
//                         open_time: e.target.value,
//                       }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Close Time
//                   </span>
//                   <input
//                     type="time"
//                     value={form.close_time}
//                     onChange={(e) =>
//                       setForm((prev) => ({
//                         ...prev,
//                         close_time: e.target.value,
//                       }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Street Address
//                   </span>
//                   <input
//                     value={form.street_address}
//                     onChange={(e) =>
//                       setForm((prev) => ({
//                         ...prev,
//                         street_address: e.target.value,
//                       }))
//                     }
//                     placeholder="Street address"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     District
//                   </span>
//                   <input
//                     value={form.district}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, district: e.target.value }))
//                     }
//                     placeholder="District"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     City
//                   </span>
//                   <input
//                     value={form.city}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, city: e.target.value }))
//                     }
//                     placeholder="City"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     State
//                   </span>
//                   <input
//                     value={form.state}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, state: e.target.value }))
//                     }
//                     placeholder="State"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Country
//                   </span>
//                   <input
//                     value={form.country}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, country: e.target.value }))
//                     }
//                     placeholder="Country"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Pincode
//                   </span>
//                   <input
//                     value={form.pincode}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, pincode: e.target.value }))
//                     }
//                     placeholder="Pincode"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Latitude
//                   </span>
//                   <div className="flex gap-2">
//                     <input
//                       type="number"
//                       step="0.000001"
//                       value={form.latitude}
//                       onChange={(e) =>
//                         setForm((prev) => ({
//                           ...prev,
//                           latitude: e.target.value,
//                         }))
//                       }
//                       className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                     />
//                   </div>
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Longitude
//                   </span>
//                   <div className="flex gap-2">
//                     <input
//                       type="number"
//                       step="0.000001"
//                       value={form.longitude}
//                       onChange={(e) =>
//                         setForm((prev) => ({
//                           ...prev,
//                           longitude: e.target.value,
//                         }))
//                       }
//                       className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                     />
//                   </div>
//                 </label>

//                 <label className="flex flex-col gap-1 sm:col-span-2">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Region
//                   </span>
//                   <input
//                     value={form.region}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, region: e.target.value }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>
//               </div>

//               {/* Current Location Button */}
//               <div className="mt-4 flex gap-2">
//                 <button
//                   type="button"
//                   onClick={getCurrentLocation}
//                   className="rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
//                 >
//                   Get Current Location
//                 </button>
//                 <button
//                   type="button"
//                   disabled={isSaving}
//                   onClick={handleUpdate}
//                   className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
//                 >
//                   {isSaving ? "Updating..." : "Update Turf Details"}
//                 </button>
//               </div>
//             </div>

//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//               <div className="flex flex-wrap items-center justify-between gap-3">
//                 <h3 className="text-lg font-semibold text-slate-900">
//                   Grounds
//                 </h3>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setGroundActionError("");
//                     setGroundActionNotice("");
//                     refetchGrounds();
//                   }}
//                   className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                 >
//                   Refresh Grounds
//                 </button>
//               </div>
//               {groundActionError && (
//                 <p className="mt-3 text-sm text-rose-700">
//                   {groundActionError}
//                 </p>
//               )}
//               {groundActionNotice && (
//                 <p className="mt-3 text-sm font-semibold text-emerald-700">
//                   {groundActionNotice}
//                 </p>
//               )}
//               <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
//                 <h4 className="text-sm font-semibold text-slate-900">
//                   Add New Ground
//                 </h4>
//                 <div className="mt-3 grid gap-3 sm:grid-cols-3">
//                   <input
//                     value={newGroundForm.name}
//                     onChange={(e) =>
//                       setNewGroundForm((prev) => ({
//                         ...prev,
//                         name: e.target.value,
//                       }))
//                     }
//                     placeholder="Ground name"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                   <select
//                     value={newGroundForm.sport_type}
//                     onChange={(e) =>
//                       setNewGroundForm((prev) => ({
//                         ...prev,
//                         sport_type: e.target.value,
//                       }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   >
//                     {sportOptions.map((sport) => (
//                       <option key={sport} value={sport}>
//                         {sport.replace(/_/g, " ")}
//                       </option>
//                     ))}
//                   </select>
//                   <input
//                     type="number"
//                     min="0"
//                     value={newGroundForm.price_per_hour}
//                     onChange={(e) =>
//                       setNewGroundForm((prev) => ({
//                         ...prev,
//                         price_per_hour: e.target.value,
//                       }))
//                     }
//                     placeholder="Price per hour"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </div>
//                 <button
//                   type="button"
//                   disabled={isAddingGround}
//                   onClick={async () => {
//                     setGroundActionError("");
//                     setGroundActionNotice("");
//                     if (
//                       !newGroundForm.name.trim() ||
//                       !newGroundForm.sport_type ||
//                       !newGroundForm.price_per_hour
//                     ) {
//                       setGroundActionError(
//                         "Please fill all new ground fields.",
//                       );
//                       return;
//                     }
//                     try {
//                       await createGround({
//                         turf: Number(turfId),
//                         name: newGroundForm.name.trim(),
//                         sport_type: newGroundForm.sport_type,
//                         price_per_hour: Number(newGroundForm.price_per_hour),
//                       }).unwrap();
//                       setGroundActionNotice("Ground added.");
//                       setNewGroundForm((prev) => ({
//                         ...prev,
//                         name: "",
//                         price_per_hour: "",
//                       }));
//                       refetchGrounds();
//                     } catch (err) {
//                       setGroundActionError(
//                         getErrorMessage(err, "Failed to add ground."),
//                       );
//                     }
//                   }}
//                   className="mt-3 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
//                 >
//                   {isAddingGround ? "Adding..." : "Add Ground"}
//                 </button>
//               </div>
//               {grounds.length === 0 ? (
//                 <p className="mt-3 text-sm text-slate-500">No grounds found.</p>
//               ) : (
//                 <div className="mt-4 overflow-x-auto">
//                   <table className="w-full min-w-190 text-left text-sm">
//                     <thead>
//                       <tr className="border-b border-slate-200 text-slate-500">
//                         <th className="py-2">ID</th>
//                         <th className="py-2">Name</th>
//                         <th className="py-2">Sport</th>
//                         <th className="py-2">Price/Hour</th>
//                         <th className="py-2">Action</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {grounds.map((ground, index) => (
//                         <tr
//                           key={String(
//                             ground?.id ?? ground?.ground_id ?? `row-${index}`,
//                           )}
//                           className="border-b border-slate-100"
//                         >
//                           <td className="py-3 font-semibold text-slate-900">
//                             #{ground?.id ?? ground?.ground_id ?? "-"}
//                           </td>
//                           <td className="py-3 text-slate-700">
//                             {String(editingGroundId) === String(ground?.id) ? (
//                               <input
//                                 value={groundEditForm.name}
//                                 onChange={(e) =>
//                                   setGroundEditForm((prev) => ({
//                                     ...prev,
//                                     name: e.target.value,
//                                   }))
//                                 }
//                                 className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                               />
//                             ) : (
//                               toDisplayText(ground?.name)
//                             )}
//                           </td>
//                           <td className="py-3 text-slate-700">
//                             {String(editingGroundId) === String(ground?.id) ? (
//                               <select
//                                 value={groundEditForm.sport_type}
//                                 onChange={(e) =>
//                                   setGroundEditForm((prev) => ({
//                                     ...prev,
//                                     sport_type: e.target.value,
//                                   }))
//                                 }
//                                 className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                               >
//                                 {sportOptions.map((sport) => (
//                                   <option key={sport} value={sport}>
//                                     {sport.replace(/_/g, " ")}
//                                   </option>
//                                 ))}
//                               </select>
//                             ) : (
//                               toTitle(ground?.sport_type || ground?.sport)
//                             )}
//                           </td>
//                           <td className="py-3 text-slate-700">
//                             {String(editingGroundId) === String(ground?.id) ? (
//                               <input
//                                 type="number"
//                                 min="0"
//                                 value={groundEditForm.price_per_hour}
//                                 onChange={(e) =>
//                                   setGroundEditForm((prev) => ({
//                                     ...prev,
//                                     price_per_hour: e.target.value,
//                                   }))
//                                 }
//                                 className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                               />
//                             ) : (
//                               (ground?.price_per_hour ?? "-")
//                             )}
//                           </td>
//                           <td className="py-3">
//                             {String(editingGroundId) === String(ground?.id) ? (
//                               <div className="flex flex-wrap gap-2">
//                                 <button
//                                   type="button"
//                                   disabled={isSavingGround}
//                                   onClick={async () => {
//                                     setGroundActionError("");
//                                     setGroundActionNotice("");
//                                     try {
//                                       await updateGround({
//                                         groundId: ground.id,
//                                         name: groundEditForm.name,
//                                         sport_type: groundEditForm.sport_type,
//                                         price_per_hour: Number(
//                                           groundEditForm.price_per_hour,
//                                         ),
//                                       }).unwrap();
//                                       setGroundActionNotice("Ground updated.");
//                                       setEditingGroundId(null);
//                                       refetchGrounds();
//                                     } catch (err) {
//                                       setGroundActionError(
//                                         getErrorMessage(
//                                           err,
//                                           "Failed to update ground.",
//                                         ),
//                                       );
//                                     }
//                                   }}
//                                   className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
//                                 >
//                                   {isSavingGround ? "Saving..." : "Save"}
//                                 </button>
//                                 <button
//                                   type="button"
//                                   onClick={() => setEditingGroundId(null)}
//                                   className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                                 >
//                                   Cancel
//                                 </button>
//                               </div>
//                             ) : (
//                               <div className="flex flex-wrap gap-2">
//                                 <button
//                                   type="button"
//                                   onClick={() => {
//                                     setEditingGroundId(ground.id);
//                                     setGroundEditForm({
//                                       name: ground?.name || "",
//                                       sport_type:
//                                         ground?.sport_type || "badminton",
//                                       price_per_hour: String(
//                                         ground?.price_per_hour ?? "",
//                                       ),
//                                     });
//                                   }}
//                                   className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                                 >
//                                   Edit
//                                 </button>
//                                 <button
//                                   type="button"
//                                   disabled={isDeletingGround}
//                                   onClick={async () => {
//                                     setGroundActionError("");
//                                     setGroundActionNotice("");
//                                     const ok = window.confirm(
//                                       `Delete ground "${ground?.name || `#${ground?.id}`}"?`,
//                                     );
//                                     if (!ok) return;
//                                     try {
//                                       await deleteGround(ground.id).unwrap();
//                                       setGroundActionNotice("Ground deleted.");
//                                       refetchGrounds();
//                                     } catch (err) {
//                                       setGroundActionError(
//                                         getErrorMessage(
//                                           err,
//                                           "Failed to delete ground.",
//                                         ),
//                                       );
//                                     }
//                                   }}
//                                   className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
//                                 >
//                                   {isDeletingGround ? "Deleting..." : "Delete"}
//                                 </button>
//                               </div>
//                             )}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// import React, { useEffect, useMemo, useState } from "react";
// import { useSelector } from "react-redux";
// import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
// import {
//   useCreateGroundMutation,
//   useDeleteGroundMutation,
//   useDeleteTurfMutation,
//   useGetGroundsQuery,
//   useGetTurfDetailQuery,
//   useUpdateGroundMutation,
//   useUpdateTurfMutation,
// } from "../services/turfApi";

// const toTitle = (value) => {
//   if (!value) return "-";
//   return String(value)
//     .replace(/_/g, " ")
//     .replace(/\b\w/g, (c) => c.toUpperCase());
// };

// const toDisplayText = (value) => {
//   if (value == null || value === "") return "-";
//   if (
//     typeof value === "string" ||
//     typeof value === "number" ||
//     typeof value === "boolean"
//   ) {
//     return String(value);
//   }
//   return "-";
// };

// const getAddressText = (address) => {
//   if (!address) return "-";
//   if (typeof address === "string") return address;
//   if (typeof address !== "object") return "-";

//   const parts = [
//     address.street_address,
//     address.district,
//     address.city,
//     address.state,
//     address.country,
//     address.pincode,
//   ]
//     .map((v) => String(v || "").trim())
//     .filter(Boolean);

//   return parts.length > 0 ? parts.join(", ") : "-";
// };

// const getGroundTurfId = (ground) =>
//   String(ground?.turf_id ?? ground?.turf?.id ?? ground?.turf ?? "");

// const firstPresent = (...values) =>
//   values.find((value) => value !== undefined && value !== null && value !== "");

// const getErrorMessage = (err, fallback) => {
//   const detail = err?.data?.detail;
//   if (typeof detail === "string" && detail.trim()) return detail;
//   if (Array.isArray(detail)) return detail.join(", ");
//   if (detail && typeof detail === "object") {
//     const first = Object.values(detail).flat().filter(Boolean)[0];
//     if (typeof first === "string" && first.trim()) return first;
//   }
//   const message = err?.data?.message;
//   if (typeof message === "string" && message.trim()) return message;
//   return fallback;
// };

// const parseSportsInput = (value) =>
//   Array.from(
//     new Set(
//       String(value || "")
//         .split(/[\n,]/)
//         .map((item) => item.trim())
//         .filter(Boolean),
//     ),
//   );

// const sportOptions = [
//   "badminton",
//   "basketball",
//   "cricket",
//   "football",
//   "cricket_football",
//   "tennis",
// ];

// export default function AdminTurfInfo() {
//   const user = useSelector((state) => state.auth.user);
//   const navigate = useNavigate();
//   const { turfId } = useParams();
//   const [actionError, setActionError] = useState("");
//   const [actionNotice, setActionNotice] = useState("");
//   const [groundActionError, setGroundActionError] = useState("");
//   const [groundActionNotice, setGroundActionNotice] = useState("");
//   const [newGroundForm, setNewGroundForm] = useState({
//     name: "",
//     sport_type: "badminton",
//     price_per_hour: "",
//   });
//   const [editingGroundId, setEditingGroundId] = useState(null);
//   const [groundEditForm, setGroundEditForm] = useState({
//     name: "",
//     sport_type: "badminton",
//     price_per_hour: "",
//   });
//   const [form, setForm] = useState({
//     name: "",
//     location: "",
//     status: "",
//     open_time: "",
//     close_time: "",
//     sports_input: "",
//     street_address: "",
//     district: "",
//     city: "",
//     state: "",
//     country: "",
//     pincode: "",
//     latitude: "",
//     longitude: "",
//     region: "",
//   });
//   const [imageFile, setImageFile] = useState(null);
//   const [imagePreview, setImagePreview] = useState("");

//   const {
//     data: turf,
//     isLoading,
//     isError,
//     error,
//     refetch,
//   } = useGetTurfDetailQuery(turfId, { skip: !turfId });
//   const { data: groundsData, refetch: refetchGrounds } = useGetGroundsQuery(
//     { turfId },
//     { skip: !turfId },
//   );
//   const [updateTurf, { isLoading: isSaving }] = useUpdateTurfMutation();
//   const [deleteTurf, { isLoading: isDeleting }] = useDeleteTurfMutation();
//   const [createGround, { isLoading: isAddingGround }] =
//     useCreateGroundMutation();
//   const [updateGround, { isLoading: isSavingGround }] =
//     useUpdateGroundMutation();
//   const [deleteGround, { isLoading: isDeletingGround }] =
//     useDeleteGroundMutation();

//   useEffect(() => {
//     if (!turf) return;

//     const sportValues = [
//       ...(Array.isArray(turf?.sports) ? turf.sports : []),
//       turf?.sport_type,
//       turf?.sport,
//     ]
//       .map((s) => String(s || "").trim())
//       .filter(Boolean);

//     const uniqueSports = Array.from(new Set(sportValues));

//     setForm({
//       name: turf?.name || "",
//       location: turf?.location || "",
//       status: turf?.status || "",
//       open_time: turf?.open_time || "",
//       close_time: turf?.close_time || "",
//       sports_input: uniqueSports.join(", "),
//       street_address: turf?.address?.street_address || "",
//       district: turf?.address?.district || "",
//       city: turf?.address?.city || "",
//       state: turf?.address?.state || "",
//       country: turf?.address?.country || "",
//       pincode: turf?.address?.pincode || "",
//       latitude: (() => {
//         const value = firstPresent(
//           turf?.address?.latitude,
//           turf?.address?.lat,
//           turf?.latitude,
//           turf?.lat,
//         );
//         return value != null ? String(value) : "";
//       })(),
//       longitude: (() => {
//         const value = firstPresent(
//           turf?.address?.longitude,
//           turf?.address?.lng,
//           turf?.address?.lon,
//           turf?.longitude,
//           turf?.lng,
//           turf?.lon,
//         );
//         return value != null ? String(value) : "";
//       })(),
//       region:
//         firstPresent(
//           turf?.address?.region,
//           turf?.address?.region_name,
//           turf?.region,
//           turf?.region_name,
//         ) || "",
//     });

//     // Set image preview if turf has image
//     if (turf?.image) {
//       setImagePreview(turf.image);
//     }
//   }, [turf]);

//   const grounds = useMemo(() => {
//     const fromDetail = [
//       ...(Array.isArray(turf?.grounds) ? turf.grounds : []),
//       ...(Array.isArray(turf?.grounds_list) ? turf.grounds_list : []),
//       ...(Array.isArray(turf?.ground_set) ? turf.ground_set : []),
//     ];

//     const fromApi = Array.isArray(groundsData)
//       ? groundsData
//       : Array.isArray(groundsData?.results)
//         ? groundsData.results
//         : Array.isArray(groundsData?.grounds)
//           ? groundsData.grounds
//           : [];

//     const merged = [...fromDetail, ...fromApi];
//     const map = new Map();

//     merged.forEach((ground, idx) => {
//       const key = String(ground?.id ?? ground?.ground_id ?? `idx-${idx}`);
//       if (!map.has(key)) map.set(key, ground);
//     });

//     return Array.from(map.values()).filter((ground) => {
//       const groundTurfId = getGroundTurfId(ground);
//       return !groundTurfId || groundTurfId === String(turfId);
//     });
//   }, [groundsData, turf, turfId]);

//   const sports = useMemo(() => {
//     const fromTurf = [
//       turf?.sport_type,
//       turf?.sport,
//       ...(Array.isArray(turf?.sports) ? turf.sports : []),
//     ]
//       .map((s) => String(s || "").trim())
//       .filter(Boolean);

//     const fromGrounds = grounds
//       .map((g) => g?.sport_type ?? g?.sport)
//       .map((s) => String(s || "").trim())
//       .filter(Boolean);

//     return Array.from(new Set([...fromTurf, ...fromGrounds]));
//   }, [grounds, turf]);

//   const handleImageChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       setImageFile(file);
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setImagePreview(reader.result);
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const getCurrentLocation = () => {
//     if (navigator.geolocation) {
// navigator.geolocation.getCurrentPosition(
//   (position) => {
//     const newLat = position.coords.latitude.toString();
//     const newLng = position.coords.longitude.toString();

//     setForm((prev) => ({
//       ...prev,
//       latitude: newLat,
//       longitude: newLng,
//     }));
//     setActionNotice("Current location coordinates added.");
//   },
//   (error) => {
//     setActionError("Failed to get current location: " + error.message);
//   },
// );
//     } else {
//       setActionError("Geolocation is not supported by your browser.");
//     }
//   };

//   const handleUpdate = async () => {
//     setActionError("");
//     setActionNotice("");

//     const sportsList = parseSportsInput(form.sports_input);

//     // Create a clean address object
//     const address = {
//       street_address: form.street_address || null,
//       district: form.district || null,
//       city: form.city || null,
//       state: form.state || null,
//       country: form.country || null,
//       pincode: form.pincode || null,
//       latitude: form.latitude ? parseFloat(form.latitude) : null,
//       longitude: form.longitude ? parseFloat(form.longitude) : null,
//       region: form.region || null,
//     };

//     // Remove null values to avoid sending empty strings
//     Object.keys(address).forEach((key) => {
//       if (address[key] === null || address[key] === "") {
//         delete address[key];
//       }
//     });

//     // Create payload
//     const payload = {
//       name: form.name,
//       location: form.location,
//       status: form.status,
//       open_time: form.open_time,
//       close_time: form.close_time,
//       sport_type: sportsList[0] || turf?.sport_type || "",
//       sports: sportsList,
//       address: address,
//     };

//     // Log the payload to debug
//     console.log("Update payload:", payload);

//     try {
//       // If there's an image file, use FormData
//       if (imageFile) {
//         const formData = new FormData();

//         // Append all fields to FormData
//         Object.keys(payload).forEach((key) => {
//           if (key === "address") {
//             formData.append("address", JSON.stringify(payload.address));
//           } else if (key === "sports") {
//             formData.append("sports", JSON.stringify(payload.sports));
//           } else {
//             formData.append(key, payload[key]);
//           }
//         });

//         formData.append("image", imageFile);

//         await updateTurf({ turfId, ...formData }).unwrap();
//       } else {
//         // Send as JSON if no image
//         await updateTurf({ turfId, ...payload }).unwrap();
//       }

//       setActionNotice("Turf details updated.");
//       setImageFile(null);
//       refetch();
//     } catch (err) {
//       console.error("Update error:", err);
//       setActionError(getErrorMessage(err, "Failed to update turf details."));
//     }
//   };

//   const handleDelete = async () => {
//     setActionError("");
//     setActionNotice("");
//     const ok = window.confirm(`Delete turf \"${turf?.name || `#${turfId}`}\"?`);
//     if (!ok) return;

//     try {
//       await deleteTurf(turfId).unwrap();
//       navigate("/admin/turfs");
//     } catch (err) {
//       setActionError(getErrorMessage(err, "Failed to delete turf."));
//     }
//   };

//   if (!user) return <Navigate to="/" replace />;
//   if (user.role !== "admin") {
//     return (
//       <div className="max-w-4xl mx-auto px-4 py-16 text-center">
//         <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
//         <p className="text-gray-600 mt-2">Admin access only.</p>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50 pt-10">
//       <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
//         <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
//           <Link
//             to={`/admin/turfs/${turfId}`}
//             className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//           >
//             {"<-"} Back to Turf Panel
//           </Link>
//           <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
//             Turf Details: {turf?.name || `#${turfId}`}
//           </h1>
//         </div>

//         {isLoading ? (
//           <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//             <p className="text-sm text-slate-500">Loading turf details...</p>
//           </div>
//         ) : isError ? (
//           <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 shadow-sm">
//             <p className="text-sm text-rose-700">
//               Failed to load turf details.
//               {error?.status ? ` Status: ${error.status}.` : ""}
//             </p>
//           </div>
//         ) : (
//           <div className="space-y-6">
//             <div className="grid gap-6 md:grid-cols-2">
//               <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//                 <h3 className="text-lg font-semibold text-slate-900">
//                   Basic Info
//                 </h3>
//                 <div className="mt-3 space-y-2 text-sm text-slate-700">
//                   <p>
//                     <strong>ID:</strong> #{turf?.id || turfId}
//                   </p>
//                   <p>
//                     <strong>Name:</strong> {toDisplayText(turf?.name)}
//                   </p>
//                   <p>
//                     <strong>Status:</strong> {toTitle(turf?.status)}
//                   </p>
//                   <p>
//                     <strong>Open Time:</strong> {toDisplayText(turf?.open_time)}
//                   </p>
//                   <p>
//                     <strong>Close Time:</strong>{" "}
//                     {toDisplayText(turf?.close_time)}
//                   </p>
//                 </div>
//               </div>

//               <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//                 <h3 className="text-lg font-semibold text-slate-900">
//                   Location
//                 </h3>
//                 <div className="mt-3 space-y-2 text-sm text-slate-700">
//                   <p>
//                     <strong>Location:</strong> {toDisplayText(turf?.location)}
//                   </p>
//                   <p>
//                     <strong>Address:</strong> {getAddressText(turf?.address)}
//                   </p>
//                   <p>
//                     <strong>City:</strong> {toDisplayText(turf?.address?.city)}
//                   </p>
//                   <p>
//                     <strong>District:</strong>{" "}
//                     {toDisplayText(turf?.address?.district)}
//                   </p>
//                   <p>
//                     <strong>State:</strong>{" "}
//                     {toDisplayText(turf?.address?.state)}
//                   </p>
//                   <p>
//                     <strong>Region:</strong>{" "}
//                     {toDisplayText(
//                       firstPresent(
//                         turf?.address?.region,
//                         turf?.address?.region_name,
//                         turf?.region,
//                         turf?.region_name,
//                         form.region,
//                       ),
//                     )}
//                   </p>
//                   <p>
//                     <strong>Latitude:</strong>{" "}
//                     {toDisplayText(
//                       firstPresent(
//                         turf?.address?.latitude,
//                         turf?.address?.lat,
//                         turf?.latitude,
//                         turf?.lat,
//                         form.latitude,
//                       ),
//                     )}
//                   </p>
//                   <p>
//                     <strong>Longitude:</strong>{" "}
//                     {toDisplayText(
//                       firstPresent(
//                         turf?.address?.longitude,
//                         turf?.address?.lng,
//                         turf?.address?.lon,
//                         turf?.longitude,
//                         turf?.lng,
//                         turf?.lon,
//                         form.longitude,
//                       ),
//                     )}
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//               <div className="flex items-center justify-between gap-3">
//                 <h3 className="text-lg font-semibold text-slate-900">
//                   Manage Turf
//                 </h3>
//                 <button
//                   type="button"
//                   disabled={isDeleting}
//                   onClick={handleDelete}
//                   className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
//                 >
//                   {isDeleting ? "Deleting..." : "Delete Turf"}
//                 </button>
//               </div>

//               {actionError && (
//                 <p className="mt-3 text-sm text-rose-700">{actionError}</p>
//               )}
//               {actionNotice && (
//                 <p className="mt-3 text-sm font-semibold text-emerald-700">
//                   {actionNotice}
//                 </p>
//               )}

//               {/* Image Upload Section */}
//               <div className="mt-4 border-b border-slate-200 pb-4">
//                 <h4 className="text-sm font-semibold text-slate-900 mb-3">
//                   Turf Image
//                 </h4>
//                 <div className="flex items-start gap-4">
//                   {imagePreview && (
//                     <div className="w-32 h-32 rounded-lg overflow-hidden border border-slate-200">
//                       <img
//                         src={imagePreview}
//                         alt="Turf preview"
//                         className="w-full h-full object-cover"
//                       />
//                     </div>
//                   )}
//                   <div className="flex-1">
//                     <input
//                       type="file"
//                       accept="image/*"
//                       onChange={handleImageChange}
//                       className="block w-full text-sm text-slate-500
//                         file:mr-4 file:py-2 file:px-4
//                         file:rounded-full file:border-0
//                         file:text-sm file:font-semibold
//                         file:bg-slate-50 file:text-slate-700
//                         hover:file:bg-slate-100"
//                     />
//                     <p className="text-xs text-slate-500 mt-2">
//                       Upload a new image to replace the existing one
//                     </p>
//                   </div>
//                 </div>
//               </div>

//               <div className="mt-4 grid gap-4 sm:grid-cols-2">
//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Turf Name
//                   </span>
//                   <input
//                     value={form.name}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, name: e.target.value }))
//                     }
//                     placeholder="Turf name"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Location
//                   </span>
//                   <input
//                     value={form.location}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, location: e.target.value }))
//                     }
//                     placeholder="Location"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Status
//                   </span>
//                   <input
//                     value={form.status}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, status: e.target.value }))
//                     }
//                     placeholder="Status"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Sports
//                   </span>
//                   <input
//                     value={form.sports_input}
//                     onChange={(e) =>
//                       setForm((prev) => ({
//                         ...prev,
//                         sports_input: e.target.value,
//                       }))
//                     }
//                     placeholder="Sports (comma separated)"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Open Time
//                   </span>
//                   <input
//                     type="time"
//                     value={form.open_time}
//                     onChange={(e) =>
//                       setForm((prev) => ({
//                         ...prev,
//                         open_time: e.target.value,
//                       }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Close Time
//                   </span>
//                   <input
//                     type="time"
//                     value={form.close_time}
//                     onChange={(e) =>
//                       setForm((prev) => ({
//                         ...prev,
//                         close_time: e.target.value,
//                       }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Street Address
//                   </span>
//                   <input
//                     value={form.street_address}
//                     onChange={(e) =>
//                       setForm((prev) => ({
//                         ...prev,
//                         street_address: e.target.value,
//                       }))
//                     }
//                     placeholder="Street address"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     District
//                   </span>
//                   <input
//                     value={form.district}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, district: e.target.value }))
//                     }
//                     placeholder="District"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     City
//                   </span>
//                   <input
//                     value={form.city}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, city: e.target.value }))
//                     }
//                     placeholder="City"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     State
//                   </span>
//                   <input
//                     value={form.state}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, state: e.target.value }))
//                     }
//                     placeholder="State"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Country
//                   </span>
//                   <input
//                     value={form.country}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, country: e.target.value }))
//                     }
//                     placeholder="Country"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Pincode
//                   </span>
//                   <input
//                     value={form.pincode}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, pincode: e.target.value }))
//                     }
//                     placeholder="Pincode"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Latitude
//                   </span>
//                   <div className="flex gap-2">
//                     <input
//                       type="number"
//                       step="0.000001"
//                       value={form.latitude}
//                       onChange={(e) =>
//                         setForm((prev) => ({
//                           ...prev,
//                           latitude: e.target.value,
//                         }))
//                       }
//                       className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                     />
//                   </div>
//                 </label>

//                 <label className="flex flex-col gap-1">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Longitude
//                   </span>
//                   <div className="flex gap-2">
//                     <input
//                       type="number"
//                       step="0.000001"
//                       value={form.longitude}
//                       onChange={(e) =>
//                         setForm((prev) => ({
//                           ...prev,
//                           longitude: e.target.value,
//                         }))
//                       }
//                       className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                     />
//                   </div>
//                 </label>

//                 <label className="flex flex-col gap-1 sm:col-span-2">
//                   <span className="text-xs font-semibold text-slate-600">
//                     Region
//                   </span>
//                   <input
//                     value={form.region}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, region: e.target.value }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </label>
//               </div>

//               {/* Current Location Button */}
//               <div className="mt-4 flex gap-2">
//                 <button
//                   type="button"
//                   onClick={getCurrentLocation}
//                   className="rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
//                 >
//                   Get Current Location
//                 </button>
//                 <button
//                   type="button"
//                   disabled={isSaving}
//                   onClick={handleUpdate}
//                   className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
//                 >
//                   {isSaving ? "Updating..." : "Update Turf Details"}
//                 </button>
//               </div>
//             </div>

//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//               <div className="flex flex-wrap items-center justify-between gap-3">
//                 <h3 className="text-lg font-semibold text-slate-900">
//                   Grounds
//                 </h3>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setGroundActionError("");
//                     setGroundActionNotice("");
//                     refetchGrounds();
//                   }}
//                   className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                 >
//                   Refresh Grounds
//                 </button>
//               </div>
//               {groundActionError && (
//                 <p className="mt-3 text-sm text-rose-700">
//                   {groundActionError}
//                 </p>
//               )}
//               {groundActionNotice && (
//                 <p className="mt-3 text-sm font-semibold text-emerald-700">
//                   {groundActionNotice}
//                 </p>
//               )}
//               <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
//                 <h4 className="text-sm font-semibold text-slate-900">
//                   Add New Ground
//                 </h4>
//                 <div className="mt-3 grid gap-3 sm:grid-cols-3">
//                   <input
//                     value={newGroundForm.name}
//                     onChange={(e) =>
//                       setNewGroundForm((prev) => ({
//                         ...prev,
//                         name: e.target.value,
//                       }))
//                     }
//                     placeholder="Ground name"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                   <select
//                     value={newGroundForm.sport_type}
//                     onChange={(e) =>
//                       setNewGroundForm((prev) => ({
//                         ...prev,
//                         sport_type: e.target.value,
//                       }))
//                     }
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   >
//                     {sportOptions.map((sport) => (
//                       <option key={sport} value={sport}>
//                         {sport.replace(/_/g, " ")}
//                       </option>
//                     ))}
//                   </select>
//                   <input
//                     type="number"
//                     min="0"
//                     value={newGroundForm.price_per_hour}
//                     onChange={(e) =>
//                       setNewGroundForm((prev) => ({
//                         ...prev,
//                         price_per_hour: e.target.value,
//                       }))
//                     }
//                     placeholder="Price per hour"
//                     className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                   />
//                 </div>
//                 <button
//                   type="button"
//                   disabled={isAddingGround}
//                   onClick={async () => {
//                     setGroundActionError("");
//                     setGroundActionNotice("");
//                     if (
//                       !newGroundForm.name.trim() ||
//                       !newGroundForm.sport_type ||
//                       !newGroundForm.price_per_hour
//                     ) {
//                       setGroundActionError(
//                         "Please fill all new ground fields.",
//                       );
//                       return;
//                     }
//                     try {
//                       await createGround({
//                         turf: Number(turfId),
//                         name: newGroundForm.name.trim(),
//                         sport_type: newGroundForm.sport_type,
//                         price_per_hour: Number(newGroundForm.price_per_hour),
//                       }).unwrap();
//                       setGroundActionNotice("Ground added.");
//                       setNewGroundForm((prev) => ({
//                         ...prev,
//                         name: "",
//                         price_per_hour: "",
//                       }));
//                       refetchGrounds();
//                     } catch (err) {
//                       setGroundActionError(
//                         getErrorMessage(err, "Failed to add ground."),
//                       );
//                     }
//                   }}
//                   className="mt-3 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
//                 >
//                   {isAddingGround ? "Adding..." : "Add Ground"}
//                 </button>
//               </div>
//               {grounds.length === 0 ? (
//                 <p className="mt-3 text-sm text-slate-500">No grounds found.</p>
//               ) : (
//                 <div className="mt-4 overflow-x-auto">
//                   <table className="w-full min-w-190 text-left text-sm">
//                     <thead>
//                       <tr className="border-b border-slate-200 text-slate-500">
//                         <th className="py-2">ID</th>
//                         <th className="py-2">Name</th>
//                         <th className="py-2">Sport</th>
//                         <th className="py-2">Price/Hour</th>
//                         <th className="py-2">Action</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {grounds.map((ground, index) => (
//                         <tr
//                           key={String(
//                             ground?.id ?? ground?.ground_id ?? `row-${index}`,
//                           )}
//                           className="border-b border-slate-100"
//                         >
//                           <td className="py-3 font-semibold text-slate-900">
//                             #{ground?.id ?? ground?.ground_id ?? "-"}
//                           </td>
//                           <td className="py-3 text-slate-700">
//                             {String(editingGroundId) === String(ground?.id) ? (
//                               <input
//                                 value={groundEditForm.name}
//                                 onChange={(e) =>
//                                   setGroundEditForm((prev) => ({
//                                     ...prev,
//                                     name: e.target.value,
//                                   }))
//                                 }
//                                 className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                               />
//                             ) : (
//                               toDisplayText(ground?.name)
//                             )}
//                           </td>
//                           <td className="py-3 text-slate-700">
//                             {String(editingGroundId) === String(ground?.id) ? (
//                               <select
//                                 value={groundEditForm.sport_type}
//                                 onChange={(e) =>
//                                   setGroundEditForm((prev) => ({
//                                     ...prev,
//                                     sport_type: e.target.value,
//                                   }))
//                                 }
//                                 className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                               >
//                                 {sportOptions.map((sport) => (
//                                   <option key={sport} value={sport}>
//                                     {sport.replace(/_/g, " ")}
//                                   </option>
//                                 ))}
//                               </select>
//                             ) : (
//                               toTitle(ground?.sport_type || ground?.sport)
//                             )}
//                           </td>
//                           <td className="py-3 text-slate-700">
//                             {String(editingGroundId) === String(ground?.id) ? (
//                               <input
//                                 type="number"
//                                 min="0"
//                                 value={groundEditForm.price_per_hour}
//                                 onChange={(e) =>
//                                   setGroundEditForm((prev) => ({
//                                     ...prev,
//                                     price_per_hour: e.target.value,
//                                   }))
//                                 }
//                                 className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
//                               />
//                             ) : (
//                               (ground?.price_per_hour ?? "-")
//                             )}
//                           </td>
//                           <td className="py-3">
//                             {String(editingGroundId) === String(ground?.id) ? (
//                               <div className="flex flex-wrap gap-2">
//                                 <button
//                                   type="button"
//                                   disabled={isSavingGround}
//                                   onClick={async () => {
//                                     setGroundActionError("");
//                                     setGroundActionNotice("");
//                                     try {
//                                       await updateGround({
//                                         groundId: ground.id,
//                                         name: groundEditForm.name,
//                                         sport_type: groundEditForm.sport_type,
//                                         price_per_hour: Number(
//                                           groundEditForm.price_per_hour,
//                                         ),
//                                       }).unwrap();
//                                       setGroundActionNotice("Ground updated.");
//                                       setEditingGroundId(null);
//                                       refetchGrounds();
//                                     } catch (err) {
//                                       setGroundActionError(
//                                         getErrorMessage(
//                                           err,
//                                           "Failed to update ground.",
//                                         ),
//                                       );
//                                     }
//                                   }}
//                                   className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
//                                 >
//                                   {isSavingGround ? "Saving..." : "Save"}
//                                 </button>
//                                 <button
//                                   type="button"
//                                   onClick={() => setEditingGroundId(null)}
//                                   className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                                 >
//                                   Cancel
//                                 </button>
//                               </div>
//                             ) : (
//                               <div className="flex flex-wrap gap-2">
//                                 <button
//                                   type="button"
//                                   onClick={() => {
//                                     setEditingGroundId(ground.id);
//                                     setGroundEditForm({
//                                       name: ground?.name || "",
//                                       sport_type:
//                                         ground?.sport_type || "badminton",
//                                       price_per_hour: String(
//                                         ground?.price_per_hour ?? "",
//                                       ),
//                                     });
//                                   }}
//                                   className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                                 >
//                                   Edit
//                                 </button>
//                                 <button
//                                   type="button"
//                                   disabled={isDeletingGround}
//                                   onClick={async () => {
//                                     setGroundActionError("");
//                                     setGroundActionNotice("");
//                                     const ok = window.confirm(
//                                       `Delete ground "${ground?.name || `#${ground?.id}`}"?`,
//                                     );
//                                     if (!ok) return;
//                                     try {
//                                       await deleteGround(ground.id).unwrap();
//                                       setGroundActionNotice("Ground deleted.");
//                                       refetchGrounds();
//                                     } catch (err) {
//                                       setGroundActionError(
//                                         getErrorMessage(
//                                           err,
//                                           "Failed to delete ground.",
//                                         ),
//                                       );
//                                     }
//                                   }}
//                                   className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
//                                 >
//                                   {isDeletingGround ? "Deleting..." : "Delete"}
//                                 </button>
//                               </div>
//                             )}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import {
  useCreateGroundMutation,
  useDeleteGroundMutation,
  useDeleteTurfAddressByIdMutation,
  useDeleteTurfMutation,
  useGetGroundsQuery,
  useGetTurfDetailQuery,
  useUpdateGroundMutation,
  useUpdateTurfAddressByIdMutation,
  useUpdateTurfMutation,
} from "../services/turfApi";

const toTitle = (value) => {
  if (!value) return "-";
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const toDisplayText = (value) => {
  if (value == null || value === "") return "-";
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }
  return "-";
};

const normalizeTimeForInput = (value) => {
  if (value == null || value === "") return "";
  const raw = String(value).trim();
  const match = raw.match(/^(\d{1,2}):(\d{2})/);
  if (match) {
    const h = String(match[1]).padStart(2, "0");
    const m = String(match[2]).padStart(2, "0");
    return `${h}:${m}`;
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  return `${String(parsed.getHours()).padStart(2, "0")}:${String(parsed.getMinutes()).padStart(2, "0")}`;
};

const formatTime12Hour = (value) => {
  const normalized = normalizeTimeForInput(value);
  if (!normalized) return "-";
  const [hourRaw, minuteRaw] = normalized.split(":");
  const hour = Number(hourRaw);
  const minute = Number(minuteRaw);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return "-";
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${suffix}`;
};

const normalizeCoordinateForApi = (value) => {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  const num = Number(raw);
  if (!Number.isFinite(num)) return null;

  const sign = num < 0 ? "-" : "";
  const abs = Math.abs(num);
  const integerPart = String(Math.trunc(abs));
  const maxDigits = 9;
  const maxDecimals = 6;
  if (integerPart.length > maxDigits) return null;

  const allowedDecimals = Math.max(
    0,
    Math.min(maxDecimals, maxDigits - integerPart.length),
  );
  const fixed = abs.toFixed(allowedDecimals);
  const [intPart, decPart = ""] = fixed.split(".");
  const trimmedDec = decPart.replace(/0+$/, "");
  return `${sign}${intPart}${trimmedDec ? `.${trimmedDec}` : ""}`;
};

const getAddressText = (address) => {
  if (!address) return "-";
  if (typeof address === "string") return address;
  if (typeof address !== "object") return "-";

  const parts = [
    address.street_address,
    address.district,
    address.city,
    address.state,
    address.country,
    address.pincode,
  ]
    .map((v) => String(v || "").trim())
    .filter(Boolean);

  return parts.length > 0 ? parts.join(", ") : "-";
};

const getGroundTurfId = (ground) =>
  String(ground?.turf_id ?? ground?.turf?.id ?? ground?.turf ?? "");
const normalizeId = (value) => {
  if (value == null) return null;
  if (typeof value === "object") {
    const nested =
      value?.id ??
      value?.pk ??
      value?.ground ??
      value?.address_id ??
      value?.turf_address_id ??
      value?.url ??
      value?.href ??
      value?.resource_uri ??
      null;
    return normalizeId(nested);
  }
  const raw = String(value).trim();
  if (!raw) return null;
  if (/^\d+$/.test(raw)) return raw;
  const fromUrl = raw.match(/\/(\d+)\/?$/);
  if (fromUrl) return fromUrl[1];
  return raw;
};

const firstPresent = (...values) =>
  values.find((value) => value !== undefined && value !== null && value !== "");

const getErrorMessage = (err, fallback) => {
  const pickFirstText = (value) => {
    if (typeof value === "string" && value.trim()) return value;
    if (Array.isArray(value)) {
      for (const item of value) {
        const found = pickFirstText(item);
        if (found) return found;
      }
      return "";
    }
    if (value && typeof value === "object") {
      for (const item of Object.values(value)) {
        const found = pickFirstText(item);
        if (found) return found;
      }
      return "";
    }
    return "";
  };

  const detail = err?.data?.detail;
  const fromDetail = pickFirstText(detail);
  if (fromDetail) return fromDetail;

  const fromData = pickFirstText(err?.data);
  if (fromData) return fromData;

  const message = err?.data?.message;
  if (typeof message === "string" && message.trim()) return message;
  if (typeof err?.error === "string" && err.error.trim()) return err.error;
  return fallback;
};

const parseSportsInput = (value) =>
  Array.from(
    new Set(
      String(value || "")
        .split(/[\n,]/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );

const sportOptions = [
  "badminton",
  "basketball",
  "cricket",
  "football",
  "cricket_football",
  "tennis",
];
const turfStatusOptions = ["active", "inactive", "maintenance", "closed"];
const buildFormStateFromTurf = (turf) => {
  const sportValues = [
    ...(Array.isArray(turf?.sports) ? turf.sports : []),
    turf?.sport_type,
    turf?.sport,
  ]
    .map((s) => String(s || "").trim())
    .filter(Boolean);
  const uniqueSports = Array.from(new Set(sportValues));

  return {
    name: turf?.name || "",
    location: turf?.location || "",
    status: turf?.status || "active",
    open_time: normalizeTimeForInput(turf?.open_time),
    close_time: normalizeTimeForInput(turf?.close_time),
    sports_input: uniqueSports.join(", "),
    street_address: turf?.address?.street_address || "",
    district: turf?.address?.district || "",
    city: turf?.address?.city || "",
    state: turf?.address?.state || "",
    country: turf?.address?.country || "",
    pincode: turf?.address?.pincode || "",
    latitude: (() => {
      const value = firstPresent(
        turf?.address?.latitude,
        turf?.address?.lat,
        turf?.latitude,
        turf?.lat,
      );
      return value != null ? String(value) : "";
    })(),
    longitude: (() => {
      const value = firstPresent(
        turf?.address?.longitude,
        turf?.address?.lng,
        turf?.address?.lon,
        turf?.longitude,
        turf?.lng,
        turf?.lon,
      );
      return value != null ? String(value) : "";
    })(),
    region:
      firstPresent(
        turf?.address?.region,
        turf?.address?.region_name,
        turf?.region,
        turf?.region_name,
      ) || "",
    image_url: turf?.image || "",
  };
};

export default function AdminTurfInfo() {
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const { turfId } = useParams();
  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [groundActionError, setGroundActionError] = useState("");
  const [groundActionNotice, setGroundActionNotice] = useState("");
  const [newGroundForm, setNewGroundForm] = useState({
    name: "",
    sport_type: "badminton",
    price_per_hour: "",
  });
  const [editingGroundId, setEditingGroundId] = useState(null);
  const [groundEditForm, setGroundEditForm] = useState({
    name: "",
    sport_type: "badminton",
    price_per_hour: "",
  });
  const [form, setForm] = useState({
    name: "",
    location: "",
    status: "",
    open_time: "",
    close_time: "",
    sports_input: "",
    street_address: "",
    district: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    latitude: "",
    longitude: "",
    region: "",
    image_url: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageSource, setImageSource] = useState("file"); // 'file' or 'url'
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

  const {
    data: turf,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetTurfDetailQuery(turfId, { skip: !turfId });
  const { data: groundsData, refetch: refetchGrounds } = useGetGroundsQuery(
    { turfId },
    { skip: !turfId },
  );
  const [updateTurf, { isLoading: isSaving }] = useUpdateTurfMutation();
  const [deleteTurf, { isLoading: isDeleting }] = useDeleteTurfMutation();
  const [updateTurfAddressById] = useUpdateTurfAddressByIdMutation();
  const [deleteTurfAddressById, { isLoading: isDeletingAddress }] =
    useDeleteTurfAddressByIdMutation();
  const [createGround, { isLoading: isAddingGround }] =
    useCreateGroundMutation();
  const [updateGround, { isLoading: isSavingGround }] =
    useUpdateGroundMutation();
  const [deleteGround, { isLoading: isDeletingGround }] =
    useDeleteGroundMutation();

  useEffect(() => {
    if (!turf) return;
    setForm(buildFormStateFromTurf(turf));

    // Set image preview if turf has image
    setImagePreview(turf?.image || "");
    setImageSource("file");
    setImageFile(null);
  }, [turf]);

  const openEditPanel = () => {
    setActionError("");
    setActionNotice("");
    if (turf) {
      setForm(buildFormStateFromTurf(turf));
      setImagePreview(turf?.image || "");
      setImageSource("file");
      setImageFile(null);
    }
    setIsEditMode(true);
  };

  const closeEditPanel = () => {
    if (turf) {
      setForm(buildFormStateFromTurf(turf));
      setImagePreview(turf?.image || "");
      setImageSource("file");
      setImageFile(null);
    }
    setIsEditMode(false);
  };

  const grounds = useMemo(() => {
    const fromDetail = [
      ...(Array.isArray(turf?.grounds) ? turf.grounds : []),
      ...(Array.isArray(turf?.grounds_list) ? turf.grounds_list : []),
      ...(Array.isArray(turf?.ground_set) ? turf.ground_set : []),
    ];

    const fromApi = Array.isArray(groundsData)
      ? groundsData
      : Array.isArray(groundsData?.results)
        ? groundsData.results
        : Array.isArray(groundsData?.grounds)
          ? groundsData.grounds
          : [];

    const merged = [...fromDetail, ...fromApi];
    const map = new Map();

    merged.forEach((ground, idx) => {
      const key = String(ground?.id ?? ground?.ground_id ?? `idx-${idx}`);
      if (!map.has(key)) map.set(key, ground);
    });

    return Array.from(map.values()).filter((ground) => {
      const groundTurfId = getGroundTurfId(ground);
      return !groundTurfId || groundTurfId === String(turfId);
    });
  }, [groundsData, turf, turfId]);
  const turfAddressId = useMemo(
    () =>
      normalizeId(
        turf?.address?.id ??
          turf?.address?.ground ??
          turf?.address_id ??
          turf?.turf_address?.id ??
          turf?.turf_address?.ground ??
          turf?.turf_address_id ??
          turf?.address,
      ),
    [turf],
  );

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImageSource("file");
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUrlChange = (e) => {
    const url = e.target.value;
    setForm((prev) => ({ ...prev, image_url: url }));
    setImageSource("url");
    setImageFile(null); // Clear any selected file
    if (url) {
      setImagePreview(url);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setActionError(""); // Clear any previous errors
      setActionNotice("Getting your current location...");

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLat = normalizeCoordinateForApi(position.coords.latitude);
          const newLng = normalizeCoordinateForApi(position.coords.longitude);
          const accuracy = position.coords.accuracy; // Accuracy in meters
          if (newLat == null || newLng == null) {
            setActionError(
              "Current coordinates exceed allowed precision (max 9 digits total).",
            );
            return;
          }

          setForm((prev) => ({
            ...prev,
            latitude: newLat,
            longitude: newLng,
          }));

          setActionNotice(
            `Current location added (accuracy: ±${Math.round(accuracy)} meters)`,
          );
        },
        (error) => {
          let errorMessage = "Failed to get current location: ";
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage += "Location permission denied.";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage += "Location information unavailable.";
              break;
            case error.TIMEOUT:
              errorMessage += "Location request timed out.";
              break;
            default:
              errorMessage += error.message;
          }
          setActionError(errorMessage);
        },
        {
          enableHighAccuracy: true, // Request high accuracy
          timeout: 10000, // Timeout after 10 seconds
          maximumAge: 0, // Don't use cached position
        },
      );
    } else {
      setActionError("Geolocation is not supported by your browser.");
    }
  };

  const handleUpdate = async () => {
    if (isSubmittingEdit) return;
    setActionError("");
    setActionNotice("");
    setIsSubmittingEdit(true);

    const sportsList = parseSportsInput(form.sports_input);

    const rawLat = String(form.latitude || "").trim();
    const rawLng = String(form.longitude || "").trim();
    const normalizedLat = normalizeCoordinateForApi(rawLat);
    const normalizedLng = normalizeCoordinateForApi(rawLng);
    if (rawLat && normalizedLat == null) {
      setActionError("Latitude is invalid or exceeds 9 total digits.");
      setIsSubmittingEdit(false);
      return;
    }
    if (rawLng && normalizedLng == null) {
      setActionError("Longitude is invalid or exceeds 9 total digits.");
      setIsSubmittingEdit(false);
      return;
    }
    const addressPayloadRaw = {
      ground: Number(normalizeId(turf?.id ?? turfId)),
      street_address: String(form.street_address || "").trim(),
      district: String(form.district || "").trim(),
      city: String(form.city || "").trim(),
      state: String(form.state || "").trim(),
      country: String(form.country || "").trim(),
      pincode: String(form.pincode || "").trim(),
      latitude: normalizedLat !== "" ? normalizedLat : null,
      longitude: normalizedLng !== "" ? normalizedLng : null,
      region: String(form.region || "").trim(),
    };
    const addressPayload = Object.fromEntries(
      Object.entries(addressPayloadRaw).filter((entry) => {
        const value = entry[1];
        if (value == null) return false;
        if (typeof value === "string" && value.trim() === "") return false;
        return true;
      }),
    );
    const hasAddressData = Object.keys(addressPayload).length > 0;

    // Create payload
    const turfPayload = {
      name: form.name,
      location: form.location,
      status: form.status,
      open_time: form.open_time,
      close_time: form.close_time,
      sport_type: sportsList[0] || turf?.sport_type || "",
      sports: sportsList,
    };

    // Backend expects image as a file upload; keep existing image unless a new file is selected.

    try {
      // Turf update
      if (imageFile) {
        const formData = new FormData();
        Object.entries(turfPayload).forEach(([key, value]) => {
          if (key === "sports") {
            formData.append("sports", JSON.stringify(value));
            return;
          }
          formData.append(key, value);
        });
        formData.append("image", imageFile);
        await updateTurf({ turfId, formData }).unwrap();
      } else {
        await updateTurf({ turfId, ...turfPayload }).unwrap();
      }

      // Address update
      if (hasAddressData) {
        if (turfAddressId) {
          await updateTurfAddressById({
            addressId: turfAddressId,
            ...addressPayload,
          }).unwrap();
        } else {
          await updateTurf({
            turfId,
            address: addressPayload,
          }).unwrap();
        }
      }

      setActionNotice("Turf details updated.");
      setImageFile(null);
      await refetch();
      setIsEditMode(false);
    } catch (err) {
      console.error("Update error:", err);
      setActionError(getErrorMessage(err, "Failed to update turf details."));
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  const handleDelete = async () => {
    setActionError("");
    setActionNotice("");
    const ok = window.confirm(`Delete turf "${turf?.name || `#${turfId}`}"?`);
    if (!ok) return;

    try {
      await deleteTurf(turfId).unwrap();
      navigate("/admin/turfs");
    } catch (err) {
      setActionError(getErrorMessage(err, "Failed to delete turf."));
    }
  };
  const handleDeleteAddress = async () => {
    setActionError("");
    setActionNotice("");

    if (!turfAddressId) {
      setActionError("No turf address id found for this turf.");
      return;
    }

    const ok = window.confirm(
      `Delete turf address #${turfAddressId}? This cannot be undone.`,
    );
    if (!ok) return;

    try {
      await deleteTurfAddressById(turfAddressId).unwrap();
      setActionNotice("Turf address deleted.");
      setForm((prev) => ({
        ...prev,
        street_address: "",
        district: "",
        city: "",
        state: "",
        country: "",
        pincode: "",
        latitude: "",
        longitude: "",
        region: "",
      }));
      refetch();
    } catch (err) {
      setActionError(getErrorMessage(err, "Failed to delete turf address."));
    }
  };

  if (!user) return <Navigate to="/" replace />;
  if (user.role !== "admin") {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
        <p className="text-gray-600 mt-2">Admin access only.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50 pt-8 sm:pt-10">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to={`/admin/turfs/${turfId}`}
            className="inline-flex items-center rounded-lg bg-gray-300 border border-slate-300 mt-5  px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-gray-200"
          >
            {"<-"} Back to Turf Panel
          </Link>
          <div className="text-left sm:text-right">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Turf Details: {turf?.name || `#${turfId}`}
            </h1>
            <p className="text-sm text-slate-500">
              View, edit, and manage turf information in one place.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Loading turf details...</p>
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 shadow-sm">
            <p className="text-sm text-rose-700">
              Failed to load turf details.
              {error?.status ? ` Status: ${error.status}.` : ""}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <h3 className="text-lg font-semibold text-slate-900">
                  Basic Info
                </h3>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">Name</p>
                    <p className="text-sm font-semibold text-slate-800">
                      {toDisplayText(turf?.name)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">
                      Turf ID
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      #{turf?.id || turfId}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">
                      Status
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {toTitle(turf?.status)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">
                      Grounds
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {grounds.length}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">
                      Sports
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {Array.isArray(turf?.sports) ? turf.sports.length : 0}
                    </p>
                  </div>
                  <div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                      <p className="text-xs font-semibold text-slate-500">
                        Open Time
                      </p>
                      <p className="text-sm font-semibold text-slate-800">
                        {formatTime12Hour(turf?.open_time)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                      <p className="text-xs font-semibold text-slate-500">
                        Close Time
                      </p>
                      <p className="text-sm font-semibold text-slate-800">
                        {formatTime12Hour(turf?.close_time)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-slate-900">
                    Location
                  </h3>
                  <button
                    type="button"
                    onClick={handleDeleteAddress}
                    disabled={isDeletingAddress || !turfAddressId}
                    className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                    title={
                      turfAddressId
                        ? `Delete address #${turfAddressId}`
                        : "No address id linked to this turf"
                    }
                  >
                    {isDeletingAddress
                      ? "Deleting Address..."
                      : "Delete Address"}
                  </button>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={openEditPanel}
                      className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                    >
                      Edit Turf Details
                    </button>
                  </div>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 sm:col-span-2">
                    <p className="text-xs font-semibold text-slate-500">
                      Address
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {getAddressText(turf?.address)}
                    </p>
                  </div>
                  {/* <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">
                      Address ID
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {turfAddressId ? `#${turfAddressId}` : "-"}
                    </p>
                  </div> */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">City</p>
                    <p className="text-sm font-semibold text-slate-800">
                      {toDisplayText(turf?.address?.city)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">
                      District
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {toDisplayText(turf?.address?.district)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">
                      State
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {toDisplayText(turf?.address?.state)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">
                      Country
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {toDisplayText(turf?.address?.country)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">
                      Pincode
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {toDisplayText(turf?.address?.pincode)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">
                      Region
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {toDisplayText(
                        firstPresent(
                          turf?.address?.region,
                          turf?.address?.region_name,
                          turf?.region,
                          turf?.region_name,
                          form.region,
                        ),
                      )}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">
                      Latitude
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {toDisplayText(
                        firstPresent(
                          turf?.address?.latitude,
                          turf?.address?.lat,
                          turf?.latitude,
                          turf?.lat,
                          form.latitude,
                        ),
                      )}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-500">
                      Longitude
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {toDisplayText(
                        firstPresent(
                          turf?.address?.longitude,
                          turf?.address?.lng,
                          turf?.address?.lon,
                          turf?.longitude,
                          turf?.lng,
                          turf?.lon,
                          form.longitude,
                        ),
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {isEditMode && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                  <h3 className="text-lg font-semibold text-slate-900">
                    Edit Turf
                  </h3>
                  <button
                    type="button"
                    disabled={isDeleting || isSubmittingEdit}
                    onClick={handleDelete}
                    className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                  >
                    {isDeleting ? "Deleting..." : "Delete Turf"}
                  </button>
                </div>

                {actionError && (
                  <p className="mt-3 text-sm text-rose-700">{actionError}</p>
                )}
                {actionNotice && (
                  <p className="mt-3 text-sm font-semibold text-emerald-700">
                    {actionNotice}
                  </p>
                )}

                {/* Image Upload Section - Placed above Open Time/Close Time */}
                <div className="mt-4 border-b border-slate-200 pb-5">
                  <h4 className="text-md font-semibold text-slate-900 mb-4">
                    Turf Image
                  </h4>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-600">
                      Turf Name
                    </span>
                    <input
                      value={form.name}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Turf name"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-600">
                      Status
                    </span>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, status: e.target.value }))
                      }
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      {!turfStatusOptions.includes(
                        String(form.status || "")
                          .trim()
                          .toLowerCase(),
                      ) &&
                        String(form.status || "").trim() && (
                          <option value={form.status}>
                            {toTitle(form.status)}
                          </option>
                        )}
                      {turfStatusOptions.map((status) => (
                        <option key={status} value={status}>
                          {toTitle(status)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-600">
                      Open Time
                    </span>
                    <input
                      type="time"
                      value={form.open_time}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          open_time: e.target.value,
                        }))
                      }
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-600">
                      Close Time
                    </span>
                    <input
                      type="time"
                      value={form.close_time}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          close_time: e.target.value,
                        }))
                      }
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1 xl:col-span-2">
                    <span className="text-xs font-semibold text-slate-600">
                      Location
                    </span>
                    <input
                      value={form.location}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          location: e.target.value,
                        }))
                      }
                      placeholder="Location"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1 xl:col-span-2">
                    <span className="text-xs font-semibold text-slate-600">
                      Sports
                    </span>
                    <input
                      value={form.sports_input}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          sports_input: e.target.value,
                        }))
                      }
                      placeholder="Sports (comma separated)"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  {/* Image Source Toggle */}

                  <div className="flex items-start gap-4 md:col-span-2 xl:col-span-3">
                    {imagePreview && (
                      <div className="w-32 h-32 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                        <img
                          src={imagePreview}
                          alt="Turf preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src =
                              "https://via.placeholder.com/128?text=Invalid+Image";
                          }}
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      {imageSource === "file" ? (
                        <div>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="block w-full text-sm text-slate-500
                                                  file:mr-4 file:py-2 file:px-4
                                                  file:rounded-full file:border-0
                                                  file:text-sm file:font-semibold
                                                  file:bg-slate-50 file:text-slate-700
                                                  hover:file:bg-slate-100"
                          />
                          <p className="text-xs text-slate-500 mt-2">
                            Upload a new image from your computer
                          </p>
                        </div>
                      ) : (
                        <div>
                          <input
                            type="url"
                            value={form.image_url}
                            onChange={handleImageUrlChange}
                            placeholder="https://example.com/image.jpg"
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                          />
                          <p className="text-xs text-slate-500 mt-2">
                            Enter a direct URL to an image
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mb-2 flex flex-wrap gap-4 md:col-span-2 xl:col-span-3">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value="file"
                        checked={imageSource === "file"}
                        onChange={(e) => setImageSource(e.target.value)}
                        className="text-slate-600"
                      />
                      <span className="text-sm text-slate-700">
                        Upload from file
                      </span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value="url"
                        checked={imageSource === "url"}
                        onChange={(e) => setImageSource(e.target.value)}
                        className="text-slate-600"
                      />
                      <span className="text-sm text-slate-700">
                        Use image URL
                      </span>
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-600">
                      Street Address
                    </span>
                    <input
                      value={form.street_address}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          street_address: e.target.value,
                        }))
                      }
                      placeholder="Street address"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-600">
                      District
                    </span>
                    <input
                      value={form.district}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          district: e.target.value,
                        }))
                      }
                      placeholder="District"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-600">
                      City
                    </span>
                    <input
                      value={form.city}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, city: e.target.value }))
                      }
                      placeholder="City"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-600">
                      State
                    </span>
                    <input
                      value={form.state}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, state: e.target.value }))
                      }
                      placeholder="State"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-600">
                      Country
                    </span>
                    <input
                      value={form.country}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          country: e.target.value,
                        }))
                      }
                      placeholder="Country"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-600">
                      Pincode
                    </span>
                    <input
                      value={form.pincode}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          pincode: e.target.value,
                        }))
                      }
                      placeholder="Pincode"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-600">
                      Latitude
                    </span>
                    <input
                      type="number"
                      step="0.000001"
                      value={form.latitude}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          latitude: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-600">
                      Longitude
                    </span>
                    <input
                      type="number"
                      step="0.000001"
                      value={form.longitude}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          longitude: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={getCurrentLocation}
                    className="rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:cursor-pointer hover:bg-blue-700"
                  >
                    Get Current Location
                  </button>
                  <label className="flex flex-col gap-1 md:col-span-2 xl:col-span-3">
                    <span className="text-xs font-semibold text-slate-600">
                      Region
                    </span>
                    <input
                      value={form.region}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, region: e.target.value }))
                      }
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>
                </div>

                {/* Get Current Location Button - Placed below Latitude/Longitude */}
                <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
                  <button
                    type="button"
                    disabled={isSaving || isSubmittingEdit}
                    onClick={handleUpdate}
                    className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    {isSaving || isSubmittingEdit
                      ? "Updating..."
                      : "Update Turf Details"}
                  </button>
                  <button
                    type="button"
                    disabled={isSubmittingEdit}
                    onClick={closeEditPanel}
                    className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    Close Edit
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-slate-900">
                  Grounds
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setGroundActionError("");
                    setGroundActionNotice("");
                    refetchGrounds();
                  }}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Refresh Grounds
                </button>
              </div>
              {groundActionError && (
                <p className="mt-3 text-sm text-rose-700">
                  {groundActionError}
                </p>
              )}
              {groundActionNotice && (
                <p className="mt-3 text-sm font-semibold text-emerald-700">
                  {groundActionNotice}
                </p>
              )}
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h4 className="text-sm font-semibold text-slate-900">
                  Add New Ground
                </h4>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <input
                    value={newGroundForm.name}
                    onChange={(e) =>
                      setNewGroundForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    placeholder="Ground name"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                  <select
                    value={newGroundForm.sport_type}
                    onChange={(e) =>
                      setNewGroundForm((prev) => ({
                        ...prev,
                        sport_type: e.target.value,
                      }))
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    {sportOptions.map((sport) => (
                      <option key={sport} value={sport}>
                        {sport.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="0"
                    value={newGroundForm.price_per_hour}
                    onChange={(e) =>
                      setNewGroundForm((prev) => ({
                        ...prev,
                        price_per_hour: e.target.value,
                      }))
                    }
                    placeholder="Price per hour"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="button"
                  disabled={isAddingGround}
                  onClick={async () => {
                    setGroundActionError("");
                    setGroundActionNotice("");
                    if (
                      !newGroundForm.name.trim() ||
                      !newGroundForm.sport_type ||
                      !newGroundForm.price_per_hour
                    ) {
                      setGroundActionError(
                        "Please fill all new ground fields.",
                      );
                      return;
                    }
                    try {
                      await createGround({
                        turf: Number(turfId),
                        name: newGroundForm.name.trim(),
                        sport_type: newGroundForm.sport_type,
                        price_per_hour: Number(newGroundForm.price_per_hour),
                      }).unwrap();
                      setGroundActionNotice("Ground added.");
                      setNewGroundForm((prev) => ({
                        ...prev,
                        name: "",
                        price_per_hour: "",
                      }));
                      refetchGrounds();
                    } catch (err) {
                      setGroundActionError(
                        getErrorMessage(err, "Failed to add ground."),
                      );
                    }
                  }}
                  className="mt-3 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
                >
                  {isAddingGround ? "Adding..." : "Add Ground"}
                </button>
              </div>
              {grounds.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No grounds found.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-190 text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2">ID</th>
                        <th className="py-2">Name</th>
                        <th className="py-2">Sport</th>
                        <th className="py-2">Price/Hour</th>
                        <th className="py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grounds.map((ground, index) => (
                        <tr
                          key={String(
                            ground?.id ?? ground?.ground_id ?? `row-${index}`,
                          )}
                          className="border-b border-slate-100"
                        >
                          <td className="py-3 font-semibold text-slate-900">
                            #{ground?.id ?? ground?.ground_id ?? "-"}
                          </td>
                          <td className="py-3 text-slate-700">
                            {String(editingGroundId) === String(ground?.id) ? (
                              <input
                                value={groundEditForm.name}
                                onChange={(e) =>
                                  setGroundEditForm((prev) => ({
                                    ...prev,
                                    name: e.target.value,
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                              />
                            ) : (
                              toDisplayText(ground?.name)
                            )}
                          </td>
                          <td className="py-3 text-slate-700">
                            {String(editingGroundId) === String(ground?.id) ? (
                              <select
                                value={groundEditForm.sport_type}
                                onChange={(e) =>
                                  setGroundEditForm((prev) => ({
                                    ...prev,
                                    sport_type: e.target.value,
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                              >
                                {sportOptions.map((sport) => (
                                  <option key={sport} value={sport}>
                                    {sport.replace(/_/g, " ")}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              toTitle(ground?.sport_type || ground?.sport)
                            )}
                          </td>
                          <td className="py-3 text-slate-700">
                            {String(editingGroundId) === String(ground?.id) ? (
                              <input
                                type="number"
                                min="0"
                                value={groundEditForm.price_per_hour}
                                onChange={(e) =>
                                  setGroundEditForm((prev) => ({
                                    ...prev,
                                    price_per_hour: e.target.value,
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                              />
                            ) : (
                              (ground?.price_per_hour ?? "-")
                            )}
                          </td>
                          <td className="py-3">
                            {String(editingGroundId) === String(ground?.id) ? (
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  disabled={isSavingGround}
                                  onClick={async () => {
                                    setGroundActionError("");
                                    setGroundActionNotice("");
                                    try {
                                      await updateGround({
                                        groundId: ground.id,
                                        name: groundEditForm.name,
                                        sport_type: groundEditForm.sport_type,
                                        price_per_hour: Number(
                                          groundEditForm.price_per_hour,
                                        ),
                                      }).unwrap();
                                      setGroundActionNotice("Ground updated.");
                                      setEditingGroundId(null);
                                      refetchGrounds();
                                    } catch (err) {
                                      setGroundActionError(
                                        getErrorMessage(
                                          err,
                                          "Failed to update ground.",
                                        ),
                                      );
                                    }
                                  }}
                                  className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                                >
                                  {isSavingGround ? "Saving..." : "Save"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingGroundId(null)}
                                  className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingGroundId(ground.id);
                                    setGroundEditForm({
                                      name: ground?.name || "",
                                      sport_type:
                                        ground?.sport_type || "badminton",
                                      price_per_hour: String(
                                        ground?.price_per_hour ?? "",
                                      ),
                                    });
                                  }}
                                  className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  disabled={isDeletingGround}
                                  onClick={async () => {
                                    setGroundActionError("");
                                    setGroundActionNotice("");
                                    const ok = window.confirm(
                                      `Delete ground "${ground?.name || `#${ground?.id}`}"?`,
                                    );
                                    if (!ok) return;
                                    try {
                                      await deleteGround(ground.id).unwrap();
                                      setGroundActionNotice("Ground deleted.");
                                      refetchGrounds();
                                    } catch (err) {
                                      setGroundActionError(
                                        getErrorMessage(
                                          err,
                                          "Failed to delete ground.",
                                        ),
                                      );
                                    }
                                  }}
                                  className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                                >
                                  {isDeletingGround ? "Deleting..." : "Delete"}
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

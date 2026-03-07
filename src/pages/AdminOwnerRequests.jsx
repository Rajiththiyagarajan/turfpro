// import React, { useMemo, useState } from "react";
// import { useSelector } from "react-redux";
// import { Link, Navigate } from "react-router-dom";
// import {
//   useGetUsersQuery,
//   useGetUserProfileQuery,
//   useAdminReviewOwnerRequestMutation,
//   useAdminPatchUserMutation,
// } from "../services/turfApi";
// import {
//   getOwnerRequestStatus,
//   isOwnerCandidate,
// } from "../utils/accessControl";

// const getServerRequestStatus = (u) =>
//   getOwnerRequestStatus(u) ?? (u.role === "admin" ? "approved" : "pending");

// const isOwnerEntry = (u) => {
//   if (u?.role === "admin") return false;
//   return isOwnerCandidate(u);
// };

// const extractUsers = (data) => {
//   if (Array.isArray(data?.users)) return data.users;
//   if (Array.isArray(data?.results)) return data.results;
//   if (Array.isArray(data)) return data;
//   return [];
// };

// const normalizeId = (value) => {
//   if (value == null) return null;
//   if (typeof value === "object") {
//     const nested =
//       value?.id ??
//       value?.application_id ??
//       value?.request_id ??
//       value?.owner_application_id ??
//       value?.owner_request_id ??
//       value?.pk ??
//       value?.url ??
//       null;
//     return normalizeId(nested);
//   }
//   const asString = String(value).trim();
//   if (!asString) return null;
//   const fromUrlTail = asString.match(/\/(\d+)\/?$/);
//   if (fromUrlTail) return fromUrlTail[1];
//   return asString;
// };

// const getOwnerRequestId = (u) =>
//   normalizeId(
//     u?.owner_request_id ??
//       u?.request_id ??
//       u?.ownerRequest?.id ??
//       u?.ownerRequest?.request_id ??
//       u?.owner_request?.id ??
//       u?.owner_request?.request_id ??
//       u?.owner_request?.owner_request_id ??
//       u?.owner_request?.pk ??
//       u?.owner_request?.url ??
//       u?.owner_application_id ??
//       u?.application_id ??
//       u?.owner_application?.id ??
//       u?.owner_application?.application_id ??
//       u?.owner_application?.owner_application_id ??
//       u?.owner_application?.pk ??
//       u?.owner_application?.url ??
//       u?.ownerApplication?.id ??
//       u?.ownerApplication?.application_id ??
//       null
//   );

// const buildFallbackPatchPayloads = (status) => {
//   const normalizedStatus = String(status || "").toLowerCase();
//   if (normalizedStatus === "approved") {
//     return [
//       {
//         owner_request_status: "approved",
//         request_status: "approved",
//         owner_status: "approved",
//         requested_role: "owner",
//         role: "owner",
//         is_owner: true,
//       },
//     ];
//   }

//   return [
//     {
//       owner_request_status: normalizedStatus,
//       request_status: normalizedStatus,
//       owner_status: normalizedStatus,
//       requested_role: "owner",
//       role: "user",
//       is_owner: false,
//       owner_requested: true,
//     },
//     {
//       owner_request_status: normalizedStatus,
//       request_status: normalizedStatus,
//       owner_status: normalizedStatus,
//       requested_role: "owner",
//       role: "owner",
//       is_owner: false,
//       owner_requested: true,
//     },
//   ];
// };

// export default function AdminOwnerRequests() {
//   const user = useSelector((state) => state.auth.user);
//   const [actionError, setActionError] = useState("");
//   const [activeRole, setActiveRole] = useState("owner");
//   const [localStatusById, setLocalStatusById] = useState({});
//   const {
//     data: usersData,
//     isLoading: isUsersLoading,
//     isError: isUsersError,
//     refetch: refetchUsers,
//   } = useGetUsersQuery();
//   const {
//     data: profileData,
//     isLoading: isProfileLoading,
//     isError: isProfileError,
//     refetch: refetchProfile,
//   } = useGetUserProfileQuery();
//   const [reviewOwner, { isLoading: isReviewing }] =
//     useAdminReviewOwnerRequestMutation();
//   const [patchUser] = useAdminPatchUserMutation();

//   const users = useMemo(() => extractUsers(usersData), [usersData]);

//   const profileUsers = useMemo(() => extractUsers(profileData), [profileData]);

//   const profileById = useMemo(() => {
//     const map = new Map();
//     profileUsers.forEach((u) => {
//       if (u?.id != null) map.set(String(u.id), u);
//     });
//     return map;
//   }, [profileUsers]);

//   const mergedUsers = useMemo(
//     () =>
//       users.map((u) => {
//         const fromProfile = profileById.get(String(u?.id ?? ""));
//         return fromProfile ? { ...u, ...fromProfile } : u;
//       }),
//     [profileById, users]
//   );

//   const ownerAndAdmins = useMemo(
//     () => mergedUsers.filter((u) => u.role === "admin" || isOwnerEntry(u)),
//     [mergedUsers]
//   );
//   const filteredUsers = useMemo(
//     () =>
//       ownerAndAdmins.filter((u) =>
//         activeRole === "admin" ? u.role === "admin" : isOwnerEntry(u)
//       ),
//     [ownerAndAdmins, activeRole]
//   );
//   const ownerCount = useMemo(
//     () => ownerAndAdmins.filter((u) => isOwnerEntry(u)).length,
//     [ownerAndAdmins]
//   );
//   const adminCount = useMemo(
//     () => ownerAndAdmins.filter((u) => u.role === "admin").length,
//     [ownerAndAdmins]
//   );

//   const pendingLocalStatusById = useMemo(() => {
//     const ids = Object.keys(localStatusById);
//     if (!ids.length || !mergedUsers.length) return localStatusById;

//     const syncedIds = new Set();

//     for (const u of mergedUsers) {
//       if (
//         localStatusById[u.id] &&
//         localStatusById[u.id] === getServerRequestStatus(u)
//       ) {
//         syncedIds.add(String(u.id));
//       }
//     }

//     if (!syncedIds.size) return localStatusById;

//     return Object.fromEntries(
//       Object.entries(localStatusById).filter(([id]) => !syncedIds.has(id))
//     );
//   }, [localStatusById, mergedUsers]);

//   const getRequestStatus = (u) => {
//     return String(pendingLocalStatusById[u.id] ?? getServerRequestStatus(u));
//   };

//   const getAccountStatus = (u) => {
//     const status =
//       u.status ??
//       (u.is_active === true
//         ? "active"
//         : u.is_active === false
//         ? "inactive"
//         : "-");
//     return String(status);
//   };

//   const handleReview = async (ownerUser, status) => {
//     setActionError("");
//     const targetUserId = ownerUser?.id;
//     const targetRequestId = getOwnerRequestId(ownerUser) ?? targetUserId;

//     const readMergedStatus = async (targetId) => {
//       const [usersRes, profileRes] = await Promise.all([
//         refetchUsers(),
//         refetchProfile(),
//       ]);
//       const usersFromRefetch = extractUsers(usersRes?.data);
//       const profileFromRefetch = extractUsers(profileRes?.data);
//       const profileMap = new Map();
//       profileFromRefetch.forEach((u) => {
//         if (u?.id != null) profileMap.set(String(u.id), u);
//       });
//       const merged = usersFromRefetch.map((u) => {
//         const fromProfile = profileMap.get(String(u?.id ?? ""));
//         return fromProfile ? { ...u, ...fromProfile } : u;
//       });
//       const updatedUser = merged.find(
//         (u) => String(u?.id) === String(targetId)
//       );
//       return updatedUser ? getServerRequestStatus(updatedUser) : null;
//     };

//     try {
//       await reviewOwner({
//         userId: targetUserId,
//         requestId: targetRequestId,
//         status,
//       }).unwrap();

//       let persistedStatus = await readMergedStatus(targetUserId);
//       if (persistedStatus !== String(status)) {
//         const fallbackPayloads = buildFallbackPatchPayloads(status);
//         for (const payload of fallbackPayloads) {
//           await patchUser({
//             userId: targetUserId,
//             ...payload,
//           }).unwrap();
//           persistedStatus = await readMergedStatus(targetUserId);
//           if (persistedStatus === String(status)) break;
//         }
//       }

//       if (persistedStatus === String(status)) {
//         setLocalStatusById((prev) => ({ ...prev, [targetUserId]: status }));
//       } else {
//         setActionError(
//           `Status was not saved by backend. Current status is "${persistedStatus || "unknown"}".`
//         );
//         setLocalStatusById((prev) => {
//           const next = { ...prev };
//           delete next[targetUserId];
//           return next;
//         });
//       }
//     } catch (err) {
//       const msg =
//         err?.data?.detail ||
//         err?.data?.message ||
//         "Failed to update status.";
//       setActionError(msg);
//     }
//   };

//   if (!user) {
//     return <Navigate to="/" replace />;
//   }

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
//         <div className="flex flex-col gap-2">
//           <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
//             Admin
//           </p>
//           <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
//             Owners
//           </h1>
//           <p className="text-slate-600">
//             View all owners and open full owner detail.
//           </p>
//         </div>

//         <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//           <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
//             <div>
//               <h3 className="text-lg font-semibold text-slate-900">
//                 {activeRole === "owner" ? "Owner List" : "Admin List"}
//               </h3>
//               <p className="text-sm text-slate-500">
//                 Default view shows owners. Switch role to see only admins.
//               </p>
//             </div>
//             <div className="flex flex-wrap gap-2 sm:justify-end">
//               <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
//                 <button
//                   type="button"
//                   onClick={() => setActiveRole("owner")}
//                   className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                     activeRole === "owner"
//                       ? "bg-slate-900 text-white"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   Owners ({ownerCount})
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setActiveRole("admin")}
//                   className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                     activeRole === "admin"
//                       ? "bg-slate-900 text-white"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   Admins ({adminCount})
//                 </button>
//               </div>
//               <Link
//                 to="/admin/dashboard"
//                 className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//               >
//                 Back to Dashboard
//               </Link>
//               <button
//                 type="button"
//                 onClick={() => Promise.all([refetchUsers(), refetchProfile()])}
//                 className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//               >
//                 Refresh
//               </button>
//             </div>
//           </div>

//           {actionError && (
//             <p className="mt-3 text-sm text-red-600">{actionError}</p>
//           )}

//           {isUsersLoading || isProfileLoading ? (
//             <p className="mt-4 text-sm text-slate-500">Loading...</p>
//           ) : isUsersError && isProfileError ? (
//             <p className="mt-4 text-sm text-red-600">Failed to load users.</p>
//           ) : filteredUsers.length === 0 ? (
//             <p className="mt-4 text-sm text-slate-500">
//               No {activeRole === "owner" ? "owners" : "admins"} found.
//             </p>
//           ) : (
//             <div className="mt-4">
//               <div className="grid gap-3 sm:hidden">
//                 {filteredUsers.map((u) => {
//                   const requestStatus = getRequestStatus(u);
//                   const accountStatus = getAccountStatus(u);
//                   const canReview = u.role !== "admin";
//                   const displayName =
//                     u.full_name ||
//                     `${u.first_name || ""} ${u.last_name || ""}`.trim() ||
//                     u.email ||
//                     u.phone ||
//                     "User";

//                   return (
//                     <div
//                       key={u.id}
//                       className="rounded-xl border border-slate-200 p-4 shadow-sm"
//                     >
//                       <div className="flex items-center justify-between gap-2">
//                         <p className="text-sm font-semibold text-slate-900">
//                           {displayName}
//                         </p>
//                         <span className="text-xs text-slate-500">#{u.id}</span>
//                       </div>
//                       <p className="mt-1 text-xs text-slate-500">
//                         {u.email || "-"}
//                       </p>
//                       <div className="mt-3 flex flex-wrap items-center gap-2">
//                         <span
//                           className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                             requestStatus === "approved"
//                               ? "bg-emerald-100 text-emerald-700"
//                               : requestStatus === "rejected"
//                               ? "bg-rose-100 text-rose-700"
//                               : "bg-amber-100 text-amber-700"
//                           }`}
//                         >
//                           {requestStatus}
//                         </span>
//                         <span
//                           className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                             accountStatus === "active"
//                               ? "bg-emerald-100 text-emerald-700"
//                               : "bg-slate-200 text-slate-700"
//                           }`}
//                         >
//                           {accountStatus}
//                         </span>
//                       </div>
//                       <div className="mt-3 flex flex-wrap gap-2">
//                         <button
//                           type="button"
//                           disabled={isReviewing || !canReview}
//                           onClick={() => handleReview(u, "approved")}
//                           className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                             requestStatus === "approved"
//                               ? "bg-emerald-600 text-white hover:bg-emerald-700"
//                               : "border border-emerald-600 text-emerald-700 hover:bg-emerald-50"
//                           }`}
//                         >
//                           Approve
//                         </button>
//                         <button
//                           type="button"
//                           disabled={isReviewing || !canReview}
//                           onClick={() => handleReview(u, "rejected")}
//                           className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                             requestStatus === "rejected"
//                               ? "bg-rose-600 text-white hover:bg-rose-700"
//                               : "border border-rose-600 text-rose-700 hover:bg-rose-50"
//                           }`}
//                         >
//                           Reject
//                         </button>
//                         <button
//                           type="button"
//                           disabled={isReviewing || !canReview}
//                           onClick={() => handleReview(u, "pending")}
//                           className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                             requestStatus === "pending"
//                               ? "bg-amber-500 text-white hover:bg-amber-600"
//                               : "border border-amber-500 text-amber-700 hover:bg-amber-50"
//                           }`}
//                         >
//                           Pending
//                         </button>
//                         <Link
//                           to={`/admin/owners/${u.id}`}
//                           className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                         >
//                           View
//                         </Link>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               <div className="hidden overflow-x-auto sm:block">
//                 <table className="w-full min-w-180 text-left text-sm">
//                   <thead>
//                     <tr className="border-b border-slate-200 text-slate-500">
//                       <th className="py-2">ID</th>
//                       <th className="py-2">Name</th>
//                       <th className="py-2">Email</th>
//                       <th className="py-2">Status</th>
//                       <th className="py-2">Account</th>
//                       <th className="py-2">Action</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {filteredUsers.map((u) => {
//                       const requestStatus = getRequestStatus(u);
//                       const accountStatus = getAccountStatus(u);
//                       const canReview = u.role !== "admin";

//                       return (
//                         <tr key={u.id} className="border-b border-slate-100">
//                           <td className="py-3 font-semibold text-slate-900">
//                             #{u.id}
//                           </td>
//                           <td className="py-3 text-slate-700">
//                             {u.full_name ||
//                               `${u.first_name || ""} ${u.last_name || ""}`.trim() ||
//                               u.email ||
//                               u.phone ||
//                               "User"}
//                           </td>
//                           <td className="py-3 text-slate-600">
//                             {u.email || "-"}
//                           </td>
//                           <td className="py-3">
//                             <span
//                               className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                                 requestStatus === "approved"
//                                   ? "bg-emerald-100 text-emerald-700"
//                                   : requestStatus === "rejected"
//                                   ? "bg-rose-100 text-rose-700"
//                                   : "bg-amber-100 text-amber-700"
//                               }`}
//                             >
//                               {requestStatus}
//                             </span>
//                           </td>
//                           <td className="py-3">
//                             <span
//                               className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                                 accountStatus === "active"
//                                   ? "bg-emerald-100 text-emerald-700"
//                                   : "bg-slate-200 text-slate-700"
//                               }`}
//                             >
//                               {accountStatus}
//                             </span>
//                           </td>
//                           <td className="py-3">
//                             <div className="flex flex-wrap gap-2">
//                               <button
//                                 type="button"
//                                 disabled={isReviewing || !canReview}
//                                 onClick={() => handleReview(u, "approved")}
//                                 className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                                   requestStatus === "approved"
//                                     ? "bg-emerald-600 text-white hover:bg-emerald-700"
//                                     : "border border-emerald-600 text-emerald-700 hover:bg-emerald-50"
//                                 }`}
//                               >
//                                 Approve
//                               </button>
//                               <button
//                                 type="button"
//                                 disabled={isReviewing || !canReview}
//                                 onClick={() => handleReview(u, "rejected")}
//                                 className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                                   requestStatus === "rejected"
//                                     ? "bg-rose-600 text-white hover:bg-rose-700"
//                                     : "border border-rose-600 text-rose-700 hover:bg-rose-50"
//                                 }`}
//                               >
//                                 Reject
//                               </button>
//                               <button
//                                 type="button"
//                                 disabled={isReviewing || !canReview}
//                                 onClick={() => handleReview(u, "pending")}
//                                 className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                                   requestStatus === "pending"
//                                     ? "bg-amber-500 text-white hover:bg-amber-600"
//                                     : "border border-amber-500 text-amber-700 hover:bg-amber-50"
//                                 }`}
//                               >
//                                 Pending
//                               </button>
//                               <Link
//                                 to={`/admin/owners/${u.id}`}
//                                 className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                               >
//                                 View
//                               </Link>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
//  }

// import React, { useMemo, useState } from "react";
// import { useSelector } from "react-redux";
// import { Link, Navigate } from "react-router-dom";
// import {
//   useGetAdminOwnerApplicationsQuery,
//   useApproveOwnerApplicationMutation,
//   useRejectOwnerApplicationMutation,
// } from "../services/turfApi";

// export default function AdminOwnerRequests() {
//   const user = useSelector((state) => state.auth.user);
//   const [actionError, setActionError] = useState("");
//   const [filterStatus, setFilterStatus] = useState("all");
//   const [localStatusById, setLocalStatusById] = useState({});

//   const {
//     data: ownerApplicationsData,
//     isLoading,
//     isError,
//     refetch,
//   } = useGetAdminOwnerApplicationsQuery();

//   const [approveOwnerApplication, { isLoading: isApproving }] =
//     useApproveOwnerApplicationMutation();
//   const [rejectOwnerApplication, { isLoading: isRejecting }] =
//     useRejectOwnerApplicationMutation();

//   const ownerApplications = ownerApplicationsData?.applications || [];

//   // Stats calculations
//   const totalOwnerApplications = ownerApplications.length;
//   const pendingOwnerApplications = ownerApplications.filter(
//     (app) => app.status === "pending",
//   ).length;
//   const approvedOwnerApplications = ownerApplications.filter(
//     (app) => app.status === "approved",
//   ).length;
//   const rejectedOwnerApplications = ownerApplications.filter(
//     (app) => app.status === "rejected",
//   ).length;

//   // Sync local status with server data
//   const pendingLocalStatusById = useMemo(() => {
//     const ids = Object.keys(localStatusById);
//     if (!ids.length || !ownerApplications.length) return localStatusById;

//     const syncedIds = new Set();

//     for (const app of ownerApplications) {
//       if (localStatusById[app.id] && localStatusById[app.id] === app.status) {
//         syncedIds.add(String(app.id));
//       }
//     }

//     if (!syncedIds.size) return localStatusById;

//     return Object.fromEntries(
//       Object.entries(localStatusById).filter(([id]) => !syncedIds.has(id)),
//     );
//   }, [localStatusById, ownerApplications]);

//   const getRequestStatus = (app) => {
//     return String(pendingLocalStatusById[app.id] ?? app.status);
//   };

//   // Filter applications based on selected status
//   const filteredApplications = useMemo(() => {
//     if (filterStatus === "all") return ownerApplications;
//     return ownerApplications.filter((app) => app.status === filterStatus);
//   }, [ownerApplications, filterStatus]);

//   const handleStatusChange = async (id, status) => {
//     setActionError("");

//     try {
//       if (status === "approved") {
//         await approveOwnerApplication(id).unwrap();
//       } else if (status === "rejected") {
//         await rejectOwnerApplication(id).unwrap();
//       } else {
//         setActionError("Only approve or reject supported via API.");
//         return;
//       }

//       // Update local status
//       setLocalStatusById((prev) => ({ ...prev, [id]: status }));

//       // Refetch to get updated data
//       await refetch();
//     } catch (err) {
//       const errorMessage =
//         err?.data?.detail || err?.error || err?.message || "Unknown error";
//       setActionError(`Failed to update application #${id}: ${errorMessage}`);
//     }
//   };

//   if (!user) {
//     return <Navigate to="/" replace />;
//   }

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
//         <div className="flex flex-col gap-2">
//           <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
//             Admin
//           </p>
//           <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
//             Owner Applications
//           </h1>
//           <p className="text-slate-600">
//             Review and manage owner registration requests. Approve or reject
//             applications to control platform access.
//           </p>
//         </div>

//         <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//           <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
//             <div>
//               <h3 className="text-lg font-semibold text-slate-900">
//                 {filterStatus === "all"
//                   ? "All Applications"
//                   : `${filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)} Applications`}
//               </h3>
//               <p className="text-sm text-slate-500">
//                 Total: {totalOwnerApplications} • Pending:{" "}
//                 {pendingOwnerApplications} • Approved:{" "}
//                 {approvedOwnerApplications} • Rejected:{" "}
//                 {rejectedOwnerApplications}
//               </p>
//             </div>
//             <div className="flex flex-wrap gap-2 sm:justify-end">
//               <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
//                 <button
//                   type="button"
//                   onClick={() => setFilterStatus("all")}
//                   className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                     filterStatus === "all"
//                       ? "bg-slate-900 text-white"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   All ({totalOwnerApplications})
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setFilterStatus("pending")}
//                   className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                     filterStatus === "pending"
//                       ? "bg-slate-900 text-white"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   Pending ({pendingOwnerApplications})
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setFilterStatus("approved")}
//                   className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                     filterStatus === "approved"
//                       ? "bg-slate-900 text-white"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   Approved ({approvedOwnerApplications})
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setFilterStatus("rejected")}
//                   className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                     filterStatus === "rejected"
//                       ? "bg-slate-900 text-white"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   Rejected ({rejectedOwnerApplications})
//                 </button>
//               </div>
//               <Link
//                 to="/admin/dashboard"
//                 className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//               >
//                 Back to Dashboard
//               </Link>
//               <button
//                 type="button"
//                 onClick={() => refetch()}
//                 className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//               >
//                 Refresh
//               </button>
//             </div>
//           </div>

//           {actionError && (
//             <p className="mt-3 text-sm text-red-600">{actionError}</p>
//           )}

//           {isLoading ? (
//             <p className="mt-4 text-sm text-slate-500">
//               Loading applications...
//             </p>
//           ) : isError ? (
//             <p className="mt-4 text-sm text-red-600">
//               Failed to load applications.
//             </p>
//           ) : filteredApplications.length === 0 ? (
//             <p className="mt-4 text-sm text-slate-500">
//               No {filterStatus === "all" ? "" : filterStatus} applications
//               found.
//             </p>
//           ) : (
//             <div className="mt-4">
//               {/* Mobile View - Cards */}
//               <div className="grid gap-3 sm:hidden">
//                 {filteredApplications.map((app) => {
//                   const requestStatus = getRequestStatus(app);
//                   const isLoading = isApproving || isRejecting;

//                   return (
//                     <div
//                       key={app.id}
//                       className="rounded-xl border border-slate-200 p-4 shadow-sm"
//                     >
//                       <div className="flex items-center justify-between gap-2">
//                         <p className="text-sm font-semibold text-slate-900">
//                           {app.business_name || "Business Name N/A"}
//                         </p>
//                         <span className="text-xs text-slate-500">
//                           #{app.id}
//                         </span>
//                       </div>
//                       <p className="mt-1 text-xs text-slate-500">
//                         User ID: {app.user_id}
//                       </p>
//                       <p className="mt-1 text-xs text-slate-500">
//                         ID Proof: {app.id_proof_number || "-"}
//                       </p>
//                       <div className="mt-3 flex flex-wrap items-center gap-2">
//                         <span
//                           className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                             requestStatus === "approved"
//                               ? "bg-emerald-100 text-emerald-700"
//                               : requestStatus === "rejected"
//                                 ? "bg-rose-100 text-rose-700"
//                                 : "bg-amber-100 text-amber-700"
//                           }`}
//                         >
//                           {requestStatus}
//                         </span>
//                         <span className="text-xs text-slate-400">
//                           {app.created_at
//                             ? new Date(app.created_at).toLocaleDateString()
//                             : "-"}
//                         </span>
//                       </div>
//                       <div className="mt-3 flex flex-wrap gap-2">
//                         <button
//                           type="button"
//                           disabled={app.status === "approved" || isLoading}
//                           onClick={() => handleStatusChange(app.id, "approved")}
//                           className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                             app.status === "approved"
//                               ? "bg-emerald-600 text-white hover:bg-emerald-700"
//                               : "border border-emerald-600 text-emerald-700 hover:bg-emerald-50"
//                           }`}
//                         >
//                           {isApproving ? "Processing..." : "Approve"}
//                         </button>
//                         <button
//                           type="button"
//                           disabled={app.status === "rejected" || isLoading}
//                           onClick={() => handleStatusChange(app.id, "rejected")}
//                           className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                             app.status === "rejected"
//                               ? "bg-rose-600 text-white hover:bg-rose-700"
//                               : "border border-rose-600 text-rose-700 hover:bg-rose-50"
//                           }`}
//                         >
//                           {isRejecting ? "Processing..." : "Reject"}
//                         </button>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               {/* Desktop View - Table */}
//               <div className="hidden overflow-x-auto sm:block">
//                 <table className="w-full min-w-180 text-left text-sm">
//                   <thead>
//                     <tr className="border-b border-slate-200 text-slate-500">
//                       <th className="py-2">ID</th>
//                       <th className="py-2">User ID</th>
//                       <th className="py-2">Business Name</th>
//                       <th className="py-2">ID Proof</th>
//                       <th className="py-2">Status</th>
//                       <th className="py-2">Created</th>
//                       <th className="py-2">Action</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {filteredApplications.map((app) => {
//                       const requestStatus = getRequestStatus(app);
//                       const isLoading = isApproving || isRejecting;

//                       return (
//                         <tr key={app.id} className="border-b border-slate-100">
//                           <td className="py-3 font-semibold text-slate-900">
//                             #{app.id}
//                           </td>
//                           <td className="py-3 text-slate-700">{app.user_id}</td>
//                           <td className="py-3 text-slate-600">
//                             {app.business_name || "-"}
//                           </td>
//                           <td className="py-3 text-slate-600">
//                             {app.id_proof_number || "-"}
//                           </td>
//                           <td className="py-3">
//                             <span
//                               className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                                 requestStatus === "approved"
//                                   ? "bg-emerald-100 text-emerald-700"
//                                   : requestStatus === "rejected"
//                                     ? "bg-rose-100 text-rose-700"
//                                     : "bg-amber-100 text-amber-700"
//                               }`}
//                             >
//                               {requestStatus}
//                             </span>
//                           </td>
//                           <td className="py-3 text-slate-500">
//                             {app.created_at
//                               ? app.created_at.split("T")[0]
//                               : "-"}
//                           </td>
//                           <td className="py-3">
//                             <div className="flex flex-wrap gap-2">
//                               <button
//                                 type="button"
//                                 disabled={
//                                   app.status === "approved" || isLoading
//                                 }
//                                 onClick={() =>
//                                   handleStatusChange(app.id, "approved")
//                                 }
//                                 className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                                   app.status === "approved"
//                                     ? "bg-emerald-600 text-white hover:bg-emerald-700"
//                                     : "border border-emerald-600 text-emerald-700 hover:bg-emerald-50"
//                                 }`}
//                               >
//                                 {isApproving ? "..." : "Approve"}
//                               </button>
//                               <button
//                                 type="button"
//                                 disabled={
//                                   app.status === "rejected" || isLoading
//                                 }
//                                 onClick={() =>
//                                   handleStatusChange(app.id, "rejected")
//                                 }
//                                 className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                                   app.status === "rejected"
//                                     ? "bg-rose-600 text-white hover:bg-rose-700"
//                                     : "border border-rose-600 text-rose-700 hover:bg-rose-50"
//                                 }`}
//                               >
//                                 {isRejecting ? "..." : "Reject"}
//                               </button>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// import React, { useMemo, useState } from "react";
// import { useSelector } from "react-redux";
// import { Link, Navigate } from "react-router-dom";
// import {
//   useGetUsersQuery,
//   useGetUserProfileQuery,
//   useApproveOwnerApplicationMutation,
//   useRejectOwnerApplicationMutation,
//   useAdminReviewOwnerRequestMutation,
//   useAdminPatchUserMutation,
// } from "../services/turfApi";
// import {
//   getOwnerRequestStatus,
//   isOwnerCandidate,
// } from "../utils/accessControl";

// const getServerRequestStatus = (u) =>
//   getOwnerRequestStatus(u) ?? (u.role === "admin" ? "approved" : "pending");

// const isOwnerEntry = (u) => {
//   if (u?.role === "admin") return false;
//   return isOwnerCandidate(u);
// };

// const extractUsers = (data) => {
//   if (Array.isArray(data?.users)) return data.users;
//   if (Array.isArray(data?.results)) return data.results;
//   if (Array.isArray(data)) return data;
//   return [];
// };

// const normalizeId = (value) => {
//   if (value == null) return null;
//   if (typeof value === "object") {
//     const nested =
//       value?.id ??
//       value?.application_id ??
//       value?.request_id ??
//       value?.owner_application_id ??
//       value?.owner_request_id ??
//       value?.pk ??
//       value?.url ??
//       null;
//     return normalizeId(nested);
//   }
//   const asString = String(value).trim();
//   if (!asString) return null;
//   const fromUrlTail = asString.match(/\/(\d+)\/?$/);
//   if (fromUrlTail) return fromUrlTail[1];
//   return asString;
// };

// const getOwnerRequestId = (u) =>
//   normalizeId(
//     u?.owner_request_id ??
//       u?.request_id ??
//       u?.ownerRequest?.id ??
//       u?.ownerRequest?.request_id ??
//       u?.owner_request?.id ??
//       u?.owner_request?.request_id ??
//       u?.owner_request?.owner_request_id ??
//       u?.owner_request?.pk ??
//       u?.owner_request?.url ??
//       u?.owner_application_id ??
//       u?.application_id ??
//       u?.owner_application?.id ??
//       u?.owner_application?.application_id ??
//       u?.owner_application?.owner_application_id ??
//       u?.owner_application?.pk ??
//       u?.owner_application?.url ??
//       u?.ownerApplication?.id ??
//       u?.ownerApplication?.application_id ??
//       null,
//   );

// const buildFallbackPatchPayloads = (status) => {
//   const normalizedStatus = String(status || "").toLowerCase();
//   if (normalizedStatus === "approved") {
//     return [
//       {
//         owner_request_status: "approved",
//         request_status: "approved",
//         owner_status: "approved",
//         requested_role: "owner",
//         role: "owner",
//         is_owner: true,
//       },
//     ];
//   }

//   return [
//     {
//       owner_request_status: normalizedStatus,
//       request_status: normalizedStatus,
//       owner_status: normalizedStatus,
//       requested_role: "owner",
//       role: "user",
//       is_owner: false,
//       owner_requested: true,
//     },
//     {
//       owner_request_status: normalizedStatus,
//       request_status: normalizedStatus,
//       owner_status: normalizedStatus,
//       requested_role: "owner",
//       role: "owner",
//       is_owner: false,
//       owner_requested: true,
//     },
//   ];
// };

// export default function AdminOwnerRequests() {
//   const user = useSelector((state) => state.auth.user);
//   const [actionError, setActionError] = useState("");
//   const [activeRole, setActiveRole] = useState("owner");
//   const [localStatusById, setLocalStatusById] = useState({});

//   const {
//     data: usersData,
//     isLoading: isUsersLoading,
//     isError: isUsersError,
//     refetch: refetchUsers,
//   } = useGetUsersQuery();

//   const {
//     data: profileData,
//     isLoading: isProfileLoading,
//     isError: isProfileError,
//     refetch: refetchProfile,
//   } = useGetUserProfileQuery();

//   const [approveOwnerApplication, { isLoading: isApproving }] =
//     useApproveOwnerApplicationMutation();
//   const [rejectOwnerApplication, { isLoading: isRejecting }] =
//     useRejectOwnerApplicationMutation();
//   const [reviewOwner, { isLoading: isReviewing }] =
//     useAdminReviewOwnerRequestMutation();
//   const [patchUser] = useAdminPatchUserMutation();

//   const users = useMemo(() => extractUsers(usersData), [usersData]);

//   const profileUsers = useMemo(() => extractUsers(profileData), [profileData]);

//   const profileById = useMemo(() => {
//     const map = new Map();
//     profileUsers.forEach((u) => {
//       if (u?.id != null) map.set(String(u.id), u);
//     });
//     return map;
//   }, [profileUsers]);

//   const mergedUsers = useMemo(
//     () =>
//       users.map((u) => {
//         const fromProfile = profileById.get(String(u?.id ?? ""));
//         return fromProfile ? { ...u, ...fromProfile } : u;
//       }),
//     [profileById, users],
//   );

//   const ownerAndAdmins = useMemo(
//     () => mergedUsers.filter((u) => u.role === "admin" || isOwnerEntry(u)),
//     [mergedUsers],
//   );

//   const filteredUsers = useMemo(
//     () =>
//       ownerAndAdmins.filter((u) =>
//         activeRole === "admin" ? u.role === "admin" : isOwnerEntry(u),
//       ),
//     [ownerAndAdmins, activeRole],
//   );

//   const ownerCount = useMemo(
//     () => ownerAndAdmins.filter((u) => isOwnerEntry(u)).length,
//     [ownerAndAdmins],
//   );

//   const adminCount = useMemo(
//     () => ownerAndAdmins.filter((u) => u.role === "admin").length,
//     [ownerAndAdmins],
//   );

//   const pendingLocalStatusById = useMemo(() => {
//     const ids = Object.keys(localStatusById);
//     if (!ids.length || !mergedUsers.length) return localStatusById;

//     const syncedIds = new Set();

//     for (const u of mergedUsers) {
//       if (
//         localStatusById[u.id] &&
//         localStatusById[u.id] === getServerRequestStatus(u)
//       ) {
//         syncedIds.add(String(u.id));
//       }
//     }

//     if (!syncedIds.size) return localStatusById;

//     return Object.fromEntries(
//       Object.entries(localStatusById).filter(([id]) => !syncedIds.has(id)),
//     );
//   }, [localStatusById, mergedUsers]);

//   const getRequestStatus = (u) => {
//     return String(pendingLocalStatusById[u.id] ?? getServerRequestStatus(u));
//   };

//   const getAccountStatus = (u) => {
//     const status =
//       u.status ??
//       (u.is_active === true
//         ? "active"
//         : u.is_active === false
//           ? "inactive"
//           : "-");
//     return String(status);
//   };

//   const getDisplayName = (u) => {
//     return (
//       u.full_name ||
//       `${u.first_name || ""} ${u.last_name || ""}`.trim() ||
//       u.email ||
//       u.phone ||
//       "User"
//     );
//   };

//   const handleReview = async (ownerUser, status) => {
//     setActionError("");
//     const targetUserId = ownerUser?.id;
//     const targetRequestId = getOwnerRequestId(ownerUser) ?? targetUserId;

//     const readMergedStatus = async (targetId) => {
//       const [usersRes, profileRes] = await Promise.all([
//         refetchUsers(),
//         refetchProfile(),
//       ]);
//       const usersFromRefetch = extractUsers(usersRes?.data);
//       const profileFromRefetch = extractUsers(profileRes?.data);
//       const profileMap = new Map();
//       profileFromRefetch.forEach((u) => {
//         if (u?.id != null) profileMap.set(String(u.id), u);
//       });
//       const merged = usersFromRefetch.map((u) => {
//         const fromProfile = profileMap.get(String(u?.id ?? ""));
//         return fromProfile ? { ...u, ...fromProfile } : u;
//       });
//       const updatedUser = merged.find(
//         (u) => String(u?.id) === String(targetId),
//       );
//       return updatedUser ? getServerRequestStatus(updatedUser) : null;
//     };

//     try {
//       // Try the specific owner application endpoints first
//       if (status === "approved") {
//         await approveOwnerApplication(targetRequestId).unwrap();
//       } else if (status === "rejected") {
//         await rejectOwnerApplication(targetRequestId).unwrap();
//       } else {
//         // Fallback to the review endpoint for pending status
//         await reviewOwner({
//           userId: targetUserId,
//           requestId: targetRequestId,
//           status,
//         }).unwrap();
//       }

//       let persistedStatus = await readMergedStatus(targetUserId);
//       if (persistedStatus !== String(status)) {
//         const fallbackPayloads = buildFallbackPatchPayloads(status);
//         for (const payload of fallbackPayloads) {
//           await patchUser({
//             userId: targetUserId,
//             ...payload,
//           }).unwrap();
//           persistedStatus = await readMergedStatus(targetUserId);
//           if (persistedStatus === String(status)) break;
//         }
//       }

//       if (persistedStatus === String(status)) {
//         setLocalStatusById((prev) => ({ ...prev, [targetUserId]: status }));
//       } else {
//         setActionError(
//           `Status was not saved by backend. Current status is "${persistedStatus || "unknown"}".`,
//         );
//         setLocalStatusById((prev) => {
//           const next = { ...prev };
//           delete next[targetUserId];
//           return next;
//         });
//       }
//     } catch (err) {
//       const msg =
//         err?.data?.detail || err?.data?.message || "Failed to update status.";
//       setActionError(msg);
//     }
//   };

//   if (!user) {
//     return <Navigate to="/" replace />;
//   }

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
//         <div className="flex flex-col gap-2">
//           <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
//             Admin
//           </p>
//           <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
//             Owners
//           </h1>
//           <p className="text-slate-600">
//             View all owners and open full owner detail.
//           </p>
//         </div>

//         <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//           <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
//             <div>
//               <h3 className="text-lg font-semibold text-slate-900">
//                 {activeRole === "owner" ? "Owner List" : "Admin List"}
//               </h3>
//               <p className="text-sm text-slate-500">
//                 Default view shows owners. Switch role to see only admins.
//               </p>
//             </div>
//             <div className="flex flex-wrap gap-2 sm:justify-end">
//               <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
//                 <button
//                   type="button"
//                   onClick={() => setActiveRole("owner")}
//                   className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                     activeRole === "owner"
//                       ? "bg-slate-900 text-white"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   Owners ({ownerCount})
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setActiveRole("admin")}
//                   className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                     activeRole === "admin"
//                       ? "bg-slate-900 text-white"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   Admins ({adminCount})
//                 </button>
//               </div>
//               <Link
//                 to="/admin/dashboard"
//                 className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//               >
//                 Back to Dashboard
//               </Link>
//               <button
//                 type="button"
//                 onClick={() => Promise.all([refetchUsers(), refetchProfile()])}
//                 className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//               >
//                 Refresh
//               </button>
//             </div>
//           </div>

//           {actionError && (
//             <p className="mt-3 text-sm text-red-600">{actionError}</p>
//           )}

//           {(isUsersLoading || isProfileLoading) && (
//             <p className="mt-4 text-sm text-slate-500">Loading...</p>
//           )}

//           {isUsersError && isProfileError && (
//             <p className="mt-4 text-sm text-red-600">Failed to load users.</p>
//           )}

//           {!isUsersLoading &&
//             !isProfileLoading &&
//             !isUsersError &&
//             !isProfileError &&
//             filteredUsers.length === 0 && (
//               <p className="mt-4 text-sm text-slate-500">
//                 No {activeRole === "owner" ? "owners" : "admins"} found.
//               </p>
//             )}

//           {!isUsersLoading &&
//             !isProfileLoading &&
//             !isUsersError &&
//             !isProfileError &&
//             filteredUsers.length > 0 && (
//               <div className="mt-4">
//                 {/* Mobile View - Cards */}
//                 <div className="grid gap-3 sm:hidden">
//                   {filteredUsers.map((u) => {
//                     const requestStatus = getRequestStatus(u);
//                     const accountStatus = getAccountStatus(u);
//                     const canReview = u.role !== "admin";
//                     const displayName = getDisplayName(u);
//                     const isLoading = isApproving || isRejecting || isReviewing;

//                     return (
//                       <div
//                         key={u.id}
//                         className="rounded-xl border border-slate-200 p-4 shadow-sm"
//                       >
//                         <div className="flex items-center justify-between gap-2">
//                           <p className="text-sm font-semibold text-slate-900">
//                             {displayName}
//                           </p>
//                           <span className="text-xs text-slate-500">
//                             #{u.id}
//                           </span>
//                         </div>
//                         <p className="mt-1 text-xs text-slate-500">
//                           {u.email || "-"}
//                         </p>
//                         <div className="mt-3 flex flex-wrap items-center gap-2">
//                           <span
//                             className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                               requestStatus === "approved"
//                                 ? "bg-emerald-100 text-emerald-700"
//                                 : requestStatus === "rejected"
//                                   ? "bg-rose-100 text-rose-700"
//                                   : "bg-amber-100 text-amber-700"
//                             }`}
//                           >
//                             {requestStatus}
//                           </span>
//                           <span
//                             className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                               accountStatus === "active"
//                                 ? "bg-emerald-100 text-emerald-700"
//                                 : "bg-slate-200 text-slate-700"
//                             }`}
//                           >
//                             {accountStatus}
//                           </span>
//                         </div>
//                         <div className="mt-3 flex flex-wrap gap-2">
//                           <button
//                             type="button"
//                             disabled={isLoading || !canReview}
//                             onClick={() => handleReview(u, "approved")}
//                             className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                               requestStatus === "approved"
//                                 ? "bg-emerald-600 text-white hover:bg-emerald-700"
//                                 : "border border-emerald-600 text-emerald-700 hover:bg-emerald-50"
//                             }`}
//                           >
//                             {isApproving ? "..." : "Approve"}
//                           </button>
//                           <button
//                             type="button"
//                             disabled={isLoading || !canReview}
//                             onClick={() => handleReview(u, "rejected")}
//                             className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                               requestStatus === "rejected"
//                                 ? "bg-rose-600 text-white hover:bg-rose-700"
//                                 : "border border-rose-600 text-rose-700 hover:bg-rose-50"
//                             }`}
//                           >
//                             {isRejecting ? "..." : "Reject"}
//                           </button>
//                           <button
//                             type="button"
//                             disabled={isLoading || !canReview}
//                             onClick={() => handleReview(u, "pending")}
//                             className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                               requestStatus === "pending"
//                                 ? "bg-amber-500 text-white hover:bg-amber-600"
//                                 : "border border-amber-500 text-amber-700 hover:bg-amber-50"
//                             }`}
//                           >
//                             {isReviewing ? "..." : "Pending"}
//                           </button>
//                           <Link
//                             to={`/admin/owners/${u.id}`}
//                             className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                           >
//                             View
//                           </Link>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>

//                 {/* Desktop View - Table with exact columns from example */}
//                 <div className="hidden overflow-x-auto sm:block">
//                   <table className="w-full min-w-180 text-left text-sm">
//                     <thead>
//                       <tr className="border-b border-slate-200 text-slate-500">
//                         <th className="py-2">ID</th>
//                         <th className="py-2">Name</th>
//                         <th className="py-2">Email</th>
//                         <th className="py-2">Status</th>
//                         <th className="py-2">Account</th>
//                         <th className="py-2">Action</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {filteredUsers.map((u) => {
//                         const requestStatus = getRequestStatus(u);
//                         const accountStatus = getAccountStatus(u);
//                         const canReview = u.role !== "admin";
//                         const displayName = getDisplayName(u);
//                         const isLoading =
//                           isApproving || isRejecting || isReviewing;

//                         return (
//                           <tr key={u.id} className="border-b border-slate-100">
//                             <td className="py-3 font-semibold text-slate-900">
//                               #{u.id}
//                             </td>
//                             <td className="py-3 text-slate-700">
//                               {displayName}
//                             </td>
//                             <td className="py-3 text-slate-600">
//                               {u.email || "-"}
//                             </td>
//                             <td className="py-3">
//                               <span
//                                 className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                                   requestStatus === "approved"
//                                     ? "bg-emerald-100 text-emerald-700"
//                                     : requestStatus === "rejected"
//                                       ? "bg-rose-100 text-rose-700"
//                                       : "bg-amber-100 text-amber-700"
//                                 }`}
//                               >
//                                 {requestStatus}
//                               </span>
//                             </td>
//                             <td className="py-3">
//                               <span
//                                 className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                                   accountStatus === "active"
//                                     ? "bg-emerald-100 text-emerald-700"
//                                     : "bg-slate-200 text-slate-700"
//                                 }`}
//                               >
//                                 {accountStatus}
//                               </span>
//                             </td>
//                             <td className="py-3">
//                               <div className="flex flex-wrap gap-2">
//                                 <button
//                                   type="button"
//                                   disabled={isLoading || !canReview}
//                                   onClick={() => handleReview(u, "approved")}
//                                   className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                                     requestStatus === "approved"
//                                       ? "bg-emerald-600 text-white hover:bg-emerald-700"
//                                       : "border border-emerald-600 text-emerald-700 hover:bg-emerald-50"
//                                   }`}
//                                 >
//                                   {isApproving ? "..." : "Approve"}
//                                 </button>
//                                 <button
//                                   type="button"
//                                   disabled={isLoading || !canReview}
//                                   onClick={() => handleReview(u, "rejected")}
//                                   className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                                     requestStatus === "rejected"
//                                       ? "bg-rose-600 text-white hover:bg-rose-700"
//                                       : "border border-rose-600 text-rose-700 hover:bg-rose-50"
//                                   }`}
//                                 >
//                                   {isRejecting ? "..." : "Reject"}
//                                 </button>
//                                 <button
//                                   type="button"
//                                   disabled={isLoading || !canReview}
//                                   onClick={() => handleReview(u, "pending")}
//                                   className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                                     requestStatus === "pending"
//                                       ? "bg-amber-500 text-white hover:bg-amber-600"
//                                       : "border border-amber-500 text-amber-700 hover:bg-amber-50"
//                                   }`}
//                                 >
//                                   {isReviewing ? "..." : "Pending"}
//                                 </button>
//                                 <Link
//                                   to={`/admin/owners/${u.id}`}
//                                   className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                                 >
//                                   View
//                                 </Link>
//                               </div>
//                             </td>
//                           </tr>
//                         );
//                       })}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             )}
//         </div>
//       </div>
//     </div>
//   );
// }

// import React, { useMemo, useState } from "react";
// import { useSelector } from "react-redux";
// import { Link, Navigate, useNavigate } from "react-router-dom";
// import {
//   useGetAdminOwnerApplicationsQuery,
//   useApproveOwnerApplicationMutation,
//   useRejectOwnerApplicationMutation,
//   useGetUsersQuery,
// } from "../services/turfApi";

// export default function AdminOwnerRequests() {
//   const navigate = useNavigate();
//   const user = useSelector((state) => state.auth.user);
//   const [actionError, setActionError] = useState("");
//   const [filterStatus, setFilterStatus] = useState("all");
//   const [localStatusById, setLocalStatusById] = useState({});

//   const {
//     data: ownerApplicationsData,
//     isLoading: isApplicationsLoading,
//     isError: isApplicationsError,
//     refetch: refetchApplications,
//   } = useGetAdminOwnerApplicationsQuery();

//   const {
//     data: usersData,
//     isLoading: isUsersLoading,
//     refetch: refetchUsers,
//   } = useGetUsersQuery();

//   // Extract applications from response
//   const ownerApplications = ownerApplicationsData?.applications || [];

//   // Create a map of user emails by user ID
//   const userEmailMap = useMemo(() => {
//     const map = new Map();
//     if (usersData?.users) {
//       usersData.users.forEach((user) => {
//         if (user?.id && user?.email) {
//           map.set(String(user.id), user.email);
//         }
//       });
//     }
//     return map;
//   }, [usersData]);

//   // Stats calculations
//   const totalOwnerApplications = ownerApplications.length;
//   const pendingOwnerApplications = ownerApplications.filter(
//     (app) => app.status === "pending",
//   ).length;
//   const approvedOwnerApplications = ownerApplications.filter(
//     (app) => app.status === "approved",
//   ).length;
//   const rejectedOwnerApplications = ownerApplications.filter(
//     (app) => app.status === "rejected",
//   ).length;

//   // Sync local status with server data
//   const pendingLocalStatusById = useMemo(() => {
//     const ids = Object.keys(localStatusById);
//     if (!ids.length || !ownerApplications.length) return localStatusById;

//     const syncedIds = new Set();

//     for (const app of ownerApplications) {
//       if (localStatusById[app.id] && localStatusById[app.id] === app.status) {
//         syncedIds.add(String(app.id));
//       }
//     }

//     if (!syncedIds.size) return localStatusById;

//     return Object.fromEntries(
//       Object.entries(localStatusById).filter(([id]) => !syncedIds.has(id)),
//     );
//   }, [localStatusById, ownerApplications]);

//   const getRequestStatus = (app) => {
//     return String(pendingLocalStatusById[app.id] ?? app.status);
//   };

//   // Filter applications based on selected status
//   const filteredApplications = useMemo(() => {
//     if (filterStatus === "all") return ownerApplications;
//     return ownerApplications.filter((app) => app.status === filterStatus);
//   }, [ownerApplications, filterStatus]);

//   const [approveOwnerApplication, { isLoading: isApproving }] =
//     useApproveOwnerApplicationMutation();
//   const [rejectOwnerApplication, { isLoading: isRejecting }] =
//     useRejectOwnerApplicationMutation();

//   const handleStatusChange = async (id, status) => {
//     setActionError("");

//     try {
//       if (status === "approved") {
//         await approveOwnerApplication(id).unwrap();
//       } else if (status === "rejected") {
//         await rejectOwnerApplication(id).unwrap();
//       } else {
//         setActionError("Only approve or reject supported via API.");
//         return;
//       }

//       // Update local status
//       setLocalStatusById((prev) => ({ ...prev, [id]: status }));

//       // Refetch to get updated data
//       await Promise.all([refetchApplications(), refetchUsers()]);
//     } catch (err) {
//       const errorMessage =
//         err?.data?.detail || err?.error || err?.message || "Unknown error";
//       setActionError(`Failed to update application #${id}: ${errorMessage}`);
//     }
//   };

//   const handleViewUser = (userId) => {
//     navigate(`/admin/owners/${userId}`);
//   };

//   const isLoading = isApplicationsLoading || isUsersLoading;

//   if (!user) {
//     return <Navigate to="/" replace />;
//   }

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
//         <div className="flex flex-col gap-2">
//           <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
//             Admin
//           </p>
//           <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
//             Owner Applications
//           </h1>
//           <p className="text-slate-600">
//             Review and manage owner registration requests. Approve or reject
//             applications to control platform access.
//           </p>
//         </div>

//         <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//           <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
//             <div>
//               <h3 className="text-lg font-semibold text-slate-900">
//                 {filterStatus === "all"
//                   ? "All Applications"
//                   : `${filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)} Applications`}
//               </h3>
//               <p className="text-sm text-slate-500">
//                 Total: {totalOwnerApplications} • Pending:{" "}
//                 {pendingOwnerApplications} • Approved:{" "}
//                 {approvedOwnerApplications} • Rejected:{" "}
//                 {rejectedOwnerApplications}
//               </p>
//             </div>
//             <div className="flex flex-wrap gap-2 sm:justify-end">
//               <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
//                 <button
//                   type="button"
//                   onClick={() => setFilterStatus("all")}
//                   className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                     filterStatus === "all"
//                       ? "bg-slate-900 text-white"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   All ({totalOwnerApplications})
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setFilterStatus("pending")}
//                   className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                     filterStatus === "pending"
//                       ? "bg-slate-900 text-white"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   Pending ({pendingOwnerApplications})
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setFilterStatus("approved")}
//                   className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                     filterStatus === "approved"
//                       ? "bg-slate-900 text-white"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   Approved ({approvedOwnerApplications})
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setFilterStatus("rejected")}
//                   className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                     filterStatus === "rejected"
//                       ? "bg-slate-900 text-white"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   Rejected ({rejectedOwnerApplications})
//                 </button>
//               </div>
//               <Link
//                 to="/admin/dashboard"
//                 className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//               >
//                 Back to Dashboard
//               </Link>
//               <button
//                 type="button"
//                 onClick={() =>
//                   Promise.all([refetchApplications(), refetchUsers()])
//                 }
//                 className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//               >
//                 Refresh
//               </button>
//             </div>
//           </div>

//           {actionError && (
//             <p className="mt-3 text-sm text-red-600">{actionError}</p>
//           )}

//           {isLoading ? (
//             <p className="mt-4 text-sm text-slate-500">
//               Loading applications...
//             </p>
//           ) : isApplicationsError ? (
//             <p className="mt-4 text-sm text-red-600">
//               Failed to load applications.
//             </p>
//           ) : filteredApplications.length === 0 ? (
//             <p className="mt-4 text-sm text-slate-500">
//               No {filterStatus === "all" ? "" : filterStatus} applications
//               found.
//             </p>
//           ) : (
//             <div className="mt-4">
//               {/* Mobile View - Cards */}
//               <div className="grid gap-3 sm:hidden">
//                 {filteredApplications.map((app) => {
//                   const requestStatus = getRequestStatus(app);
//                   const isLoading = isApproving || isRejecting;
//                   const userEmail =
//                     userEmailMap.get(String(app.user_id)) || "-";

//                   return (
//                     <div
//                       key={app.id}
//                       className="rounded-xl border border-slate-200 p-4 shadow-sm"
//                     >
//                       <div className="flex items-center justify-between gap-2">
//                         <p className="text-sm font-semibold text-slate-900">
//                           {app.business_name || "Business Name N/A"}
//                         </p>
//                         <span className="text-xs text-slate-500">
//                           #{app.id}
//                         </span>
//                       </div>
//                       <p className="mt-1 text-xs text-slate-500">
//                         User ID: {app.user_id} • Email: {userEmail}
//                       </p>
//                       <p className="mt-1 text-xs text-slate-500">
//                         ID Proof: {app.id_proof_number || "-"}
//                       </p>
//                       <div className="mt-3 flex flex-wrap items-center gap-2">
//                         <span
//                           className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                             requestStatus === "approved"
//                               ? "bg-emerald-100 text-emerald-700"
//                               : requestStatus === "rejected"
//                                 ? "bg-rose-100 text-rose-700"
//                                 : "bg-amber-100 text-amber-700"
//                           }`}
//                         >
//                           {requestStatus}
//                         </span>
//                         <span className="text-xs text-slate-400">
//                           {app.created_at
//                             ? new Date(app.created_at).toLocaleDateString()
//                             : "-"}
//                         </span>
//                       </div>
//                       <div className="mt-3 flex flex-wrap gap-2">
//                         <button
//                           type="button"
//                           disabled={app.status === "approved" || isLoading}
//                           onClick={() => handleStatusChange(app.id, "approved")}
//                           className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                             app.status === "approved"
//                               ? "bg-emerald-600 text-white hover:bg-emerald-700"
//                               : "border border-emerald-600 text-emerald-700 hover:bg-emerald-50"
//                           }`}
//                         >
//                           {isApproving ? "Processing..." : "Approve"}
//                         </button>
//                         <button
//                           type="button"
//                           disabled={app.status === "rejected" || isLoading}
//                           onClick={() => handleStatusChange(app.id, "rejected")}
//                           className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                             app.status === "rejected"
//                               ? "bg-rose-600 text-white hover:bg-rose-700"
//                               : "border border-rose-600 text-rose-700 hover:bg-rose-50"
//                           }`}
//                         >
//                           {isRejecting ? "Processing..." : "Reject"}
//                         </button>
//                         <button
//                           onClick={() => handleViewUser(app.user_id)}
//                           className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
//                         >
//                           View User
//                         </button>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               {/* Desktop View - Table with your specified columns */}
//               <div className="hidden overflow-x-auto sm:block">
//                 <table className="w-full min-w-180 text-left text-sm">
//                   <thead>
//                     <tr className="border-b border-slate-200 text-slate-500">
//                       <th className="py-2">ID</th>
//                       <th className="py-2">User ID</th>
//                       <th className="py-2">Business Name</th>
//                       <th className="py-2">ID Proof</th>
//                       <th className="py-2">Status</th>
//                       <th className="py-2">Created</th>
//                       <th className="py-2">Action</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {filteredApplications.map((app) => {
//                       const requestStatus = getRequestStatus(app);
//                       const isLoading = isApproving || isRejecting;
//                       const userEmail =
//                         userEmailMap.get(String(app.user_id)) || "-";

//                       return (
//                         <tr
//                           key={app.id}
//                           className="border-b border-slate-100 hover:bg-slate-50"
//                         >
//                           <td className="py-3 font-semibold text-slate-900">
//                             #{app.id}
//                           </td>
//                           <td className="py-3">
//                             <div className="flex flex-col">
//                               <span className="text-slate-700">
//                                 {app.user_id}
//                               </span>
//                               <span className="text-xs text-slate-500">
//                                 {userEmail}
//                               </span>
//                             </div>
//                           </td>
//                           <td className="py-3 text-slate-600">
//                             {app.business_name || "-"}
//                           </td>
//                           <td className="py-3 text-slate-600">
//                             {app.id_proof_number || "-"}
//                           </td>
//                           <td className="py-3">
//                             <span
//                               className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                                 requestStatus === "approved"
//                                   ? "bg-emerald-100 text-emerald-700"
//                                   : requestStatus === "rejected"
//                                     ? "bg-rose-100 text-rose-700"
//                                     : "bg-amber-100 text-amber-700"
//                               }`}
//                             >
//                               {requestStatus}
//                             </span>
//                           </td>
//                           <td className="py-3 text-slate-500">
//                             {app.created_at
//                               ? app.created_at.split("T")[0]
//                               : "-"}
//                           </td>
//                           <td className="py-3">
//                             <div className="flex flex-wrap gap-2">
//                               <button
//                                 type="button"
//                                 disabled={
//                                   app.status === "approved" || isLoading
//                                 }
//                                 onClick={() =>
//                                   handleStatusChange(app.id, "approved")
//                                 }
//                                 className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                                   app.status === "approved"
//                                     ? "bg-emerald-600 text-white hover:bg-emerald-700"
//                                     : "border border-emerald-600 text-emerald-700 hover:bg-emerald-50"
//                                 }`}
//                               >
//                                 {isApproving ? "..." : "Approve"}
//                               </button>
//                               <button
//                                 type="button"
//                                 disabled={
//                                   app.status === "rejected" || isLoading
//                                 }
//                                 onClick={() =>
//                                   handleStatusChange(app.id, "rejected")
//                                 }
//                                 className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
//                                   app.status === "rejected"
//                                     ? "bg-rose-600 text-white hover:bg-rose-700"
//                                     : "border border-rose-600 text-rose-700 hover:bg-rose-50"
//                                 }`}
//                               >
//                                 {isRejecting ? "..." : "Reject"}
//                               </button>
//                               <button
//                                 onClick={() => handleViewUser(app.user_id)}
//                                 className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
//                               >
//                                 View
//                               </button>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  useGetAdminOwnerApplicationsQuery,
  useApproveOwnerApplicationMutation,
  useRejectOwnerApplicationMutation,
  useAdminReviewOwnerRequestMutation,
  useGetUsersQuery,
} from "../services/turfApi";

export default function AdminOwnerRequests() {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [actionError, setActionError] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [localStatusById, setLocalStatusById] = useState({});

  const {
    data: ownerApplicationsData,
    isLoading: isApplicationsLoading,
    isError: isApplicationsError,
    refetch: refetchApplications,
  } = useGetAdminOwnerApplicationsQuery();

  const {
    data: usersData,
    isLoading: isUsersLoading,
    refetch: refetchUsers,
  } = useGetUsersQuery();

  const [approveOwnerApplication, { isLoading: isApproving }] =
    useApproveOwnerApplicationMutation();
  const [rejectOwnerApplication, { isLoading: isRejecting }] =
    useRejectOwnerApplicationMutation();
  const [reviewOwner, { isLoading: isReviewing }] =
    useAdminReviewOwnerRequestMutation();

  // Extract applications from response
  const ownerApplications = ownerApplicationsData?.applications || [];

  // Create a map of user emails by user ID
  const userEmailMap = useMemo(() => {
    const map = new Map();
    if (usersData?.users) {
      usersData.users.forEach((user) => {
        if (user?.id && user?.email) {
          map.set(String(user.id), user.email);
        }
      });
    }
    return map;
  }, [usersData]);

  // Stats calculations
  const totalOwnerApplications = ownerApplications.length;
  const pendingOwnerApplications = ownerApplications.filter(
    (app) => app.status === "pending",
  ).length;
  const approvedOwnerApplications = ownerApplications.filter(
    (app) => app.status === "approved",
  ).length;
  const rejectedOwnerApplications = ownerApplications.filter(
    (app) => app.status === "rejected",
  ).length;

  // Sync local status with server data
  const pendingLocalStatusById = useMemo(() => {
    const ids = Object.keys(localStatusById);
    if (!ids.length || !ownerApplications.length) return localStatusById;

    const syncedIds = new Set();

    for (const app of ownerApplications) {
      if (localStatusById[app.id] && localStatusById[app.id] === app.status) {
        syncedIds.add(String(app.id));
      }
    }

    if (!syncedIds.size) return localStatusById;

    return Object.fromEntries(
      Object.entries(localStatusById).filter(([id]) => !syncedIds.has(id)),
    );
  }, [localStatusById, ownerApplications]);

  const getRequestStatus = (app) => {
    return String(pendingLocalStatusById[app.id] ?? app.status);
  };

  // Filter applications based on selected status
  const filteredApplications = useMemo(() => {
    if (filterStatus === "all") return ownerApplications;
    return ownerApplications.filter((app) => app.status === filterStatus);
  }, [ownerApplications, filterStatus]);

  const handleStatusChange = async (id, status) => {
    setActionError("");

    try {
      if (status === "approved") {
        await approveOwnerApplication(id).unwrap();
      } else if (status === "rejected") {
        await rejectOwnerApplication(id).unwrap();
      } else if (status === "pending") {
        await reviewOwner({
          requestId: id,
          status: "pending",
        }).unwrap();
      } else {
        setActionError("Invalid status");
        return;
      }

      // Update local status
      setLocalStatusById((prev) => ({ ...prev, [id]: status }));

      // Refetch to get updated data
      await Promise.all([refetchApplications(), refetchUsers()]);
    } catch (err) {
      const errorMessage =
        err?.data?.detail || err?.error || err?.message || "Unknown error";
      setActionError(`Failed to update application #${id}: ${errorMessage}`);
    }
  };

  const handleViewUser = (userId) => {
    navigate(`/admin/owners/${userId}`);
  };

  const isLoading = isApplicationsLoading || isUsersLoading;
  const isActionLoading = isApproving || isRejecting || isReviewing;

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (user.role !== "admin") {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
        <p className="text-gray-600 mt-2">Admin access only.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50 pt-10">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
            Admin
          </p>
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Owner Applications
          </h1>
          <p className="text-slate-600">
            Review and manage owner registration requests. Approve or reject
            applications to control platform access.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                {filterStatus === "all"
                  ? "All Applications"
                  : `${filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)} Applications`}
              </h3>
              <p className="text-sm text-slate-500">
                Total: {totalOwnerApplications} • Pending:{" "}
                {pendingOwnerApplications} • Approved:{" "}
                {approvedOwnerApplications} • Rejected:{" "}
                {rejectedOwnerApplications}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 sm:justify-end">
              <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => setFilterStatus("all")}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    filterStatus === "all"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  All ({totalOwnerApplications})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus("pending")}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    filterStatus === "pending"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Pending ({pendingOwnerApplications})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus("approved")}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    filterStatus === "approved"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Approved ({approvedOwnerApplications})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus("rejected")}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    filterStatus === "rejected"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Rejected ({rejectedOwnerApplications})
                </button>
              </div>
              <Link
                to="/admin/dashboard"
                className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Back to Dashboard
              </Link>
              <button
                type="button"
                onClick={() =>
                  Promise.all([refetchApplications(), refetchUsers()])
                }
                className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Refresh
              </button>
            </div>
          </div>

          {actionError && (
            <p className="mt-3 text-sm text-red-600">{actionError}</p>
          )}

          {isLoading ? (
            <p className="mt-4 text-sm text-slate-500">
              Loading applications...
            </p>
          ) : isApplicationsError ? (
            <p className="mt-4 text-sm text-red-600">
              Failed to load applications.
            </p>
          ) : filteredApplications.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No {filterStatus === "all" ? "" : filterStatus} applications
              found.
            </p>
          ) : (
            <div className="mt-4">
              {/* Mobile View - Cards */}
              <div className="grid gap-3 sm:hidden">
                {filteredApplications.map((app) => {
                  const requestStatus = getRequestStatus(app);
                  const userEmail =
                    userEmailMap.get(String(app.user_id)) || "-";

                  return (
                    <div
                      key={app.id}
                      className="rounded-xl border border-slate-200 p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {app.business_name || "Business Name N/A"}
                        </p>
                        <span className="text-xs text-slate-500">
                          #{app.id}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        User ID: {app.user_id} • Email: {userEmail}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        ID Proof: {app.id_proof_number || "-"}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            requestStatus === "approved"
                              ? "bg-emerald-100 text-emerald-700"
                              : requestStatus === "rejected"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {requestStatus}
                        </span>
                        <span className="text-xs text-slate-400">
                          {app.created_at
                            ? new Date(app.created_at).toLocaleDateString()
                            : "-"}
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={
                            app.status === "approved" || isActionLoading
                          }
                          onClick={() => handleStatusChange(app.id, "approved")}
                          className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
                            requestStatus === "approved"
                              ? "bg-emerald-600 text-white hover:bg-emerald-700"
                              : "border border-emerald-600 text-emerald-700 hover:bg-emerald-50"
                          }`}
                        >
                          {isApproving && localStatusById[app.id] === "approved"
                            ? "..."
                            : "Approve"}
                        </button>
                        <button
                          type="button"
                          disabled={
                            app.status === "rejected" || isActionLoading
                          }
                          onClick={() => handleStatusChange(app.id, "rejected")}
                          className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
                            requestStatus === "rejected"
                              ? "bg-rose-600 text-white hover:bg-rose-700"
                              : "border border-rose-600 text-rose-700 hover:bg-rose-50"
                          }`}
                        >
                          {isRejecting && localStatusById[app.id] === "rejected"
                            ? "..."
                            : "Reject"}
                        </button>
                        <button
                          type="button"
                          disabled={app.status === "pending" || isActionLoading}
                          onClick={() => handleStatusChange(app.id, "pending")}
                          className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
                            requestStatus === "pending"
                              ? "bg-amber-500 text-white hover:bg-amber-600"
                              : "border border-amber-500 text-amber-700 hover:bg-amber-50"
                          }`}
                        >
                          {isReviewing && localStatusById[app.id] === "pending"
                            ? "..."
                            : "Pending"}
                        </button>
                        <button
                          onClick={() => handleViewUser(app.user_id)}
                          className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop View - Table with your specified columns */}
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full min-w-180 text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2">ID</th>
                      <th className="py-2">User ID</th>
                      <th className="py-2">Business Name</th>
                      <th className="py-2">ID Proof</th>
                      <th className="py-2">Status</th>
                      <th className="py-2">Created</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplications.map((app) => {
                      const requestStatus = getRequestStatus(app);
                      const userEmail =
                        userEmailMap.get(String(app.user_id)) || "-";

                      return (
                        <tr
                          key={app.id}
                          className="border-b border-slate-100 hover:bg-slate-50"
                        >
                          <td className="py-3 font-semibold text-slate-900">
                            #{app.id}
                          </td>
                          <td className="py-3">
                            <div className="flex flex-col">
                              <span className="text-slate-700">
                                {app.user_id}
                              </span>
                              <span className="text-xs text-slate-500">
                                {userEmail}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 text-slate-600">
                            {app.business_name || "-"}
                          </td>
                          <td className="py-3 text-slate-600">
                            {app.id_proof_number || "-"}
                          </td>
                          <td className="py-3">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                requestStatus === "approved"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : requestStatus === "rejected"
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {requestStatus}
                            </span>
                          </td>
                          <td className="py-3 text-slate-500">
                            {app.created_at
                              ? app.created_at.split("T")[0]
                              : "-"}
                          </td>
                          <td className="py-3">
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={
                                  app.status === "approved" || isActionLoading
                                }
                                onClick={() =>
                                  handleStatusChange(app.id, "approved")
                                }
                                className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
                                  requestStatus === "approved"
                                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                    : "border border-emerald-600 text-emerald-700 hover:bg-emerald-50"
                                }`}
                              >
                                {isApproving &&
                                localStatusById[app.id] === "approved"
                                  ? "..."
                                  : "Approve"}
                              </button>
                              <button
                                type="button"
                                disabled={
                                  app.status === "rejected" || isActionLoading
                                }
                                onClick={() =>
                                  handleStatusChange(app.id, "rejected")
                                }
                                className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
                                  requestStatus === "rejected"
                                    ? "bg-rose-600 text-white hover:bg-rose-700"
                                    : "border border-rose-600 text-rose-700 hover:bg-rose-50"
                                }`}
                              >
                                {isRejecting &&
                                localStatusById[app.id] === "rejected"
                                  ? "..."
                                  : "Reject"}
                              </button>
                              <button
                                type="button"
                                disabled={
                                  app.status === "pending" || isActionLoading
                                }
                                onClick={() =>
                                  handleStatusChange(app.id, "pending")
                                }
                                className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
                                  requestStatus === "pending"
                                    ? "bg-amber-500 text-white hover:bg-amber-600"
                                    : "border border-amber-500 text-amber-700 hover:bg-amber-50"
                                }`}
                              >
                                {isReviewing &&
                                localStatusById[app.id] === "pending"
                                  ? "..."
                                  : "Pending"}
                              </button>
                              <button
                                onClick={() => handleViewUser(app.user_id)}
                                className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                              >
                                View
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
// import React, { useMemo } from "react";
// import { useSelector } from "react-redux";
// import { Link, Navigate } from "react-router-dom";
// import { useGetUsersQuery } from "../services/turfApi";

// export default function AdminUsers() {
//   const user = useSelector((state) => state.auth.user);

//   const {
//     data: usersData,
//     isLoading,
//     isError,
//     error,
//     refetch,
//   } = useGetUsersQuery();

//   const users = useMemo(() => {
//     if (Array.isArray(usersData)) return usersData;
//     if (Array.isArray(usersData?.users)) return usersData.users;
//     if (Array.isArray(usersData?.results)) return usersData.results;
//     return [];
//   }, [usersData]);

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
//             Users
//           </h1>
//           <p className="text-slate-600">
//             View all users and open full user detail in a dedicated page.
//           </p>
//         </div>

//         <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//           <div className="flex flex-wrap gap-2">
//             <Link
//               to="/admin/dashboard"
//               className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//             >
//               Back to Dashboard
//             </Link>
//             <button
//               type="button"
//               onClick={() => refetch()}
//               className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//             >
//               Refresh List
//             </button>
//           </div>

//           {isLoading ? (
//             <p className="mt-4 text-sm text-slate-500">Loading users...</p>
//           ) : isError ? (
//             <p className="mt-4 text-sm text-red-600">
//               Failed to load users.
//               {error?.status ? ` Status: ${error.status}.` : ""}
//             </p>
//           ) : users.length === 0 ? (
//             <p className="mt-4 text-sm text-slate-500">No users found.</p>
//           ) : (
//             <div className="mt-4 overflow-x-auto">
//               <table className="w-full min-w-195 text-left text-sm">
//                 <thead>
//                   <tr className="border-b border-slate-200 text-slate-500">
//                     <th className="py-2">ID</th>
//                     <th className="py-2">Name</th>
//                     <th className="py-2">Email</th>
//                     <th className="py-2">Phone</th>
//                     <th className="py-2">Role</th>
//                     <th className="py-2">Action</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {users.map((u) => (
//                     <tr key={u.id} className="border-b border-slate-100">
//                       <td className="py-3 font-semibold text-slate-900">#{u.id}</td>
//                       <td className="py-3 text-slate-700">
//                         {u.full_name ||
//                           `${u.first_name || ""} ${u.last_name || ""}`.trim() ||
//                           u.username ||
//                           "User"}
//                       </td>
//                       <td className="py-3 text-slate-600">{u.email || "-"}</td>
//                       <td className="py-3 text-slate-600">
//                         {u.phone || u.mobile || "-"}
//                       </td>
//                       <td className="py-3 text-slate-600">{u.role || "-"}</td>
//                       <td className="py-3">
//                         <Link
//                           to={`/admin/users/${u.id}`}
//                           className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//                         >
//                           View User
//                         </Link>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import {
  useGetUsersQuery,
  useDeleteUserMutation,
  useGetUserProfileQuery,
} from "../services/turfApi";
import { getOwnerRequestStatus } from "../utils/accessControl";

export default function AdminUsers() {
  const user = useSelector((state) => state.auth.user);

  const {
    data: usersData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetUsersQuery();
  const { data: profileData } = useGetUserProfileQuery();

  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

  const users = useMemo(() => {
    if (Array.isArray(usersData)) return usersData;
    if (Array.isArray(usersData?.users)) return usersData.users;
    if (Array.isArray(usersData?.results)) return usersData.results;
    return [];
  }, [usersData]);

  const profileUsers = useMemo(() => {
    if (Array.isArray(profileData?.users)) return profileData.users;
    if (Array.isArray(profileData?.results)) return profileData.results;
    if (Array.isArray(profileData)) return profileData;
    return [];
  }, [profileData]);

  const profileUserById = useMemo(() => {
    const map = new Map();
    profileUsers.forEach((u) => {
      if (u?.id != null) map.set(String(u.id), u);
    });
    return map;
  }, [profileUsers]);

  const mergedUsers = useMemo(
    () =>
      users.map((u) => {
        const fromProfile = profileUserById.get(String(u?.id ?? ""));
        return fromProfile ? { ...u, ...fromProfile } : u;
      }),
    [profileUserById, users],
  );

  const getDisplayRole = (u) => {
    if (u?.role === "admin") return "admin";
    const ownerStatus = getOwnerRequestStatus(u);
    if (ownerStatus === "approved") return "owner";
    if (ownerStatus) return `owner (${ownerStatus})`;
    return u?.role || "-";
  };

  const handleDeleteUser = async (userId, userName) => {
    if (window.confirm(`Are you sure you want to delete user "${userName}"?`)) {
      try {
        await deleteUser(userId).unwrap();
        // Optionally show success message
        alert("User deleted successfully!");
      } catch (err) {
        console.error("Failed to delete user:", err);
        alert("Failed to delete user. Please try again.");
      }
    }
  };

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
            Users
          </h1>
          <p className="text-slate-600">
            View all users and open full user detail in a dedicated page.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap gap-2">
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Dashboard
            </Link>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Refresh List
            </button>
          </div>

          {isLoading ? (
            <p className="mt-4 text-sm text-slate-500">Loading users...</p>
          ) : isError ? (
            <p className="mt-4 text-sm text-red-600">
              Failed to load users.
              {error?.status ? ` Status: ${error.status}.` : ""}
            </p>
          ) : mergedUsers.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No users found.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-195 text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2">ID</th>
                    <th className="py-2">Name</th>
                    <th className="py-2">Email</th>
                    <th className="py-2">Phone</th>
                    <th className="py-2">Role</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mergedUsers.map((u) => (
                    <tr key={u.id} className="border-b border-slate-100">
                      <td className="py-3 font-semibold text-slate-900">
                        #{u.id}
                      </td>
                      <td className="py-3 text-slate-700">
                        {u.full_name ||
                          `${u.first_name || ""} ${u.last_name || ""}`.trim() ||
                          u.username ||
                          "User"}
                      </td>
                      <td className="py-3 text-slate-600">{u.email || "-"}</td>
                      <td className="py-3 text-slate-600">
                        {u.phone || u.mobile || "-"}
                      </td>
                      <td className="py-3 text-slate-600">
                        {getDisplayRole(u)}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/admin/users/${u.id}`}
                            className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            View User
                          </Link>
                          <button
                            onClick={() =>
                              handleDeleteUser(
                                u.id,
                                u.full_name || u.username || `User ${u.id}`,
                              )
                            }
                            disabled={isDeleting}
                            className="rounded-full border border-red-300 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isDeleting ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

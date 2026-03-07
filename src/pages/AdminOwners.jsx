// import React, { useEffect, useState } from "react";
// import axios from "axios";

// const API_BASE = ""; // Set your API base URL if needed

// export default function AdminOwners() {
//   const [users, setUsers] = useState([]);
//   const [roleView, setRoleView] = useState("owner");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [refreshFlag, setRefreshFlag] = useState(false);

//   useEffect(() => {
//     setLoading(true);
//     setError("");
//     axios
//       .get(`${API_BASE}/api/admin/owner-applications/`)
//       .then((res) => {
//         setUsers(res.data || []);
//       })
//       .catch(() => {
//         setError("Failed to fetch users.");
//       })
//       .finally(() => setLoading(false));
//   }, [refreshFlag]);

//   const handleStatus = async (id, action) => {
//     setError("");
//     setLoading(true);
//     try {
//       await axios.patch(
//         `${API_BASE}/api/admin/owner-applications/${id}/${action}/`,
//       );
//       setRefreshFlag((f) => !f);
//     } catch {
//       setError("Failed to update status.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const filtered = users.filter((u) =>
//     roleView === "owner" ? u.role === "owner" : u.role === "admin",
//   );

//   return (
//     <div className="p-6">
//       <h2 className="text-2xl font-bold mb-4">
//         {roleView === "owner" ? "Owners" : "Admins"}
//       </h2>
//       <div className="mb-4 flex gap-2">
//         <button
//           className={`px-4 py-2 rounded ${roleView === "owner" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
//           onClick={() => setRoleView("owner")}
//         >
//           Owners ({users.filter((u) => u.role === "owner").length})
//         </button>
//         <button
//           className={`px-4 py-2 rounded ${roleView === "admin" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
//           onClick={() => setRoleView("admin")}
//         >
//           Admins 1234567890-({users.filter((u) => u.role === "admin").length})
//         </button>
//         <button
//           className="ml-auto px-4 py-2 bg-green-500 text-white rounded"
//           onClick={() => setRefreshFlag((f) => !f)}
//         >
//           Refresh
//         </button>
//       </div>
//       {error && <div className="mb-2 text-red-500">{error}</div>}
//       <table className="w-full border">
//         <thead>
//           <tr className="bg-gray-100">
//             <th className="p-2">ID</th>
//             <th className="p-2">Name</th>
//             <th className="p-2">Email</th>
//             <th className="p-2">Status</th>
//             <th className="p-2">Account</th>
//             <th className="p-2">Action</th>
//           </tr>
//         </thead>
//         <tbody>
//           {loading ? (
//             <tr>
//               <td colSpan={6} className="text-center p-4">
//                 Loading...
//               </td>
//             </tr>
//           ) : filtered.length === 0 ? (
//             <tr>
//               <td colSpan={6} className="text-center p-4">
//                 No users found.
//               </td>
//             </tr>
//           ) : (
//             filtered.map((user) => (
//               <tr key={user.id} className="border-t">
//                 <td className="p-2">#{user.id}</td>
//                 <td className="p-2">{user.name}</td>
//                 <td className="p-2">{user.email}</td>
//                 <td className="p-2">{user.status}</td>
//                 <td className="p-2">{user.account_status || "-"}</td>
//                 <td className="p-2 flex gap-2">
//                   {roleView === "owner" && (
//                     <>
//                       <button
//                         className="px-2 py-1 bg-green-600 text-white rounded"
//                         disabled={user.status === "approved"}
//                         onClick={() => handleStatus(user.id, "approve")}
//                       >
//                         Approve
//                       </button>
//                       <button
//                         className="px-2 py-1 bg-red-600 text-white rounded"
//                         disabled={user.status === "rejected"}
//                         onClick={() => handleStatus(user.id, "reject")}
//                       >
//                         Reject
//                       </button>
//                       <span className="px-2 py-1 bg-yellow-400 text-white rounded">
//                         {user.status === "pending" ? "Pending" : null}
//                       </span>
//                     </>
//                   )}
//                   <button
//                     className="px-2 py-1 bg-blue-500 text-white rounded"
//                     onClick={() => alert(JSON.stringify(user, null, 2))}
//                   >
//                     View
//                   </button>
//                 </td>
//               </tr>
//             ))
//           )}
//         </tbody>
//       </table>
//     </div>
//   );
// }

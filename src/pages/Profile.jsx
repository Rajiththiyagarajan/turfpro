import React, { useState } from "react";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { useSelector } from "react-redux";
import {
  useGetUserProfileQuery,
  useDeleteAddressMutation,
} from "../services/turfApi";
import { getOwnerRequestStatus } from "../utils/accessControl";

const renderAddress = (address) => {
  if (!address) return "Address not available";
  const parts = [
    address.street_address,
    address.city,
    address.state,
    address.postal_code,
  ].filter(Boolean);
  return parts.join(", ");
};

const getStatusBadgeClass = (status) => {
  if (status === "approved") return "bg-emerald-100 text-emerald-700";
  if (status === "rejected") return "bg-rose-100 text-rose-700";
  return "bg-amber-100 text-amber-700";
};

const getStatusMessage = (status) => {
  if (status === "approved") {
    return "Your owner request is approved. You can manage your turfs.";
  }
  if (status === "rejected") {
    return "Your owner request is rejected. Please contact admin.";
  }
  return "Your owner request is pending admin approval.";
};

const ProfileCard = ({
  user,
  canDeleteAddress,
  onDeleteAddress,
  deletingId,
}) => {
  const addresses = Array.isArray(user.addresses)
    ? user.addresses
    : user.address || user.default_address
      ? [user.address || user.default_address]
      : [];
  const ownerStatus = getOwnerRequestStatus(user);

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          {user.name || user.username || "User"}
        </h3>
        <span className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-700">
          {user.role || "User"}
        </span>
      </div>

      {ownerStatus && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-800">
              Owner Request Status
            </p>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(
                ownerStatus
              )}`}
            >
              {ownerStatus}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            {getStatusMessage(ownerStatus)}
          </p>
        </div>
      )}

      <div className="text-sm text-gray-600 space-y-1">
        <p>Email: {user.email || "N/A"}</p>
        <p>Phone: {user.phone || user.mobile || "N/A"}</p>
        <p>Region: {user.region || user.region_name || "N/A"}</p>
      </div>

      <div className="text-sm text-gray-600">
        <p className="font-semibold text-gray-800">Addresses</p>
        {addresses.length === 0 ? (
          <p className="text-sm text-gray-500">No addresses found.</p>
        ) : (
          <div className="mt-2 space-y-2">
            {addresses.map((addr, idx) => (
              <div
                key={addr.id ?? idx}
                className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2"
              >
                <p className="text-gray-700">
                  {renderAddress(addr)}
                </p>
                {canDeleteAddress && addr?.id && (
                  <button
                    type="button"
                    disabled={deletingId === addr.id}
                    onClick={() => onDeleteAddress(addr.id)}
                    className="mt-2 inline-flex items-center rounded-md bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                  >
                    {deletingId === addr.id ? "Deleting..." : "Delete"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default function Profile() {
  const authUser = useSelector((state) => state.auth.user);
  const { data, isLoading, isError, error, refetch } = useGetUserProfileQuery();
  const [deleteAddress] = useDeleteAddressMutation();
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const currentUserId = authUser?.id ?? authUser?.user_id ?? null;

  const users = Array.isArray(data?.users)
    ? data.users
    : data
      ? [data]
      : [];

  const currentUser =
    currentUserId && users.length
      ? users.find((u) => String(u.id) === String(currentUserId))
      : null;

  const displayUsers = currentUser
    ? [currentUser]
    : authUser
      ? [authUser]
      : [];
  const hasFallbackProfile = displayUsers.length > 0;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 px-4 sm:px-6 md:px-10 pt-24 sm:pt-28">
      <h3 className="text-2xl font-bold text-gray-800 text-center lg:text-left"
      >profile</h3>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <div className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg">
            <AccountCircleIcon className="text-gray-700" />
            <span className="font-medium text-gray-800">
              {authUser?.first_name ||
                (authUser?.email ? authUser.email.split("@")[0] : "") ||
                data?.first_name ||
                (data?.email ? data.email.split("@")[0] : "User")}
            </span>
          </div>
          {/* <button
            type="button"
            onClick={() => refetch()}
            className="text-sm px-4 py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-800 transition"
          >
            Refresh
          </button> */}
        </div>

        {!authUser && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-xl p-4 mb-4">
            <p className="font-semibold">Please login to view your profile.</p>
          </div>
        )}

        {isLoading && (
          <p className="text-center text-lg">Loading profile...</p>
        )}

        {isError && !hasFallbackProfile && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4">
            <p className="font-semibold">Could not load profile.</p>
            <p className="text-sm mt-1">
              {error?.status ? `Status: ${error.status}.` : ""}
              {error?.data?.detail ? ` ${error.data.detail}` : ""}
            </p>
          </div>
        )}

        {!isLoading && !isError && displayUsers.length === 0 && (
          <p className="text-center text-lg text-gray-500">
            No profile data found.
          </p>
        )}

        {deleteError && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-4">
            <p className="font-semibold">{deleteError}</p>
          </div>
        )}

        <div className="grid gap-6">
          {displayUsers.map((user, idx) => (
            <ProfileCard
              key={user.id ?? user.email ?? idx}
              user={user}
              canDeleteAddress={authUser?.role === "admin"}
              deletingId={deletingId}
              onDeleteAddress={async (addressId) => {
                const ok = window.confirm("Delete this address?");
                if (!ok) return;
                setDeleteError("");
                setDeletingId(addressId);
                try {
                  await deleteAddress(addressId).unwrap();
                  refetch();
                } catch (err) {
                  const msg =
                    err?.data?.detail ||
                    err?.data?.message ||
                    "Failed to delete address.";
                  setDeleteError(msg);
                } finally {
                  setDeletingId(null);
                }
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

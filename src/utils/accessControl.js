const normalizeText = (value) => String(value ?? "").trim().toLowerCase();

const OWNER_APPROVED_STATES = new Set([
  "approved",
  "approve",
  "accepted",
  "active",
  "success",
  "completed",
]);

const OWNER_REJECTED_STATES = new Set([
  "rejected",
  "reject",
  "declined",
  "denied",
  "blocked",
  "cancelled",
  "canceled",
]);

const OWNER_PENDING_STATES = new Set([
  "pending",
  "requested",
  "in_review",
  "inreview",
  "under_review",
  "waiting_approval",
  "waitingapproval",
]);

const isTruthyFlag = (value) => {
  if (value === true || value === 1) return true;
  const text = normalizeText(value);
  return text === "true" || text === "1" || text === "yes";
};

const normalizeOwnerStatus = (value) => {
  if (value == null) return null;
  const raw = normalizeText(value);
  if (!raw) return null;
  if (OWNER_APPROVED_STATES.has(raw)) return "approved";
  if (OWNER_REJECTED_STATES.has(raw)) return "rejected";
  if (OWNER_PENDING_STATES.has(raw)) return "pending";
  return null;
};

export const getOwnerRequestStatus = (user) => {
  if (!user) return null;

  const ownerRequestValue = user.owner_request;
  const ownerRequestObject =
    ownerRequestValue && typeof ownerRequestValue === "object"
      ? ownerRequestValue
      : null;

  const statusCandidates = [
    user.owner_request_status,
    user.owner_request_state,
    user.owner_approval_status,
    user.owner_status,
    user.request_status,
    user.ownerStatus,
    user.ownerApprovalStatus,
    ownerRequestObject?.status,
    ownerRequestObject?.request_status,
    ownerRequestObject?.owner_status,
    ownerRequestObject?.state,
    ownerRequestObject?.approval_status,
    ownerRequestObject?.owner_request_status,
    ownerRequestObject?.owner_request_state,
    ownerRequestObject?.owner_approval_status,
    ownerRequestObject?.value,
    ownerRequestValue,
  ];

  for (const candidate of statusCandidates) {
    const normalizedStatus = normalizeOwnerStatus(candidate);
    if (normalizedStatus) return normalizedStatus;
  }

  const ownerRequestedRole = normalizeText(
    user.requested_role ??
      user.role_requested ??
      ownerRequestObject?.requested_role ??
      ownerRequestObject?.role,
  );

  const isOwnerApprovedByFlag = [
    user.is_owner,
    user.is_owner_user,
    ownerRequestObject?.is_owner,
  ].some(isTruthyFlag);

  if (isOwnerApprovedByFlag) return "approved";

  const hasOwnerRequestFlag = [
    user.owner_request,
    user.owner_requested,
    user.has_owner_request,
    user.is_owner_request,
    user.is_owner_requested,
    ownerRequestObject?.requested,
    ownerRequestObject?.is_requested,
    ownerRequestObject?.owner_requested,
  ].some(isTruthyFlag);

  const role = normalizeText(user.role);
  // If backend has already set role=owner and no explicit pending/rejected signal is present,
  // treat as approved so owner access and admin status remain stable after refresh.
  if (role === "owner") return "approved";
  if (ownerRequestedRole === "owner" || hasOwnerRequestFlag) return "pending";

  return null;
};

export const isOwnerCandidate = (user) => {
  if (!user) return false;
  if (normalizeText(user.role) === "owner") return true;
  if (normalizeText(user.requested_role ?? user.role_requested) === "owner") {
    return true;
  }
  return getOwnerRequestStatus(user) != null;
};

export const isApprovedOwner = (user) =>
  isOwnerCandidate(user) && getOwnerRequestStatus(user) === "approved";

export const canAccessOwnerFeatures = (user) =>
  normalizeText(user?.role) === "admin" || isApprovedOwner(user);

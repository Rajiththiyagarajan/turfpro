import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { isApprovedOwner, isOwnerCandidate } from "../utils/accessControl";

const RequireAuth = ({
  children,
  allowedRoles = [],
  requireApprovedOwner = false,
}) => {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const user = useSelector((state) => state.auth.user);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }

  const effectiveRole =
    user?.role === "admin" ? "admin" : isOwnerCandidate(user) ? "owner" : user?.role;

  if (allowedRoles.length > 0 && !allowedRoles.includes(effectiveRole)) {
    return <Navigate to="/" replace />;
  }

  if (requireApprovedOwner && effectiveRole === "owner" && !isApprovedOwner(user)) {
    return <Navigate to="/" replace />;
  }

  return children;
};
export default RequireAuth;

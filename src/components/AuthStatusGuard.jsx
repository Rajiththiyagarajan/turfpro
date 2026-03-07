import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../features/auth/authSlice";
import { useGetUserProfileQuery } from "../services/turfApi";
import { getOwnerRequestStatus, isOwnerCandidate } from "../utils/accessControl";

export default function AuthStatusGuard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const shouldCheckOwnerStatus = isAuthenticated && isOwnerCandidate(user);

  const { data } = useGetUserProfileQuery(undefined, {
    skip: !shouldCheckOwnerStatus,
    pollingInterval: 15000,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const currentUser = useMemo(() => {
    if (!data) return null;
    if (data?.user && typeof data.user === "object") return data.user;
    if (data?.profile && typeof data.profile === "object") return data.profile;
    if (
      typeof data === "object" &&
      !Array.isArray(data) &&
      !Array.isArray(data?.users)
    ) {
      return data;
    }
    return null;e
  }, [data]);

  useEffect(() => {
    if (!shouldCheckOwnerStatus) return;
    const status = getOwnerRequestStatus(currentUser) || getOwnerRequestStatus(user);
    if (status && status !== "approved") {
      dispatch(logout());
      navigate("/", { replace: true });
    }
  }, [currentUser, dispatch, navigate, shouldCheckOwnerStatus, user]);

  return null;
}

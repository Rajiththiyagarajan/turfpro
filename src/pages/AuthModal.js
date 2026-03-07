import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  useLoginMutation,
  useRegisterMutation,
} from "../services/authApi";
import { closeAuthModal, setCredentials } from "../features/auth/authSlice";
import { getOwnerRequestStatus, isApprovedOwner } from "../utils/accessControl";

export default function AuthModal() {
  const dispatch = useDispatch();
  const showAuthModal = useSelector((state) => state.auth.showAuthModal);
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [loginData, setLoginData] = useState({
    identifier: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    role: "owner",
    password: "",
    confirm_password: "",
  });

  const [login, { isLoading: isLoginLoading }] = useLoginMutation();
  const [register, { isLoading: isRegisterLoading }] = useRegisterMutation();
  const isAuthSubmitting = isLogin ? isLoginLoading : isRegisterLoading;

  const getErrorMessage = (err) => {
    const data = err?.data;
    const message =
      data?.detail ||
      data?.message ||
      data?.error ||
      data?.errors?.identifier ||
      data?.errors?.email ||
      data?.errors?.password ||
      data?.errors?.non_field_errors;

    if (Array.isArray(message)) return message.join(", ");
    return message || "Something went wrong";
  };

  const resetFormState = () => {
    setIsLogin(true);
    setError("");
    setNotice("");
    setShowSuccess(false);
    setLoginData({
      identifier: "",
      password: "",
    });
    setRegisterData({
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      role: "owner",
      password: "",
      confirm_password: "",
    });
  };

  const handleClose = () => {
    resetFormState();
    dispatch(closeAuthModal());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (isAuthSubmitting) return;

    try {
      if (isLogin) {
        const res = await login(loginData).unwrap();

        if (res?.success === false) {
          setError(res?.message || "Login failed");
          return;
        }

        if (!res?.user) {
          setError("Login failed");
          return;
        }

        const ownerStatus = getOwnerRequestStatus(res.user);
        const isAdmin = res?.user?.role === "admin";
        const isOwnerAccount = res?.user?.role === "owner" || ownerStatus != null;

        if (!isAdmin && !isOwnerAccount) {
          setError("Only admin and approved owners can login here.");
          return;
        }

        if (isOwnerAccount && !isApprovedOwner(res.user)) {
          const status = ownerStatus || "pending";
          if (status === "rejected") {
            setError("Your owner request is rejected. Please contact admin.");
          } else {
            setError("Your owner request is pending admin approval.");
          }
          return;
        }

        dispatch(
          setCredentials({
            user: res.user,
            access: res.access,
            refresh: res.refresh,
          }),
        );

        setShowSuccess(true);
        const target = isAdmin ? "/admin/dashboard" : "/owner/dashboard";

        setTimeout(() => {
          handleClose();
          navigate(target, { replace: true });
        }, 800);
        return;
      }

      if (registerData.password !== registerData.confirm_password) {
        setError("Passwords do not match");
        return;
      }

      const ownerRegisterPayloads = [
        {
          ...registerData,
          role: "owner",
          requested_role: "owner",
          role_requested: "owner",
          owner_requested: true,
          has_owner_request: true,
          owner_request_status: "pending",
          owner_status: "pending",
        },
        {
          ...registerData,
          role: "owner",
          requested_role: "owner",
          owner_requested: true,
        },
      ];

      let registerSuccess = false;
      let lastRegisterError = null;

      let registrationData = null;
      for (const payload of ownerRegisterPayloads) {
        try {
          registrationData = await register(payload).unwrap();
          registerSuccess = true;
          break;
        } catch (registerErr) {
          lastRegisterError = registerErr;
          const errorText = String(getErrorMessage(registerErr) || "").toLowerCase();
          const isLikelyUnknownField =
            errorText.includes("unknown field") ||
            errorText.includes("unexpected field") ||
            errorText.includes("not allowed");
          if (!isLikelyUnknownField) break;
        }
      }

      if (!registerSuccess && lastRegisterError) {
        throw lastRegisterError;
      }

      const responseUser =
        registrationData?.user ??
        registrationData?.data?.user ??
        registrationData?.account ??
        null;

      if (responseUser) {
        const responseRole = String(responseUser?.role || "").toLowerCase();
        const responseOwnerStatus = getOwnerRequestStatus(responseUser);
        const isOwnerResponse =
          responseRole === "owner" || responseOwnerStatus != null;
        if (!isOwnerResponse) {
          setError(
            "Owner registration is not enabled by backend. Please contact admin.",
          );
          return;
        }
      }

      setIsLogin(true);
      setNotice("Registration submitted. Please wait for admin approval before login.");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/70" onClick={handleClose} />

          <div className="relative w-[90%] max-w-md rounded-2xl border border-white/20 bg-white/30 p-5 shadow-xl backdrop-blur-md">
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-white text-xl"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            <h2 className="mb-2 text-center text-3xl font-bold text-white">
              {isLogin ? "Login" : "Owner Register"}
            </h2>

            {error && (
              <p className="mb-1 text-center font-medium text-red-400">{error}</p>
            )}
            {!error && notice && (
              <p className="mb-1 text-center font-medium text-yellow-300">{notice}</p>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {!isLogin && (
                <p className="text-center text-xs text-white/80 -mt-2">
                  Only owner registration is available. Admin approval is required.
                </p>
              )}

              {!isLogin && (
                <>
                  <input
                    className="input"
                    placeholder="First Name"
                    required
                    value={registerData.first_name}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        first_name: e.target.value,
                      })
                    }
                  />
                  <input
                    className="input"
                    placeholder="Last Name"
                    required
                    value={registerData.last_name}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        last_name: e.target.value,
                      })
                    }
                  />
                </>
              )}

              <input
                className="input"
                placeholder="Email or Phone"
                type="text"
                required
                value={isLogin ? loginData.identifier : registerData.email}
                onChange={(e) =>
                  isLogin
                    ? setLoginData({
                        ...loginData,
                        identifier: e.target.value,
                      })
                    : setRegisterData({
                        ...registerData,
                        email: e.target.value,
                      })
                }
              />

              {!isLogin && (
                <input
                  className="input"
                  placeholder="Phone"
                  required
                  value={registerData.phone}
                  onChange={(e) =>
                    setRegisterData({
                      ...registerData,
                      phone: e.target.value,
                    })
                  }
                />
              )}

              {isLogin ? (
                <div className="relative">
                  <input
                    className="input w-full pr-12"
                    type={showLoginPassword ? "text" : "password"}
                    placeholder="Password"
                    required
                    value={loginData.password}
                    onChange={(e) =>
                      setLoginData({
                        ...loginData,
                        password: e.target.value,
                      })
                    }
                  />
                  <button
                    type="button"
                    aria-label={showLoginPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 px-3 text-gray-700 hover:cursor-pointer"
                  />
                </div>
              ) : (
                <input
                  className="input"
                  type="password"
                  placeholder="Password"
                  required
                  value={registerData.password}
                  onChange={(e) =>
                    setRegisterData({
                      ...registerData,
                      password: e.target.value,
                    })
                  }
                />
              )}

              {!isLogin && (
                <input
                  className="input"
                  type="password"
                  placeholder="Confirm Password"
                  required
                  value={registerData.confirm_password}
                  onChange={(e) =>
                    setRegisterData({
                      ...registerData,
                      confirm_password: e.target.value,
                    })
                  }
                />
              )}

              <button
                disabled={isAuthSubmitting}
                className={`py-2 rounded-lg font-semibold text-white hover:cursor-pointer ${
                  isLogin ? "bg-blue-600" : "bg-green-600"
                } ${isAuthSubmitting ? "opacity-70 cursor-not-allowed" : ""}`}
              >
                {isAuthSubmitting
                  ? isLogin
                    ? "Logging in..."
                    : "Registering..."
                  : isLogin
                    ? "Login"
                    : "Register as Owner"}
              </button>
            </form>

            <p className="mt-4 text-center text-white">
              {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
              <span
                className="cursor-pointer font-semibold text-yellow-300"
                onClick={() => setIsLogin((prev) => !prev)}
              >
                {isLogin ? "Owner Register" : "Login"}
              </span>
            </p>
          </div>
        </div>
      )}

      {showSuccess && (
        <div className="fixed inset-0 z-60 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="relative rounded-2xl bg-white px-8 py-6 text-center shadow-xl animate-scaleIn">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#16a34a"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-800">Login Successful</h3>
          </div>
        </div>
      )}

      <style>{`
        .input {
          padding: 0.75rem;
          border-radius: 0.5rem;
          border: 1px solid rgba(255,255,255,0.4);
          background: rgba(255,255,255,0.7);
          color: #111;
        }

        @keyframes scaleIn {
          from {
            transform: scale(0.85);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }

        .animate-scaleIn {
          animation: scaleIn 0.25s ease-out forwards;
        }
      `}</style>
    </>
  );
}

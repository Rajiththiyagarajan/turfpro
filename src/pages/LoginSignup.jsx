// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import { useLoginMutation, useRegisterMutation } from "../services/authApi";
// import { closeAuthModal, setCredentials } from "../features/auth/authSlice";
// import { getOwnerRequestStatus, isApprovedOwner } from "../utils/accessControl";

// export default function AuthModal() {
//   const dispatch = useDispatch();
//   const showAuthModal = useSelector((state) => state.auth.showAuthModal);
//   const navigate = useNavigate();

//   const [isLogin, setIsLogin] = useState(true);
//   const [error, setError] = useState("");
//   const [notice, setNotice] = useState("");
//   const [showSuccess, setShowSuccess] = useState(false);
//   const [showLoginPassword, setShowLoginPassword] = useState(false);

//   const [loginData, setLoginData] = useState({
//     identifier: "",
//     password: "",
//   });

//   const [registerData, setRegisterData] = useState({
//     first_name: "",
//     last_name: "",
//     email: "",
//     phone: "",
//     role: "owner",
//     password: "",
//     confirm_password: "",
//   });

//   const [login, { isLoading: isLoginLoading }] = useLoginMutation();
//   const [register, { isLoading: isRegisterLoading }] = useRegisterMutation();
//   const isAuthSubmitting = isLogin ? isLoginLoading : isRegisterLoading;

//   const getErrorMessage = (err) => {
//     const data = err?.data;
//     const message =
//       data?.detail ||
//       data?.message ||
//       data?.error ||
//       data?.errors?.identifier ||
//       data?.errors?.email ||
//       data?.errors?.password ||
//       data?.errors?.non_field_errors;

//     if (Array.isArray(message)) return message.join(", ");
//     return message || "Something went wrong";
//   };

//   const resetFormState = () => {
//     setIsLogin(true);
//     setError("");
//     setNotice("");
//     setShowSuccess(false);
//     setLoginData({
//       identifier: "",
//       password: "",
//     });
//     setRegisterData({
//       first_name: "",
//       last_name: "",
//       email: "",
//       phone: "",
//       role: "owner",
//       password: "",
//       confirm_password: "",
//     });
//   };

//   const handleClose = () => {
//     resetFormState();
//     dispatch(closeAuthModal());
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setNotice("");
//     if (isAuthSubmitting) return;

//     try {
//       if (isLogin) {
//         const res = await login(loginData).unwrap();

//         if (res?.success === false) {
//           setError(res?.message || "Login failed");
//           return;
//         }

//         if (!res?.user) {
//           setError("Login failed");
//           return;
//         }

//         const ownerStatus = getOwnerRequestStatus(res.user);
//         const isAdmin = res?.user?.role === "admin";
//         const isOwnerAccount =
//           res?.user?.role === "owner" || ownerStatus != null;

//         if (!isAdmin && !isOwnerAccount) {
//           setError("Only admin and approved owners can login here.");
//           return;
//         }

//         if (isOwnerAccount && !isApprovedOwner(res.user)) {
//           const status = ownerStatus || "pending";
//           if (status === "rejected") {
//             setError("Your owner request is rejected. Please contact admin.");
//           } else {
//             setError("Your owner request is pending admin approval.");
//           }
//           return;
//         }

//         dispatch(
//           setCredentials({
//             user: res.user,
//             access: res.access,
//             refresh: res.refresh,
//           }),
//         );

//         setShowSuccess(true);
//         const target = isAdmin ? "/admin/dashboard" : "/owner/dashboard";

//         setTimeout(() => {
//           handleClose();
//           navigate(target, { replace: true });
//         }, 800);
//         return;
//       }

//       if (registerData.password !== registerData.confirm_password) {
//         setError("Passwords do not match");
//         return;
//       }

//       const ownerRegisterPayloads = [
//         {
//           ...registerData,
//           role: "owner",
//           requested_role: "owner",
//           role_requested: "owner",
//           owner_requested: true,
//           has_owner_request: true,
//           owner_request_status: "pending",
//           owner_status: "pending",
//         },
//         {
//           ...registerData,
//           role: "owner",
//           requested_role: "owner",
//           owner_requested: true,
//         },
//       ];

//       let registerSuccess = false;
//       let lastRegisterError = null;

//       let registrationData = null;
//       for (const payload of ownerRegisterPayloads) {
//         try {
//           registrationData = await register(payload).unwrap();
//           registerSuccess = true;
//           break;
//         } catch (registerErr) {
//           lastRegisterError = registerErr;
//           const errorText = String(
//             getErrorMessage(registerErr) || "",
//           ).toLowerCase();
//           const isLikelyUnknownField =
//             errorText.includes("unknown field") ||
//             errorText.includes("unexpected field") ||
//             errorText.includes("not allowed");
//           if (!isLikelyUnknownField) break;
//         }
//       }

//       if (!registerSuccess && lastRegisterError) {
//         throw lastRegisterError;
//       }

//       setIsLogin(true);
//       setNotice(
//         "Registration submitted. Please wait for admin approval before login.",
//       );
//     } catch (err) {
//       setError(getErrorMessage(err));
//     }
//   };

//   return (
//     <>
//       {showAuthModal && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center">
//           <div className="absolute inset-0 bg-black/70" onClick={handleClose} />

//           <div className="relative w-[90%] max-w-md rounded-2xl border border-white/20 bg-white/30 p-5 shadow-xl backdrop-blur-md">
//             <button
//               onClick={handleClose}
//               className="absolute top-4 right-4 text-white text-xl"
//             >
//               <svg
//                 width="18"
//                 height="18"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 aria-hidden="true"
//               >
//                 <line x1="18" y1="6" x2="6" y2="18" />
//                 <line x1="6" y1="6" x2="18" y2="18" />
//               </svg>
//             </button>

//             <h2 className="mb-2 text-center text-3xl font-bold text-white">
//               {isLogin ? "Admin & Owner Login" : "Owner Register"}
//             </h2>

//             {error && (
//               <p className="mb-1 text-center font-medium text-red-400">
//                 {error}
//               </p>
//             )}
//             {!error && notice && (
//               <p className="mb-1 text-center font-medium text-yellow-300">
//                 {notice}
//               </p>
//             )}

//             {isLogin && (
//               <p className="mb-3 text-center text-xs text-blue-200 bg-blue-900/30 p-2 rounded">
//                 Login here for Admin accounts. For Owner accounts, use the Owner
//                 Login button below.
//               </p>
//             )}

//             <form onSubmit={handleSubmit} className="flex flex-col gap-4">
//               {!isLogin && (
//                 <p className="text-center text-xs text-white/80 -mt-2">
//                   Only owner registration is available. Admin approval is
//                   required.
//                 </p>
//               )}

//               {!isLogin && (
//                 <>
//                   <input
//                     className="input"
//                     placeholder="First Name"
//                     required
//                     value={registerData.first_name}
//                     onChange={(e) =>
//                       setRegisterData({
//                         ...registerData,
//                         first_name: e.target.value,
//                       })
//                     }
//                   />
//                   <input
//                     className="input"
//                     placeholder="Last Name"
//                     required
//                     value={registerData.last_name}
//                     onChange={(e) =>
//                       setRegisterData({
//                         ...registerData,
//                         last_name: e.target.value,
//                       })
//                     }
//                   />
//                 </>
//               )}

//               <input
//                 className="input"
//                 placeholder="Email or Phone"
//                 type="text"
//                 required
//                 value={isLogin ? loginData.identifier : registerData.email}
//                 onChange={(e) =>
//                   isLogin
//                     ? setLoginData({
//                         ...loginData,
//                         identifier: e.target.value,
//                       })
//                     : setRegisterData({
//                         ...registerData,
//                         email: e.target.value,
//                       })
//                 }
//               />

//               {!isLogin && (
//                 <input
//                   className="input"
//                   placeholder="Phone"
//                   required
//                   value={registerData.phone}
//                   onChange={(e) =>
//                     setRegisterData({
//                       ...registerData,
//                       phone: e.target.value,
//                     })
//                   }
//                 />
//               )}

//               {isLogin ? (
//                 <div className="relative">
//                   <input
//                     className="input w-full pr-12"
//                     type={showLoginPassword ? "text" : "password"}
//                     placeholder="Password"
//                     required
//                     value={loginData.password}
//                     onChange={(e) =>
//                       setLoginData({
//                         ...loginData,
//                         password: e.target.value,
//                       })
//                     }
//                   />
//                   <button
//                     type="button"
//                     aria-label={
//                       showLoginPassword ? "Hide password" : "Show password"
//                     }
//                     onClick={() => setShowLoginPassword((prev) => !prev)}
//                     className="absolute inset-y-0 right-0 px-3 text-gray-700 hover:cursor-pointer"
//                   />
//                 </div>
//               ) : (
//                 <input
//                   className="input"
//                   type="password"
//                   placeholder="Password"
//                   required
//                   value={registerData.password}
//                   onChange={(e) =>
//                     setRegisterData({
//                       ...registerData,
//                       password: e.target.value,
//                     })
//                   }
//                 />
//               )}

//               {!isLogin && (
//                 <input
//                   className="input"
//                   type="password"
//                   placeholder="Confirm Password"
//                   required
//                   value={registerData.confirm_password}
//                   onChange={(e) =>
//                     setRegisterData({
//                       ...registerData,
//                       confirm_password: e.target.value,
//                     })
//                   }
//                 />
//               )}

//               <button
//                 disabled={isAuthSubmitting}
//                 className={`py-2 rounded-lg font-semibold text-white hover:cursor-pointer ${
//                   isLogin ? "bg-blue-600" : "bg-green-600"
//                 } ${isAuthSubmitting ? "opacity-70 cursor-not-allowed" : ""}`}
//               >
//                 {isAuthSubmitting
//                   ? isLogin
//                     ? "Logging in..."
//                     : "Registering..."
//                   : isLogin
//                     ? "Login"
//                     : "Register as Owner"}
//               </button>
//             </form>

//             <p className="mt-4 text-center text-white">
//               {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
//               <span
//                 className="cursor-pointer font-semibold text-yellow-300"
//                 onClick={() => setIsLogin((prev) => !prev)}
//               >
//                 {isLogin ? "Owner Register" : "Login"}
//               </span>
//             </p>

//             {isLogin && (
//               <div className="mt-4 pt-4 border-t border-white/20">
//                 <p className="text-center text-xs text-gray-200 mb-3">
//                   Or access owner portal separately:
//                 </p>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     handleClose();
//                     navigate("/owner-login");
//                   }}
//                   className="w-full py-2 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
//                 >
//                   Owner Login
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     handleClose();
//                     navigate("/owner-register");
//                   }}
//                   className="w-full py-2 mt-2 rounded-lg font-semibold text-white bg-purple-600 hover:bg-purple-700 transition-colors"
//                 >
//                   Owner Register
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {showSuccess && (
//         <div className="fixed inset-0 z-60 flex items-center justify-center">
//           <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
//           <div className="relative rounded-2xl bg-white px-8 py-6 text-center shadow-xl animate-scaleIn">
//             <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
//               <svg
//                 width="26"
//                 height="26"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="#16a34a"
//                 strokeWidth="2.5"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 aria-hidden="true"
//               >
//                 <polyline points="20 6 9 17 4 12" />
//               </svg>
//             </div>
//             <h3 className="text-xl font-semibold text-gray-800">
//               Login Successful
//             </h3>
//           </div>
//         </div>
//       )}

//       <style>{`
//         .input {
//           padding: 0.75rem;
//           border-radius: 0.5rem;
//           border: 1px solid rgba(255,255,255,0.4);
//           background: rgba(255,255,255,0.7);
//           color: #111;
//         }

//         @keyframes scaleIn {
//           from {
//             transform: scale(0.85);
//             opacity: 0;
//           }
//           to {
//             transform: scale(1);
//             opacity: 1;
//           }
//         }

//         .animate-scaleIn {
//           animation: scaleIn 0.25s ease-out forwards;
//         }
//       `}</style>
//     </>
//   );
// }



import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  useLoginMutation,
  useRegisterMutation,
  useAdminEmailLoginMutation,
} from "../services/authApi";
import { useOwnerLoginMutation } from "../services/ownerAuthApi";
import { closeAuthModal, setCredentials } from "../features/auth/authSlice";
import { getOwnerRequestStatus, isApprovedOwner } from "../utils/accessControl";

// Constants
const INITIAL_LOGIN_DATA = { identifier: "", password: "" };
const INITIAL_REGISTER_DATA = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  role: "owner",
  password: "",
  confirm_password: "",
};

const VALIDATION_RULES = {
  email: (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
  phone: (phone) => /^\+?[\d\s-]{10,}$/.test(phone),
  password: (password) => password.length >= 8,
};







// Custom hooks
const useAuthValidation = (registerData) => {
  const validateRegistration = useCallback(() => {
    const errors = {};

    if (!registerData.first_name.trim()) {
      errors.first_name = "First name is required";
    }
    if (!registerData.last_name.trim()) {
      errors.last_name = "Last name is required";
    }
    if (!VALIDATION_RULES.email(registerData.email)) {
      errors.email = "Please enter a valid email address";
    }
    if (!VALIDATION_RULES.phone(registerData.phone)) {
      errors.phone = "Please enter a valid phone number";
    }
    if (!VALIDATION_RULES.password(registerData.password)) {
      errors.password = "Password must be at least 8 characters";
    }
    if (registerData.password !== registerData.confirm_password) {
      errors.confirm_password = "Passwords do not match";
    }

    return errors;
  }, [registerData]);

  return { validateRegistration };
};

const useAuthSubmit = (
  isLogin,
  loginData,
  registerData,
  validateRegistration,
) => {
  const [login, { isLoading: isLoginLoading }] = useLoginMutation();
  const [adminEmailLogin, { isLoading: isAdminLoginLoading }] =
    useAdminEmailLoginMutation();
  const [ownerLogin] = useOwnerLoginMutation();
  const [register, { isLoading: isRegisterLoading }] = useRegisterMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const getErrorMessage = useCallback((err) => {
    const data = err?.data;
    const message =
      data?.detail ||
      data?.message ||
      data?.error ||
      data?.errors?.identifier ||
      data?.errors?.email ||
      data?.errors?.password ||
      data?.errors?.non_field_errors;

    return Array.isArray(message)
      ? message.join(", ")
      : message || "Something went wrong. Please try again.";
  }, []);

  // const handleLoginSuccess = useCallback(
  //   (res) => {
  //     const ownerStatus = getOwnerRequestStatus(res.user);
  //     const isAdmin = res.user.role === "admin";
  //     // Only allow owner login if approved by admin
  //     if (isAdmin) {
  //       dispatch(
  //         setCredentials({
  //           user: res.user,
  //           access: res.access,
  //           refresh: res.refresh,
  //         }),
  //       );
  //       return {
  //         success: true,
  //         target: "/admin/dashboard",
  //       };
  //     }
  //     if (res.user.role === "owner") {
  //       if (!isApprovedOwner(res.user)) {
  //         const status = ownerStatus || "pending";
  //         return {
  //           error:
  //             status === "rejected"
  //               ? "Your owner request has been rejected. Please contact admin."
  //               : "Your owner request is pending admin approval.",
  //         };
  //       }
  //       dispatch(
  //         setCredentials({
  //           user: res.user,
  //           access: res.access,
  //           refresh: res.refresh,
  //         }),
  //       );
  //       return {
  //         success: true,
  //         target: "/owner/dashboard",
  //       };
  //     }
  //     return { error: "Only admin and approved owners can login here." };
  //   },
  //   [dispatch],
  // );

const handleLoginSuccess = useCallback(
  (res) => {
    const ownerStatus = getOwnerRequestStatus(res.user);
    const isAdmin = res.user.role === "admin";

    // Admin login - always allowed
    if (isAdmin) {
      dispatch(
        setCredentials({
          user: res.user,
          access: res.access,
          refresh: res.refresh,
        }),
      );
      return {
        success: true,
        target: "/admin/dashboard",
      };
    }

    // Owner login - check approval status
    if (res.user.role === "owner") {
      if (!isApprovedOwner(res.user)) {
        const status = ownerStatus || "pending";
        return {
          error:
            status === "rejected"
              ? "Your owner request has been rejected. Please contact admin."
              : "Your owner request is pending admin approval.",
        };
      }
      dispatch(
        setCredentials({
          user: res.user,
          access: res.access,
          refresh: res.refresh,
        }),
      );
      return {
        success: true,
        target: "/owner/dashboard",
      };
    }

    return { error: "Only admin and approved owners can login here." };
  },
  [dispatch],
);

  const handleSubmit = useCallback(async () => {
    try {
      if (isLogin) {
        // Try admin login first (api/admin-email-login/)
        try {
          const adminRes = await adminEmailLogin(loginData).unwrap();
          if (
            adminRes?.user &&
            adminRes?.access &&
            adminRes?.user?.role === "admin"
          ) {
            const result = handleLoginSuccess(adminRes);
            if (result.error) return result;
            return {
              success: true,
              showSuccess: true,
              target: result.target,
            };
          }
        } catch {
          // Not admin or admin login failed, continue to general auth / owner flow
        }

        let res = await login(loginData).unwrap();

        // If auth/login failed (e.g. "User not verified"), try owner/login so owners can still log in from this form
        if (res?.success === false || !res?.user) {
          const authErrorMsg = res?.message || "Login failed";
          try {
            const ownerRes = await ownerLogin({
              identifier: loginData.identifier,
              password: loginData.password,
            }).unwrap();
            if (ownerRes?.user && ownerRes?.access) {
              const result = handleLoginSuccess(ownerRes);
              if (result.error) return result;
              return {
                success: true,
                showSuccess: true,
                target: result.target,
              };
            }
          } catch {
            // owner/login failed, show auth error below
          }
          const verificationHint =
            /not verified|unverified|verify/i.test(authErrorMsg)
              ? " If you are an admin, ensure your account is marked as verified on the server."
              : "";
          return { error: authErrorMsg + verificationHint };
        }

        const result = handleLoginSuccess(res);
        if (result.error) return result;

        return {
          success: true,
          showSuccess: true,
          target: result.target,
        };
      }

      // Registration
      const registrationPayload = {
        ...registerData,
        owner_requested: true,
        role: "owner",
      };

      await register(registrationPayload).unwrap();

      return {
        success: true,
        notice: "Registration successful! Please wait for admin approval.",
      };
    } catch (err) {
      const msg = getErrorMessage(err);
      const verificationHint =
        /not verified|unverified|verify/i.test(msg)
          ? " If you are an admin, ensure your account is marked as verified on the server."
          : "";
      return { error: msg + verificationHint };
    }
  }, [
    isLogin,
    loginData,
    registerData,
    login,
    adminEmailLogin,
    ownerLogin,
    register,
    handleLoginSuccess,
    getErrorMessage,
  ]);

  return {
    handleSubmit,
    isLoading: isLogin
      ? isLoginLoading || isAdminLoginLoading
      : isRegisterLoading,
  };
};

// Reusable Components
const InputField = ({
  id,
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  required = true,
  showPasswordToggle,
  showPassword,
  onTogglePassword,
  className = "",
}) => (
  <div>
    <label htmlFor={id} className="sr-only">
      {label}
    </label>
    <div className={showPasswordToggle ? "relative" : ""}>
      <input
        id={id}
        className={`input ${error ? "border-red-400" : ""} ${className}`}
        type={showPasswordToggle ? (showPassword ? "text" : "password") : type}
        placeholder={`${placeholder} ${required ? "*" : ""}`}
        required={required}
        value={value}
        onChange={onChange}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {showPasswordToggle && (
        <button
          type="button"
          onClick={onTogglePassword}
          className="absolute inset-y-0 right-0 px-3 text-gray-700 hover:text-gray-900"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
        </button>
      )}
    </div>
    {error && (
      <p id={`${id}-error`} className="text-xs text-red-300 mt-1">
        {error}
      </p>
    )}
  </div>
);

const ActionButton = ({
  isLogin,
  isSubmitting,
  onClick,
  loginText = "Login",
  registerText = "Register as Owner",
}) => (
  <button
    disabled={isSubmitting}
    className={`py-2 rounded-lg font-semibold text-white transition-colors ${
      isLogin
        ? "bg-blue-600 hover:bg-blue-700"
        : "bg-green-600 hover:bg-green-700"
    } ${isSubmitting ? "opacity-70 cursor-not-allowed" : ""}`}
    type="submit"
    onClick={onClick}
  >
    {isSubmitting
      ? isLogin
        ? "Logging in..."
        : "Registering..."
      : isLogin
        ? loginText
        : registerText}
  </button>
);

const SuccessModal = ({ show, onClose }) => {
  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center"
      role="alert"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div className="relative rounded-2xl bg-white px-8 py-6 text-center shadow-xl animate-scaleIn">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
        </div>
        <h3 className="text-xl font-semibold text-gray-800">
          Login Successful
        </h3>
        <p className="text-gray-600 mt-2">Redirecting to dashboard...</p>
      </div>
    </div>
  );
};

// Main Component
export default function AuthModal() {
  const dispatch = useDispatch();
  const showAuthModal = useSelector((state) => state.auth.showAuthModal);
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    login: false,
    register: false,
    confirm: false,
  });
  const [validationErrors, setValidationErrors] = useState({});
  const [loginData, setLoginData] = useState(INITIAL_LOGIN_DATA);
  const [registerData, setRegisterData] = useState(INITIAL_REGISTER_DATA);

  const { validateRegistration } = useAuthValidation(registerData);
  const { handleSubmit: submitAuth, isLoading } = useAuthSubmit(
    isLogin,
    loginData,
    registerData,
    validateRegistration,
  );

  // Reset state on mode change
  useEffect(() => {
    setValidationErrors({});
    setError("");
    setNotice("");
  }, [isLogin]);

  const resetFormState = useCallback(() => {
    setIsLogin(true);
    setError("");
    setNotice("");
    setShowSuccess(false);
    setValidationErrors({});
    setLoginData(INITIAL_LOGIN_DATA);
    setRegisterData(INITIAL_REGISTER_DATA);
    setShowPasswords({ login: false, register: false, confirm: false });
  }, []);

  const handleClose = useCallback(() => {
    resetFormState();
    dispatch(closeAuthModal());
  }, [dispatch, resetFormState]);

  const handleTogglePassword = useCallback((field) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  }, []);

  const handleInputChange = useCallback(
    (field, value, isLoginField = false) => {
      if (isLoginField) {
        setLoginData((prev) => ({ ...prev, [field]: value }));
      } else {
        setRegisterData((prev) => ({ ...prev, [field]: value }));
        if (validationErrors[field]) {
          setValidationErrors((prev) => ({ ...prev, [field]: undefined }));
        }
      }
    },
    [validationErrors],
  );

  const handleFormSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setError("");
      setNotice("");

      if (isLoading) return;

      if (!isLogin) {
        const errors = validateRegistration();
        if (Object.keys(errors).length > 0) {
          setValidationErrors(errors);
          return;
        }
      }

      const result = await submitAuth();

      if (result.error) {
        setError(result.error);
      } else if (result.success) {
        if (result.showSuccess) {
          setShowSuccess(true);
          setTimeout(() => {
            handleClose();
            navigate(result.target, { replace: true });
          }, 800);
        } else {
          setNotice(result.notice);
          setIsLogin(true);
          setRegisterData(INITIAL_REGISTER_DATA);
        }
      }
    },
    [
      isLoading,
      isLogin,
      validateRegistration,
      submitAuth,
      handleClose,
      navigate,
    ],
  );

  if (!showAuthModal) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center"
        role="dialog"
        aria-modal="true"
      >
        <div className="absolute inset-0 bg-black/70" onClick={handleClose} />

        <div className="relative w-[90%] max-w-md rounded-2xl border border-white/20 bg-white/30 p-5 shadow-xl backdrop-blur-md">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-white p-1 hover:text-gray-200"
          ></button>

          <h2 className="mb-2 text-center text-3xl font-bold text-white">
            {isLogin ? "Admin & Owner Login" : "Owner Registration"}
          </h2>

          {error && (
            <div
              className="mb-3 p-2 text-center text-red-400 bg-red-900/20 rounded"
              role="alert"
            >
              {error}
            </div>
          )}

          {!error && notice && (
            <div
              className="mb-3 p-2 text-center text-yellow-300 bg-yellow-900/20 rounded"
              role="status"
            >
              {notice}
            </div>
          )}

          {isLogin && (
            <p className="mb-3 text-center text-xs text-blue-200 bg-blue-900/30 p-2 rounded">
              Login here for Admin accounts. For Owner accounts, use the Owner
              Login button below.
            </p>
          )}

          <form
            onSubmit={handleFormSubmit}
            className="flex flex-col gap-4"
            noValidate
          >
            {!isLogin && (
              <>
                <InputField
                  id="first_name"
                  label="First Name"
                  placeholder="First Name"
                  value={registerData.first_name}
                  onChange={(e) =>
                    handleInputChange("first_name", e.target.value)
                  }
                  error={validationErrors.first_name}
                />

                <InputField
                  id="last_name"
                  label="Last Name"
                  placeholder="Last Name"
                  value={registerData.last_name}
                  onChange={(e) =>
                    handleInputChange("last_name", e.target.value)
                  }
                  error={validationErrors.last_name}
                />
              </>
            )}

            <InputField
              id="email"
              label="Email or Phone"
              type={isLogin ? "text" : "email"}
              placeholder={isLogin ? "Email or Phone" : "Email"}
              value={isLogin ? loginData.identifier : registerData.email}
              onChange={(e) =>
                isLogin
                  ? handleInputChange("identifier", e.target.value, true)
                  : handleInputChange("email", e.target.value)
              }
              error={!isLogin && validationErrors.email}
            />

            {!isLogin && (
              <InputField
                id="phone"
                label="Phone"
                type="tel"
                placeholder="Phone"
                value={registerData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                error={validationErrors.phone}
              />
            )}

            {isLogin ? (
              <InputField
                id="login-password"
                label="Password"
                type="password"
                placeholder="Password"
                value={loginData.password}
                onChange={(e) =>
                  handleInputChange("password", e.target.value, true)
                }
                showPasswordToggle
                showPassword={showPasswords.login}
                onTogglePassword={() => handleTogglePassword("login")}
                className="pr-12"
              />
            ) : (
              <>
                <InputField
                  id="register-password"
                  label="Password"
                  type="password"
                  placeholder="Password"
                  value={registerData.password}
                  onChange={(e) =>
                    handleInputChange("password", e.target.value)
                  }
                  error={validationErrors.password}
                  showPasswordToggle
                  showPassword={showPasswords.register}
                  onTogglePassword={() => handleTogglePassword("register")}
                  className="pr-12"
                />

                <InputField
                  id="confirm-password"
                  label="Confirm Password"
                  type="password"
                  placeholder="Confirm Password"
                  value={registerData.confirm_password}
                  onChange={(e) =>
                    handleInputChange("confirm_password", e.target.value)
                  }
                  error={validationErrors.confirm_password}
                  showPasswordToggle
                  showPassword={showPasswords.confirm}
                  onTogglePassword={() => handleTogglePassword("confirm")}
                  className="pr-12"
                />
              </>
            )}

            <ActionButton isLogin={isLogin} isSubmitting={isLoading} />
          </form>

          {/* <p className="mt-4 text-center text-white">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              className="text-yellow-300 hover:text-yellow-400 font-semibold focus:ring-2 focus:ring-yellow-300 rounded px-1"
              onClick={() => setIsLogin((prev) => !prev)}
            >
              {isLogin ? "Register as Owner" : "Login"}
            </button>
          </p> */}

          <p className="mt-4 text-center text-white">
            Don't have an account?{" "}
            <button
              onClick={() => {
                handleClose();
                navigate("/owner-register");
              }}
              className="font-semibold text-yellow-300 hover:text-yellow-400 transition-colors underline underline-offset-2 focus:outline-none focus:ring-2 focus:ring-yellow-300 rounded px-1"
            >
              Register as Owner
            </button>
          </p>

          {/* {isLogin && (
            <div className="mt-4 pt-4 border-t border-white/20">
              <p className="text-center text-xs text-gray-200 mb-3">
                Or access owner portal separately:
              </p>
              <button
                onClick={() => {
                  handleClose();
                  navigate("/owner-login");
                }}
                className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors"
              >
                Owner Login
              </button>
              <button
                onClick={() => {
                  handleClose();
                  navigate("/owner-register");
                }}
                className="w-full py-2 mt-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold transition-colors"
              >
                Owner Register
              </button>
            </div>
          )} */}
        </div>
      </div>

      <SuccessModal show={showSuccess} />

      <style>{`
        .input {
          width: 100%;
          padding: 0.75rem;
          border-radius: 0.5rem;
          border: 1px solid rgba(255,255,255,0.4);
          background: rgba(255,255,255,0.7);
          color: #111;
          transition: all 0.2s;
        }
        .input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
        }
        .input.border-red-400 {
          border-color: #f87171;
        }
        .input.border-red-400:focus {
          border-color: #f87171;
          box-shadow: 0 0 0 2px rgba(248, 113, 113, 0.3);
        }
        @keyframes scaleIn {
          from { transform: scale(0.85); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-scaleIn {
          animation: scaleIn 0.25s ease-out forwards;
        }
      `}</style>
    </>
  );
}

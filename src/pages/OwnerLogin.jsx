import React, { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useOwnerLoginMutation } from "../services/ownerAuthApi";
import { setCredentials } from "../features/auth/authSlice";
import { getOwnerRequestStatus, isApprovedOwner } from "../utils/accessControl";

// Constants
const INITIAL_LOGIN_DATA = {
  identifier: "",
  password: "",
};

const VALIDATION_RULES = {
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  phone: (value) => /^\+?[\d\s-]{10,}$/.test(value),
};


const SuccessIcon = () => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#16a34a"
    strokeWidth="2.5"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const SpinnerIcon = () => (
  <svg
    className="animate-spin h-5 w-5 text-white"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    ></circle>
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    ></path>
  </svg>
);

// Custom hook for form validation
const useLoginValidation = () => {
  const [errors, setErrors] = useState({});

  const validateField = useCallback((name, value) => {
    if (name === "identifier") {
      if (!value.trim()) {
        return "Email or phone is required";
      }
      // Optional: Check if it's a valid email or phone format
      if (value.includes("@") && !VALIDATION_RULES.email(value)) {
        return "Please enter a valid email address";
      }
      if (!value.includes("@") && value.trim().length < 10) {
        return "Please enter a valid phone number (min 10 digits)";
      }
    }

    if (name === "password") {
      if (!value) {
        return "Password is required";
      }
      if (value.length < 6) {
        return "Password must be at least 6 characters";
      }
    }

    return "";
  }, []);

  const validateForm = useCallback(
    (formData) => {
      const newErrors = {};

      const identifierError = validateField("identifier", formData.identifier);
      if (identifierError) newErrors.identifier = identifierError;

      const passwordError = validateField("password", formData.password);
      if (passwordError) newErrors.password = passwordError;

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    },
    [validateField],
  );

  return { errors, setErrors, validateField, validateForm };
};

// Input Component
const InputField = ({
  id,
  name,
  label,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  autoComplete,
  showPasswordToggle = false,
  showPassword = false,
  onTogglePassword,
  ...props
}) => (
  <div>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-gray-200 mb-2"
    >
      {label}
    </label>
    <div className="relative">
      <input
        id={id}
        name={name}
        type={showPasswordToggle ? (showPassword ? "text" : "password") : type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`w-full rounded-lg bg-white/10 px-4 py-3 text-white placeholder-gray-400 border ${
          error ? "border-red-500" : "border-white/20"
        } focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors pr-12`}
        {...props}
      />
      {showPasswordToggle && (
        <button
          type="button"
          onClick={onTogglePassword}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 focus:outline-none"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
        </button>
      )}
    </div>
    {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
  </div>
);

// Success Modal Component
const SuccessModal = ({ show, onClose }) => {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div className="relative rounded-2xl bg-white px-8 py-6 text-center shadow-xl animate-scaleIn">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
          <SuccessIcon />
        </div>
        <h3 className="text-xl font-semibold text-gray-800">
          Login Successful!
        </h3>
        <p className="text-gray-600 mt-2">Redirecting to dashboard...</p>
      </div>
    </div>
  );
};

// Main Component
export default function OwnerLogin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useOwnerLoginMutation();

  const [loginData, setLoginData] = useState(INITIAL_LOGIN_DATA);
  const [showPassword, setShowPassword] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [apiError, setApiError] = useState("");

  const { errors, setErrors, validateField, validateForm } =
    useLoginValidation();

  const handleInputChange = useCallback(
    (e) => {
      const { name, value } = e.target;
      setLoginData((prev) => ({ ...prev, [name]: value }));

      // Clear field-specific error
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: "" }));
      }

      // Clear API error when user starts typing
      if (apiError) {
        setApiError("");
      }
    },
    [errors, apiError, setErrors],
  );

  const handleBlur = useCallback(
    (e) => {
      const { name, value } = e.target;
      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    },
    [validateField, setErrors],
  );

  const handleLogin = async (e) => {
    e.preventDefault();
    setApiError("");

    // Validate form
    if (!validateForm(loginData)) {
      // Scroll to first error
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        document.getElementById(firstErrorField)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }

    try {
      const response = await login({
        identifier: loginData.identifier,
        password: loginData.password,
      }).unwrap();

      if (!response.user || !response.access) {
        setApiError("Login failed. Please try again.");
        return;
      }

      // Check if user is an owner
      const ownerStatus = getOwnerRequestStatus(response.user);
      const isOwnerAccount =
        response.user.role === "owner" || ownerStatus != null;

      if (!isOwnerAccount) {
        setApiError(
          "This account is not registered as an owner. Please register as an owner first.",
        );
        return;
      }

      // Check owner approval status
      if (!isApprovedOwner(response.user)) {
        const status = ownerStatus || "pending";
        if (status === "rejected") {
          setApiError(
            "Your owner request has been rejected. Please contact admin for assistance.",
          );
        } else {
          setApiError(
            "Your owner request is pending admin approval. You'll be notified once approved.",
          );
        }
        return;
      }

      // Store credentials
      dispatch(
        setCredentials({
          user: response.user,
          access: response.access,
          refresh: response.refresh,
        }),
      );

      // Show success message
      setShowSuccess(true);

      // Navigate to dashboard
      setTimeout(() => {
        navigate("/owner/dashboard", { replace: true });
      }, 800);
    } catch (err) {
      console.error("Login error:", err);

      // Handle different error types
      if (err?.status === 401 || err?.status === 404) {
        setApiError("Invalid email/phone or password. Please try again.");
      } else if (err?.status === 400) {
        const errorData = err?.data;
        if (errorData?.identifier) {
          setApiError(
            Array.isArray(errorData.identifier)
              ? errorData.identifier[0]
              : errorData.identifier,
          );
        } else if (errorData?.password) {
          setApiError(
            Array.isArray(errorData.password)
              ? errorData.password[0]
              : errorData.password,
          );
        } else if (errorData?.non_field_errors) {
          setApiError(
            Array.isArray(errorData.non_field_errors)
              ? errorData.non_field_errors[0]
              : errorData.non_field_errors,
          );
        } else if (errorData?.detail) {
          setApiError(errorData.detail);
        } else if (errorData?.message) {
          setApiError(errorData.message);
        } else if (errorData?.error) {
          setApiError(errorData.error);
        } else {
          setApiError("Login failed. Please check your credentials.");
        }
      } else if (err?.status === 500) {
        setApiError("Server error. Please try again later.");
      } else if (!navigator.onLine) {
        setApiError("No internet connection. Please check your network.");
      } else {
        setApiError("Login failed. Please try again.");
      }
    }
  };

  const handleSuccessClose = useCallback(() => {
    setShowSuccess(false);
  }, []);

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-900 via-gray-800 to-black px-4 py-8">
        <div className="w-full max-w-md rounded-2xl border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur-md">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-white">Owner Login</h2>
            <p className="mt-2 text-gray-300">Access your owner account</p>
          </div>

          {/* API Error Display */}
          {apiError && (
            <div
              className="mb-4 rounded-lg bg-red-500/20 px-4 py-3 text-sm text-red-300 border border-red-500/30"
              role="alert"
            >
              <div className="flex items-start">
                <svg
                  className="w-5 h-5 mr-2 shrink-0 mt-0.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{apiError}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5" noValidate>
            <InputField
              id="identifier"
              name="identifier"
              label="Email or Phone"
              type="text"
              value={loginData.identifier}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Enter your email or phone"
              autoComplete="username"
              error={errors.identifier}
              required
            />

            <InputField
              id="password"
              name="password"
              label="Password"
              type="password"
              value={loginData.password}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Enter your password"
              autoComplete="current-password"
              error={errors.password}
              required
              showPasswordToggle
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
            />

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-3 font-medium text-white transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <SpinnerIcon />
                  <span className="ml-2">Logging in...</span>
                </span>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="mt-6 space-y-3 text-center text-sm">
            <p className="text-gray-300">
              Don't have an owner account?{" "}
              <button
                type="button"
                onClick={() => navigate("/owner-register")}
                className="text-blue-400 hover:text-blue-300 font-medium focus:outline-none focus:underline"
              >
                Register here
              </button>
            </p>

            <p className="text-gray-400 text-xs">
              By logging in, you agree to our{" "}
              <button className="text-blue-400 hover:underline">Terms</button>{" "}
              and{" "}
              <button className="text-blue-400 hover:underline">
                Privacy Policy
              </button>
            </p>
          </div>
        </div>
      </div>

      <SuccessModal show={showSuccess} onClose={handleSuccessClose} />

      <style>{`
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

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .animate-scaleIn {
          animation: scaleIn 0.25s ease-out forwards;
        }

        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </>
  );
}

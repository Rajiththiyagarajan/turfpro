import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  useLoginMutation,
  useRegisterMutation,
  useVerifyOtpMutation,
} from "../services/authApi";
import { closeAuthModal, setCredentials } from "../features/auth/authSlice";

export default function AuthModal() {
  const dispatch = useDispatch();
  const showAuthModal = useSelector((state) => state.auth.showAuthModal);

  const [isLogin, setIsLogin] = useState(true);
  const [step, setStep] = useState("auth");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [otpTimer, setOtpTimer] = useState(300);

  const [loginData, setLoginData] = useState({
    identifier: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    role: "user",
    password: "",
    confirm_password: "",
  });

  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const otpInputRefs = useRef([]);

  const [login, { isLoading: isLoginLoading }] = useLoginMutation();
  const [register, { isLoading: isRegisterLoading }] = useRegisterMutation();
  const [verifyOtp, { isLoading: isVerifyLoading }] = useVerifyOtpMutation();

  const isAuthSubmitting = isLogin ? isLoginLoading : isRegisterLoading;
  const isOtpSubmitting = isVerifyLoading;

  useEffect(() => {
    if (step !== "otp") return;

    setOtpTimer(300);

    const interval = setInterval(() => {
      setOtpTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [step]);

  useEffect(() => {
    if (step !== "otp") return;
    const id = setTimeout(() => {
      otpInputRefs.current[0]?.focus();
    }, 0);
    return () => clearTimeout(id);
  }, [step]);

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

    if (Array.isArray(message)) {
      return message.join(", ");
    }

    return message || "Something went wrong";
  };

  /* ================= RESET + CLOSE ================= */
  const handleClose = () => {
    setIsLogin(true);
    setStep("auth");
    setError("");
    setNotice("");
    setShowSuccess(false);
    setOtpDigits(["", "", "", "", "", ""]);

    setLoginData({
      identifier: "",
      password: "",
    });

    setRegisterData({
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      role: "user",
      password: "",
      confirm_password: "",
    });

    dispatch(closeAuthModal());
  };

  /* ---------------- AUTH SUBMIT ---------------- */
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

        if (res.user.role && res.user.role !== "user") {
          setError("Only users can login");
          return;
        }

        dispatch(
          setCredentials({
            user: res.user,
            access: res.access,
            refresh: res.refresh,
          })
        );

        setShowSuccess(true);

        setTimeout(() => {
          handleClose();
        }, 1500);
      } else {
        if (registerData.password !== registerData.confirm_password) {
          setError("Passwords do not match");
          return;
        }

        await register(registerData).unwrap();
        setStep("otp");
        setNotice("OTP sent to your email");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  /* ---------------- OTP VERIFY ---------------- */
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (isOtpSubmitting) return;
    if (otpTimer === 0) {
      setError("OTP expired. Please register again.");
      return;
    }

    try {
      const otp = otpDigits.join("");
      await verifyOtp({
        email: registerData.email,
        otp,
      }).unwrap();

      setIsLogin(true);
      setStep("auth");
      setNotice("OTP verified. Please login.");
    } catch (err) {
      setError(getErrorMessage(err) || "Invalid OTP");
    }
  };

  return (
    <>
      {/* ================= AUTH MODAL ================= */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* BACKDROP */}
          <div className="absolute inset-0 bg-black/70" onClick={handleClose} />

          {/* MODAL CARD */}
          <div className="relative bg-white/30 backdrop-blur-md shadow-xl rounded-2xl w-[90%] max-w-md p-8 border border-white/20">
            {/* CLOSE */}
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

            <h2 className="text-3xl font-bold text-center text-white mb-6">
              {step === "otp" ? "Verify OTP" : isLogin ? "Login" : "Sign Up"}
            </h2>

            {error && (
              <p className="mb-4 text-center text-red-400 font-medium">
                {error}
              </p>
            )}
            {!error && notice && (
              <p className="mb-4 text-center text-yellow-300 font-medium">
                {notice}
              </p>
            )}

            {step === "auth" && (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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

                <input
                  className="input"
                  type="password"
                  placeholder="Password"
                  required
                  value={isLogin ? loginData.password : registerData.password}
                  onChange={(e) =>
                    isLogin
                      ? setLoginData({
                          ...loginData,
                          password: e.target.value,
                        })
                      : setRegisterData({
                          ...registerData,
                          password: e.target.value,
                        })
                  }
                />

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
                  className={`py-3 rounded-lg font-semibold text-white ${
                    isLogin ? "bg-blue-600" : "bg-green-600"
                  } ${isAuthSubmitting ? "opacity-70 cursor-not-allowed" : ""}`}
                >
                  {isAuthSubmitting
                    ? "Please wait..."
                    : isLogin
                    ? "Login"
                    : "Sign Up"}
                </button>
              </form>
            )}

            {step === "otp" && (
              <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
                <p className="text-center text-sm text-white/80">
                  Time left:{" "}
                  <span className="font-semibold text-yellow-300">
                    {String(Math.floor(otpTimer / 60)).padStart(2, "0")}:
                    {String(otpTimer % 60).padStart(2, "0")}
                  </span>
                </p>

                <div className="flex items-center justify-center gap-2">
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      className="otp"
                      inputMode="numeric"
                      maxLength={1}
                      required
                      value={digit}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "");
                        const next = [...otpDigits];
                        next[index] = value;
                        setOtpDigits(next);
                        if (value && index < otpDigits.length - 1) {
                          otpInputRefs.current[index + 1]?.focus();
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace" && !otpDigits[index]) {
                          if (index > 0) {
                            otpInputRefs.current[index - 1]?.focus();
                          }
                        }
                      }}
                      onPaste={(e) => {
                        e.preventDefault();
                        const pasted = e.clipboardData
                          .getData("text")
                          .replace(/\D/g, "")
                          .slice(0, otpDigits.length);
                        if (!pasted) return;
                        const next = [...otpDigits];
                        for (let i = 0; i < otpDigits.length; i += 1) {
                          next[i] = pasted[i] || "";
                        }
                        setOtpDigits(next);
                        const nextIndex = Math.min(
                          pasted.length,
                          otpDigits.length - 1
                        );
                        otpInputRefs.current[nextIndex]?.focus();
                      }}
                      ref={(el) => (otpInputRefs.current[index] = el)}
                      aria-label={`OTP digit ${index + 1}`}
                    />
                  ))}
                </div>
                <button
                  disabled={
                    isOtpSubmitting ||
                    otpTimer === 0 ||
                    otpDigits.some((d) => d === "")
                  }
                  className={`py-3 rounded-lg bg-green-600 text-white font-semibold ${
                    isOtpSubmitting ||
                    otpTimer === 0 ||
                    otpDigits.some((d) => d === "")
                      ? "opacity-70 cursor-not-allowed"
                      : ""
                  }`}
                >
                  {isOtpSubmitting ? "Please wait..." : "Verify OTP"}
                </button>
              </form>
            )}

            {step === "auth" && (
              <p className="text-center mt-4 text-white">
                {isLogin
                  ? "Don't have an account?"
                  : "Already have an account?"}{" "}
                <span
                  className="text-yellow-300 cursor-pointer font-semibold"
                  onClick={() => setIsLogin(!isLogin)}
                >
                  {isLogin ? "Sign Up" : "Login"}
                </span>
              </p>
            )}
          </div>
        </div>
      )}

      {/* ================= SUCCESS POPUP ================= */}
      {showSuccess && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="relative bg-white rounded-2xl shadow-xl px-8 py-6 text-center animate-scaleIn">
            <div className="mx-auto mb-3 flex items-center justify-center w-14 h-14 rounded-full bg-green-100">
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
            <h3 className="text-xl font-semibold text-gray-800">
              Login Successful
            </h3>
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
        .otp {
          width: 2.5rem;
          height: 2.75rem;
          text-align: center;
          border-radius: 0.5rem;
          border: 1px solid rgba(255,255,255,0.4);
          background: rgba(255,255,255,0.7);
          color: #111;
          font-size: 1.25rem;
          font-weight: 600;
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

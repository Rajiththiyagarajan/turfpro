// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useOwnerRegisterMutation } from "../services/ownerAuthApi";

// export default function OwnerRegister() {
//   const navigate = useNavigate();
//   const [register, { isLoading }] = useOwnerRegisterMutation();
//   const [error, setError] = useState("");
//   const [notice, setNotice] = useState("");
//   const [showSuccess, setShowSuccess] = useState(false);

//   const [formData, setFormData] = useState({
//     first_name: "",
//     last_name: "",
//     email: "",
//     phone: "",
//     password: "",
//     confirm_password: "",
//   });

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//     setError("");
//   };

//   const validateForm = () => {
//     if (!formData.first_name.trim()) {
//       setError("First name is required");
//       return false;
//     }
//     if (!formData.last_name.trim()) {
//       setError("Last name is required");
//       return false;
//     }
//     if (!formData.email.trim()) {
//       setError("Email is required");
//       return false;
//     }
//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
//       setError("Please enter a valid email");
//       return false;
//     }
//     if (!formData.phone.trim()) {
//       setError("Phone number is required");
//       return false;
//     }
//     if (formData.password.length < 6) {
//       setError("Password must be at least 6 characters");
//       return false;
//     }
//     if (formData.password !== formData.confirm_password) {
//       setError("Passwords do not match");
//       return false;
//     }
//     return true;
//   };

//   const handleRegister = async (e) => {
//     e.preventDefault();
//     setError("");
//     setNotice("");

//     if (!validateForm()) {
//       return;
//     }

//     try {
//       const response = await register({
//         first_name: formData.first_name,
//         last_name: formData.last_name,
//         email: formData.email,
//         phone: formData.phone,
//         password: formData.password,
//       }).unwrap();

//       setShowSuccess(true);
//       setNotice(
//         "Registration successful! Your application is pending admin approval. You will be notified once approved."
//       );

//       setTimeout(() => {
//         navigate("/owner-login");
//       }, 2000);
//     } catch (err) {
//       const errorMessage =
//         err?.data?.detail ||
//         err?.data?.message ||
//         err?.data?.error ||
//         err?.data?.errors?.email ||
//         err?.data?.errors?.phone ||
//         err?.data?.errors?.password ||
//         err?.data?.errors?.non_field_errors ||
//         "Registration failed. Please try again.";

//       setError(errorMessage);
//     }
//   };

//   return (
//     <>
//       <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-900 via-gray-800 to-black px-4 py-8">
//         <div className="w-full max-w-md rounded-2xl border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur-md">
//         <div className=" text-center">
//           <h2 className="text-3xl font-bold text-white">Owner Registration</h2>
//           <p className="mt-2 text-gray-300">Create your owner account</p>
//         </div>

//         {error && (
//           <div
//             className="mb-4 rounded-lg bg-red-500/20 px-4 py-3 text-sm text-red-300 border border-red-500/30"
//             role="alert"
//           >
//             {error}
//           </div>
//         )}

//         {showSuccess && notice && (
//           <div
//             className="mb-4 rounded-lg bg-green-500/20 px-4 py-3 text-sm text-green-300 border border-green-500/30"
//             role="status"
//           >
//             {notice}
//           </div>
//         )}

//         <form onSubmit={handleRegister} className="space-y-4">
//           <div>
//             <label htmlFor="first_name" className="block text-sm font-medium text-gray-200 mb-2">
//               First Name
//             </label>
//             <input
//               type="text"
//               id="first_name"
//               name="first_name"
//               value={formData.first_name}
//               onChange={handleInputChange}
//               placeholder="Enter your first name"
//               required
//               className="w-full rounded-lg bg-white/10 px-4 py-3 text-white placeholder-gray-400 border border-white/20 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
//             />
//           </div>

//           <div>
//             <label htmlFor="last_name" className="block text-sm font-medium text-gray-200 mb-2">
//               Last Name
//             </label>
//             <input
//               type="text"
//               id="last_name"
//               name="last_name"
//               value={formData.last_name}
//               onChange={handleInputChange}
//               placeholder="Enter your last name"
//               required
//               className="w-full rounded-lg bg-white/10 px-4 py-3 text-white placeholder-gray-400 border border-white/20 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
//             />
//           </div>

//           <div>
//             <label htmlFor="email" className="block text-sm font-medium text-gray-200 mb-2">
//               Email
//             </label>
//             <input
//               type="email"
//               id="email"
//               name="email"
//               value={formData.email}
//               onChange={handleInputChange}
//               placeholder="Enter your email"
//               required
//               className="w-full rounded-lg bg-white/10 px-4 py-3 text-white placeholder-gray-400 border border-white/20 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
//             />
//           </div>

//           <div>
//             <label htmlFor="phone" className="block text-sm font-medium text-gray-200 mb-2">
//               Phone Number
//             </label>
//             <input
//               type="tel"
//               id="phone"
//               name="phone"
//               value={formData.phone}
//               onChange={handleInputChange}
//               placeholder="Enter your phone number"
//               required
//               className="w-full rounded-lg bg-white/10 px-4 py-3 text-white placeholder-gray-400 border border-white/20 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
//             />
//           </div>

//           <div>
//             <label htmlFor="password" className="block text-sm font-medium text-gray-200 mb-2">
//               Password
//             </label>
//             <input
//               type="password"
//               id="password"
//               name="password"
//               value={formData.password}
//               onChange={handleInputChange}
//               placeholder="Enter your password"
//               required
//               className="w-full rounded-lg bg-white/10 px-4 py-3 text-white placeholder-gray-400 border border-white/20 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
//             />
//           </div>

//           <div>
//             <label htmlFor="confirm_password" className="block text-sm font-medium text-gray-200 mb-2">
//               Confirm Password
//             </label>
//             <input
//               type="password"
//               id="confirm_password"
//               name="confirm_password"
//               value={formData.confirm_password}
//               onChange={handleInputChange}
//               placeholder="Confirm your password"
//               required
//               className="w-full rounded-lg bg-white/10 px-4 py-3 text-white placeholder-gray-400 border border-white/20 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
//             />
//           </div>

//           <button
//             type="submit"
//             className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-3 font-medium text-white transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
//             disabled={isLoading}
//           >
//             {isLoading ? "Registering..." : "Register as Owner"}
//           </button>
//         </form>

//         <div className="mt-6 text-center text-sm space-y-3">
//           <p className="text-gray-300">
//             Already have an account?{" "}
//             <button
//               type="button"
//               onClick={() => navigate("/owner-login")}
//               className="text-blue-400 hover:text-blue-300 font-medium"
//             >
//               Login here
//             </button>
//           </p>
//           <p>
//           </p>
//         </div>
//       </div>

//       {showSuccess && (
//         <div className="fixed inset-0 z-60 flex items-center justify-center">
//           <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
//           <div className="relative rounded-2xl bg-white px-8 py-6 text-center shadow-xl animate-scaleIn max-w-sm">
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
//             <h3 className="text-xl font-semibold text-gray-800 mb-2">Registration Successful!</h3>
//             <p className="text-sm text-gray-600">{notice}</p>
//           </div>
//         </div>
//       )}

//       <style>{`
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
//     </div>
//     </>
//   );
// }

// import React, { useState, useCallback, useMemo } from "react";
// import { useNavigate } from "react-router-dom";
// import { useOwnerRegisterMutation } from "../services/ownerAuthApi";

// // Constants
// const INITIAL_FORM_DATA = {
//   first_name: "",
//   last_name: "",
//   email: "",
//   phone: "",
//   password: "",
//   confirm_password: "",
//   business_name: "",
//   id_proof_type: "aadhar", // Default value
//   id_proof_number: "",
//   address: "",
// };

// const ID_PROOF_OPTIONS = [
//   { value: "aadhar", label: "Aadhar Card" },
//   { value: "pan", label: "PAN Card" },
//   { value: "voter_id", label: "Voter ID" },
//   { value: "driving_license", label: "Driving License" },
//   { value: "passport", label: "Passport" },
// ];

// const VALIDATION_RULES = {
//   email: (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
//   phone: (phone) => /^\+?[\d\s-]{10,}$/.test(phone),
//   password: (password) => password.length >= 6,
//   idProofNumber: (number) => number.trim().length >= 4,
//   address: (address) => address.trim().length >= 10,
// };

// // SVG Icons
// const EyeIcon = ({ show }) => (
//   <svg
//     width="20"
//     height="20"
//     viewBox="0 0 24 24"
//     fill="none"
//     stroke="currentColor"
//   >
//     {show ? (
//       <>
//         <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
//         <line x1="1" y1="1" x2="23" y2="23" />
//       </>
//     ) : (
//       <>
//         <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
//         <circle cx="12" cy="12" r="3" />
//       </>
//     )}
//   </svg>
// );

// const SuccessIcon = () => (
//   <svg
//     width="26"
//     height="26"
//     viewBox="0 0 24 24"
//     fill="none"
//     stroke="#16a34a"
//     strokeWidth="2.5"
//   >
//     <polyline points="20 6 9 17 4 12" />
//   </svg>
// );

// // Custom hook for form validation
// const useFormValidation = (formData) => {
//   const validateForm = useCallback(() => {
//     const errors = {};

//     if (!formData.first_name.trim()) {
//       errors.first_name = "First name is required";
//     }

//     if (!formData.last_name.trim()) {
//       errors.last_name = "Last name is required";
//     }

//     if (!formData.email.trim()) {
//       errors.email = "Email is required";
//     } else if (!VALIDATION_RULES.email(formData.email)) {
//       errors.email = "Please enter a valid email address";
//     }

//     if (!formData.phone.trim()) {
//       errors.phone = "Phone number is required";
//     } else if (!VALIDATION_RULES.phone(formData.phone)) {
//       errors.phone = "Please enter a valid phone number";
//     }

//     if (!formData.password) {
//       errors.password = "Password is required";
//     } else if (!VALIDATION_RULES.password(formData.password)) {
//       errors.password = "Password must be at least 6 characters";
//     }

//     if (formData.password !== formData.confirm_password) {
//       errors.confirm_password = "Passwords do not match";
//     }

//     if (!formData.business_name.trim()) {
//       errors.business_name = "Business name is required";
//     }

//     if (!formData.id_proof_type) {
//       errors.id_proof_type = "ID proof type is required";
//     }

//     if (!formData.id_proof_number.trim()) {
//       errors.id_proof_number = "ID proof number is required";
//     } else if (!VALIDATION_RULES.idProofNumber(formData.id_proof_number)) {
//       errors.id_proof_number = "Please enter a valid ID proof number";
//     }

//     if (!formData.address.trim()) {
//       errors.address = "Address is required";
//     } else if (!VALIDATION_RULES.address(formData.address)) {
//       errors.address =
//         "Please enter a complete address (minimum 10 characters)";
//     }

//     return errors;
//   }, [formData]);

//   return { validateForm };
// };

// // Reusable Input Component
// const InputField = ({
//   id,
//   name,
//   label,
//   type = "text",
//   value,
//   onChange,
//   error,
//   placeholder,
//   required = true,
//   showPasswordToggle = false,
//   showPassword = false,
//   onTogglePassword,
//   className = "",
//   ...props
// }) => (
//   <div className={className}>
//     <label
//       htmlFor={id}
//       className="block text-sm font-medium text-gray-200 mb-2"
//     >
//       {label} {required && <span className="text-red-400">*</span>}
//     </label>
//     <div className="relative">
//       <input
//         id={id}
//         name={name}
//         type={showPasswordToggle ? (showPassword ? "text" : "password") : type}
//         value={value}
//         onChange={onChange}
//         placeholder={placeholder}
//         required={required}
//         className={`w-full rounded-lg bg-white/10 px-4 py-3 text-white placeholder-gray-400 border ${
//           error ? "border-red-500" : "border-white/20"
//         } focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors`}
//         {...props}
//       />
//       {showPasswordToggle && (
//         <button
//           type="button"
//           onClick={onTogglePassword}
//           className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 focus:outline-none"
//           aria-label={showPassword ? "Hide password" : "Show password"}
//         >
//           <EyeIcon show={showPassword} />
//         </button>
//       )}
//     </div>
//     {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
//   </div>
// );

// // Reusable Select Component
// const SelectField = ({
//   id,
//   name,
//   label,
//   value,
//   onChange,
//   options,
//   error,
//   required = true,
//   className = "",
// }) => (
//   <div className={className}>
//     <label
//       htmlFor={id}
//       className="block text-sm font-medium text-gray-200 mb-2"
//     >
//       {label} {required && <span className="text-red-400">*</span>}
//     </label>
//     <select
//       id={id}
//       name={name}
//       value={value}
//       onChange={onChange}
//       required={required}
//       className={`w-full rounded-lg bg-white/10 px-4 py-3 text-white border ${
//         error ? "border-red-500" : "border-white/20"
//       } focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors`}
//     >
//       <option value="" className="bg-gray-800 text-gray-300">
//         Select ID Proof Type
//       </option>
//       {options.map((option) => (
//         <option
//           key={option.value}
//           value={option.value}
//           className="bg-gray-800 text-gray-300"
//         >
//           {option.label}
//         </option>
//       ))}
//     </select>
//     {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
//   </div>
// );

// // Textarea Component (for address)
// const TextAreaField = ({
//   id,
//   name,
//   label,
//   value,
//   onChange,
//   error,
//   placeholder,
//   required = true,
//   rows = 3,
//   className = "",
// }) => (
//   <div className={className}>
//     <label
//       htmlFor={id}
//       className="block text-sm font-medium text-gray-200 mb-2"
//     >
//       {label} {required && <span className="text-red-400">*</span>}
//     </label>
//     <textarea
//       id={id}
//       name={name}
//       value={value}
//       onChange={onChange}
//       placeholder={placeholder}
//       required={required}
//       rows={rows}
//       className={`w-full rounded-lg bg-white/10 px-4 py-3 text-white placeholder-gray-400 border ${
//         error ? "border-red-500" : "border-white/20"
//       } focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors resize-y`}
//     />
//     {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
//     {!error && value && (
//       <p className="mt-1 text-xs text-gray-400">
//         {value.length} characters (minimum 10 recommended)
//       </p>
//     )}
//   </div>
// );

// // Success Modal Component
// const SuccessModal = ({ show, message, onClose }) => {
//   if (!show) return null;

//   return (
//     <div className="fixed inset-0 z-60 flex items-center justify-center">
//       <div
//         className="absolute inset-0 bg-black/50 backdrop-blur-sm"
//         onClick={onClose}
//       />
//       <div className="relative rounded-2xl bg-white px-8 py-6 text-center shadow-xl animate-scaleIn max-w-sm mx-4">
//         <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
//           <SuccessIcon />
//         </div>
//         <h3 className="text-xl font-semibold text-gray-800 mb-2">
//           Registration Successful!
//         </h3>
//         <p className="text-sm text-gray-600">{message}</p>
//         <button
//           onClick={onClose}
//           className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
//         >
//           Continue to Login
//         </button>
//       </div>
//     </div>
//   );
// };

// // Main Component
// export default function OwnerRegister() {
//   const navigate = useNavigate();
//   const [register, { isLoading }] = useOwnerRegisterMutation();

//   const [formData, setFormData] = useState(INITIAL_FORM_DATA);
//   const [errors, setErrors] = useState({});
//   const [apiError, setApiError] = useState("");
//   const [notice, setNotice] = useState("");
//   const [showSuccess, setShowSuccess] = useState(false);
//   const [showPasswords, setShowPasswords] = useState({
//     password: false,
//     confirm: false,
//   });

//   const { validateForm } = useFormValidation(formData);

//   const handleInputChange = useCallback(
//     (e) => {
//       const { name, value } = e.target;
//       setFormData((prev) => ({ ...prev, [name]: value }));
//       // Clear error for this field
//       if (errors[name]) {
//         setErrors((prev) => ({ ...prev, [name]: undefined }));
//       }
//       setApiError("");
//     },
//     [errors],
//   );

//   const handleTogglePassword = useCallback((field) => {
//     setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
//   }, []);

//   const handleRegister = async (e) => {
//     e.preventDefault();
//     setApiError("");
//     setNotice("");
//     setErrors({});

//     // Validate form
//     const validationErrors = validateForm();
//     if (Object.keys(validationErrors).length > 0) {
//       setErrors(validationErrors);
//       // Scroll to first error
//       const firstErrorField = Object.keys(validationErrors)[0];
//       const element = document.getElementById(firstErrorField);
//       if (element) {
//         element.scrollIntoView({ behavior: "smooth", block: "center" });
//         element.focus();
//       }
//       return;
//     }

//     try {
//       // Prepare registration payload
//       const registrationPayload = {
//         first_name: formData.first_name,
//         last_name: formData.last_name,
//         email: formData.email,
//         phone: formData.phone,
//         password: formData.password,
//         business_name: formData.business_name,
//         id_proof_type: formData.id_proof_type,
//         id_proof_number: formData.id_proof_number,
//         address: formData.address,
//       };

//       const response = await register(registrationPayload).unwrap();

//       setShowSuccess(true);
//       setNotice(
//         "Registration successful! Your application is pending admin approval. You will be notified once approved.",
//       );

//       // Reset form
//       setFormData(INITIAL_FORM_DATA);
//     } catch (err) {
//       // Handle API errors
//       if (err?.data) {
//         // Handle field-specific errors from API
//         const apiErrors = {};
//         Object.keys(err.data).forEach((key) => {
//           if (Array.isArray(err.data[key])) {
//             apiErrors[key] = err.data[key][0];
//           }
//         });

//         if (Object.keys(apiErrors).length > 0) {
//           setErrors(apiErrors);
//           // Scroll to first error
//           const firstErrorField = Object.keys(apiErrors)[0];
//           const element = document.getElementById(firstErrorField);
//           if (element) {
//             element.scrollIntoView({ behavior: "smooth", block: "center" });
//           }
//         } else {
//           setApiError(
//             err.data?.detail ||
//               err.data?.message ||
//               err.data?.error ||
//               "Registration failed. Please try again.",
//           );
//         }
//       } else {
//         setApiError(
//           "Registration failed. Please check your connection and try again.",
//         );
//       }
//     }
//   };

//   const handleSuccessModalClose = useCallback(() => {
//     setShowSuccess(false);
//     navigate("/owner-login");
//   }, [navigate]);

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-900 via-gray-800 to-black px-4 py-8">
//       <div className="w-full max-w-2xl rounded-2xl border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur-md">
//         <div className="text-center mb-6">
//           <h2 className="text-3xl font-bold text-white">Owner Registration</h2>
//           <p className="mt-2 text-gray-300">
//             Create your owner account to list and manage turfs
//           </p>
//         </div>

//         {/* Error Display */}
//         {apiError && (
//           <div
//             className="mb-4 rounded-lg bg-red-500/20 px-4 py-3 text-sm text-red-300 border border-red-500/30"
//             role="alert"
//           >
//             {apiError}
//           </div>
//         )}

//         {/* Success Notice */}
//         {notice && !showSuccess && (
//           <div
//             className="mb-4 rounded-lg bg-green-500/20 px-4 py-3 text-sm text-green-300 border border-green-500/30"
//             role="status"
//           >
//             {notice}
//           </div>
//         )}

//         <form onSubmit={handleRegister} className="space-y-4" noValidate>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {/* Personal Information */}
//             <InputField
//               id="first_name"
//               name="first_name"
//               label="First Name"
//               placeholder="Enter your first name"
//               value={formData.first_name}
//               onChange={handleInputChange}
//               error={errors.first_name}
//             />

//             <InputField
//               id="last_name"
//               name="last_name"
//               label="Last Name"
//               placeholder="Enter your last name"
//               value={formData.last_name}
//               onChange={handleInputChange}
//               error={errors.last_name}
//             />

//             <InputField
//               id="email"
//               name="email"
//               label="Email"
//               type="email"
//               placeholder="Enter your email"
//               value={formData.email}
//               onChange={handleInputChange}
//               error={errors.email}
//             />

//             <InputField
//               id="phone"
//               name="phone"
//               label="Phone Number"
//               type="tel"
//               placeholder="Enter your phone number"
//               value={formData.phone}
//               onChange={handleInputChange}
//               error={errors.phone}
//             />

//             {/* Business Information */}
//             <InputField
//               id="business_name"
//               name="business_name"
//               label="Business Name"
//               placeholder="Enter your business/turf name"
//               value={formData.business_name}
//               onChange={handleInputChange}
//               error={errors.business_name}
//               className="md:col-span-2"
//             />

//             {/* ID Proof Information */}
//             <SelectField
//               id="id_proof_type"
//               name="id_proof_type"
//               label="ID Proof Type"
//               value={formData.id_proof_type}
//               onChange={handleInputChange}
//               options={ID_PROOF_OPTIONS}
//               error={errors.id_proof_type}
//             />

//             <InputField
//               id="id_proof_number"
//               name="id_proof_number"
//               label="ID Proof Number"
//               placeholder="Enter your ID proof number"
//               value={formData.id_proof_number}
//               onChange={handleInputChange}
//               error={errors.id_proof_number}
//             />

//             {/* Address - Using TextAreaField for better UX */}
//             <TextAreaField
//               id="address"
//               name="address"
//               label="Address"
//               placeholder="Enter your full address (street, city, state, pincode)"
//               value={formData.address}
//               onChange={handleInputChange}
//               error={errors.address}
//               rows={3}
//               className="md:col-span-2"
//             />

//             {/* Password Fields */}
//             <InputField
//               id="password"
//               name="password"
//               label="Password"
//               type="password"
//               placeholder="Enter your password"
//               value={formData.password}
//               onChange={handleInputChange}
//               error={errors.password}
//               showPasswordToggle
//               showPassword={showPasswords.password}
//               onTogglePassword={() => handleTogglePassword("password")}
//             />

//             <InputField
//               id="confirm_password"
//               name="confirm_password"
//               label="Confirm Password"
//               type="password"
//               placeholder="Confirm your password"
//               value={formData.confirm_password}
//               onChange={handleInputChange}
//               error={errors.confirm_password}
//               showPasswordToggle
//               showPassword={showPasswords.confirm}
//               onTogglePassword={() => handleTogglePassword("confirm")}
//             />
//           </div>

//           <button
//             type="submit"
//             className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-3 font-medium text-white transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed mt-6 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
//             disabled={isLoading}
//           >
//             {isLoading ? (
//               <span className="flex items-center justify-center">
//                 <svg
//                   className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
//                   xmlns="http://www.w3.org/2000/svg"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                 >
//                   <circle
//                     className="opacity-25"
//                     cx="12"
//                     cy="12"
//                     r="10"
//                     stroke="currentColor"
//                     strokeWidth="4"
//                   ></circle>
//                   <path
//                     className="opacity-75"
//                     fill="currentColor"
//                     d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                   ></path>
//                 </svg>
//                 Registering...
//               </span>
//             ) : (
//               "Register as Owner"
//             )}
//           </button>
//         </form>

//         <div className="mt-6 text-center text-sm">
//           <p className="text-gray-300">
//             Already have an account?{" "}
//             <button
//               type="button"
//               onClick={() => navigate("/owner-login")}
//               className="text-blue-400 hover:text-blue-300 font-medium focus:outline-none focus:underline"
//             >
//               Login here
//             </button>
//           </p>
//         </div>
//       </div>

//       <SuccessModal
//         show={showSuccess}
//         message={notice}
//         onClose={handleSuccessModalClose}
//       />

//       <style>{`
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

//         @keyframes spin {
//           from {
//             transform: rotate(0deg);
//           }
//           to {
//             transform: rotate(360deg);
//           }
//         }

//         .animate-spin {
//           animation: spin 1s linear infinite;
//         }
//       `}</style>
//     </div>
//   );
// }

import React, { useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useOwnerRegisterMutation } from "../services/ownerAuthApi";
import { openAuthModal } from "../features/auth/authSlice";

// Constants
const INITIAL_FORM_DATA = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  password: "",
  confirm_password: "",
  business_name: "",
  id_proof_type: "aadhar", // Default value
  id_proof_number: "",
  address: "",
};

const ID_PROOF_OPTIONS = [
  { value: "aadhar", label: "Aadhar Card" },
  { value: "pan", label: "PAN Card" },
  { value: "voter_id", label: "Voter ID" },
  { value: "driving_license", label: "Driving License" },
  { value: "passport", label: "Passport" },
];

const VALIDATION_RULES = {
  email: (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
  phone: (phone) => /^\+?[\d\s-]{10,}$/.test(phone),
  password: (password) => password.length >= 6,
  idProofNumber: (number) => number.trim().length >= 4,
  address: (address) => address.trim().length >= 10,
};

const SuccessIcon = () => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#16a34a"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

// Custom hook for form validation
const useFormValidation = (formData) => {
  const validateForm = useCallback(() => {
    const errors = {};

    if (!formData.first_name.trim()) {
      errors.first_name = "First name is required";
    }

    if (!formData.last_name.trim()) {
      errors.last_name = "Last name is required";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!VALIDATION_RULES.email(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!formData.phone.trim()) {
      errors.phone = "Phone number is required";
    } else if (!VALIDATION_RULES.phone(formData.phone)) {
      errors.phone = "Please enter a valid phone number";
    }

    if (!formData.password) {
      errors.password = "Password is required";
    } else if (!VALIDATION_RULES.password(formData.password)) {
      errors.password = "Password must be at least 6 characters";
    }

    if (formData.password !== formData.confirm_password) {
      errors.confirm_password = "Passwords do not match";
    }

    if (!formData.business_name.trim()) {
      errors.business_name = "Business name is required";
    }

    if (!formData.id_proof_type) {
      errors.id_proof_type = "ID proof type is required";
    }

    if (!formData.id_proof_number.trim()) {
      errors.id_proof_number = "ID proof number is required";
    } else if (!VALIDATION_RULES.idProofNumber(formData.id_proof_number)) {
      errors.id_proof_number = "Please enter a valid ID proof number";
    }

    if (!formData.address.trim()) {
      errors.address = "Address is required";
    } else if (!VALIDATION_RULES.address(formData.address)) {
      errors.address =
        "Please enter a complete address (minimum 10 characters)";
    }

    return errors;
  }, [formData]);

  return { validateForm };
};

// Reusable Input Component
const InputField = ({
  id,
  name,
  label,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  required = true,
  showPasswordToggle = false,
  showPassword = false,
  onTogglePassword,
  className = "",
  ...props
}) => (
  <div className={className}>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-gray-200 mb-2"
    >
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    <div className="relative">
      <input
        id={id}
        name={name}
        type={showPasswordToggle ? (showPassword ? "text" : "password") : type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`w-full rounded-lg bg-white/10 px-4 py-3 text-white placeholder-gray-400 border ${
          error ? "border-red-500" : "border-white/20"
        } focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors`}
        {...props}
      />
      {showPasswordToggle && (
        <button
          type="button"
          onClick={onTogglePassword}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 focus:outline-none"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
        </button>
      )}
    </div>
    {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
  </div>
);

// Reusable Select Component
const SelectField = ({
  id,
  name,
  label,
  value,
  onChange,
  options,
  error,
  required = true,
  className = "",
}) => (
  <div className={className}>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-gray-200 mb-2"
    >
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    <select
      id={id}
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      className={`w-full rounded-lg bg-white/10 px-4 py-3 text-white border ${
        error ? "border-red-500" : "border-white/20"
      } focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors`}
    >
      <option value="" className="bg-gray-800 text-gray-300">
        Select ID Proof Type
      </option>
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
          className="bg-gray-800 text-gray-300"
        >
          {option.label}
        </option>
      ))}
    </select>
    {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
  </div>
);

// Textarea Component (for address)
const TextAreaField = ({
  id,
  name,
  label,
  value,
  onChange,
  error,
  placeholder,
  required = true,
  rows = 3,
  className = "",
}) => (
  <div className={className}>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-gray-200 mb-2"
    >
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    <textarea
      id={id}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      rows={rows}
      className={`w-full rounded-lg bg-white/10 px-4 py-3 text-white placeholder-gray-400 border ${
        error ? "border-red-500" : "border-white/20"
      } focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors resize-y`}
    />
    {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
    {!error && value && (
      <p className="mt-1 text-xs text-gray-400">
        {value.length} characters (minimum 10 recommended)
      </p>
    )}
  </div>
);

// Success Modal Component
const SuccessModal = ({ show, message, onClose }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative rounded-2xl bg-white px-8 py-6 text-center shadow-xl animate-scaleIn max-w-sm mx-4">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
          <SuccessIcon />
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          Registration Successful!
        </h3>
        <p className="text-sm text-gray-600">{message}</p>
        <button
          onClick={onClose}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Continue to Login
        </button>
      </div>
    </div>
  );
};

// Main Component
export default function OwnerRegister() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [register, { isLoading }] = useOwnerRegisterMutation();

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [notice, setNotice] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    password: false,
    confirm: false,
  });

  const { validateForm } = useFormValidation(formData);

  const handleInputChange = useCallback(
    (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
      // Clear error for this field
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
      setApiError("");
    },
    [errors],
  );

  const handleTogglePassword = useCallback((field) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setApiError("");
    setNotice("");
    setErrors({});

    // Validate form
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      // Scroll to first error
      const firstErrorField = Object.keys(validationErrors)[0];
      const element = document.getElementById(firstErrorField);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.focus();
      }
      return;
    }

    try {
      // Prepare registration payload
      const registrationPayload = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        business_name: formData.business_name,
        id_proof_type: formData.id_proof_type,
        id_proof_number: formData.id_proof_number,
        address: formData.address,
      };

      const response = await register(registrationPayload).unwrap();

      setShowSuccess(true);
      setNotice(
        "Registration successful! Your application is pending admin approval. You will be notified once approved.",
      );

      // Reset form
      setFormData(INITIAL_FORM_DATA);
    } catch (err) {
      // Handle API errors
      if (err?.data) {
        // Handle field-specific errors from API
        const apiErrors = {};
        Object.keys(err.data).forEach((key) => {
          if (Array.isArray(err.data[key])) {
            apiErrors[key] = err.data[key][0];
          }
        });

        if (Object.keys(apiErrors).length > 0) {
          setErrors(apiErrors);
          // Scroll to first error
          const firstErrorField = Object.keys(apiErrors)[0];
          const element = document.getElementById(firstErrorField);
          if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        } else {
          setApiError(
            err.data?.detail ||
              err.data?.message ||
              err.data?.error ||
              "Registration failed. Please try again.",
          );
        }
      } else {
        setApiError(
          "Registration failed. Please check your connection and try again.",
        );
      }
    }
  };

  const handleSuccessModalClose = useCallback(() => {
    setShowSuccess(false);
    navigate("/owner-login");
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-900 via-gray-800 to-black px-4 py-8">
      <div className="w-full max-w-2xl rounded-2xl border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur-md">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-white">Owner Registration</h2>
          <p className="mt-2 text-gray-300">
            Create your owner account to list and manage turfs
          </p>
        </div>

        {/* Error Display */}
        {apiError && (
          <div
            className="mb-4 rounded-lg bg-red-500/20 px-4 py-3 text-sm text-red-300 border border-red-500/30"
            role="alert"
          >
            {apiError}
          </div>
        )}

        {/* Success Notice */}
        {notice && !showSuccess && (
          <div
            className="mb-4 rounded-lg bg-green-500/20 px-4 py-3 text-sm text-green-300 border border-green-500/30"
            role="status"
          >
            {notice}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Personal Information */}
            <InputField
              id="first_name"
              name="first_name"
              label="First Name"
              placeholder="Enter your first name"
              value={formData.first_name}
              onChange={handleInputChange}
              error={errors.first_name}
            />

            <InputField
              id="last_name"
              name="last_name"
              label="Last Name"
              placeholder="Enter your last name"
              value={formData.last_name}
              onChange={handleInputChange}
              error={errors.last_name}
            />

            <InputField
              id="email"
              name="email"
              label="Email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleInputChange}
              error={errors.email}
            />

            <InputField
              id="phone"
              name="phone"
              label="Phone Number"
              type="tel"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleInputChange}
              error={errors.phone}
            />

            {/* Business Information */}
            <InputField
              id="business_name"
              name="business_name"
              label="Business Name"
              placeholder="Enter your business/turf name"
              value={formData.business_name}
              onChange={handleInputChange}
              error={errors.business_name}
              className="md:col-span-2"
            />

            {/* ID Proof Information */}
            <SelectField
              id="id_proof_type"
              name="id_proof_type"
              label="ID Proof Type"
              value={formData.id_proof_type}
              onChange={handleInputChange}
              options={ID_PROOF_OPTIONS}
              error={errors.id_proof_type}
            />

            <InputField
              id="id_proof_number"
              name="id_proof_number"
              label="ID Proof Number"
              placeholder="Enter your ID proof number"
              value={formData.id_proof_number}
              onChange={handleInputChange}
              error={errors.id_proof_number}
            />

            {/* Address - Using TextAreaField for better UX */}
            <TextAreaField
              id="address"
              name="address"
              label="Address"
              placeholder="Enter your full address (street, city, state, pincode)"
              value={formData.address}
              onChange={handleInputChange}
              error={errors.address}
              rows={3}
              className="md:col-span-2"
            />

            {/* Password Fields */}
            <InputField
              id="password"
              name="password"
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleInputChange}
              error={errors.password}
              showPasswordToggle
              showPassword={showPasswords.password}
              onTogglePassword={() => handleTogglePassword("password")}
            />

            <InputField
              id="confirm_password"
              name="confirm_password"
              label="Confirm Password"
              type="password"
              placeholder="Confirm your password"
              value={formData.confirm_password}
              onChange={handleInputChange}
              error={errors.confirm_password}
              showPasswordToggle
              showPassword={showPasswords.confirm}
              onTogglePassword={() => handleTogglePassword("confirm")}
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-3 font-medium text-white transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed mt-6 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
                Registering...
              </span>
            ) : (
              "Register as Owner"
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <p className="text-gray-300">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => {
                navigate("/");
                dispatch(openAuthModal());
              }}
              className="text-blue-400 hover:text-blue-300 font-medium focus:outline-none focus:underline"
            >
              Login here
            </button>
          </p>
        </div>
      </div>

      <SuccessModal
        show={showSuccess}
        message={notice}
        onClose={handleSuccessModalClose}
      />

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

        .animate-scaleIn {
          animation: scaleIn 0.25s ease-out forwards;
        }
        
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        
        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
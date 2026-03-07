// // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // import { useDispatch, useSelector } from "react-redux";
// // import { openAuthModal } from "../features/auth/authSlice";
// // import {
// //   computeReviewSummary,
// //   createTurfReview,
// //   deleteTurfReview,
// //   doesReviewBelongToUser,
// //   fetchTurfReviews,
// //   formatReviewDate,
// //   getCurrentUserId,
// //   updateTurfReview,
// // } from "../services/reviewApi";

// // const buildStarRating = (rating) => {
// //   const rounded = Math.round(Number(rating) || 0);
// //   return Array.from({ length: 5 }, (_, index) => (index < rounded ? "\u2605" : "\u2606")).join("");
// // };

// // const formatRatingLabel = (value) => {
// //   const safeValue = Number(value) || 0;
// //   return Number.isInteger(safeValue) ? String(safeValue) : safeValue.toFixed(1);
// // };

// // const DUPLICATE_REVIEW_MESSAGE = "Youare already added a review";

// // function TurfReviewModal({ turf, isOpen, onClose, onSummaryChange }) {
// //   const dispatch = useDispatch();
// //   const user = useSelector((state) => state.auth.user);

// //   const [reviews, setReviews] = useState([]);
// //   const [loading, setLoading] = useState(false);
// //   const [submitting, setSubmitting] = useState(false);
// //   const [updatingReviewId, setUpdatingReviewId] = useState(null);
// //   const [deletingReviewId, setDeletingReviewId] = useState(null);
// //   const [rating, setRating] = useState(5);
// //   const [comment, setComment] = useState("");
// //   const [isAddReviewOpen, setIsAddReviewOpen] = useState(false);
// //   const [editingReviewId, setEditingReviewId] = useState(null);
// //   const [editingRating, setEditingRating] = useState(5);
// //   const [editingComment, setEditingComment] = useState("");
// //   const [hasLocalReviewLock, setHasLocalReviewLock] = useState(false);
// //   const [error, setError] = useState("");

// //   const summary = useMemo(() => computeReviewSummary(reviews), [reviews]);

// //   const myReview = useMemo(() => {
// //     if (!user) return null;
// //     return reviews.find((review) => doesReviewBelongToUser(review, user)) || null;
// //   }, [reviews, user]);

// //   const getLocalLockKey = useCallback(() => {
// //     if (!user || !turf?.id) return "";
// //     const userId = getCurrentUserId(user);
// //     const email = String(user.email ?? "").trim().toLowerCase();
// //     const identity = userId ? `id:${userId}` : `email:${email}`;
// //     return `turf-review-lock:${identity}:turf:${turf.id}`;
// //   }, [user, turf?.id]);

// //   const readLocalLock = useCallback(() => {
// //     const key = getLocalLockKey();
// //     if (!key) return false;
// //     return localStorage.getItem(key) === "1";
// //   }, [getLocalLockKey]);

// //   const setLocalLock = useCallback(
// //     (locked) => {
// //       const key = getLocalLockKey();
// //       if (!key) return;
// //       if (locked) {
// //         localStorage.setItem(key, "1");
// //       } else {
// //         localStorage.removeItem(key);
// //       }
// //       setHasLocalReviewLock(locked);
// //     },
// //     [getLocalLockKey],
// //   );

// //   const loadReviews = useCallback(async () => {
// //     if (!turf?.id) return;

// //     setLoading(true);
// //     setError("");
// //     try {
// //       const list = await fetchTurfReviews(turf.id);
// //       setReviews(list);
// //       if (onSummaryChange) {
// //         onSummaryChange(turf.id, computeReviewSummary(list));
// //       }
// //     } catch (err) {
// //       setReviews([]);
// //       setError(err?.message || "Failed to load reviews.");
// //     } finally {
// //       setLoading(false);
// //     }
// //   }, [turf?.id, onSummaryChange]);

// //   // useEffect(() => {
// //   //   if (!isOpen || !turf?.id) return;
// //   //   setComment("");
// //   //   setRating(5);
// //   //   setIsAddReviewOpen(true);
// //   //   setEditingReviewId(null);
// //   //   setEditingComment("");
// //   //   setEditingRating(5);
// //   //   setHasLocalReviewLock(readLocalLock());
// //   //   setError("");
// //   //   loadReviews();
// //   //   // }, [isOpen, turf?.id, loadReviews, readLocalLock]);
// //   // }, [isOpen, turf?.id]);


// // useEffect(() => {
// //   if (!isOpen || !turf?.id) return;

// //   let isCancelled = false;

// //   const initialize = async () => {
// //     setComment("");
// //     setRating(5);
// //     setIsAddReviewOpen(true);
// //     setEditingReviewId(null);
// //     setEditingComment("");
// //     setEditingRating(5);
// //     setHasLocalReviewLock(readLocalLock());
// //     setError("");

// //     setLoading(true);

// //     try {
// //       const list = await fetchTurfReviews(turf.id);

// //       if (!isCancelled) {
// //         setReviews(list);
// //         onSummaryChange?.(turf.id, computeReviewSummary(list));
// //       }
// //     } catch (err) {
// //       if (!isCancelled) {
// //         setReviews([]);
// //         setError(err?.message || "Failed to load reviews.");
// //       }
// //     } finally {
// //       if (!isCancelled) {
// //         setLoading(false);
// //       }
// //     }
// //   };

// //   initialize();

// //   return () => {
// //     isCancelled = true;
// //   };
// // }, [isOpen, turf?.id]);

// //   useEffect(() => {
// //     if (myReview) {
// //       setLocalLock(true);
// //     }
// //   }, [myReview, setLocalLock]);



// //   useEffect(() => {
// //     if (!isOpen) return undefined;
// //     const originalOverflow = document.body.style.overflow;
// //     document.body.style.overflow = "hidden";
// //     return () => {
// //       document.body.style.overflow = originalOverflow;
// //     };
// //   }, [isOpen]);

// //   useEffect(() => {
// //     if (!isOpen) return undefined;
// //     const handleKeyDown = (event) => {
// //       if (event.key === "Escape") {
// //         onClose?.();
// //       }
// //     };
// //     window.addEventListener("keydown", handleKeyDown);
// //     return () => window.removeEventListener("keydown", handleKeyDown);
// //   }, [isOpen, onClose]);

// //   // const handleSubmit = async (event) => {
// //   //   event.preventDefault();

// //   //   if (!user) {
// //   //     handleLoginSignup();
// //   //     return;
// //   //   }
// //   //   if (myReview || hasLocalReviewLock) {
// //   //     setError(DUPLICATE_REVIEW_MESSAGE);
// //   //     return;
// //   //   }

// //   //   setSubmitting(true);
// //   //   setError("");
// //   //   try {
// //   //     // Final guard against duplicate submits for the same turf/user.
// //   //     const latestReviews = await fetchTurfReviews(turf.id);
// //   //     const existingReview = latestReviews.find((review) =>
// //   //       doesReviewBelongToUser(review, user),
// //   //     );
// //   //     if (existingReview) {
// //   //       setReviews(latestReviews);
// //   //       if (onSummaryChange) {
// //   //         onSummaryChange(turf.id, computeReviewSummary(latestReviews));
// //   //       }
// //   //       setLocalLock(true);
// //   //       setError(DUPLICATE_REVIEW_MESSAGE);
// //   //       return;
// //   //     }

// //   //     await createTurfReview({
// //   //       turf: turf.id,
// //   //       rating,
// //   //       comment,
// //   //       userName: getProfileReviewerName(),
// //   //     });
// //   //     setComment("");
// //   //     setRating(5);
// //   //     setIsAddReviewOpen(false);
// //   //     setLocalLock(true);
// //   //     await loadReviews();
// //   //   } catch (err) {
// //   //     setError(err?.message || "Failed to add review.");
// //   //   } finally {
// //   //     setSubmitting(false);
// //   //   }
// //   // };


// // const handleSubmit = async (event) => {
// //   event.preventDefault();

// //   // 1. Auth Guard: Ensure user is logged in
// //   if (!user) {
// //     handleLoginSignup();
// //     return;
// //   }

// //   // 2. Duplicate Guard: Check local and state locks
// //   if (myReview || hasLocalReviewLock) {
// //     setError(DUPLICATE_REVIEW_MESSAGE);
// //     return;
// //   }

// //   setSubmitting(true);
// //   setError("");

// //   try {
// //     await createTurfReview({
// //       turfId: turf.id,
// //       rating: Number(rating),
// //       comment: comment.trim(),
// //     });

// //     // 4. Success Logic: Reset UI and Refresh List
// //     setComment("");
// //     setRating(5);
// //     setIsAddReviewOpen(false); // Hide the form
// //     setLocalLock(true); // Prevent further reviews

// //     // Crucial: Reload the list so the new review appears instantly
// //     await loadReviews();
// //   } catch (err) {
// //     setError(err?.message || "Failed to add review.");
// //   } finally {
// //     setSubmitting(false);
// //   }
// // };

// //   const handleDelete = async (review) => {
// //     const isOwnReview = doesReviewBelongToUser(review, user);
// //     if (!isOwnReview || !review.reviewId) return;

// //     setDeletingReviewId(review.reviewId);
// //     setError("");
// //     try {
// //       await deleteTurfReview({ turfId: turf.id, reviewId: review.reviewId });
// //       setLocalLock(false);
// //       await loadReviews();
// //     } catch (err) {
// //       setError(err?.message || "Failed to delete review.");
// //     } finally {
// //       setDeletingReviewId(null);
// //     }
// //   };

// //   const handleEditStart = (review) => {
// //     const isOwnReview = doesReviewBelongToUser(review, user);
// //     if (!isOwnReview || !review.reviewId) return;

// //     setEditingReviewId(review.reviewId);
// //     setEditingRating(Number(review.rating) || 5);
// //     setEditingComment(review.comment || "");
// //     setError("");
// //   };

// //   const handleEditCancel = () => {
// //     setEditingReviewId(null);
// //     setEditingRating(5);
// //     setEditingComment("");
// //     setError("");
// //   };

// //   const handleEditSave = async (review) => {
// //     const isOwnReview = doesReviewBelongToUser(review, user);
// //     if (!isOwnReview || !review.reviewId) return;

// //     setUpdatingReviewId(review.reviewId);
// //     setError("");
// //     try {
// //       await updateTurfReview({
// //         turfId: turf.id,
// //         reviewId: review.reviewId,
// //         rating: editingRating,
// //         comment: editingComment,
// //       });
// //       handleEditCancel();
// //       await loadReviews();
// //     } catch (err) {
// //       setError(err?.message || "Failed to update review.");
// //     } finally {
// //       setUpdatingReviewId(null);
// //     }
// //   };

// //   const handleLoginSignup = () => {
// //     if (onClose) onClose();
// //     dispatch(openAuthModal());
// //   };

// //   const getDisplayUserName = (review, isOwnReview) => {
// //     const getLoggedInUserName = () => {
// //       if (!user) return "";
// //       const first = String(user.first_name ?? "").trim();
// //       const last = String(user.last_name ?? "").trim();
// //       const fullName = [first, last].filter(Boolean).join(" ").trim();
// //       if (fullName) return fullName;

// //       const username = String(user.username ?? "").trim();
// //       if (username) return username;

// //       const ownEmailPrefix = String(user.email ?? "").split("@")[0];
// //       if (ownEmailPrefix) return ownEmailPrefix;
// //       return "";
// //     };

// //     const rawName = String(review?.userName ?? "").trim();
// //     if (rawName && rawName.toLowerCase() !== "user") {
// //       return rawName;
// //     }

// //     const handle = String(review?.userHandle ?? "").trim();
// //     if (handle) return handle;

// //     const email = String(review?.userEmail ?? "").trim();
// //     if (email) {
// //       const emailPrefix = email.split("@")[0];
// //       if (emailPrefix) return emailPrefix;
// //     }

// //     if (isOwnReview) {
// //       const loggedInUserName = getLoggedInUserName();
// //       if (loggedInUserName) return loggedInUserName;
// //     }

// //     if (
// //       isOwnReview &&
// //       (!rawName || rawName.toLowerCase() === "user") &&
// //       !handle &&
// //       !email
// //     ) {
// //       const loggedInUserName = getLoggedInUserName();
// //       if (!loggedInUserName) return "You";
// //       return loggedInUserName;
// //     }

// //     return "User";
// //   };

// //   if (!isOpen || !turf) return null;

// //   const fallbackAverage = Number(turf.average_rating) || 0;
// //   const fallbackCount = Number(turf.review_count) || 0;
// //   const average = summary.count > 0 ? summary.average : fallbackAverage;
// //   const count = summary.count > 0 ? summary.count : fallbackCount;
// //   const isDuplicateReviewError = error === DUPLICATE_REVIEW_MESSAGE;

// //   return (
// //     <div
// //       className="fixed inset-0 z-100 flex items-end justify-center overflow-y-auto bg-black/70 p-2 sm:items-center sm:p-4"
// //       onClick={onClose}
// //     >
// //       <div
// //         className="flex max-h-[95dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:max-h-[calc(100vh-2rem)] sm:rounded-2xl"
// //         onClick={(event) => event.stopPropagation()}
// //       >
// //         <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
// //           <div>
// //             <h2 className="wrap-break-word text-lg font-semibold text-gray-900 sm:text-xl">
// //               Reviews - {turf.name || "Turf"}
// //             </h2>
// //             <p className="mt-1 text-sm text-gray-600">
// //               <span className="text-yellow-500">{buildStarRating(average)}</span>{" "}
// //               {formatRatingLabel(average)}/5 ({count} reviews)
// //             </p>
// //           </div>
// //           <button
// //             type="button"
// //             onClick={onClose}
// //             className="self-start rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
// //           >
// //             Close
// //           </button>
// //         </div>

// //         <div className="grid gap-5 overflow-y-auto p-4 sm:p-5 md:grid-cols-2">
// //           <section>
// //             <h3 className="text-base font-semibold text-gray-900">Add your review</h3>
// //             {!user ? (
// //               <div className="mt-3 rounded-xl border border-yellow-300 bg-yellow-50 p-3">
// //                 <p className="text-sm text-yellow-800">
// //                   Login required to submit a rating and comment.
// //                 </p>
// //                 <button
// //                   type="button"
// //                   onClick={handleLoginSignup}
// //                   className="mt-3 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
// //                 >
// //                   Login / Signup
// //                 </button>
// //               </div>
// //             ) : (
// //               <div className="mt-3 space-y-3">
// //                 <button
// //                   type="button"
// //                   onClick={() => {
// //                     if (myReview || hasLocalReviewLock) {
// //                       setError(DUPLICATE_REVIEW_MESSAGE);
// //                       return;
// //                     }
// //                     setError("");
// //                     setIsAddReviewOpen((value) => !value);
// //                   }}
// //                   className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 hover:cursor-pointer"
// //                 >
// //                   {isAddReviewOpen ? "Hide Add Review" : "Add Review"}
// //                 </button>
// //                 {isDuplicateReviewError && (
// //                   <p className="text-sm font-medium text-amber-700">
// //                     {DUPLICATE_REVIEW_MESSAGE}
// //                   </p>
// //                 )}

// //                 {isAddReviewOpen && !myReview && !hasLocalReviewLock && (
// //                   <form onSubmit={handleSubmit} className="space-y-3">
// //                     <div>
// //                       <label
// //                         htmlFor="review-rating"
// //                         className="mb-1 block text-sm font-medium text-gray-700"
// //                       >
// //                         Rating (out of 5)
// //                       </label>
// //                       <select
// //                         id="review-rating"
// //                         value={rating}
// //                         onChange={(event) => setRating(Number(event.target.value))}
// //                         className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
// //                       >
// //                         <option value={5}>5 - Excellent</option>
// //                         <option value={4}>4 - Good</option>
// //                         <option value={3}>3 - Average</option>
// //                         <option value={2}>2 - Poor</option>
// //                         <option value={1}>1 - Very Poor</option>
// //                       </select>
// //                     </div>
// //                     <div>
// //                       <label
// //                         htmlFor="review-comment"
// //                         className="mb-1 block text-sm font-medium text-gray-700"
// //                       >
// //                         Comment
// //                       </label>
// //                       <textarea
// //                         id="review-comment"
// //                         value={comment}
// //                         onChange={(event) => setComment(event.target.value)}
// //                         rows={4}
// //                         placeholder="Write your review..."
// //                         className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
// //                       />
// //                     </div>
// //                     <button
// //                       type="submit"
// //                       disabled={submitting}
// //                       className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
// //                     >
// //                       {submitting ? "Submitting..." : "Submit Review"}
// //                     </button>
// //                   </form>
// //                 )}
// //               </div>
// //             )}
// //           </section>

// //           <section>
// //             <h3 className="text-base font-semibold text-gray-900">
// //               All reviews for this turf
// //             </h3>
// //             <div className="mt-3 space-y-3 overflow-visible pr-0 md:max-h-[52vh] md:overflow-y-auto md:pr-1">
// //               {loading ? (
// //                 <p className="text-sm text-gray-500">Loading reviews...</p>
// //               ) : reviews.length === 0 ? (
// //                 <p className="text-sm text-gray-500">No reviews yet.</p>
// //               ) : (
// //                 reviews.map((review) => {
// //                   const isOwnReview = doesReviewBelongToUser(review, user);
// //                   const displayUserName = getDisplayUserName(review, isOwnReview);
// //                   return (
// //                     <article
// //                       key={review.id}
// //                       className="rounded-xl border border-gray-200 p-3"
// //                     >
// //                       <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
// //                         <div>
// //                           <p className="text-sm font-semibold text-gray-900">
// //                             {displayUserName}
// //                           </p>
// //                           <p className="text-sm text-yellow-600">
// //                             {buildStarRating(review.rating)} {formatRatingLabel(review.rating)}/5
// //                           </p>
// //                         </div>
// //                         <div className="text-left sm:text-right">
// //                           {review.createdAt && (
// //                             <p className="text-xs text-gray-500">
// //                               {formatReviewDate(review.createdAt)}
// //                             </p>
// //                           )}
// //                           {isOwnReview && review.reviewId && (
// //                             <div className="mt-2 flex flex-wrap items-center gap-2 sm:justify-end">
// //                               <button
// //                                 type="button"
// //                                 onClick={() => handleEditStart(review)}
// //                                 disabled={
// //                                   deletingReviewId === review.reviewId ||
// //                                   updatingReviewId === review.reviewId
// //                                 }
// //                                 className="text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-60"
// //                               >
// //                                 Edit
// //                               </button>
// //                               <button
// //                                 type="button"
// //                                 onClick={() => handleDelete(review)}
// //                                 disabled={
// //                                   deletingReviewId === review.reviewId ||
// //                                   updatingReviewId === review.reviewId
// //                                 }
// //                                 className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-60"
// //                               >
// //                                 {deletingReviewId === review.reviewId
// //                                   ? "Deleting..."
// //                                   : "Delete"}
// //                               </button>
// //                             </div>
// //                           )}
// //                         </div>
// //                       </div>
// //                       <p className="mt-2 text-sm text-gray-700">
// //                         {review.comment || "No comment provided."}
// //                       </p>
// //                       {isOwnReview &&
// //                         review.reviewId &&
// //                         editingReviewId === review.reviewId && (
// //                           <div className="mt-3 space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
// //                             <div>
// //                               <label className="mb-1 block text-xs font-medium text-gray-700">
// //                                 Rating
// //                               </label>
// //                               <select
// //                                 value={editingRating}
// //                                 onChange={(event) => setEditingRating(Number(event.target.value))}
// //                                 className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
// //                               >
// //                                 <option value={5}>5 - Excellent</option>
// //                                 <option value={4}>4 - Good</option>
// //                                 <option value={3}>3 - Average</option>
// //                                 <option value={2}>2 - Poor</option>
// //                                 <option value={1}>1 - Very Poor</option>
// //                               </select>
// //                             </div>
// //                             <div>
// //                               <label className="mb-1 block text-xs font-medium text-gray-700">
// //                                 Comment
// //                               </label>
// //                               <textarea
// //                                 value={editingComment}
// //                                 onChange={(event) => setEditingComment(event.target.value)}
// //                                 rows={3}
// //                                 className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
// //                               />
// //                             </div>
// //                             <div className="flex flex-wrap gap-2">
// //                               <button
// //                                 type="button"
// //                                 onClick={() => handleEditSave(review)}
// //                                 disabled={updatingReviewId === review.reviewId}
// //                                 className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
// //                               >
// //                                 {updatingReviewId === review.reviewId ? "Saving..." : "Save"}
// //                               </button>
// //                               <button
// //                                 type="button"
// //                                 onClick={handleEditCancel}
// //                                 disabled={updatingReviewId === review.reviewId}
// //                                 className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-60"
// //                               >
// //                                 Cancel
// //                               </button>
// //                             </div>
// //                           </div>
// //                         )}
// //                     </article>
// //                   );
// //                 })
// //               )}
// //             </div>
// //           </section>
// //         </div>

// //         {error && !isDuplicateReviewError && (
// //           <p className="border-t border-gray-200 px-4 py-3 text-sm font-medium text-red-600 sm:px-5">
// //             {error}
// //           </p>
// //         )}
// //       </div>
// //     </div>
// //   );
// // }

// // export default TurfReviewModal;



































































// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { openAuthModal } from "../features/auth/authSlice";
// import {
//   computeReviewSummary,
//   createTurfReview,
//   deleteTurfReview,
//   doesReviewBelongToUser,
//   fetchTurfReviews,
//   formatReviewDate,
//   getCurrentUserId,
//   updateTurfReview,
// } from "../services/reviewApi";

// const buildStarRating = (rating) => {
//   const rounded = Math.round(Number(rating) || 0);
//   return Array.from({ length: 5 }, (_, index) =>
//     index < rounded ? "\u2605" : "\u2606",
//   ).join("");
// };

// const formatRatingLabel = (value) => {
//   const safeValue = Number(value) || 0;
//   return Number.isInteger(safeValue) ? String(safeValue) : safeValue.toFixed(1);
// };

// const DUPLICATE_REVIEW_MESSAGE = "Youare already added a review";

// function TurfReviewModal({ turf, isOpen, onClose, onSummaryChange }) {
//   const dispatch = useDispatch();
//   const user = useSelector((state) => state.auth.user);

//   const [reviews, setReviews] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [submitting, setSubmitting] = useState(false);
//   const [updatingReviewId, setUpdatingReviewId] = useState(null);
//   const [deletingReviewId, setDeletingReviewId] = useState(null);
//   const [rating, setRating] = useState(5);
//   const [comment, setComment] = useState("");
//   const [isAddReviewOpen, setIsAddReviewOpen] = useState(false);
//   const [editingReviewId, setEditingReviewId] = useState(null);
//   const [editingRating, setEditingRating] = useState(5);
//   const [editingComment, setEditingComment] = useState("");
//   const [hasLocalReviewLock, setHasLocalReviewLock] = useState(false);
//   const [error, setError] = useState("");

//   const summary = useMemo(() => computeReviewSummary(reviews), [reviews]);

//   const myReview = useMemo(() => {
//     if (!user) return null;
//     return (
//       reviews.find((review) => doesReviewBelongToUser(review, user)) || null
//     );
//   }, [reviews, user]);

//   const getLocalLockKey = useCallback(() => {
//     if (!user || !turf?.id) return "";
//     const userId = getCurrentUserId(user);
//     const email = String(user.email ?? "")
//       .trim()
//       .toLowerCase();
//     const identity = userId ? `id:${userId}` : `email:${email}`;
//     return `turf-review-lock:${identity}:turf:${turf.id}`;
//   }, [user, turf?.id]);

//   const readLocalLock = useCallback(() => {
//     const key = getLocalLockKey();
//     if (!key) return false;
//     return localStorage.getItem(key) === "1";
//   }, [getLocalLockKey]);

//   const setLocalLock = useCallback(
//     (locked) => {
//       const key = getLocalLockKey();
//       if (!key) return;
//       if (locked) {
//         localStorage.setItem(key, "1");
//       } else {
//         localStorage.removeItem(key);
//       }
//       setHasLocalReviewLock(locked);
//     },
//     [getLocalLockKey],
//   );

//   const loadReviews = useCallback(async () => {
//     if (!turf?.id) return;

//     setLoading(true);
//     setError("");
//     try {
//       const list = await fetchTurfReviews(turf.id);
//       setReviews(list);
//       if (onSummaryChange) {
//         onSummaryChange(turf.id, computeReviewSummary(list));
//       }
//     } catch (err) {
//       setReviews([]);
//       setError(err?.message || "Failed to load reviews.");
//     } finally {
//       setLoading(false);
//     }
//   }, [turf?.id, onSummaryChange]);

//   // useEffect(() => {
//   //   if (!isOpen || !turf?.id) return;
//   //   setComment("");
//   //   setRating(5);
//   //   setIsAddReviewOpen(true);
//   //   setEditingReviewId(null);
//   //   setEditingComment("");
//   //   setEditingRating(5);
//   //   setHasLocalReviewLock(readLocalLock());
//   //   setError("");
//   //   loadReviews();
//   //   // }, [isOpen, turf?.id, loadReviews, readLocalLock]);
//   // }, [isOpen, turf?.id]);

//   useEffect(() => {
//     if (!isOpen || !turf?.id) return;

//     let isCancelled = false;

//     const initialize = async () => {
//       setComment("");
//       setRating(5);
//       setIsAddReviewOpen(true);
//       setEditingReviewId(null);
//       setEditingComment("");
//       setEditingRating(5);
//       setHasLocalReviewLock(readLocalLock());
//       setError("");

//       setLoading(true);

//       try {
//         const list = await fetchTurfReviews(turf.id);

//         if (!isCancelled) {
//           setReviews(list);
//           onSummaryChange?.(turf.id, computeReviewSummary(list));
//         }
//       } catch (err) {
//         if (!isCancelled) {
//           setReviews([]);
//           setError(err?.message || "Failed to load reviews.");
//         }
//       } finally {
//         if (!isCancelled) {
//           setLoading(false);
//         }
//       }
//     };

//     initialize();

//     return () => {
//       isCancelled = true;
//     };
//   }, [isOpen, turf?.id]);

//   useEffect(() => {
//     if (myReview) {
//       setLocalLock(true);
//     }
//   }, [myReview, setLocalLock]);

//   useEffect(() => {
//     if (!isOpen) return undefined;
//     const originalOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     return () => {
//       document.body.style.overflow = originalOverflow;
//     };
//   }, [isOpen]);

//   useEffect(() => {
//     if (!isOpen) return undefined;
//     const handleKeyDown = (event) => {
//       if (event.key === "Escape") {
//         onClose?.();
//       }
//     };
//     window.addEventListener("keydown", handleKeyDown);
//     return () => window.removeEventListener("keydown", handleKeyDown);
//   }, [isOpen, onClose]);

//   // const handleSubmit = async (event) => {
//   //   event.preventDefault();

//   //   if (!user) {
//   //     handleLoginSignup();
//   //     return;
//   //   }
//   //   if (myReview || hasLocalReviewLock) {
//   //     setError(DUPLICATE_REVIEW_MESSAGE);
//   //     return;
//   //   }

//   //   setSubmitting(true);
//   //   setError("");
//   //   try {
//   //     // Final guard against duplicate submits for the same turf/user.
//   //     const latestReviews = await fetchTurfReviews(turf.id);
//   //     const existingReview = latestReviews.find((review) =>
//   //       doesReviewBelongToUser(review, user),
//   //     );
//   //     if (existingReview) {
//   //       setReviews(latestReviews);
//   //       if (onSummaryChange) {
//   //         onSummaryChange(turf.id, computeReviewSummary(latestReviews));
//   //       }
//   //       setLocalLock(true);
//   //       setError(DUPLICATE_REVIEW_MESSAGE);
//   //       return;
//   //     }

//   //     await createTurfReview({
//   //       turf: turf.id,
//   //       rating,
//   //       comment,
//   //       userName: getProfileReviewerName(),
//   //     });
//   //     setComment("");
//   //     setRating(5);
//   //     setIsAddReviewOpen(false);
//   //     setLocalLock(true);
//   //     await loadReviews();
//   //   } catch (err) {
//   //     setError(err?.message || "Failed to add review.");
//   //   } finally {
//   //     setSubmitting(false);
//   //   }
//   // };

//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     // 1. Auth Guard: Ensure user is logged in
//     if (!user) {
//       handleLoginSignup();
//       return;
//     }

//     // 2. Duplicate Guard: Check local and state locks
//     if (myReview || hasLocalReviewLock) {
//       setError(DUPLICATE_REVIEW_MESSAGE);
//       return;
//     }

//     setSubmitting(true);
//     setError("");

//     try {
//       await createTurfReview({
//         turfId: turf.id,
//         rating: Number(rating),
//         comment: comment.trim(),
//       });

//       // 4. Success Logic: Reset UI and Refresh List
//       setComment("");
//       setRating(5);
//       setIsAddReviewOpen(false); // Hide the form
//       setLocalLock(true); // Prevent further reviews

//       // Crucial: Reload the list so the new review appears instantly
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to add review.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleDelete = async (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     setDeletingReviewId(review.reviewId);
//     setError("");
//     try {
//       await deleteTurfReview({ turfId: turf.id, reviewId: review.reviewId });
//       setLocalLock(false);
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to delete review.");
//     } finally {
//       setDeletingReviewId(null);
//     }
//   };

//   const handleEditStart = (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     setEditingReviewId(review.reviewId);
//     setEditingRating(Number(review.rating) || 5);
//     setEditingComment(review.comment || "");
//     setError("");
//   };

//   const handleEditCancel = () => {
//     setEditingReviewId(null);
//     setEditingRating(5);
//     setEditingComment("");
//     setError("");
//   };

//   const handleEditSave = async (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     setUpdatingReviewId(review.reviewId);
//     setError("");
//     try {
//       await updateTurfReview({
//         turfId: turf.id,
//         reviewId: review.reviewId,
//         rating: editingRating,
//         comment: editingComment,
//       });
//       handleEditCancel();
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to update review.");
//     } finally {
//       setUpdatingReviewId(null);
//     }
//   };

//   const handleLoginSignup = () => {
//     if (onClose) onClose();
//     dispatch(openAuthModal());
//   };

//   const getDisplayUserName = (review, isOwnReview) => {
//     const getLoggedInUserName = () => {
//       if (!user) return "";
//       const first = String(user.first_name ?? "").trim();
//       const last = String(user.last_name ?? "").trim();
//       const fullName = [first, last].filter(Boolean).join(" ").trim();
//       if (fullName) return fullName;

//       const username = String(user.username ?? "").trim();
//       if (username) return username;

//       const ownEmailPrefix = String(user.email ?? "").split("@")[0];
//       if (ownEmailPrefix) return ownEmailPrefix;
//       return "";
//     };

//     const rawName = String(review?.userName ?? "").trim();
//     if (rawName && rawName.toLowerCase() !== "user") {
//       return rawName;
//     }

//     const handle = String(review?.userHandle ?? "").trim();
//     if (handle) return handle;

//     const email = String(review?.userEmail ?? "").trim();
//     if (email) {
//       const emailPrefix = email.split("@")[0];
//       if (emailPrefix) return emailPrefix;
//     }

//     if (isOwnReview) {
//       const loggedInUserName = getLoggedInUserName();
//       if (loggedInUserName) return loggedInUserName;
//     }

//     if (
//       isOwnReview &&
//       (!rawName || rawName.toLowerCase() === "user") &&
//       !handle &&
//       !email
//     ) {
//       const loggedInUserName = getLoggedInUserName();
//       if (!loggedInUserName) return "You";
//       return loggedInUserName;
//     }

//     return "User";
//   };

//   if (!isOpen || !turf) return null;

//   const fallbackAverage = Number(turf.average_rating) || 0;
//   const fallbackCount = Number(turf.review_count) || 0;
//   const average = summary.count > 0 ? summary.average : fallbackAverage;
//   const count = summary.count > 0 ? summary.count : fallbackCount;
//   const isDuplicateReviewError = error === DUPLICATE_REVIEW_MESSAGE;

//   return (
//     <div
//       className="fixed inset-0 z-100 flex items-end justify-center overflow-y-auto bg-black/70 p-2 sm:items-center sm:p-4"
//       onClick={onClose}
//     >
//       <div
//         className="flex max-h-[95dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:max-h-[calc(100vh-2rem)] sm:rounded-2xl"
//         onClick={(event) => event.stopPropagation()}
//       >
//         <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
//           <div>
//             <h2 className="wrap-break-word text-lg font-semibold text-gray-900 sm:text-xl">
//               Reviews - {turf.name || "Turf"}
//             </h2>
//             <p className="mt-1 text-sm text-gray-600">
//               <span className="text-yellow-500">
//                 {buildStarRating(average)}
//               </span>{" "}
//               {formatRatingLabel(average)}/5 ({count} reviews)
//             </p>
//           </div>
//           <button
//             type="button"
//             onClick={onClose}
//             className="self-start rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
//           >
//             Close
//           </button>
//         </div>

//         <div className="grid gap-5 overflow-y-auto p-4 sm:p-5 md:grid-cols-2">
//           <section>
//             <h3 className="text-base font-semibold text-gray-900">
//               Add your review
//             </h3>
//             {!user ? (
//               <div className="mt-3 rounded-xl border border-yellow-300 bg-yellow-50 p-3">
//                 <p className="text-sm text-yellow-800">
//                   Login required to submit a rating and comment.
//                 </p>
//                 <button
//                   type="button"
//                   onClick={handleLoginSignup}
//                   className="mt-3 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
//                 >
//                   Login / Signup
//                 </button>
//               </div>
//             ) : (
//               <div className="mt-3 space-y-3">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     if (myReview || hasLocalReviewLock) {
//                       setError(DUPLICATE_REVIEW_MESSAGE);
//                       return;
//                     }
//                     setError("");
//                     setIsAddReviewOpen((value) => !value);
//                   }}
//                   className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 hover:cursor-pointer"
//                 >
//                   {isAddReviewOpen ? "Hide Add Review" : "Add Review"}
//                 </button>
//                 {isDuplicateReviewError && (
//                   <p className="text-sm font-medium text-amber-700">
//                     {DUPLICATE_REVIEW_MESSAGE}
//                   </p>
//                 )}

//                 {isAddReviewOpen && !myReview && !hasLocalReviewLock && (
//                   <form onSubmit={handleSubmit} className="space-y-3">
//                     <div>
//                       <label
//                         htmlFor="review-rating"
//                         className="mb-1 block text-sm font-medium text-gray-700"
//                       >
//                         Rating (out of 5)
//                       </label>
//                       <select
//                         id="review-rating"
//                         value={rating}
//                         onChange={(event) =>
//                           setRating(Number(event.target.value))
//                         }
//                         className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                       >
//                         <option value={5}>5 - Excellent</option>
//                         <option value={4}>4 - Good</option>
//                         <option value={3}>3 - Average</option>
//                         <option value={2}>2 - Poor</option>
//                         <option value={1}>1 - Very Poor</option>
//                       </select>
//                     </div>
//                     <div>
//                       <label
//                         htmlFor="review-comment"
//                         className="mb-1 block text-sm font-medium text-gray-700"
//                       >
//                         Comment
//                       </label>
//                       <textarea
//                         id="review-comment"
//                         value={comment}
//                         onChange={(event) => setComment(event.target.value)}
//                         rows={4}
//                         placeholder="Write your review..."
//                         className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                       />
//                     </div>
//                     <button
//                       type="submit"
//                       disabled={submitting}
//                       className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                       {submitting ? "Submitting..." : "Submit Review"}
//                     </button>
//                   </form>
//                 )}
//               </div>
//             )}
//           </section>

//           <section>
//             <h3 className="text-base font-semibold text-gray-900">
//               All reviews for this turf
//             </h3>
//             <div className="mt-3 space-y-3 overflow-visible pr-0 md:max-h-[52vh] md:overflow-y-auto md:pr-1">
//               {loading ? (
//                 <p className="text-sm text-gray-500">Loading reviews...</p>
//               ) : reviews.length === 0 ? (
//                 <p className="text-sm text-gray-500">No reviews yet.</p>
//               ) : (
//                 reviews.map((review) => {
//                   const isOwnReview = doesReviewBelongToUser(review, user);
//                   const displayUserName = getDisplayUserName(
//                     review,
//                     isOwnReview,
//                   );
//                   return (
//                     <article
//                       key={review.id}
//                       className="rounded-xl border border-gray-200 p-3"
//                     >
//                       <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
//                         <div>
//                           <p className="text-sm font-semibold text-gray-900">
//                             {displayUserName}
//                           </p>
//                           <p className="text-sm text-yellow-600">
//                             {buildStarRating(review.rating)}{" "}
//                             {formatRatingLabel(review.rating)}/5
//                           </p>
//                         </div>
//                         <div className="text-left sm:text-right">
//                           {review.createdAt && (
//                             <p className="text-xs text-gray-500">
//                               {formatReviewDate(review.createdAt)}
//                             </p>
                            
//                           )}
//                           {/* {isOwnReview && review.reviewId && (
//                             <div className="mt-2 flex flex-wrap items-center gap-2 sm:justify-end">
//                               <button
//                                 type="button"
//                                 onClick={() => handleEditStart(review)}
//                                 disabled={
//                                   deletingReviewId === review.reviewId ||
//                                   updatingReviewId === review.reviewId
//                                 }
//                                 className="text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-60"
//                               >
//                                 Edit
//                               </button>
//                               <button
//                                 type="button"
//                                 onClick={() => handleDelete(review)}
//                                 disabled={
//                                   deletingReviewId === review.reviewId ||
//                                   updatingReviewId === review.reviewId
//                                 }
//                                 className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-60"
//                               >
//                                 {deletingReviewId === review.reviewId
//                                   ? "Deleting..."
//                                   : "Delete"}
//                               </button>
//                             </div>
//                           )} */}
//                         </div>
//                       </div>
//                       <p className="mt-2 text-sm text-gray-700">
//                         {review.comment || "No comment provided."}
//                       </p>
//                       {isOwnReview &&
//                         review.reviewId &&
//                         editingReviewId === review.reviewId && (
//                           <div className="mt-3 space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
//                             <div>
//                               <label className="mb-1 block text-xs font-medium text-gray-700">
//                                 Rating
//                               </label>
//                               <select
//                                 value={editingRating}
//                                 onChange={(event) =>
//                                   setEditingRating(Number(event.target.value))
//                                 }
//                                 className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                               >
//                                 <option value={5}>5 - Excellent</option>
//                                 <option value={4}>4 - Good</option>
//                                 <option value={3}>3 - Average</option>
//                                 <option value={2}>2 - Poor</option>
//                                 <option value={1}>1 - Very Poor</option>
//                               </select>
//                             </div>
//                             <div>
//                               <label className="mb-1 block text-xs font-medium text-gray-700">
//                                 Comment
//                               </label>
//                               <textarea
//                                 value={editingComment}
//                                 onChange={(event) =>
//                                   setEditingComment(event.target.value)
//                                 }
//                                 rows={3}
//                                 className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                               />
//                             </div>
//                             <div className="flex flex-wrap gap-2">
//                               <button
//                                 type="button"
//                                 onClick={() => handleEditSave(review)}
//                                 disabled={updatingReviewId === review.reviewId}
//                                 className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
//                               >
//                                 {updatingReviewId === review.reviewId
//                                   ? "Saving..."
//                                   : "Save"}
//                               </button>
//                               <button
//                                 type="button"
//                                 onClick={handleEditCancel}
//                                 disabled={updatingReviewId === review.reviewId}
//                                 className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-60"
//                               >
//                                 Cancel
//                               </button>
//                             </div>
//                           </div>
//                         )}
//                     </article>
//                   );
//                 })
//               )}
//             </div>
//           </section>
//         </div>

//         {error && !isDuplicateReviewError && (
//           <p className="border-t border-gray-200 px-4 py-3 text-sm font-medium text-red-600 sm:px-5">
//             {error}
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }

// export default TurfReviewModal;

























// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { openAuthModal } from "../features/auth/authSlice";
// import {
//   computeReviewSummary,
//   createTurfReview,
//   deleteTurfReview,
//   doesReviewBelongToUser,
//   fetchTurfReviews,
//   formatReviewDate,
//   getCurrentUserId,
//   updateTurfReview,
// } from "../services/reviewApi";

// const buildStarRating = (rating) => {
//   const rounded = Math.round(Number(rating) || 0);
//   return Array.from({ length: 5 }, (_, index) =>
//     index < rounded ? "\u2605" : "\u2606",
//   ).join("");
// };

// const formatRatingLabel = (value) => {
//   const safeValue = Number(value) || 0;
//   return Number.isInteger(safeValue) ? String(safeValue) : safeValue.toFixed(1);
// };

// const DUPLICATE_REVIEW_MESSAGE = "Youare already added a review";

// function TurfReviewModal({ turf, isOpen, onClose, onSummaryChange }) {
//   const dispatch = useDispatch();
//   const user = useSelector((state) => state.auth.user);

//   const [reviews, setReviews] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [submitting, setSubmitting] = useState(false);
//   const [updatingReviewId, setUpdatingReviewId] = useState(null);
//   const [deletingReviewId, setDeletingReviewId] = useState(null);
//   const [rating, setRating] = useState(5);
//   const [comment, setComment] = useState("");
//   const [isAddReviewOpen, setIsAddReviewOpen] = useState(false);
//   const [editingReviewId, setEditingReviewId] = useState(null);
//   const [editingRating, setEditingRating] = useState(5);
//   const [editingComment, setEditingComment] = useState("");
//   const [hasLocalReviewLock, setHasLocalReviewLock] = useState(false);
//   const [error, setError] = useState("");
//   const [userMap, setUserMap] = useState({});

//   const summary = useMemo(() => computeReviewSummary(reviews), [reviews]);

//   const myReview = useMemo(() => {
//     if (!user) return null;
//     return (
//       reviews.find((review) => doesReviewBelongToUser(review, user)) || null
//     );
//   }, [reviews, user]);

//   const getLocalLockKey = useCallback(() => {
//     if (!user || !turf?.id) return "";
//     const userId = getCurrentUserId(user);
//     const email = String(user.email ?? "")
//       .trim()
//       .toLowerCase();
//     const identity = userId ? `id:${userId}` : `email:${email}`;
//     return `turf-review-lock:${identity}:turf:${turf.id}`;
//   }, [user, turf?.id]);

//   const readLocalLock = useCallback(() => {
//     const key = getLocalLockKey();
//     if (!key) return false;
//     return localStorage.getItem(key) === "1";
//   }, [getLocalLockKey]);

//   const setLocalLock = useCallback(
//     (locked) => {
//       const key = getLocalLockKey();
//       if (!key) return;
//       if (locked) {
//         localStorage.setItem(key, "1");
//       } else {
//         localStorage.removeItem(key);
//       }
//       setHasLocalReviewLock(locked);
//     },
//     [getLocalLockKey],
//   );

//   // const loadUsers = useCallback(async () => {
//   //   try {
//   //     const res = await fetch("/api/users/"); // Adjust to your actual endpoint
//   //     const data = await res.json();
//   //     const map = {};
//   //     data.forEach((u) => {
//   //       map[u.id] = u;
//   //     });
//   //     setUserMap(map);
//   //   } catch (err) {
//   //     console.error("Failed to load users", err);
//   //   }
//   // }, []);

// const loadUsers = useCallback(async () => {
//   try {
//     const res = await fetch("/api/users/");
//     const data = await res.json();

//     const map = {};

//     if (data?.users && Array.isArray(data.users)) {
//       data.users.forEach((u) => {
//         map[u.id] = u;
//       });
//     }

//     setUserMap(map);
//   } catch (err) {
//     console.error("Failed to load users", err);
//   }
// }, []);

// useEffect(() => {
//   if (isOpen) {
//     loadUsers();
//     // console.log("Reviews:", reviews);
//     // console.log("UserMap:", userMap);
//   }
// }, [isOpen, loadUsers]);

//   // const loadReviews = useCallback(async () => {
//   //   const list = await fetchTurfReviews(turf.id);
//   //   console.log("REVIEW OBJECT:", list[0]);
//   //   setReviews(list);
//   //   if (!turf?.id) return;

//   //   setLoading(true);
//   //   setError("");
//   //   try {
//   //     const list = await fetchTurfReviews(turf.id);
//   //     setReviews(list);
//   //     if (onSummaryChange) {
//   //       onSummaryChange(turf.id, computeReviewSummary(list));
//   //     }
//   //   } catch (err) {
//   //     setReviews([]);
//   //     setError(err?.message || "Failed to load reviews.");
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // }, [turf?.id, onSummaryChange]);

// const loadReviews = useCallback(async () => {
//   if (!turf?.id) return;

//   setLoading(true);
//   setError("");

//   try {
//     const list = await fetchTurfReviews(turf.id);
//     console.log("REVIEW OBJECT:", list[0]);
//     setReviews(list);

//     if (onSummaryChange) {
//       onSummaryChange(turf.id, computeReviewSummary(list));
//     }
//   } catch (err) {
//     setReviews([]);
//     setError(err?.message || "Failed to load reviews.");
//   } finally {
//     setLoading(false);
//   }
// }, [turf?.id, onSummaryChange]);

//   useEffect(() => {
//     if (!isOpen || !turf?.id) return;
//     setComment("");
//     setRating(5);
//     setIsAddReviewOpen(true);
//     setEditingReviewId(null);
//     setEditingComment("");
//     setEditingRating(5);
//     setHasLocalReviewLock(readLocalLock());
//     setError("");
//     loadReviews();
//   }, [isOpen, turf?.id, loadReviews, readLocalLock]);

//   useEffect(() => {
//     if (myReview) {
//       setLocalLock(true);
//     }
//   }, [myReview, setLocalLock]);

//   useEffect(() => {
//     if (!isOpen) return undefined;
//     const originalOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     return () => {
//       document.body.style.overflow = originalOverflow;
//     };
//   }, [isOpen]);

//   useEffect(() => {
//     if (!isOpen) return undefined;
//     const handleKeyDown = (event) => {
//       if (event.key === "Escape") {
//         onClose?.();
//       }
//     };
//     window.addEventListener("keydown", handleKeyDown);
//     return () => window.removeEventListener("keydown", handleKeyDown);
//   }, [isOpen, onClose]);

//   // const handleSubmit = async (event) => {
//   //   event.preventDefault();

//   //   if (!user) {
//   //     handleLoginSignup();
//   //     return;
//   //   }
//   //   if (myReview || hasLocalReviewLock) {
//   //     setError(DUPLICATE_REVIEW_MESSAGE);
//   //     return;
//   //   }

//   //   setSubmitting(true);
//   //   setError("");
//   //   try {
//   //     // Final guard against duplicate submits for the same turf/user.
//   //     const latestReviews = await fetchTurfReviews(turf.id);
//   //     const existingReview = latestReviews.find((review) =>
//   //       doesReviewBelongToUser(review, user),
//   //     );
//   //     if (existingReview) {
//   //       setReviews(latestReviews);
//   //       if (onSummaryChange) {
//   //         onSummaryChange(turf.id, computeReviewSummary(latestReviews));
//   //       }
//   //       setLocalLock(true);
//   //       setError(DUPLICATE_REVIEW_MESSAGE);
//   //       return;
//   //     }

//   //     await createTurfReview({
//   //       turf: turf.id,
//   //       rating,
//   //       comment,
//   //       userName: getProfileReviewerName(),
//   //     });
//   //     setComment("");
//   //     setRating(5);
//   //     setIsAddReviewOpen(false);
//   //     setLocalLock(true);
//   //     await loadReviews();
//   //   } catch (err) {
//   //     setError(err?.message || "Failed to add review.");
//   //   } finally {
//   //     setSubmitting(false);
//   //   }
//   // };

//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     // 1. Auth Guard: Ensure user is logged in
//     if (!user) {
//       handleLoginSignup();
//       return;
//     }

//     // 2. Duplicate Guard: Check local and state locks
//     if (myReview || hasLocalReviewLock) {
//       setError(DUPLICATE_REVIEW_MESSAGE);
//       return;
//     }

//     setSubmitting(true);
//     setError("");

//     try {
//       await createTurfReview({
//         turfId: turf.id,
//         rating: Number(rating),
//         comment: comment.trim(),
//       });

//       // 4. Success Logic: Reset UI and Refresh List
//       setComment("");
//       setRating(5);
//       setIsAddReviewOpen(false); // Hide the form
//       setLocalLock(true); // Prevent further reviews

//       // Crucial: Reload the list so the new review appears instantly
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to add review.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleDelete = async (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     setDeletingReviewId(review.reviewId);
//     setError("");
//     try {
//       await deleteTurfReview({ turfId: turf.id, reviewId: review.reviewId });
//       setLocalLock(false);
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to delete review.");
//     } finally {
//       setDeletingReviewId(null);
//     }
//   };

//   const handleEditStart = (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     setEditingReviewId(review.reviewId);
//     setEditingRating(Number(review.rating) || 5);
//     setEditingComment(review.comment || "");
//     setError("");
//   };

//   const handleEditCancel = () => {
//     setEditingReviewId(null);
//     setEditingRating(5);
//     setEditingComment("");
//     setError("");
//   };

//   const handleEditSave = async (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     setUpdatingReviewId(review.reviewId);
//     setError("");
//     try {
//       await updateTurfReview({
//         turfId: turf.id,
//         reviewId: review.reviewId,
//         rating: editingRating,
//         comment: editingComment,
//       });
//       handleEditCancel();
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to update review.");
//     } finally {
//       setUpdatingReviewId(null);
//     }
//   };

//   const handleLoginSignup = () => {
//     if (onClose) onClose();
//     dispatch(openAuthModal());
//   };

//   // const getDisplayUserName = (review, isOwnReview) => {
//   //   const getLoggedInUserName = () => {
//   //     if (!user) return "";
//   //     const first = String(user.first_name ?? "").trim();
//   //     const last = String(user.last_name ?? "").trim();
//   //     const fullName = [first, last].filter(Boolean).join(" ").trim();
//   //     if (fullName) return fullName;

//   //     const username = String(user.username ?? "").trim();
//   //     if (username) return username;

//   //     const ownEmailPrefix = String(user.email ?? "").split("@")[0];
//   //     if (ownEmailPrefix) return ownEmailPrefix;
//   //     return "";
//   //   };

//   //   const rawName = String(review?.userName ?? "").trim();
//   //   if (rawName && rawName.toLowerCase() !== "user") {
//   //     return rawName;
//   //   }

//   //   const handle = String(review?.userHandle ?? "").trim();
//   //   if (handle) return handle;

//   //   const email = String(review?.userEmail ?? "").trim();
//   //   if (email) {
//   //     const emailPrefix = email.split("@")[0];
//   //     if (emailPrefix) return emailPrefix;
//   //   }

//   //   if (isOwnReview) {
//   //     const loggedInUserName = getLoggedInUserName();
//   //     if (loggedInUserName) return loggedInUserName;
//   //   }

//   //   if (
//   //     isOwnReview &&
//   //     (!rawName || rawName.toLowerCase() === "user") &&
//   //     !handle &&
//   //     !email
//   //   ) {
//   //     const loggedInUserName = getLoggedInUserName();
//   //     if (!loggedInUserName) return "You";
//   //     return loggedInUserName;
//   //   }

//   //   return "User";
//   // };

//   // const getDisplayUserName = (review) => {
//   //   if (!review.user_id) return "User";
//   //   const u = userMap[review.user_id];
//   //   if (!u) return "User";

//   //   const fullName = [u.first_name, u.last_name]
//   //     .filter(Boolean)
//   //     .join(" ")
//   //     .trim();
//   //   if (fullName) return fullName;
//   //   if (u.username) return u.username;
//   //   if (u.email) return u.email.split("@")[0];

//   //   return "User";
//   // };

//   // const getDisplayUserName = (review) => {
//   //   const u = review.user;
//   //   if (!u) return "User";

//   //   const fullName = [u.first_name, u.last_name]
//   //     .filter(Boolean)
//   //     .join(" ")
//   //     .trim();

//   //   if (fullName) return fullName;
//   //   if (u.username) return u.username;
//   //   if (u.email) return u.email.split("@")[0];

//   //   return "User";
//   // };

// // const getDisplayUserName = (review) => {
// //   if (!review.user_id) return "User";

// //   const userId = Number(review.user_id); // 🔥 convert to number
// //   const u = userMap[userId];

// //   if (!u) return "User";

// //   const fullName = [u.first_name, u.last_name].filter(Boolean).join(" ").trim();

// //   if (fullName) return fullName;
// //   if (u.username) return u.username;
// //   if (u.email) return u.email.split("@")[0];

// //   return "User";
// // };

// // const getDisplayUserName = (review) => {
// //   const u = review.user;
// //   if (!u) return "User";

// //   const fullName = `${u.first_name || ""} ${u.last_name || ""}`.trim();
// //   if (fullName) return fullName;

// //   if (u.email) return u.email.split("@")[0];

// //   return "User";
// // };

// const getDisplayUserName = (review) => {
//   if (!review?.userId) return "User";

//   const userId = Number(review.userId); // convert "3" → 3
//   const u = userMap[userId];

//   if (!u) return "User";

//   const fullName = `${u.first_name || ""} ${u.last_name || ""}`.trim();
//   if (fullName) return fullName;

//   if (u.email) return u.email.split("@")[0];

//   return "User";
// };

//   if (!isOpen || !turf) return null;

//   const fallbackAverage = Number(turf.average_rating) || 0;
//   const fallbackCount = Number(turf.review_count) || 0;
//   const average = summary.count > 0 ? summary.average : fallbackAverage;
//   const count = summary.count > 0 ? summary.count : fallbackCount;
//   const isDuplicateReviewError = error === DUPLICATE_REVIEW_MESSAGE;

//   return (
//     <div
//       className="fixed inset-0 z-100 flex items-end justify-center overflow-y-auto bg-black/70 p-2 sm:items-center sm:p-4"
//       onClick={onClose}
//     >
//       <div
//         className="flex max-h-[95dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:max-h-[calc(100vh-2rem)] sm:rounded-2xl"
//         onClick={(event) => event.stopPropagation()}
//       >
//         <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
//           <div>
//             <h2 className="wrap-break-word text-lg font-semibold text-gray-900 sm:text-xl">
//               Reviews - {turf.name || "Turf"}
//             </h2>
//             <p className="mt-1 text-sm text-gray-600">
//               <span className="text-yellow-500">
//                 {buildStarRating(average)}
//               </span>{" "}
//               {formatRatingLabel(average)}/5 ({count} reviews)
//             </p>
//           </div>
//           <button
//             type="button"
//             onClick={onClose}
//             className="self-start rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
//           >
//             Close
//           </button>
//         </div>

//         <div className="grid gap-5 overflow-y-auto p-4 sm:p-5 md:grid-cols-2">
//           <section>
//             <h3 className="text-base font-semibold text-gray-900">
//               Add your review
//             </h3>
//             {!user ? (
//               <div className="mt-3 rounded-xl border border-yellow-300 bg-yellow-50 p-3">
//                 <p className="text-sm text-yellow-800">
//                   Login required to submit a rating and comment.
//                 </p>
//                 <button
//                   type="button"
//                   onClick={handleLoginSignup}
//                   className="mt-3 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
//                 >
//                   Login / Signup
//                 </button>
//               </div>
//             ) : (
//               <div className="mt-3 space-y-3">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     if (myReview || hasLocalReviewLock) {
//                       setError(DUPLICATE_REVIEW_MESSAGE);
//                       return;
//                     }
//                     setError("");
//                     setIsAddReviewOpen((value) => !value);
//                   }}
//                   className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 hover:cursor-pointer"
//                 >
//                   {isAddReviewOpen ? "Hide Add Review" : "Add Review"}
//                 </button>
//                 {isDuplicateReviewError && (
//                   <p className="text-sm font-medium text-amber-700">
//                     {DUPLICATE_REVIEW_MESSAGE}
//                   </p>
//                 )}

//                 {isAddReviewOpen && !myReview && !hasLocalReviewLock && (
//                   <form onSubmit={handleSubmit} className="space-y-3">
//                     <div>
//                       <label
//                         htmlFor="review-rating"
//                         className="mb-1 block text-sm font-medium text-gray-700"
//                       >
//                         Rating (out of 5)
//                       </label>
//                       <select
//                         id="review-rating"
//                         value={rating}
//                         onChange={(event) =>
//                           setRating(Number(event.target.value))
//                         }
//                         className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                       >
//                         <option value={5}>5 - Excellent</option>
//                         <option value={4}>4 - Good</option>
//                         <option value={3}>3 - Average</option>
//                         <option value={2}>2 - Poor</option>
//                         <option value={1}>1 - Very Poor</option>
//                       </select>
//                     </div>
//                     <div>
//                       <label
//                         htmlFor="review-comment"
//                         className="mb-1 block text-sm font-medium text-gray-700"
//                       >
//                         Comment
//                       </label>
//                       <textarea
//                         id="review-comment"
//                         value={comment}
//                         onChange={(event) => setComment(event.target.value)}
//                         rows={4}
//                         placeholder="Write your review..."
//                         className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                       />
//                     </div>
//                     <button
//                       type="submit"
//                       disabled={submitting}
//                       className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                       {submitting ? "Submitting..." : "Submit Review"}
//                     </button>
//                   </form>
//                 )}
//               </div>
//             )}
//           </section>

//           <section>
//             <h3 className="text-base font-semibold text-gray-900">
//               All reviews for this turf
//             </h3>
//             <div className="mt-3 space-y-3 overflow-visible pr-0 md:max-h-[52vh] md:overflow-y-auto md:pr-1">
//               {loading ? (
//                 <p className="text-sm text-gray-500">Loading reviews...</p>
//               ) : reviews.length === 0 ? (
//                 <p className="text-sm text-gray-500">No reviews yet.</p>
//               ) : (
//                 reviews.map((review) => {
//                   const isOwnReview = doesReviewBelongToUser(review, user);
//                   const displayUserName = getDisplayUserName(review);
//                   return (
//                     <article
//                       key={review.id}
//                       className="rounded-xl border border-gray-200 p-3"
//                     >
//                       <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
//                         <div>
//                           <p className="text-sm font-semibold text-gray-900">
//                             {displayUserName}
//                           </p>
//                           <p className="text-sm text-yellow-600">
//                             {buildStarRating(review.rating)}{" "}
//                             {formatRatingLabel(review.rating)}/5
//                           </p>
//                         </div>
//                         <div className="text-left sm:text-right">
//                           {review.createdAt && (
//                             <p className="text-xs text-gray-500">
//                               {formatReviewDate(review.createdAt)}
//                             </p>
//                           )}
//                           {isOwnReview && review.reviewId && (
//                             <div className="mt-2 flex flex-wrap items-center gap-2 sm:justify-end">
//                               <button
//                                 type="button"
//                                 onClick={() => handleEditStart(review)}
//                                 disabled={
//                                   deletingReviewId === review.reviewId ||
//                                   updatingReviewId === review.reviewId
//                                 }
//                                 className="text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-60"
//                               >
//                                 Edit
//                               </button>
//                               <button
//                                 type="button"
//                                 onClick={() => handleDelete(review)}
//                                 disabled={
//                                   deletingReviewId === review.reviewId ||
//                                   updatingReviewId === review.reviewId
//                                 }
//                                 className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-60"
//                               >
//                                 {deletingReviewId === review.reviewId
//                                   ? "Deleting..."
//                                   : "Delete"}
//                               </button>
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                       <p className="mt-2 text-sm text-gray-700">
//                         {review.comment || "No comment provided."}
//                       </p>
//                       {isOwnReview &&
//                         review.reviewId &&
//                         editingReviewId === review.reviewId && (
//                           <div className="mt-3 space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
//                             <div>
//                               <label className="mb-1 block text-xs font-medium text-gray-700">
//                                 Rating
//                               </label>
//                               <select
//                                 value={editingRating}
//                                 onChange={(event) =>
//                                   setEditingRating(Number(event.target.value))
//                                 }
//                                 className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                               >
//                                 <option value={5}>5 - Excellent</option>
//                                 <option value={4}>4 - Good</option>
//                                 <option value={3}>3 - Average</option>
//                                 <option value={2}>2 - Poor</option>
//                                 <option value={1}>1 - Very Poor</option>
//                               </select>
//                             </div>
//                             <div>
//                               <label className="mb-1 block text-xs font-medium text-gray-700">
//                                 Comment
//                               </label>
//                               <textarea
//                                 value={editingComment}
//                                 onChange={(event) =>
//                                   setEditingComment(event.target.value)
//                                 }
//                                 rows={3}
//                                 className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                               />
//                             </div>
//                             <div className="flex flex-wrap gap-2">
//                               <button
//                                 type="button"
//                                 onClick={() => handleEditSave(review)}
//                                 disabled={updatingReviewId === review.reviewId}
//                                 className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
//                               >
//                                 {updatingReviewId === review.reviewId
//                                   ? "Saving..."
//                                   : "Save"}
//                               </button>
//                               <button
//                                 type="button"
//                                 onClick={handleEditCancel}
//                                 disabled={updatingReviewId === review.reviewId}
//                                 className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-60"
//                               >
//                                 Cancel
//                               </button>
//                             </div>
//                           </div>
//                         )}
//                     </article>
//                   );
//                 })
//               )}
//             </div>
//           </section>
//         </div>

//         {error && !isDuplicateReviewError && (
//           <p className="border-t border-gray-200 px-4 py-3 text-sm font-medium text-red-600 sm:px-5">
//             {error}
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }

// export default TurfReviewModal;

// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { openAuthModal } from "../features/auth/authSlice";
// import {
//   computeReviewSummary,
//   createTurfReview,
//   deleteTurfReview,
//   doesReviewBelongToUser,
//   fetchTurfReviews,
//   formatReviewDate,
//   getCurrentUserId,
//   updateTurfReview,
// } from "../services/reviewApi";

// const buildStarRating = (rating) => {
//   const rounded = Math.round(Number(rating) || 0);
//   return Array.from({ length: 5 }, (_, index) =>
//     index < rounded ? "\u2605" : "\u2606",
//   ).join("");
// };

// const formatRatingLabel = (value) => {
//   const safeValue = Number(value) || 0;
//   return Number.isInteger(safeValue) ? String(safeValue) : safeValue.toFixed(1);
// };

// const DUPLICATE_REVIEW_MESSAGE = "Youare already added a review";

// function TurfReviewModal({ turf, isOpen, onClose, onSummaryChange }) {
//   const dispatch = useDispatch();
//   const user = useSelector((state) => state.auth.user);

//   const [reviews, setReviews] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [submitting, setSubmitting] = useState(false);
//   const [updatingReviewId, setUpdatingReviewId] = useState(null);
//   const [deletingReviewId, setDeletingReviewId] = useState(null);
//   const [rating, setRating] = useState(5);
//   const [comment, setComment] = useState("");
//   const [isAddReviewOpen, setIsAddReviewOpen] = useState(false);
//   const [editingReviewId, setEditingReviewId] = useState(null);
//   const [editingRating, setEditingRating] = useState(5);
//   const [editingComment, setEditingComment] = useState("");
//   const [hasLocalReviewLock, setHasLocalReviewLock] = useState(false);
//   const [error, setError] = useState("");

//   const summary = useMemo(() => computeReviewSummary(reviews), [reviews]);

//   // Add this state with your other useState declarations
//   const [userMap, setUserMap] = useState({});

//   const myReview = useMemo(() => {
//     if (!user) return null;
//     return (
//       reviews.find((review) => doesReviewBelongToUser(review, user)) || null
//     );
//   }, [reviews, user]);

//   const getLocalLockKey = useCallback(() => {
//     if (!user || !turf?.id) return "";
//     const userId = getCurrentUserId(user);
//     const email = String(user.email ?? "")
//       .trim()
//       .toLowerCase();
//     const identity = userId ? `id:${userId}` : `email:${email}`;
//     return `turf-review-lock:${identity}:turf:${turf.id}`;
//   }, [user, turf?.id]);

//   const readLocalLock = useCallback(() => {
//     const key = getLocalLockKey();
//     if (!key) return false;
//     return localStorage.getItem(key) === "1";
//   }, [getLocalLockKey]);

//   const setLocalLock = useCallback(
//     (locked) => {
//       const key = getLocalLockKey();
//       if (!key) return;
//       if (locked) {
//         localStorage.setItem(key, "1");
//       } else {
//         localStorage.removeItem(key);
//       }
//       setHasLocalReviewLock(locked);
//     },
//     [getLocalLockKey],
//   );

//   const loadReviews = useCallback(async () => {
//     if (!turf?.id) return;

//     setLoading(true);
//     setError("");
//     try {
//       const list = await fetchTurfReviews(turf.id);
//       setReviews(list);
//       if (onSummaryChange) {
//         onSummaryChange(turf.id, computeReviewSummary(list));
//       }
//     } catch (err) {
//       setReviews([]);
//       setError(err?.message || "Failed to load reviews.");
//     } finally {
//       setLoading(false);
//     }
//   }, [turf?.id, onSummaryChange]);

//   // useEffect(() => {
//   //   if (!isOpen || !turf?.id) return;
//   //   setComment("");
//   //   setRating(5);
//   //   setIsAddReviewOpen(true);
//   //   setEditingReviewId(null);
//   //   setEditingComment("");
//   //   setEditingRating(5);
//   //   setHasLocalReviewLock(readLocalLock());
//   //   setError("");
//   //   loadReviews();
//   //   // }, [isOpen, turf?.id, loadReviews, readLocalLock]);
//   // }, [isOpen, turf?.id]);

//   useEffect(() => {
//     if (!isOpen || !turf?.id) return;

//     let isCancelled = false;

//     const initialize = async () => {
//       setComment("");
//       setRating(5);
//       setIsAddReviewOpen(true);
//       setEditingReviewId(null);
//       setEditingComment("");
//       setEditingRating(5);
//       setHasLocalReviewLock(readLocalLock());
//       setError("");

//       setLoading(true);

//       try {
//         const list = await fetchTurfReviews(turf.id);

//         if (!isCancelled) {
//           setReviews(list);
//           onSummaryChange?.(turf.id, computeReviewSummary(list));
//         }
//       } catch (err) {
//         if (!isCancelled) {
//           setReviews([]);
//           setError(err?.message || "Failed to load reviews.");
//         }
//       } finally {
//         if (!isCancelled) {
//           setLoading(false);
//         }
//       }
//     };

//     initialize();

//     return () => {
//       isCancelled = true;
//     };
//   }, [isOpen, turf?.id]);

//   useEffect(() => {
//     if (myReview) {
//       setLocalLock(true);
//     }
//   }, [myReview, setLocalLock]);

//   useEffect(() => {
//     if (!isOpen) return undefined;
//     const originalOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     return () => {
//       document.body.style.overflow = originalOverflow;
//     };
//   }, [isOpen]);

//   useEffect(() => {
//     if (!isOpen) return undefined;
//     const handleKeyDown = (event) => {
//       if (event.key === "Escape") {
//         onClose?.();
//       }
//     };
//     window.addEventListener("keydown", handleKeyDown);
//     return () => window.removeEventListener("keydown", handleKeyDown);
//   }, [isOpen, onClose]);

//   // const handleSubmit = async (event) => {
//   //   event.preventDefault();

//   //   if (!user) {
//   //     handleLoginSignup();
//   //     return;
//   //   }
//   //   if (myReview || hasLocalReviewLock) {
//   //     setError(DUPLICATE_REVIEW_MESSAGE);
//   //     return;
//   //   }

//   //   setSubmitting(true);
//   //   setError("");
//   //   try {
//   //     // Final guard against duplicate submits for the same turf/user.
//   //     const latestReviews = await fetchTurfReviews(turf.id);
//   //     const existingReview = latestReviews.find((review) =>
//   //       doesReviewBelongToUser(review, user),
//   //     );
//   //     if (existingReview) {
//   //       setReviews(latestReviews);
//   //       if (onSummaryChange) {
//   //         onSummaryChange(turf.id, computeReviewSummary(latestReviews));
//   //       }
//   //       setLocalLock(true);
//   //       setError(DUPLICATE_REVIEW_MESSAGE);
//   //       return;
//   //     }

//   //     await createTurfReview({
//   //       turf: turf.id,
//   //       rating,
//   //       comment,
//   //       userName: getProfileReviewerName(),
//   //     });
//   //     setComment("");
//   //     setRating(5);
//   //     setIsAddReviewOpen(false);
//   //     setLocalLock(true);
//   //     await loadReviews();
//   //   } catch (err) {
//   //     setError(err?.message || "Failed to add review.");
//   //   } finally {
//   //     setSubmitting(false);
//   //   }
//   // };

//   // Add this function to load users
//   const loadUsers = useCallback(async () => {
//     try {
//       const res = await fetch("/api/users/");
//       const data = await res.json();

//       const map = {};

//       // Handle your API response structure
//       if (data?.status === true && Array.isArray(data.users)) {
//         data.users.forEach((user) => {
//           if (user.id) {
//             map[user.id] = user;
//           }
//         });
//       }

//       setUserMap(map);
//     } catch (err) {
//       console.error("Failed to load users", err);
//     }
//   }, []);

//   // Add this useEffect to load users when modal opens
//   useEffect(() => {
//     if (isOpen) {
//       loadUsers();
//     }
//   }, [isOpen, loadUsers]);

//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     // 1. Auth Guard: Ensure user is logged in
//     if (!user) {
//       handleLoginSignup();
//       return;
//     }

//     // 2. Duplicate Guard: Check local and state locks
//     if (myReview || hasLocalReviewLock) {
//       setError(DUPLICATE_REVIEW_MESSAGE);
//       return;
//     }

//     setSubmitting(true);
//     setError("");

//     try {
//       await createTurfReview({
//         turfId: turf.id,
//         rating: Number(rating),
//         comment: comment.trim(),
//       });

//       // 4. Success Logic: Reset UI and Refresh List
//       setComment("");
//       setRating(5);
//       setIsAddReviewOpen(false); // Hide the form
//       setLocalLock(true); // Prevent further reviews

//       // Crucial: Reload the list so the new review appears instantly
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to add review.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleDelete = async (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     setDeletingReviewId(review.reviewId);
//     setError("");
//     try {
//       await deleteTurfReview({ turfId: turf.id, reviewId: review.reviewId });
//       setLocalLock(false);
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to delete review.");
//     } finally {
//       setDeletingReviewId(null);
//     }
//   };

//   const handleEditStart = (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     setEditingReviewId(review.reviewId);
//     setEditingRating(Number(review.rating) || 5);
//     setEditingComment(review.comment || "");
//     setError("");
//   };

//   const handleEditCancel = () => {
//     setEditingReviewId(null);
//     setEditingRating(5);
//     setEditingComment("");
//     setError("");
//   };

//   const handleEditSave = async (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     setUpdatingReviewId(review.reviewId);
//     setError("");
//     try {
//       await updateTurfReview({
//         turfId: turf.id,
//         reviewId: review.reviewId,
//         rating: editingRating,
//         comment: editingComment,
//       });
//       handleEditCancel();
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to update review.");
//     } finally {
//       setUpdatingReviewId(null);
//     }
//   };

//   const handleLoginSignup = () => {
//     if (onClose) onClose();
//     dispatch(openAuthModal());
//   };

//   // const getDisplayUserName = (review, isOwnReview) => {
//   //   const isGenericUserLabel = (value) => {
//   //     const text = String(value ?? "").trim().toLowerCase();
//   //     if (!text) return false;
//   //     if (text === "user") return true;
//   //     return /^user\\s*\\d+$/.test(text);
//   //   };

//   //   const getLoggedInUserName = () => {
//   //     if (!user) return "";
//   //     const first = String(user.first_name ?? "").trim();
//   //     const last = String(user.last_name ?? "").trim();
//   //     const fullName = [first, last].filter(Boolean).join(" ").trim();
//   //     if (fullName) return fullName;

//   //     const username = String(user.username ?? "").trim();
//   //     if (username) return username;

//   //     const ownEmailPrefix = String(user.email ?? "").split("@")[0];
//   //     if (ownEmailPrefix) return ownEmailPrefix;
//   //     return "";
//   //   };

//   //   const rawName = String(review?.userName ?? "").trim();
//   //   if (rawName && !isGenericUserLabel(rawName)) {
//   //     return rawName;
//   //   }

//   //   const handle = String(review?.userHandle ?? "").trim();
//   //   if (handle) return handle;

//   //   const email = String(review?.userEmail ?? "").trim();
//   //   if (email) {
//   //     const emailPrefix = email.split("@")[0];
//   //     if (emailPrefix) return emailPrefix;
//   //   }

//   //   if (isOwnReview) {
//   //     const loggedInUserName = getLoggedInUserName();
//   //     if (loggedInUserName) return loggedInUserName;
//   //   }

//   //   if (
//   //     isOwnReview &&
//   //     (!rawName || isGenericUserLabel(rawName)) &&
//   //     !handle &&
//   //     !email
//   //   ) {
//   //     const loggedInUserName = getLoggedInUserName();
//   //     if (!loggedInUserName) return "You";
//   //     return loggedInUserName;
//   //   }

//   //   if (rawName && !isGenericUserLabel(rawName)) return rawName;
//   //   return "Anonymous";
//   // };

//   // const getDisplayUserName = (review, isOwnReview) => {
//   //   // CASE 1: User is logged in
//   //   if (user) {
//   //     // If it's the current user's own review
//   //     if (isOwnReview) {
//   //       // Show the logged-in user's name from Redux state
//   //       const firstName = user.first_name?.trim();
//   //       const lastName = user.last_name?.trim();
//   //       const fullName = [firstName, lastName].filter(Boolean).join(" ");

//   //       if (fullName) return fullName;
//   //       if (user.username?.trim()) return user.username.trim();
//   //       if (user.email) return user.email.split("@")[0];
//   //       return "You";
//   //     }

//   //     // For other users' reviews (when logged in)
//   //     // Check if the review has user data embedded
//   //     if (review.user) {
//   //       const firstName = review.user.first_name?.trim();
//   //       const lastName = review.user.last_name?.trim();
//   //       const fullName = [firstName, lastName].filter(Boolean).join(" ");

//   //       if (fullName) return fullName;
//   //       if (review.user.username?.trim()) return review.user.username.trim();
//   //       if (review.user.email) return review.user.email.split("@")[0];
//   //     }

//   //     // Check all possible name fields from the review
//   //     const nameFields = [
//   //       review?.userName,
//   //       review?.name,
//   //       review?.full_name,
//   //       review?.display_name,
//   //       review?.reviewer_name,
//   //       review?.author_name,
//   //       review?.created_by_name,
//   //       review?.user_name,
//   //       review?.username,
//   //     ];

//   //     for (const field of nameFields) {
//   //       if (
//   //         field?.trim() &&
//   //         field.toLowerCase() !== "user" &&
//   //         field.toLowerCase() !== "anonymous"
//   //       ) {
//   //         return field.trim();
//   //       }
//   //     }

//   //     // Check handle fields
//   //     if (review?.userHandle?.trim()) return review.userHandle.trim();

//   //     // Check email fields
//   //     const emailFields = [
//   //       review?.userEmail,
//   //       review?.user_email,
//   //       review?.email,
//   //     ];

//   //     for (const field of emailFields) {
//   //       if (field?.trim()) {
//   //         return field.split("@")[0];
//   //       }
//   //     }

//   //     return "Anonymous User";
//   //   }

//   //   // CASE 2: User is NOT logged in
//   //   else {
//   //     // When not logged in, show "Anonymous" for all reviews
//   //     return "Anonymous";
//   //   }
//   // };

// const getDisplayUserName = (review, isOwnReview) => {
//   // CASE 1: User is logged in
//   if (user) {
//     // If it's the current user's own review
//     if (isOwnReview) {
//       // Show the logged-in user's name from Redux state
//       const firstName = user.first_name?.trim();
//       const lastName = user.last_name?.trim();
//       const fullName = [firstName, lastName].filter(Boolean).join(" ");

//       if (fullName) return fullName;
//       if (user.username?.trim()) return user.username.trim();
//       if (user.email) return user.email.split("@")[0];
//       return "You";
//     }

//     // For other users' reviews, try to get from userMap first
//     if (review.userId && userMap[review.userId]) {
//       const reviewUser = userMap[review.userId];
//       const firstName = reviewUser.first_name?.trim();
//       const lastName = reviewUser.last_name?.trim();
//       const fullName = [firstName, lastName].filter(Boolean).join(" ");

//       if (fullName) return fullName;
//       if (reviewUser.username?.trim()) return reviewUser.username.trim();
//       if (reviewUser.email) return reviewUser.email.split("@")[0];
//     }

//     // Check if the review has user data embedded
//     if (review.user) {
//       const firstName = review.user.first_name?.trim();
//       const lastName = review.user.last_name?.trim();
//       const fullName = [firstName, lastName].filter(Boolean).join(" ");

//       if (fullName) return fullName;
//       if (review.user.username?.trim()) return review.user.username.trim();
//       if (review.user.email) return review.user.email.split("@")[0];
//     }

//     // Check all possible name fields from the review
//     const nameFields = [
//       review?.userName,
//       review?.name,
//       review?.full_name,
//       review?.display_name,
//       review?.reviewer_name,
//       review?.author_name,
//       review?.created_by_name,
//       review?.user_name,
//       review?.username,
//     ];

//     for (const field of nameFields) {
//       if (
//         field?.trim() &&
//         field.toLowerCase() !== "user" &&
//         field.toLowerCase() !== "anonymous"
//       ) {
//         return field.trim();
//       }
//     }

//     // Check handle fields
//     if (review?.userHandle?.trim()) return review.userHandle.trim();

//     // Check email fields
//     const emailFields = [
//       review?.userEmail,
//       review?.user_email,
//       review?.email,
//     ];

//     for (const field of emailFields) {
//       if (field?.trim()) {
//         return field.split("@")[0];
//       }
//     }

//     return "Anonymous User";
//   }

//   // CASE 2: User is NOT logged in
//   else {
//     // When not logged in, show "Anonymous" for all reviews
//     return "Anonymous";
//   }
// };

//   if (!isOpen || !turf) return null;

//   const fallbackAverage = Number(turf.average_rating) || 0;
//   const fallbackCount = Number(turf.review_count) || 0;
//   const average = summary.count > 0 ? summary.average : fallbackAverage;
//   const count = summary.count > 0 ? summary.count : fallbackCount;
//   const isDuplicateReviewError = error === DUPLICATE_REVIEW_MESSAGE;

//   return (
//     <div
//       className="fixed inset-0 z-100 flex items-end justify-center overflow-y-auto bg-black/70 p-2 sm:items-center sm:p-4"
//       onClick={onClose}
//     >
//       <div
//         className="flex max-h-[95dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:max-h-[calc(100vh-2rem)] sm:rounded-2xl"
//         onClick={(event) => event.stopPropagation()}
//       >
//         <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
//           <div>
//             <h2 className="wrap-break-word text-lg font-semibold text-gray-900 sm:text-xl">
//               Reviews - {turf.name || "Turf"}
//             </h2>
//             <p className="mt-1 text-sm text-gray-600">
//               <span className="text-yellow-500">
//                 {buildStarRating(average)}
//               </span>{" "}
//               {formatRatingLabel(average)}/5 ({count} reviews)
//             </p>
//           </div>
//           <button
//             type="button"
//             onClick={onClose}
//             className="self-start rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
//           >
//             Close
//           </button>
//         </div>

//         <div className="grid gap-5 overflow-y-auto p-4 sm:p-5 md:grid-cols-2">
//           <section>
//             <h3 className="text-base font-semibold text-gray-900">
//               Add your review
//             </h3>
//             {!user ? (
//               <div className="mt-3 rounded-xl border border-yellow-300 bg-yellow-50 p-3">
//                 <p className="text-sm text-yellow-800">
//                   Login required to submit a rating and comment.
//                 </p>
//                 <button
//                   type="button"
//                   onClick={handleLoginSignup}
//                   className="mt-3 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
//                 >
//                   Login / Signup
//                 </button>
//               </div>
//             ) : (
//               <div className="mt-3 space-y-3">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     if (myReview || hasLocalReviewLock) {
//                       setError(DUPLICATE_REVIEW_MESSAGE);
//                       return;
//                     }
//                     setError("");
//                     setIsAddReviewOpen((value) => !value);
//                   }}
//                   className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 hover:cursor-pointer"
//                 >
//                   {isAddReviewOpen ? "Hide Add Review" : "Add Review"}
//                 </button>
//                 {isDuplicateReviewError && (
//                   <p className="text-sm font-medium text-amber-700">
//                     {DUPLICATE_REVIEW_MESSAGE}
//                   </p>
//                 )}

//                 {isAddReviewOpen && !myReview && !hasLocalReviewLock && (
//                   <form onSubmit={handleSubmit} className="space-y-3">
//                     <div>
//                       <label
//                         htmlFor="review-rating"
//                         className="mb-1 block text-sm font-medium text-gray-700"
//                       >
//                         Rating (out of 5)
//                       </label>
//                       <select
//                         id="review-rating"
//                         value={rating}
//                         onChange={(event) =>
//                           setRating(Number(event.target.value))
//                         }
//                         className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                       >
//                         <option value={5}>5 - Excellent</option>
//                         <option value={4}>4 - Good</option>
//                         <option value={3}>3 - Average</option>
//                         <option value={2}>2 - Poor</option>
//                         <option value={1}>1 - Very Poor</option>
//                       </select>
//                     </div>
//                     <div>
//                       <label
//                         htmlFor="review-comment"
//                         className="mb-1 block text-sm font-medium text-gray-700"
//                       >
//                         Comment
//                       </label>
//                       <textarea
//                         id="review-comment"
//                         value={comment}
//                         onChange={(event) => setComment(event.target.value)}
//                         rows={4}
//                         placeholder="Write your review..."
//                         className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                       />
//                     </div>
//                     {/* <button
//                       type="submit"
//                       disabled={submitting}
//                       className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                       {submitting ? "Submitting..." : "Submit Review"}
//                     </button> */}

//                     <button
//                       type="submit"
//                       disabled={submitting || loading}
//                       className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                       {submitting ? "Submitting..." : "Submit Review"}
//                     </button>

//                   </form>
//                 )}
//               </div>
//             )}
//           </section>

//           <section>
//             <h3 className="text-base font-semibold text-gray-900">
//               All reviews for this turf
//             </h3>
//             <div className="mt-3 space-y-3 overflow-visible pr-0 md:max-h-[52vh] md:overflow-y-auto md:pr-1">
//               {loading ? (
//                 <p className="text-sm text-gray-500">Loading reviews...</p>
//               ) : reviews.length === 0 ? (
//                 <p className="text-sm text-gray-500">No reviews yet.</p>
//               ) : (
//                 reviews.map((review) => {
//                   const isOwnReview = doesReviewBelongToUser(review, user);
//                   const displayUserName = getDisplayUserName(
//                     review,
//                     isOwnReview,
//                   );
//                   return (
//                     <article
//                       key={review.id}
//                       className="rounded-xl border border-gray-200 p-3"
//                     >
//                       <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
//                         <div>
//                           <p className="text-sm font-semibold text-gray-900">
//                             {displayUserName}
//                           </p>
//                           <p className="text-sm text-yellow-600">
//                             {buildStarRating(review.rating)}{" "}
//                             {formatRatingLabel(review.rating)}/5
//                           </p>
//                         </div>
//                         <div className="text-left sm:text-right">
//                           {review.createdAt && (
//                             <p className="text-xs text-gray-500">
//                               {formatReviewDate(review.createdAt)}
//                             </p>
//                           )}
//                           {isOwnReview && review.reviewId && (
//                             <div className="mt-2 flex flex-wrap items-center gap-2 sm:justify-end">
//                               <button
//                                 type="button"
//                                 onClick={() => handleEditStart(review)}
//                                 disabled={
//                                   deletingReviewId === review.reviewId ||
//                                   updatingReviewId === review.reviewId
//                                 }
//                                 className="text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-60"
//                               >
//                                 Edit
//                               </button>
//                               <button
//                                 type="button"
//                                 onClick={() => handleDelete(review)}
//                                 disabled={
//                                   deletingReviewId === review.reviewId ||
//                                   updatingReviewId === review.reviewId
//                                 }
//                                 className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-60"
//                               >
//                                 {deletingReviewId === review.reviewId
//                                   ? "Deleting..."
//                                   : "Delete"}
//                               </button>
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                       <p className="mt-2 text-sm text-gray-700">
//                         {review.comment || "No comment provided."}
//                       </p>
//                       {isOwnReview &&
//                         review.reviewId &&
//                         editingReviewId === review.reviewId && (
//                           <div className="mt-3 space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
//                             <div>
//                               <label className="mb-1 block text-xs font-medium text-gray-700">
//                                 Rating
//                               </label>
//                               <select
//                                 value={editingRating}
//                                 onChange={(event) =>
//                                   setEditingRating(Number(event.target.value))
//                                 }
//                                 className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                               >
//                                 <option value={5}>5 - Excellent</option>
//                                 <option value={4}>4 - Good</option>
//                                 <option value={3}>3 - Average</option>
//                                 <option value={2}>2 - Poor</option>
//                                 <option value={1}>1 - Very Poor</option>
//                               </select>
//                             </div>
//                             <div>
//                               <label className="mb-1 block text-xs font-medium text-gray-700">
//                                 Comment
//                               </label>
//                               <textarea
//                                 value={editingComment}
//                                 onChange={(event) =>
//                                   setEditingComment(event.target.value)
//                                 }
//                                 rows={3}
//                                 className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                               />
//                             </div>
//                             <div className="flex flex-wrap gap-2">
//                               <button
//                                 type="button"
//                                 onClick={() => handleEditSave(review)}
//                                 disabled={updatingReviewId === review.reviewId}
//                                 className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
//                               >
//                                 {updatingReviewId === review.reviewId
//                                   ? "Saving..."
//                                   : "Save"}
//                               </button>
//                               <button
//                                 type="button"
//                                 onClick={handleEditCancel}
//                                 disabled={updatingReviewId === review.reviewId}
//                                 className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-60"
//                               >
//                                 Cancel
//                               </button>
//                             </div>
//                           </div>
//                         )}
//                     </article>
//                   );
//                 })
//               )}
//             </div>
//           </section>
//         </div>

//         {error && !isDuplicateReviewError && (
//           <p className="border-t border-gray-200 px-4 py-3 text-sm font-medium text-red-600 sm:px-5">
//             {error}
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }

// export default TurfReviewModal;

// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { openAuthModal } from "../features/auth/authSlice";
// import {
//   computeReviewSummary,
//   createTurfReview,
//   deleteTurfReview,
//   doesReviewBelongToUser,
//   fetchTurfReviews,
//   formatReviewDate,
//   getCurrentUserId,
//   updateTurfReview,
// } from "../services/reviewApi";

// const buildStarRating = (rating) => {
//   const rounded = Math.round(Number(rating) || 0);
//   return Array.from({ length: 5 }, (_, index) =>
//     index < rounded ? "\u2605" : "\u2606",
//   ).join("");
// };

// const formatRatingLabel = (value) => {
//   const safeValue = Number(value) || 0;
//   return Number.isInteger(safeValue) ? String(safeValue) : safeValue.toFixed(1);
// };

// const DUPLICATE_REVIEW_MESSAGE = "You have already added a review";
// const MAX_COMMENT_LENGTH = 500;

// function TurfReviewModal({ turf, isOpen, onClose, onSummaryChange }) {
//   const dispatch = useDispatch();
//   const user = useSelector((state) => state.auth.user);

//   const [reviews, setReviews] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [submitting, setSubmitting] = useState(false);
//   const [updatingReviewId, setUpdatingReviewId] = useState(null);
//   const [deletingReviewId, setDeletingReviewId] = useState(null);
//   const [rating, setRating] = useState(5);
//   const [comment, setComment] = useState("");
//   const [isAddReviewOpen, setIsAddReviewOpen] = useState(false);
//   const [editingReviewId, setEditingReviewId] = useState(null);
//   const [editingRating, setEditingRating] = useState(5);
//   const [editingComment, setEditingComment] = useState("");
//   const [hasLocalReviewLock, setHasLocalReviewLock] = useState(false);
//   const [error, setError] = useState("");
//   const [successMessage, setSuccessMessage] = useState("");
//   const [userMap, setUserMap] = useState({});

//   const summary = useMemo(() => computeReviewSummary(reviews), [reviews]);

//   const myReview = useMemo(() => {
//     if (!user) return null;
//     return (
//       reviews.find((review) => doesReviewBelongToUser(review, user)) || null
//     );
//   }, [reviews, user]);

//   const getLocalLockKey = useCallback(() => {
//     if (!user || !turf?.id) return "";
//     const userId = getCurrentUserId(user);
//     const email = String(user.email ?? "")
//       .trim()
//       .toLowerCase();
//     const identity = userId ? `id:${userId}` : `email:${email}`;
//     return `turf-review-lock:${identity}:turf:${turf.id}`;
//   }, [user, turf?.id]);

//   const readLocalLock = useCallback(() => {
//     const key = getLocalLockKey();
//     if (!key) return false;
//     return localStorage.getItem(key) === "1";
//   }, [getLocalLockKey]);

//   const setLocalLock = useCallback(
//     (locked) => {
//       const key = getLocalLockKey();
//       if (!key) return;
//       if (locked) {
//         localStorage.setItem(key, "1");
//       } else {
//         localStorage.removeItem(key);
//       }
//       setHasLocalReviewLock(locked);
//     },
//     [getLocalLockKey],
//   );

//   const loadReviews = useCallback(async () => {
//     if (!turf?.id) return;

//     setLoading(true);
//     setError("");
//     try {
//       const list = await fetchTurfReviews(turf.id);
//       setReviews(list);
//       if (onSummaryChange) {
//         onSummaryChange(turf.id, computeReviewSummary(list));
//       }
//     } catch (err) {
//       setReviews([]);
//       setError(err?.message || "Failed to load reviews.");
//     } finally {
//       setLoading(false);
//     }
//   }, [turf?.id, onSummaryChange]);

//   const loadUsers = useCallback(async () => {
//     try {
//       const res = await fetch("/api/users/");
//       const data = await res.json();

//       const map = {};

//       // Handle your API response structure
//       if (data?.status === true && Array.isArray(data.users)) {
//         data.users.forEach((user) => {
//           if (user.id) {
//             map[user.id] = user;
//           }
//         });
//       } else if (Array.isArray(data)) {
//         data.forEach((user) => {
//           if (user.id) map[user.id] = user;
//         });
//       }

//       setUserMap(map);
//     } catch (err) {
//       console.error("Failed to load users", err);
//     }
//   }, []);

//   useEffect(() => {
//     if (!isOpen || !turf?.id) return;

//     let isCancelled = false;

//     const initialize = async () => {
//       setComment("");
//       setRating(5);
//       setIsAddReviewOpen(true);
//       setEditingReviewId(null);
//       setEditingComment("");
//       setEditingRating(5);
//       setHasLocalReviewLock(readLocalLock());
//       setError("");
//       setSuccessMessage("");

//       setLoading(true);

//       try {
//         const list = await fetchTurfReviews(turf.id);

//         if (!isCancelled) {
//           setReviews(list);
//           onSummaryChange?.(turf.id, computeReviewSummary(list));
//         }
//       } catch (err) {
//         if (!isCancelled) {
//           setReviews([]);
//           setError(err?.message || "Failed to load reviews.");
//         }
//       } finally {
//         if (!isCancelled) {
//           setLoading(false);
//         }
//       }
//     };

//     initialize();
//     loadUsers();

//     return () => {
//       isCancelled = true;
//     };
//   }, [isOpen, turf?.id, loadUsers, readLocalLock, onSummaryChange]);

//   useEffect(() => {
//     if (myReview) {
//       setLocalLock(true);
//     }
//   }, [myReview, setLocalLock]);

//   useEffect(() => {
//     if (!isOpen) return undefined;
//     const originalOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     return () => {
//       document.body.style.overflow = originalOverflow;
//     };
//   }, [isOpen]);

//   useEffect(() => {
//     if (!isOpen) return undefined;
//     const handleKeyDown = (event) => {
//       if (event.key === "Escape") {
//         onClose?.();
//       }
//     };
//     window.addEventListener("keydown", handleKeyDown);
//     return () => window.removeEventListener("keydown", handleKeyDown);
//   }, [isOpen, onClose]);

//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     // Auth Guard
//     if (!user) {
//       handleLoginSignup();
//       return;
//     }

//     // Validate rating
//     if (rating < 1 || rating > 5) {
//       setError("Please select a valid rating between 1 and 5.");
//       return;
//     }

//     // Validate comment
//     if (!comment.trim()) {
//       setError("Please enter a comment.");
//       return;
//     }

//     if (comment.trim().length > MAX_COMMENT_LENGTH) {
//       setError(`Comment must be less than ${MAX_COMMENT_LENGTH} characters.`);
//       return;
//     }

//     // Duplicate Guard
//     if (myReview || hasLocalReviewLock) {
//       setError(DUPLICATE_REVIEW_MESSAGE);
//       return;
//     }

//     setSubmitting(true);
//     setError("");

//     try {
//       await createTurfReview({
//         turfId: turf.id,
//         rating: Number(rating),
//         comment: comment.trim(),
//       });

//       setComment("");
//       setRating(5);
//       setIsAddReviewOpen(false);
//       setLocalLock(true);
//       await loadReviews();

//       setSuccessMessage("Review submitted successfully!");
//       setTimeout(() => setSuccessMessage(""), 3000);
//     } catch (err) {
//       setError(err?.message || "Failed to add review.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleDelete = async (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     // Add confirmation dialog
//     if (!window.confirm("Are you sure you want to delete this review?")) {
//       return;
//     }

//     setDeletingReviewId(review.reviewId);
//     setError("");
//     try {
//       await deleteTurfReview({ turfId: turf.id, reviewId: review.reviewId });
//       setLocalLock(false);
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to delete review.");
//     } finally {
//       setDeletingReviewId(null);
//     }
//   };

//   const handleEditStart = (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     setEditingReviewId(review.reviewId);
//     setEditingRating(Number(review.rating) || 5);
//     setEditingComment(review.comment || "");
//     setError("");
//   };

//   const handleEditCancel = () => {
//     setEditingReviewId(null);
//     setEditingRating(5);
//     setEditingComment("");
//     setError("");
//   };

//   const handleEditSave = async (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     // Validate editing inputs
//     if (editingRating < 1 || editingRating > 5) {
//       setError("Please select a valid rating between 1 and 5.");
//       return;
//     }

//     if (!editingComment.trim()) {
//       setError("Please enter a comment.");
//       return;
//     }

//     if (editingComment.trim().length > MAX_COMMENT_LENGTH) {
//       setError(`Comment must be less than ${MAX_COMMENT_LENGTH} characters.`);
//       return;
//     }

//     setUpdatingReviewId(review.reviewId);
//     setError("");
//     try {
//       await updateTurfReview({
//         turfId: turf.id,
//         reviewId: review.reviewId,
//         rating: editingRating,
//         comment: editingComment,
//       });
//       handleEditCancel();
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to update review.");
//     } finally {
//       setUpdatingReviewId(null);
//     }
//   };

//   const handleLoginSignup = () => {
//     if (onClose) onClose();
//     dispatch(openAuthModal());
//   };

//   const getDisplayUserName = (review, isOwnReview) => {
//     // First, try to get from userMap (available to everyone, logged in or not)
//     if (review.userId && userMap[review.userId]) {
//       const reviewUser = userMap[review.userId];
//       const firstName = reviewUser.first_name?.trim();
//       const lastName = reviewUser.last_name?.trim();
//       const fullName = [firstName, lastName].filter(Boolean).join(" ");

//       if (fullName) return fullName;
//       if (reviewUser.username?.trim()) return reviewUser.username.trim();
//       if (reviewUser.email) return reviewUser.email.split("@")[0];
//     }

//     // Check if the review has user data embedded
//     if (review.user) {
//       const firstName = review.user.first_name?.trim();
//       const lastName = review.user.last_name?.trim();
//       const fullName = [firstName, lastName].filter(Boolean).join(" ");

//       if (fullName) return fullName;
//       if (review.user.username?.trim()) return review.user.username.trim();
//       if (review.user.email) return review.user.email.split("@")[0];
//     }

//     // Check all possible name fields from the review
//     const nameFields = [
//       review?.userName,
//       review?.name,
//       review?.full_name,
//       review?.display_name,
//       review?.reviewer_name,
//       review?.author_name,
//       review?.created_by_name,
//       review?.user_name,
//       review?.username,
//     ];

//     for (const field of nameFields) {
//       if (
//         field?.trim() &&
//         field.toLowerCase() !== "user" &&
//         field.toLowerCase() !== "anonymous" &&
//         field.toLowerCase() !== "you"
//       ) {
//         return field.trim();
//       }
//     }

//     // Check handle fields
//     if (review?.userHandle?.trim()) return review.userHandle.trim();

//     // Check email fields
//     const emailFields = [review?.userEmail, review?.user_email, review?.email];

//     for (const field of emailFields) {
//       if (field?.trim()) {
//         return field.split("@")[0];
//       }
//     }

//     // Special case for own review when logged in
//     if (user && isOwnReview) {
//       const firstName = user.first_name?.trim();
//       const lastName = user.last_name?.trim();
//       const fullName = [firstName, lastName].filter(Boolean).join(" ");

//       if (fullName) return fullName;
//       if (user.username?.trim()) return user.username.trim();
//       if (user.email) return user.email.split("@")[0];
//       return "You";
//     }

//     // Final fallback
//     return "Anonymous";
//   };

//   if (!isOpen || !turf) return null;

//   const fallbackAverage = Number(turf.average_rating) || 0;
//   const fallbackCount = Number(turf.review_count) || 0;
//   const average = summary.count > 0 ? summary.average : fallbackAverage;
//   const count = summary.count > 0 ? summary.count : fallbackCount;
//   const isDuplicateReviewError = error === DUPLICATE_REVIEW_MESSAGE;

//   return (
//     <div
//       className="fixed inset-0 z-100 flex items-end justify-center overflow-y-auto bg-black/70 p-2 sm:items-center sm:p-4"
//       onClick={onClose}
//       role="dialog"
//       aria-modal="true"
//       aria-labelledby="review-modal-title"
//     >
//       <div
//         className="flex max-h-[95dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:max-h-[calc(100vh-2rem)] sm:rounded-2xl"
//         onClick={(event) => event.stopPropagation()}
//       >
//         <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
//           <div>
//             <h2
//               id="review-modal-title"
//               className="wrap-break-word text-lg font-semibold text-gray-900 sm:text-xl"
//             >
//               Reviews - {turf.name || "Turf"}
//             </h2>
//             <p className="mt-1 text-sm text-gray-600">
//               <span className="text-yellow-500">
//                 {buildStarRating(average)}
//               </span>{" "}
//               {formatRatingLabel(average)}/5 ({count} reviews)
//             </p>
//           </div>
//           <button
//             type="button"
//             onClick={onClose}
//             aria-label="Close reviews modal"
//             className="self-start rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
//           >
//             Close
//           </button>
//         </div>

//         <div className="grid gap-5 overflow-y-auto p-4 sm:p-5 md:grid-cols-2">
//           <section>
//             <h3 className="text-base font-semibold text-gray-900">
//               Add your review
//             </h3>
//             {!user ? (
//               <div className="mt-3 rounded-xl border border-yellow-300 bg-yellow-50 p-3">
//                 <p className="text-sm text-yellow-800">
//                   Login required to submit a rating and comment.
//                 </p>
//                 <button
//                   type="button"
//                   onClick={handleLoginSignup}
//                   className="mt-3 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
//                 >
//                   Login / Signup
//                 </button>
//               </div>
//             ) : (
//               <div className="mt-3 space-y-3">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     if (myReview || hasLocalReviewLock) {
//                       setError(DUPLICATE_REVIEW_MESSAGE);
//                       return;
//                     }
//                     setError("");
//                     setIsAddReviewOpen((value) => !value);
//                   }}
//                   className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 hover:cursor-pointer"
//                 >
//                   {isAddReviewOpen ? "Hide Add Review" : "Add Review"}
//                 </button>
//                 {isDuplicateReviewError && (
//                   <p className="text-sm font-medium text-amber-700">
//                     {DUPLICATE_REVIEW_MESSAGE}
//                   </p>
//                 )}

//                 {isAddReviewOpen && !myReview && !hasLocalReviewLock && (
//                   <form onSubmit={handleSubmit} className="space-y-3">
//                     <div>
//                       <label
//                         htmlFor="review-rating"
//                         className="mb-1 block text-sm font-medium text-gray-700"
//                       >
//                         Rating (out of 5)
//                       </label>
//                       <select
//                         id="review-rating"
//                         value={rating}
//                         onChange={(event) =>
//                           setRating(Number(event.target.value))
//                         }
//                         className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                       >
//                         <option value={5}>5 - Excellent</option>
//                         <option value={4}>4 - Good</option>
//                         <option value={3}>3 - Average</option>
//                         <option value={2}>2 - Poor</option>
//                         <option value={1}>1 - Very Poor</option>
//                       </select>
//                     </div>
//                     <div>
//                       <label
//                         htmlFor="review-comment"
//                         className="mb-1 block text-sm font-medium text-gray-700"
//                       >
//                         Comment
//                       </label>
//                       <textarea
//                         id="review-comment"
//                         value={comment}
//                         onChange={(event) => {
//                           const text = event.target.value;
//                           if (text.length <= MAX_COMMENT_LENGTH) {
//                             setComment(text);
//                           }
//                         }}
//                         rows={4}
//                         maxLength={MAX_COMMENT_LENGTH}
//                         placeholder={`Write your review... (max ${MAX_COMMENT_LENGTH} characters)`}
//                         className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                       />
//                       {comment.length > 0 && (
//                         <p className="text-xs text-gray-500 text-right mt-1">
//                           {comment.length}/{MAX_COMMENT_LENGTH}
//                         </p>
//                       )}
//                     </div>
//                     <button
//                       type="submit"
//                       disabled={submitting || loading}
//                       className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                       {submitting ? "Submitting..." : "Submit Review"}
//                     </button>
//                   </form>
//                 )}
//               </div>
//             )}
//           </section>

//           <section>
//             <h3 className="text-base font-semibold text-gray-900">
//               All reviews for this turf
//             </h3>
//             <div className="mt-3 space-y-3 overflow-visible pr-0 md:max-h-[52vh] md:overflow-y-auto md:pr-1">
//               {loading ? (
//                 <p className="text-sm text-gray-500">Loading reviews...</p>
//               ) : reviews.length === 0 ? (
//                 <div className="text-center py-8">
//                   <p className="text-gray-500 mb-2">No reviews yet.</p>
//                   {user && !myReview && !hasLocalReviewLock && (
//                     <p className="text-sm text-gray-400">
//                       Be the first to review this turf!
//                     </p>
//                   )}
//                 </div>
//               ) : (
//                 reviews.map((review) => {
//                   const isOwnReview = doesReviewBelongToUser(review, user);
//                   const displayUserName = getDisplayUserName(
//                     review,
//                     isOwnReview,
//                   );
//                   return (
//                     <article
//                       key={review.id}
//                       className="rounded-xl border border-gray-200 p-3"
//                     >
//                       <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
//                         <div>
//                           <p className="text-sm font-semibold text-gray-900">
//                             {displayUserName}
//                           </p>
//                           <p className="text-sm text-yellow-600">
//                             {buildStarRating(review.rating)}{" "}
//                             {formatRatingLabel(review.rating)}/5
//                           </p>
//                         </div>
//                         <div className="text-left sm:text-right">
//                           {review.createdAt && (
//                             <p className="text-xs text-gray-500">
//                               {formatReviewDate(review.createdAt)}
//                             </p>
//                           )}
//                           {isOwnReview && review.reviewId && (
//                             <div className="mt-2 flex flex-wrap items-center gap-2 sm:justify-end">
//                               <button
//                                 type="button"
//                                 onClick={() => handleEditStart(review)}
//                                 disabled={
//                                   deletingReviewId === review.reviewId ||
//                                   updatingReviewId === review.reviewId
//                                 }
//                                 className="text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-60"
//                               >
//                                 Edit
//                               </button>
//                               <button
//                                 type="button"
//                                 onClick={() => handleDelete(review)}
//                                 disabled={
//                                   deletingReviewId === review.reviewId ||
//                                   updatingReviewId === review.reviewId
//                                 }
//                                 className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-60"
//                               >
//                                 {deletingReviewId === review.reviewId
//                                   ? "Deleting..."
//                                   : "Delete"}
//                               </button>
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                       <p className="mt-2 text-sm text-gray-700">
//                         {review.comment || "No comment provided."}
//                       </p>
//                       {isOwnReview &&
//                         review.reviewId &&
//                         editingReviewId === review.reviewId && (
//                           <div className="mt-3 space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
//                             <div>
//                               <label className="mb-1 block text-xs font-medium text-gray-700">
//                                 Rating
//                               </label>
//                               <select
//                                 value={editingRating}
//                                 onChange={(event) =>
//                                   setEditingRating(Number(event.target.value))
//                                 }
//                                 className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                               >
//                                 <option value={5}>5 - Excellent</option>
//                                 <option value={4}>4 - Good</option>
//                                 <option value={3}>3 - Average</option>
//                                 <option value={2}>2 - Poor</option>
//                                 <option value={1}>1 - Very Poor</option>
//                               </select>
//                             </div>
//                             <div>
//                               <label className="mb-1 block text-xs font-medium text-gray-700">
//                                 Comment
//                               </label>
//                               <textarea
//                                 value={editingComment}
//                                 onChange={(event) => {
//                                   const text = event.target.value;
//                                   if (text.length <= MAX_COMMENT_LENGTH) {
//                                     setEditingComment(text);
//                                   }
//                                 }}
//                                 rows={3}
//                                 maxLength={MAX_COMMENT_LENGTH}
//                                 className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                               />
//                               {editingComment.length > 0 && (
//                                 <p className="text-xs text-gray-500 text-right mt-1">
//                                   {editingComment.length}/{MAX_COMMENT_LENGTH}
//                                 </p>
//                               )}
//                             </div>
//                             <div className="flex flex-wrap gap-2">
//                               <button
//                                 type="button"
//                                 onClick={() => handleEditSave(review)}
//                                 disabled={updatingReviewId === review.reviewId}
//                                 className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
//                               >
//                                 {updatingReviewId === review.reviewId
//                                   ? "Saving..."
//                                   : "Save"}
//                               </button>
//                               <button
//                                 type="button"
//                                 onClick={handleEditCancel}
//                                 disabled={updatingReviewId === review.reviewId}
//                                 className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-60"
//                               >
//                                 Cancel
//                               </button>
//                             </div>
//                           </div>
//                         )}
//                     </article>
//                   );
//                 })
//               )}
//             </div>
//           </section>
//         </div>

//         {successMessage && (
//           <p className="border-t border-gray-200 px-4 py-3 text-sm font-medium text-green-600 sm:px-5">
//             {successMessage}
//           </p>
//         )}

//         {error && !isDuplicateReviewError && (
//           <p className="border-t border-gray-200 px-4 py-3 text-sm font-medium text-red-600 sm:px-5">
//             {error}
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }

// export default TurfReviewModal;

// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { openAuthModal } from "../features/auth/authSlice";
// import {
//   computeReviewSummary,
//   createTurfReview,
//   deleteTurfReview,
//   doesReviewBelongToUser,
//   fetchTurfReviews,
//   formatReviewDate,
//   getCurrentUserId,
//   updateTurfReview,
// } from "../services/reviewApi";

// const buildStarRating = (rating) => {
//   const rounded = Math.round(Number(rating) || 0);
//   return Array.from({ length: 5 }, (_, index) =>
//     index < rounded ? "\u2605" : "\u2606",
//   ).join("");
// };

// const formatRatingLabel = (value) => {
//   const safeValue = Number(value) || 0;
//   return Number.isInteger(safeValue) ? String(safeValue) : safeValue.toFixed(1);
// };

// const DUPLICATE_REVIEW_MESSAGE = "You have already added a review";
// const MAX_COMMENT_LENGTH = 500;

// function TurfReviewModal({ turf, isOpen, onClose, onSummaryChange }) {
//   const dispatch = useDispatch();
//   const user = useSelector((state) => state.auth.user);

//   const [reviews, setReviews] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [submitting, setSubmitting] = useState(false);
//   const [updatingReviewId, setUpdatingReviewId] = useState(null);
//   const [deletingReviewId, setDeletingReviewId] = useState(null);
//   const [rating, setRating] = useState(5);
//   const [comment, setComment] = useState("");
//   const [isAddReviewOpen, setIsAddReviewOpen] = useState(false);
//   const [editingReviewId, setEditingReviewId] = useState(null);
//   const [editingRating, setEditingRating] = useState(5);
//   const [editingComment, setEditingComment] = useState("");
//   const [hasLocalReviewLock, setHasLocalReviewLock] = useState(false);
//   const [error, setError] = useState("");
//   const [successMessage, setSuccessMessage] = useState("");
//   const [userMap, setUserMap] = useState({});

//   const summary = useMemo(() => computeReviewSummary(reviews), [reviews]);

//   const myReview = useMemo(() => {
//     if (!user) return null;
//     return (
//       reviews.find((review) => doesReviewBelongToUser(review, user)) || null
//     );
//   }, [reviews, user]);

//   const getLocalLockKey = useCallback(() => {
//     if (!user || !turf?.id) return "";
//     const userId = getCurrentUserId(user);
//     const email = String(user.email ?? "")
//       .trim()
//       .toLowerCase();
//     const identity = userId ? `id:${userId}` : `email:${email}`;
//     return `turf-review-lock:${identity}:turf:${turf.id}`;
//   }, [user, turf?.id]);

//   const readLocalLock = useCallback(() => {
//     const key = getLocalLockKey();
//     if (!key) return false;
//     return localStorage.getItem(key) === "1";
//   }, [getLocalLockKey]);

//   const setLocalLock = useCallback(
//     (locked) => {
//       const key = getLocalLockKey();
//       if (!key) return;
//       if (locked) {
//         localStorage.setItem(key, "1");
//       } else {
//         localStorage.removeItem(key);
//       }
//       setHasLocalReviewLock(locked);
//     },
//     [getLocalLockKey],
//   );

//   const loadReviews = useCallback(async () => {
//     if (!turf?.id) return;

//     setLoading(true);
//     setError("");
//     try {
//       const list = await fetchTurfReviews(turf.id);
//       setReviews(list);
//       if (onSummaryChange) {
//         onSummaryChange(turf.id, computeReviewSummary(list));
//       }
//     } catch (err) {
//       setReviews([]);
//       setError(err?.message || "Failed to load reviews.");
//     } finally {
//       setLoading(false);
//     }
//   }, [turf?.id, onSummaryChange]);

//   // const loadUsers = useCallback(async () => {
//   //   try {
//   //     const res = await fetch("/api/users/");
//   //     const data = await res.json();

//   //     const map = {};

//   //     // Handle your API response structure
//   //     if (data?.status === true && Array.isArray(data.users)) {
//   //       data.users.forEach((user) => {
//   //         if (user.id) {
//   //           map[user.id] = user;
//   //         }
//   //       });
//   //     } else if (Array.isArray(data)) {
//   //       data.forEach((user) => {
//   //         if (user.id) map[user.id] = user;
//   //       });
//   //     } else if (data?.results && Array.isArray(data.results)) {
//   //       data.results.forEach((user) => {
//   //         if (user.id) map[user.id] = user;
//   //       });
//   //     }

//   //     setUserMap(map);
//   //     console.log("Loaded users:", map); // For debugging
//   //   } catch (err) {
//   //     console.error("Failed to load users", err);
//   //   }
//   // }, []);

// const loadUsers = useCallback(async () => {
//   try {
//     const res = await fetch("/api/users/");
//     const data = await res.json();

//     console.log("Users API response:", data); // Debug: Check what you're getting

//     const map = {};

//     // Handle different API response structures
//     if (data?.status === true && Array.isArray(data.users)) {
//       // Your format: { status: true, count: 3, users: [...] }
//       data.users.forEach((user) => {
//         if (user.id) {
//           map[user.id] = user;
//         }
//       });
//     } else if (Array.isArray(data)) {
//       // Direct array format
//       data.forEach((user) => {
//         if (user.id) map[user.id] = user;
//       });
//     } else if (data?.results && Array.isArray(data.results)) {
//       // Paginated format
//       data.results.forEach((user) => {
//         if (user.id) map[user.id] = user;
//       });
//     } else if (data?.data && Array.isArray(data.data)) {
//       // Another common format
//       data.data.forEach((user) => {
//         if (user.id) map[user.id] = user;
//       });
//     }

//     console.log("UserMap created:", map); // Debug: Check if users are mapped correctly
//     setUserMap(map);
//   } catch (err) {
//     console.error("Failed to load users", err);
//   }
// }, []);

// useEffect(() => {
//   if (reviews.length > 0) {
//     console.log("First review structure:", reviews[0]);
//     console.log("All reviews:", reviews);
//   }
// }, [reviews]);

//   useEffect(() => {
//     if (!isOpen || !turf?.id) return;

//     let isCancelled = false;

//     const initialize = async () => {
//       setComment("");
//       setRating(5);
//       setIsAddReviewOpen(true);
//       setEditingReviewId(null);
//       setEditingComment("");
//       setEditingRating(5);
//       setHasLocalReviewLock(readLocalLock());
//       setError("");
//       setSuccessMessage("");

//       setLoading(true);

//       try {
//         const list = await fetchTurfReviews(turf.id);

//         if (!isCancelled) {
//           setReviews(list);
//           onSummaryChange?.(turf.id, computeReviewSummary(list));
//         }
//       } catch (err) {
//         if (!isCancelled) {
//           setReviews([]);
//           setError(err?.message || "Failed to load reviews.");
//         }
//       } finally {
//         if (!isCancelled) {
//           setLoading(false);
//         }
//       }
//     };

//     initialize();
//     loadUsers();

//     return () => {
//       isCancelled = true;
//     };
//   }, [isOpen, turf?.id, loadUsers, readLocalLock, onSummaryChange]);

//   useEffect(() => {
//     if (myReview) {
//       setLocalLock(true);
//     }
//   }, [myReview, setLocalLock]);

//   useEffect(() => {
//     if (!isOpen) return undefined;
//     const originalOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     return () => {
//       document.body.style.overflow = originalOverflow;
//     };
//   }, [isOpen]);

//   useEffect(() => {
//     if (!isOpen) return undefined;
//     const handleKeyDown = (event) => {
//       if (event.key === "Escape") {
//         onClose?.();
//       }
//     };
//     window.addEventListener("keydown", handleKeyDown);
//     return () => window.removeEventListener("keydown", handleKeyDown);
//   }, [isOpen, onClose]);

//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     // Auth Guard
//     if (!user) {
//       handleLoginSignup();
//       return;
//     }

//     // Validate rating
//     if (rating < 1 || rating > 5) {
//       setError("Please select a valid rating between 1 and 5.");
//       return;
//     }

//     // Validate comment
//     if (!comment.trim()) {
//       setError("Please enter a comment.");
//       return;
//     }

//     if (comment.trim().length > MAX_COMMENT_LENGTH) {
//       setError(`Comment must be less than ${MAX_COMMENT_LENGTH} characters.`);
//       return;
//     }

//     // Duplicate Guard
//     if (myReview || hasLocalReviewLock) {
//       setError(DUPLICATE_REVIEW_MESSAGE);
//       return;
//     }

//     setSubmitting(true);
//     setError("");

//     try {
//       await createTurfReview({
//         turfId: turf.id,
//         rating: Number(rating),
//         comment: comment.trim(),
//       });

//       setComment("");
//       setRating(5);
//       setIsAddReviewOpen(false);
//       setLocalLock(true);
//       await loadReviews();

//       setSuccessMessage("Review submitted successfully!");
//       setTimeout(() => setSuccessMessage(""), 3000);
//     } catch (err) {
//       setError(err?.message || "Failed to add review.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleDelete = async (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     // Add confirmation dialog
//     if (!window.confirm("Are you sure you want to delete this review?")) {
//       return;
//     }

//     setDeletingReviewId(review.reviewId);
//     setError("");
//     try {
//       await deleteTurfReview({ turfId: turf.id, reviewId: review.reviewId });
//       setLocalLock(false);
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to delete review.");
//     } finally {
//       setDeletingReviewId(null);
//     }
//   };

//   const handleEditStart = (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     setEditingReviewId(review.reviewId);
//     setEditingRating(Number(review.rating) || 5);
//     setEditingComment(review.comment || "");
//     setError("");
//   };

//   const handleEditCancel = () => {
//     setEditingReviewId(null);
//     setEditingRating(5);
//     setEditingComment("");
//     setError("");
//   };

//   const handleEditSave = async (review) => {
//     const isOwnReview = doesReviewBelongToUser(review, user);
//     if (!isOwnReview || !review.reviewId) return;

//     // Validate editing inputs
//     if (editingRating < 1 || editingRating > 5) {
//       setError("Please select a valid rating between 1 and 5.");
//       return;
//     }

//     if (!editingComment.trim()) {
//       setError("Please enter a comment.");
//       return;
//     }

//     if (editingComment.trim().length > MAX_COMMENT_LENGTH) {
//       setError(`Comment must be less than ${MAX_COMMENT_LENGTH} characters.`);
//       return;
//     }

//     setUpdatingReviewId(review.reviewId);
//     setError("");
//     try {
//       await updateTurfReview({
//         turfId: turf.id,
//         reviewId: review.reviewId,
//         rating: editingRating,
//         comment: editingComment,
//       });
//       handleEditCancel();
//       await loadReviews();
//     } catch (err) {
//       setError(err?.message || "Failed to update review.");
//     } finally {
//       setUpdatingReviewId(null);
//     }
//   };

//   const handleLoginSignup = () => {
//     if (onClose) onClose();
//     dispatch(openAuthModal());
//   };

//   // const getDisplayUserName = (review, isOwnReview) => {
//   //   // First, try to get from userMap (available to everyone, logged in or not)
//   //   if (review.userId && userMap[review.userId]) {
//   //     const reviewUser = userMap[review.userId];
//   //     const firstName = reviewUser.first_name?.trim();
//   //     const lastName = reviewUser.last_name?.trim();
//   //     const fullName = [firstName, lastName].filter(Boolean).join(" ");

//   //     if (fullName) return fullName;
//   //     if (reviewUser.username?.trim()) return reviewUser.username.trim();
//   //     if (reviewUser.email) return reviewUser.email.split("@")[0];
//   //   }

//   //   // Check if the review has user data embedded
//   //   if (review.user) {
//   //     const firstName = review.user.first_name?.trim();
//   //     const lastName = review.user.last_name?.trim();
//   //     const fullName = [firstName, lastName].filter(Boolean).join(" ");

//   //     if (fullName) return fullName;
//   //     if (review.user.username?.trim()) return review.user.username.trim();
//   //     if (review.user.email) return review.user.email.split("@")[0];
//   //   }

//   //   // Use the userName field that's already normalized by reviewApi
//   //   if (
//   //     review.userName?.trim() &&
//   //     review.userName.toLowerCase() !== "user" &&
//   //     review.userName.toLowerCase() !== "anonymous"
//   //   ) {
//   //     return review.userName.trim();
//   //   }

//   //   // Check handle fields
//   //   if (review?.userHandle?.trim()) return review.userHandle.trim();

//   //   // Check email fields
//   //   const emailFields = [review?.userEmail, review?.user_email, review?.email];

//   //   for (const field of emailFields) {
//   //     if (field?.trim()) {
//   //       return field.split("@")[0];
//   //     }
//   //   }

//   //   // Special case for own review when logged in
//   //   if (user && isOwnReview) {
//   //     const firstName = user.first_name?.trim();
//   //     const lastName = user.last_name?.trim();
//   //     const fullName = [firstName, lastName].filter(Boolean).join(" ");

//   //     if (fullName) return fullName;
//   //     if (user.username?.trim()) return user.username.trim();
//   //     if (user.email) return user.email.split("@")[0];
//   //     return "You";
//   //   }

//   //   // Final fallback
//   //   return "Anonymous";
//   // };

//   const getDisplayUserName = (review, isOwnReview) => {
//     console.log("Getting name for review:", review); // Debug

//     // First, try to get from userMap (available to everyone, logged in or not)
//     if (review.userId) {
//       console.log("Review userId:", review.userId);
//       console.log("UserMap entry:", userMap[review.userId]);

//       if (userMap[review.userId]) {
//         const reviewUser = userMap[review.userId];
//         const firstName = reviewUser.first_name?.trim();
//         const lastName = reviewUser.last_name?.trim();
//         const fullName = [firstName, lastName].filter(Boolean).join(" ");

//         if (fullName) {
//           console.log("Found name from userMap:", fullName);
//           return fullName;
//         }
//         if (reviewUser.username?.trim()) {
//           console.log("Found username from userMap:", reviewUser.username);
//           return reviewUser.username.trim();
//         }
//         if (reviewUser.email) {
//           const emailPrefix = reviewUser.email.split("@")[0];
//           console.log("Found email from userMap:", emailPrefix);
//           return emailPrefix;
//         }
//       }
//     }

//     // Check if the review has user data embedded
//     if (review.user) {
//       console.log("Review has embedded user:", review.user);
//       const firstName = review.user.first_name?.trim();
//       const lastName = review.user.last_name?.trim();
//       const fullName = [firstName, lastName].filter(Boolean).join(" ");

//       if (fullName) {
//         console.log("Found name from embedded user:", fullName);
//         return fullName;
//       }
//       if (review.user.username?.trim()) {
//         console.log("Found username from embedded user:", review.user.username);
//         return review.user.username.trim();
//       }
//       if (review.user.email) {
//         const emailPrefix = review.user.email.split("@")[0];
//         console.log("Found email from embedded user:", emailPrefix);
//         return emailPrefix;
//       }
//     }

//     // Use the userName field that's already normalized by reviewApi
//     if (review.userName?.trim()) {
//       const userName = review.userName.trim();
//       if (
//         userName.toLowerCase() !== "user" &&
//         userName.toLowerCase() !== "anonymous"
//       ) {
//         console.log("Found userName field:", userName);
//         return userName;
//       }
//     }

//     // Check handle fields
//     if (review?.userHandle?.trim()) {
//       console.log("Found userHandle:", review.userHandle);
//       return review.userHandle.trim();
//     }

//     // Check email fields
//     const emailFields = [review?.userEmail, review?.user_email, review?.email];

//     for (const field of emailFields) {
//       if (field?.trim()) {
//         const emailPrefix = field.split("@")[0];
//         console.log("Found email field:", emailPrefix);
//         return emailPrefix;
//       }
//     }

//     // Special case for own review when logged in
//     if (user && isOwnReview) {
//       const firstName = user.first_name?.trim();
//       const lastName = user.last_name?.trim();
//       const fullName = [firstName, lastName].filter(Boolean).join(" ");

//       if (fullName) {
//         console.log("Found own name:", fullName);
//         return fullName;
//       }
//       if (user.username?.trim()) {
//         console.log("Found own username:", user.username);
//         return user.username.trim();
//       }
//       if (user.email) {
//         const emailPrefix = user.email.split("@")[0];
//         console.log("Found own email:", emailPrefix);
//         return emailPrefix;
//       }
//       return "You";
//     }

//     console.log("No name found, returning Anonymous");
//     return "Anonymous";
//   };

//   if (!isOpen || !turf) return null;

//   const fallbackAverage = Number(turf.average_rating) || 0;
//   const fallbackCount = Number(turf.review_count) || 0;
//   const average = summary.count > 0 ? summary.average : fallbackAverage;
//   const count = summary.count > 0 ? summary.count : fallbackCount;
//   const isDuplicateReviewError = error === DUPLICATE_REVIEW_MESSAGE;

//   return (
//     <div
//       className="fixed inset-0 z-100 flex items-end justify-center overflow-y-auto bg-black/70 p-2 sm:items-center sm:p-4"
//       onClick={onClose}
//       role="dialog"
//       aria-modal="true"
//       aria-labelledby="review-modal-title"
//     >
//       <div
//         className="flex max-h-[95dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:max-h-[calc(100vh-2rem)] sm:rounded-2xl"
//         onClick={(event) => event.stopPropagation()}
//       >
//         <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
//           <div>
//             <h2
//               id="review-modal-title"
//               className="wrap-break-word text-lg font-semibold text-gray-900 sm:text-xl"
//             >
//               Reviews - {turf.name || "Turf"}
//             </h2>
//             <p className="mt-1 text-sm text-gray-600">
//               <span className="text-yellow-500">
//                 {buildStarRating(average)}
//               </span>{" "}
//               {formatRatingLabel(average)}/5 ({count} reviews)
//             </p>
//           </div>
//           <button
//             type="button"
//             onClick={onClose}
//             aria-label="Close reviews modal"
//             className="self-start rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
//           >
//             Close
//           </button>
//         </div>

//         <div className="grid gap-5 overflow-y-auto p-4 sm:p-5 md:grid-cols-2">
//           <section>
//             <h3 className="text-base font-semibold text-gray-900">
//               Add your review
//             </h3>
//             {!user ? (
//               <div className="mt-3 rounded-xl border border-yellow-300 bg-yellow-50 p-3">
//                 <p className="text-sm text-yellow-800">
//                   Login required to submit a rating and comment.
//                 </p>
//                 <button
//                   type="button"
//                   onClick={handleLoginSignup}
//                   className="mt-3 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
//                 >
//                   Login / Signup
//                 </button>
//               </div>
//             ) : (
//               <div className="mt-3 space-y-3">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     if (myReview || hasLocalReviewLock) {
//                       setError(DUPLICATE_REVIEW_MESSAGE);
//                       return;
//                     }
//                     setError("");
//                     setIsAddReviewOpen((value) => !value);
//                   }}
//                   className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 hover:cursor-pointer"
//                 >
//                   {isAddReviewOpen ? "Hide Add Review" : "Add Review"}
//                 </button>
//                 {isDuplicateReviewError && (
//                   <p className="text-sm font-medium text-amber-700">
//                     {DUPLICATE_REVIEW_MESSAGE}
//                   </p>
//                 )}

//                 {isAddReviewOpen && !myReview && !hasLocalReviewLock && (
//                   <form onSubmit={handleSubmit} className="space-y-3">
//                     <div>
//                       <label
//                         htmlFor="review-rating"
//                         className="mb-1 block text-sm font-medium text-gray-700"
//                       >
//                         Rating (out of 5)
//                       </label>
//                       <select
//                         id="review-rating"
//                         value={rating}
//                         onChange={(event) =>
//                           setRating(Number(event.target.value))
//                         }
//                         className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                       >
//                         <option value={5}>5 - Excellent</option>
//                         <option value={4}>4 - Good</option>
//                         <option value={3}>3 - Average</option>
//                         <option value={2}>2 - Poor</option>
//                         <option value={1}>1 - Very Poor</option>
//                       </select>
//                     </div>
//                     <div>
//                       <label
//                         htmlFor="review-comment"
//                         className="mb-1 block text-sm font-medium text-gray-700"
//                       >
//                         Comment
//                       </label>
//                       <textarea
//                         id="review-comment"
//                         value={comment}
//                         onChange={(event) => {
//                           const text = event.target.value;
//                           if (text.length <= MAX_COMMENT_LENGTH) {
//                             setComment(text);
//                           }
//                         }}
//                         rows={4}
//                         maxLength={MAX_COMMENT_LENGTH}
//                         placeholder={`Write your review... (max ${MAX_COMMENT_LENGTH} characters)`}
//                         className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                       />
//                       {comment.length > 0 && (
//                         <p className="text-xs text-gray-500 text-right mt-1">
//                           {comment.length}/{MAX_COMMENT_LENGTH}
//                         </p>
//                       )}
//                     </div>
//                     <button
//                       type="submit"
//                       disabled={submitting || loading}
//                       className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                       {submitting ? "Submitting..." : "Submit Review"}
//                     </button>
//                   </form>
//                 )}
//               </div>
//             )}
//           </section>

//           <section>
//             <h3 className="text-base font-semibold text-gray-900">
//               All reviews for this turf
//             </h3>
//             <div className="mt-3 space-y-3 overflow-visible pr-0 md:max-h-[52vh] md:overflow-y-auto md:pr-1">
//               {loading ? (
//                 <p className="text-sm text-gray-500">Loading reviews...</p>
//               ) : reviews.length === 0 ? (
//                 <div className="text-center py-8">
//                   <p className="text-gray-500 mb-2">No reviews yet.</p>
//                   {user && !myReview && !hasLocalReviewLock && (
//                     <p className="text-sm text-gray-400">
//                       Be the first to review this turf!
//                     </p>
//                   )}
//                 </div>
//               ) : (
//                 reviews.map((review) => {
//                   const isOwnReview = doesReviewBelongToUser(review, user);
//                   const displayUserName = getDisplayUserName(
//                     review,
//                     isOwnReview,
//                   );
//                   return (
//                     <article
//                       key={review.id}
//                       className="rounded-xl border border-gray-200 p-3"
//                     >
//                       <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
//                         <div>
//                           <p className="text-sm font-semibold text-gray-900">
//                             {displayUserName}
//                           </p>
//                           <p className="text-sm text-yellow-600">
//                             {buildStarRating(review.rating)}{" "}
//                             {formatRatingLabel(review.rating)}/5
//                           </p>
//                         </div>
//                         <div className="text-left sm:text-right">
//                           {review.createdAt && (
//                             <p className="text-xs text-gray-500">
//                               {formatReviewDate(review.createdAt)}
//                             </p>
//                           )}
//                           {isOwnReview && review.reviewId && (
//                             <div className="mt-2 flex flex-wrap items-center gap-2 sm:justify-end">
//                               <button
//                                 type="button"
//                                 onClick={() => handleEditStart(review)}
//                                 disabled={
//                                   deletingReviewId === review.reviewId ||
//                                   updatingReviewId === review.reviewId
//                                 }
//                                 className="text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-60"
//                               >
//                                 Edit
//                               </button>
//                               <button
//                                 type="button"
//                                 onClick={() => handleDelete(review)}
//                                 disabled={
//                                   deletingReviewId === review.reviewId ||
//                                   updatingReviewId === review.reviewId
//                                 }
//                                 className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-60"
//                               >
//                                 {deletingReviewId === review.reviewId
//                                   ? "Deleting..."
//                                   : "Delete"}
//                               </button>
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                       <p className="mt-2 text-sm text-gray-700">
//                         {review.comment || "No comment provided."}
//                       </p>
//                       {isOwnReview &&
//                         review.reviewId &&
//                         editingReviewId === review.reviewId && (
//                           <div className="mt-3 space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
//                             <div>
//                               <label className="mb-1 block text-xs font-medium text-gray-700">
//                                 Rating
//                               </label>
//                               <select
//                                 value={editingRating}
//                                 onChange={(event) =>
//                                   setEditingRating(Number(event.target.value))
//                                 }
//                                 className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                               >
//                                 <option value={5}>5 - Excellent</option>
//                                 <option value={4}>4 - Good</option>
//                                 <option value={3}>3 - Average</option>
//                                 <option value={2}>2 - Poor</option>
//                                 <option value={1}>1 - Very Poor</option>
//                               </select>
//                             </div>
//                             <div>
//                               <label className="mb-1 block text-xs font-medium text-gray-700">
//                                 Comment
//                               </label>
//                               <textarea
//                                 value={editingComment}
//                                 onChange={(event) => {
//                                   const text = event.target.value;
//                                   if (text.length <= MAX_COMMENT_LENGTH) {
//                                     setEditingComment(text);
//                                   }
//                                 }}
//                                 rows={3}
//                                 maxLength={MAX_COMMENT_LENGTH}
//                                 className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
//                               />
//                               {editingComment.length > 0 && (
//                                 <p className="text-xs text-gray-500 text-right mt-1">
//                                   {editingComment.length}/{MAX_COMMENT_LENGTH}
//                                 </p>
//                               )}
//                             </div>
//                             <div className="flex flex-wrap gap-2">
//                               <button
//                                 type="button"
//                                 onClick={() => handleEditSave(review)}
//                                 disabled={updatingReviewId === review.reviewId}
//                                 className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
//                               >
//                                 {updatingReviewId === review.reviewId
//                                   ? "Saving..."
//                                   : "Save"}
//                               </button>
//                               <button
//                                 type="button"
//                                 onClick={handleEditCancel}
//                                 disabled={updatingReviewId === review.reviewId}
//                                 className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-60"
//                               >
//                                 Cancel
//                               </button>
//                             </div>
//                           </div>
//                         )}
//                     </article>
//                   );
//                 })
//               )}
//             </div>
//           </section>
//         </div>

//         {successMessage && (
//           <p className="border-t border-gray-200 px-4 py-3 text-sm font-medium text-green-600 sm:px-5">
//             {successMessage}
//           </p>
//         )}

//         {error && !isDuplicateReviewError && (
//           <p className="border-t border-gray-200 px-4 py-3 text-sm font-medium text-red-600 sm:px-5">
//             {error}
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }

// export default TurfReviewModal;

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { openAuthModal } from "../features/auth/authSlice";
import {
  computeReviewSummary,
  createTurfReview,
  deleteTurfReview,
  doesReviewBelongToUser,
  fetchTurfReviews,
  formatReviewDate,
  getCurrentUserId,
  updateTurfReview,
} from "../services/reviewApi";

const buildStarRating = (rating) => {
  const rounded = Math.round(Number(rating) || 0);
  return Array.from({ length: 5 }, (_, index) =>
    index < rounded ? "\u2605" : "\u2606",
  ).join("");
};

const formatRatingLabel = (value) => {
  const safeValue = Number(value) || 0;
  return Number.isInteger(safeValue) ? String(safeValue) : safeValue.toFixed(1);
};

const DUPLICATE_REVIEW_MESSAGE = "You have already added a review";
const MAX_COMMENT_LENGTH = 500;

function TurfReviewModal({ turf, isOpen, onClose, onSummaryChange }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updatingReviewId, setUpdatingReviewId] = useState(null);
  const [deletingReviewId, setDeletingReviewId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isAddReviewOpen, setIsAddReviewOpen] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editingRating, setEditingRating] = useState(5);
  const [editingComment, setEditingComment] = useState("");
  const [hasLocalReviewLock, setHasLocalReviewLock] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [userMap, setUserMap] = useState({});
  const [usersLoaded, setUsersLoaded] = useState(false);
  const onSummaryChangeRef = useRef(onSummaryChange);

  useEffect(() => {
    onSummaryChangeRef.current = onSummaryChange;
  }, [onSummaryChange]);

  const summary = useMemo(() => computeReviewSummary(reviews), [reviews]);

  const myReview = useMemo(() => {
    if (!user) return null;
    return (
      reviews.find((review) => doesReviewBelongToUser(review, user)) || null
    );
  }, [reviews, user]);

  const getLocalLockKey = useCallback(() => {
    if (!user || !turf?.id) return "";
    const userId = getCurrentUserId(user);
    const email = String(user.email ?? "")
      .trim()
      .toLowerCase();
    const identity = userId ? `id:${userId}` : `email:${email}`;
    return `turf-review-lock:${identity}:turf:${turf.id}`;
  }, [user, turf?.id]);

  const readLocalLock = useCallback(() => {
    const key = getLocalLockKey();
    if (!key) return false;
    return localStorage.getItem(key) === "1";
  }, [getLocalLockKey]);

  const setLocalLock = useCallback(
    (locked) => {
      const key = getLocalLockKey();
      if (!key) return;
      if (locked) {
        localStorage.setItem(key, "1");
      } else {
        localStorage.removeItem(key);
      }
      setHasLocalReviewLock(locked);
    },
    [getLocalLockKey],
  );

  const loadReviews = useCallback(async () => {
    if (!turf?.id) return;

    setLoading(true);
    setError("");
    try {
      const list = await fetchTurfReviews(turf.id);
      console.log("Raw reviews from API:", list); // Debug
      setReviews(list);
      if (onSummaryChangeRef.current) {
        onSummaryChangeRef.current(turf.id, computeReviewSummary(list));
      }
    } catch (err) {
      setReviews([]);
      setError(err?.message || "Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  }, [turf?.id]);

  const loadUsers = useCallback(async () => {
    try {
      console.log("Fetching users from /api/users/...");
      const token =
        localStorage.getItem("access") || localStorage.getItem("access_token");
      const res = await fetch("https://turf-python-project.onrender.com/api/users/", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      const data = await res.json();

      console.log("Users API response:", data); // Debug

      const map = {};

      // Handle different API response structures
      if (data?.status === true && Array.isArray(data.users)) {
        // Your format: { status: true, count: 3, users: [...] }
        console.log("Found users array with", data.users.length, "users");
        data.users.forEach((user) => {
          if (user.id) {
            map[user.id] = user;
            console.log(
              `Mapped user ${user.id}:`,
              user.first_name,
              user.last_name,
            );
          }
        });
      } else if (Array.isArray(data)) {
        // Direct array format
        console.log("Found direct array with", data.length, "users");
        data.forEach((user) => {
          if (user.id) map[user.id] = user;
        });
      } else if (data?.results && Array.isArray(data.results)) {
        // Paginated format
        console.log(
          "Found paginated results with",
          data.results.length,
          "users",
        );
        data.results.forEach((user) => {
          if (user.id) map[user.id] = user;
        });
      } else if (data?.data && Array.isArray(data.data)) {
        // Another common format
        console.log("Found data array with", data.data.length, "users");
        data.data.forEach((user) => {
          if (user.id) map[user.id] = user;
        });
      } else {
        console.log("Unknown response format:", data);
      }

      console.log("UserMap created with", Object.keys(map).length, "users");
      setUserMap(map);
      setUsersLoaded(true);

      try {
        const currentRaw = localStorage.getItem("userDirectoryById");
        const current =
          currentRaw && typeof currentRaw === "string" ? JSON.parse(currentRaw) : {};
        const next = { ...(current && typeof current === "object" ? current : {}) };

        for (const userItem of Object.values(map)) {
          const id = userItem?.id ?? userItem?.user_id ?? userItem?.pk ?? null;
          if (!id) continue;
          const first = String(userItem?.first_name ?? "").trim();
          const last = String(userItem?.last_name ?? "").trim();
          const full = [first, last].filter(Boolean).join(" ").trim();
          const username = String(userItem?.username ?? "").trim();
          const emailPrefix = String(userItem?.email ?? "").split("@")[0].trim();
          const label = full || username || emailPrefix;
          if (!label) continue;
          next[String(id)] = label;
        }

        localStorage.setItem("userDirectoryById", JSON.stringify(next));
      } catch {
        // ignore storage failures
      }
    } catch (err) {
      console.error("Failed to load users", err);
    }
  }, []);

  // Debug effect to log reviews when they change
  useEffect(() => {
    if (reviews.length > 0) {
      console.log("All reviews:", reviews);
      console.log("First review structure:", reviews[0]);
      console.log(
        "User IDs in reviews:",
        reviews.map((r) => r.userId).filter(Boolean),
      );
    }
  }, [reviews]);

  // Debug effect to log userMap when it changes
  useEffect(() => {
    if (Object.keys(userMap).length > 0) {
      console.log("Current userMap:", userMap);
    }
  }, [userMap]);

  useEffect(() => {
    if (!isOpen || !turf?.id) return;

    let isCancelled = false;

    const initialize = async () => {
      setComment("");
      setRating(5);
      setIsAddReviewOpen(true);
      setEditingReviewId(null);
      setEditingComment("");
      setEditingRating(5);
      setHasLocalReviewLock(readLocalLock());
      setError("");
      setSuccessMessage("");

      setLoading(true);

      try {
        const list = await fetchTurfReviews(turf.id);

        if (!isCancelled) {
          setReviews(list);
          onSummaryChangeRef.current?.(turf.id, computeReviewSummary(list));
        }
      } catch (err) {
        if (!isCancelled) {
          setReviews([]);
          setError(err?.message || "Failed to load reviews.");
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    initialize();
    if (isAuthenticated) {
      loadUsers();
    } else {
      setUserMap({});
      setUsersLoaded(false);
    }

    return () => {
      isCancelled = true;
    };
  }, [isOpen, turf?.id, loadUsers, readLocalLock, isAuthenticated]);

  useEffect(() => {
    if (myReview) {
      setLocalLock(true);
    }
  }, [myReview, setLocalLock]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Auth Guard
    if (!user) {
      handleLoginSignup();
      return;
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      setError("Please select a valid rating between 1 and 5.");
      return;
    }

    // Validate comment
    if (!comment.trim()) {
      setError("Please enter a comment.");
      return;
    }

    if (comment.trim().length > MAX_COMMENT_LENGTH) {
      setError(`Comment must be less than ${MAX_COMMENT_LENGTH} characters.`);
      return;
    }

    // Duplicate Guard
    if (myReview || hasLocalReviewLock) {
      setError(DUPLICATE_REVIEW_MESSAGE);
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await createTurfReview({
        turfId: turf.id,
        rating: Number(rating),
        comment: comment.trim(),
      });

      setComment("");
      setRating(5);
      setIsAddReviewOpen(false);
      setLocalLock(true);
      await loadReviews();

      setSuccessMessage("Review submitted successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err?.message || "Failed to add review.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (review) => {
    const isOwnReview = doesReviewBelongToUser(review, user);
    if (!isOwnReview || !review.reviewId) return;

    // Add confirmation dialog
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    setDeletingReviewId(review.reviewId);
    setError("");
    try {
      await deleteTurfReview({ turfId: turf.id, reviewId: review.reviewId });
      setLocalLock(false);
      await loadReviews();
    } catch (err) {
      setError(err?.message || "Failed to delete review.");
    } finally {
      setDeletingReviewId(null);
    }
  };

  const handleEditStart = (review) => {
    const isOwnReview = doesReviewBelongToUser(review, user);
    if (!isOwnReview || !review.reviewId) return;

    setEditingReviewId(review.reviewId);
    setEditingRating(Number(review.rating) || 5);
    setEditingComment(review.comment || "");
    setError("");
  };

  const handleEditCancel = () => {
    setEditingReviewId(null);
    setEditingRating(5);
    setEditingComment("");
    setError("");
  };

  const handleEditSave = async (review) => {
    const isOwnReview = doesReviewBelongToUser(review, user);
    if (!isOwnReview || !review.reviewId) return;

    // Validate editing inputs
    if (editingRating < 1 || editingRating > 5) {
      setError("Please select a valid rating between 1 and 5.");
      return;
    }

    if (!editingComment.trim()) {
      setError("Please enter a comment.");
      return;
    }

    if (editingComment.trim().length > MAX_COMMENT_LENGTH) {
      setError(`Comment must be less than ${MAX_COMMENT_LENGTH} characters.`);
      return;
    }

    setUpdatingReviewId(review.reviewId);
    setError("");
    try {
      await updateTurfReview({
        turfId: turf.id,
        reviewId: review.reviewId,
        rating: editingRating,
        comment: editingComment,
      });
      handleEditCancel();
      await loadReviews();
    } catch (err) {
      setError(err?.message || "Failed to update review.");
    } finally {
      setUpdatingReviewId(null);
    }
  };

  const handleLoginSignup = () => {
    if (onClose) onClose();
    dispatch(openAuthModal());
  };

  const isAnonymousReview = (review) => {
    const normalizedName = String(review?.userName ?? "").trim().toLowerCase();
    if (normalizedName === "anonymous") return true;
    if (!review?.userId && !normalizedName) return true;
    return false;
  };

  const getDisplayUserName = (review, isOwnReview) => {
    console.log("Getting name for review:", review); // Debug

    // If not authenticated, never reveal real names.
    if (!isAuthenticated) {
      return "Anonymous";
    }

    // First, try to get from userMap (available to everyone, logged in or not)
    if (review.userId) {
      console.log("Review userId:", review.userId);
      console.log("UserMap entry:", userMap[review.userId]);

      if (userMap[review.userId]) {
        const reviewUser = userMap[review.userId];
        const firstName = reviewUser.first_name?.trim();
        const lastName = reviewUser.last_name?.trim();
        const fullName = [firstName, lastName].filter(Boolean).join(" ");

        if (fullName) {
          console.log("Found name from userMap:", fullName);
          return fullName;
        }
        if (reviewUser.username?.trim()) {
          console.log("Found username from userMap:", reviewUser.username);
          return reviewUser.username.trim();
        }
        if (reviewUser.email) {
          const emailPrefix = reviewUser.email.split("@")[0];
          console.log("Found email from userMap:", emailPrefix);
          return emailPrefix;
        }
      }
    }

    // Check if the review has user data embedded
    if (review.user) {
      console.log("Review has embedded user:", review.user);
      const firstName = review.user.first_name?.trim();
      const lastName = review.user.last_name?.trim();
      const fullName = [firstName, lastName].filter(Boolean).join(" ");

      if (fullName) {
        console.log("Found name from embedded user:", fullName);
        return fullName;
      }
      if (review.user.username?.trim()) {
        console.log("Found username from embedded user:", review.user.username);
        return review.user.username.trim();
      }
      if (review.user.email) {
        const emailPrefix = review.user.email.split("@")[0];
        console.log("Found email from embedded user:", emailPrefix);
        return emailPrefix;
      }
    }

    // Use the userName field that's already normalized by reviewApi
    if (review.userName?.trim()) {
      const userName = review.userName.trim();
      if (
        userName.toLowerCase() !== "user" &&
        userName.toLowerCase() !== "anonymous"
      ) {
        console.log("Found userName field:", userName);
        return userName;
      }
    }

    // Check handle fields
    if (review?.userHandle?.trim()) {
      console.log("Found userHandle:", review.userHandle);
      return review.userHandle.trim();
    }

    // Check email fields
    const emailFields = [review?.userEmail, review?.user_email, review?.email];

    for (const field of emailFields) {
      if (field?.trim()) {
        const emailPrefix = field.split("@")[0];
        console.log("Found email field:", emailPrefix);
        return emailPrefix;
      }
    }

    // Special case for own review when logged in
    if (user && isOwnReview) {
      const firstName = user.first_name?.trim();
      const lastName = user.last_name?.trim();
      const fullName = [firstName, lastName].filter(Boolean).join(" ");

      if (fullName) {
        console.log("Found own name:", fullName);
        return fullName;
      }
      if (user.username?.trim()) {
        console.log("Found own username:", user.username);
        return user.username.trim();
      }
      if (user.email) {
        const emailPrefix = user.email.split("@")[0];
        console.log("Found own email:", emailPrefix);
        return emailPrefix;
      }
      return "You";
    }

    console.log("No name found, returning Anonymous");
    return "Anonymous";
  };

  if (!isOpen || !turf) return null;

  const fallbackAverage = Number(turf.average_rating) || 0;
  const fallbackCount = Number(turf.review_count) || 0;
  const average = summary.count > 0 ? summary.average : fallbackAverage;
  const count = summary.count > 0 ? summary.count : fallbackCount;
  const isDuplicateReviewError = error === DUPLICATE_REVIEW_MESSAGE;

  return (
    <div
      className="fixed inset-0 z-100 flex items-end justify-center overflow-y-auto bg-black/70 p-2 sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div
        className="flex max-h-[95dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:max-h-[calc(100vh-2rem)] sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Debug info - remove in production */}
        {/* {process.env.NODE_ENV === "development" && (
          <div className="bg-gray-100 p-2 text-xs border-b border-gray-300">
            <div>
              Users loaded: {Object.keys(userMap).length} | Reviews:{" "}
              {reviews.length}
            </div>
            <div>
              User IDs in reviews:{" "}
              {reviews
                .map((r) => r.userId)
                .filter(Boolean)
                .join(", ") || "none"}
            </div>
          </div>
        )} */}

        <div className="flex  gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
          <div>
            <h2
              id="review-modal-title"
              className="wrap-break-word text-lg font-semibold text-gray-900 sm:text-xl"
            >
              Reviews - {turf.name || "Turf"}
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              <span className="text-yellow-500">
                {buildStarRating(average)}
              </span>{" "}
              {formatRatingLabel(average)}/5 ({count} reviews)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reviews modal"
            className="ml-auto self-end rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Close
          </button>
        </div>

        <div className="grid gap-5 overflow-y-auto p-4 sm:p-5 md:grid-cols-2">
          <section>
            <h3 className="text-base font-semibold text-gray-900">
              Add your review
            </h3>
            {!user ? (
              <div className="mt-3 rounded-xl border border-yellow-300 bg-yellow-50 p-3">
                <p className="text-sm text-yellow-800">
                  Login required to submit a rating and comment.
                </p>
                <button
                  type="button"
                  onClick={handleLoginSignup}
                  className="mt-3 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                >
                  Login / Signup
                </button>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    if (myReview || hasLocalReviewLock) {
                      setError(DUPLICATE_REVIEW_MESSAGE);
                      return;
                    }
                    setError("");
                    setIsAddReviewOpen((value) => !value);
                  }}
                  className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 hover:cursor-pointer"
                >
                  {isAddReviewOpen ? "Hide Add Review" : "Add Review"}
                </button>
                {isDuplicateReviewError && (
                  <p className="text-sm font-medium text-amber-700">
                    {DUPLICATE_REVIEW_MESSAGE}
                  </p>
                )}

                {isAddReviewOpen && !myReview && !hasLocalReviewLock && (
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <div>
                      <label
                        htmlFor="review-rating"
                        className="mb-1 block text-sm font-medium text-gray-700"
                      >
                        Rating (out of 5)
                      </label>
                      <select
                        id="review-rating"
                        value={rating}
                        onChange={(event) =>
                          setRating(Number(event.target.value))
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
                      >
                        <option value={5}>5 - Excellent</option>
                        <option value={4}>4 - Good</option>
                        <option value={3}>3 - Average</option>
                        <option value={2}>2 - Poor</option>
                        <option value={1}>1 - Very Poor</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="review-comment"
                        className="mb-1 block text-sm font-medium text-gray-700"
                      >
                        Comment
                      </label>
                      <textarea
                        id="review-comment"
                        value={comment}
                        onChange={(event) => {
                          const text = event.target.value;
                          if (text.length <= MAX_COMMENT_LENGTH) {
                            setComment(text);
                          }
                        }}
                        rows={4}
                        maxLength={MAX_COMMENT_LENGTH}
                        placeholder={`Write your review... (max ${MAX_COMMENT_LENGTH} characters)`}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
                      />
                      {comment.length > 0 && (
                        <p className="text-xs text-gray-500 text-right mt-1">
                          {comment.length}/{MAX_COMMENT_LENGTH}
                        </p>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={submitting || loading}
                      className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? "Submitting..." : "Submit Review"}
                    </button>
                  </form>
                )}
              </div>
            )}
          </section>

          <section>
            <h3 className="text-base font-semibold text-gray-900">
              All reviews for this turf
            </h3>
            <div className="mt-3 space-y-3 overflow-visible pr-0 md:max-h-[52vh] md:overflow-y-auto md:pr-1">
              {loading ? (
                <p className="text-sm text-gray-500">Loading reviews...</p>
              ) : reviews.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-2">No reviews yet.</p>
                  {user && !myReview && !hasLocalReviewLock && (
                    <p className="text-sm text-gray-400">
                      Be the first to review this turf!
                    </p>
                  )}
                </div>
              ) : (
                reviews.map((review) => {
                  const isOwnReview = doesReviewBelongToUser(review, user);
                  const anonymous = isAnonymousReview(review);
                  const displayUserName =
                    isAuthenticated || anonymous
                      ? getDisplayUserName(review, isOwnReview)
                      : "";
                  return (
                    <article
                      key={review.id}
                      className="rounded-xl border border-gray-200 p-3"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {isAuthenticated || anonymous ? (
                              displayUserName
                            ) : (
                              <button
                                type="button"
                                onClick={handleLoginSignup}
                                className="text-green-700 underline underline-offset-2 hover:text-green-800"
                              >
                                Login to see the name
                              </button>
                            )}
                          </p>
                          <p className="text-sm text-yellow-600">
                            {buildStarRating(review.rating)}{" "}
                            {formatRatingLabel(review.rating)}/5
                          </p>
                        </div>
                        <div className="text-left sm:text-right">
                          {review.createdAt && (
                            <p className="text-xs text-gray-500">
                              {formatReviewDate(review.createdAt)}
                            </p>
                          )}
                          {isOwnReview && review.reviewId && (
                            <div className="mt-2 flex flex-wrap items-center gap-2 sm:justify-end">
                              <button
                                type="button"
                                onClick={() => handleEditStart(review)}
                                disabled={
                                  deletingReviewId === review.reviewId ||
                                  updatingReviewId === review.reviewId
                                }
                                className="text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-60"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(review)}
                                disabled={
                                  deletingReviewId === review.reviewId ||
                                  updatingReviewId === review.reviewId
                                }
                                className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-60"
                              >
                                {deletingReviewId === review.reviewId
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="mt-2 text-sm text-gray-700">
                        {review.comment || "No comment provided."}
                      </p>
                      {isOwnReview &&
                        review.reviewId &&
                        editingReviewId === review.reviewId && (
                          <div className="mt-3 space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
                            <div>
                              <label className="mb-1 block text-xs font-medium text-gray-700">
                                Rating
                              </label>
                              <select
                                value={editingRating}
                                onChange={(event) =>
                                  setEditingRating(Number(event.target.value))
                                }
                                className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
                              >
                                <option value={5}>5 - Excellent</option>
                                <option value={4}>4 - Good</option>
                                <option value={3}>3 - Average</option>
                                <option value={2}>2 - Poor</option>
                                <option value={1}>1 - Very Poor</option>
                              </select>
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-medium text-gray-700">
                                Comment
                              </label>
                              <textarea
                                value={editingComment}
                                onChange={(event) => {
                                  const text = event.target.value;
                                  if (text.length <= MAX_COMMENT_LENGTH) {
                                    setEditingComment(text);
                                  }
                                }}
                                rows={3}
                                maxLength={MAX_COMMENT_LENGTH}
                                className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/30"
                              />
                              {editingComment.length > 0 && (
                                <p className="text-xs text-gray-500 text-right mt-1">
                                  {editingComment.length}/{MAX_COMMENT_LENGTH}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleEditSave(review)}
                                disabled={updatingReviewId === review.reviewId}
                                className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                              >
                                {updatingReviewId === review.reviewId
                                  ? "Saving..."
                                  : "Save"}
                              </button>
                              <button
                                type="button"
                                onClick={handleEditCancel}
                                disabled={updatingReviewId === review.reviewId}
                                className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-60"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                    </article>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {successMessage && (
          <p className="border-t border-gray-200 px-4 py-3 text-sm font-medium text-green-600 sm:px-5">
            {successMessage}
          </p>
        )}

        {error && !isDuplicateReviewError && (
          <p className="border-t border-gray-200 px-4 py-3 text-sm font-medium text-red-600 sm:px-5">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default TurfReviewModal;

const API_BASE = "https://turf-python-project.onrender.com";

const pickId = (value) => {
  if (value == null) return null;

  if (typeof value === "number" || typeof value === "string") {
    const raw = String(value).trim();
    if (!raw) return null;
    const tailId = raw.match(/\/(\d+)\/?$/);
    return tailId ? tailId[1] : raw;
  }

  if (typeof value === "object") {
    return pickId(
      value.id ??
        value.user_id ??
        value.review_id ??
        value.owner_id ??
        value.created_by_id ??
        value.pk ??
        value.url ??
        null,
    );
  }

  return null;
};

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const normalizeRating = (value) => {
  const parsed = toNumber(value);
  if (!parsed) return 0;
  if (parsed < 0) return 0;
  if (parsed > 5) return 5;
  return parsed;
};

const parseBody = async (response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const isHtmlLikeText = (value) => {
  const text = String(value ?? "").trim().toLowerCase();
  if (!text) return false;
  return (
    text.startsWith("<!doctype") ||
    text.startsWith("<html") ||
    (text.startsWith("<") && text.includes("</html>"))
  );
};

const isHtmlPayload = (payload) => typeof payload === "string" && isHtmlLikeText(payload);

const getErrorMessage = (payload) => {
  if (!payload) return "";
  if (typeof payload === "string") {
    if (isHtmlPayload(payload)) {
      return "Server returned an unexpected HTML response.";
    }
    return payload;
  }
  if (Array.isArray(payload)) {
    return payload.map((item) => String(item)).join(", ");
  }
  const direct =
    payload.detail ??
    payload.message ??
    payload.error ??
    payload.non_field_errors ??
    payload.comment ??
    payload.review ??
    payload.rating;
  if (Array.isArray(direct)) return direct.join(", ");
  if (typeof direct === "string") return direct;
  return "";
};

const shouldTryNextAttempt = (status, payload) => {
  if (isHtmlPayload(payload)) return true;
  if (status === 404 || status === 405) return true;
  if (status === 401 || status === 403) return true;
  if (status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  if (status !== 400) return false;
  const text = getErrorMessage(payload).toLowerCase();
  return (
    text.includes("field") ||
    text.includes("required") ||
    text.includes("not a valid") ||
    text.includes("unknown")
  );
};

const request = async ({ path, method = "GET", body = undefined }) => {
  const token =
    localStorage.getItem("access") || localStorage.getItem("access_token");
  const headers = {
    Accept: "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await parseBody(response);
  return {
    path,
    ok: response.ok,
    status: response.status,
    data,
  };
};

const formatAttemptError = (result, message, fallbackMessage) => {
  const base = message || fallbackMessage;
  if (!result?.path) return base;
  return `${base} (${result.status} ${result.path})`;
};

const runAttempts = async (attempts, fallbackMessage) => {
  let lastError = null;
  let firstStructuredError = "";

  for (const attempt of attempts) {
    const result = await request(attempt);
    if (result.ok) return result.data;

    const message = getErrorMessage(result.data);
    if (!isHtmlPayload(result.data) && message && !firstStructuredError) {
      firstStructuredError = formatAttemptError(result, message, fallbackMessage);
    }

    if (shouldTryNextAttempt(result.status, result.data)) {
      lastError = result;
      continue;
    }

    throw new Error(formatAttemptError(result, message, fallbackMessage));
  }

  if (firstStructuredError) {
    throw new Error(firstStructuredError);
  }

  if (isHtmlPayload(lastError?.data)) {
    throw new Error("Review service is temporarily unavailable. Please try again.");
  }

  const message = getErrorMessage(lastError?.data);
  throw new Error(formatAttemptError(lastError, message, fallbackMessage));
};

const parseReviewList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.reviews)) return payload.reviews;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const getReviewAuthorName = (review) => {
  const user =
    review?.user ??
    review?.reviewer ??
    review?.created_by ??
    review?.author ??
    null;
  const directFirst = String(
    review?.first_name ??
      review?.user_first_name ??
      review?.reviewer_first_name ??
      "",
  ).trim();
  const directLast = String(
    review?.last_name ??
      review?.user_last_name ??
      review?.reviewer_last_name ??
      "",
  ).trim();
  const directFull = [directFirst, directLast].filter(Boolean).join(" ").trim();
  if (directFull) return directFull;

  if (typeof review?.name === "string" && review.name.trim()) {
    return review.name.trim();
  }
  if (typeof review?.full_name === "string" && review.full_name.trim()) {
    return review.full_name.trim();
  }
  if (typeof review?.display_name === "string" && review.display_name.trim()) {
    return review.display_name.trim();
  }
  if (typeof review?.reviewer_name === "string" && review.reviewer_name.trim()) {
    return review.reviewer_name.trim();
  }
  if (typeof review?.author_name === "string" && review.author_name.trim()) {
    return review.author_name.trim();
  }
  if (typeof review?.created_by_name === "string" && review.created_by_name.trim()) {
    return review.created_by_name.trim();
  }
  if (typeof review?.user_name === "string" && review.user_name.trim()) {
    return review.user_name.trim();
  }
  if (typeof review?.username === "string" && review.username.trim()) {
    return review.username.trim();
  }
  if (typeof user === "string" && user.trim()) {
    return user.trim();
  }
  if (typeof user === "object" && user) {
    const first = String(user.first_name ?? "").trim();
    const last = String(user.last_name ?? "").trim();
    const fullName = [first, last].filter(Boolean).join(" ").trim();
    if (fullName) return fullName;
    if (typeof user.username === "string" && user.username.trim()) {
      return user.username.trim();
    }
    if (typeof user.email === "string" && user.email.trim()) {
      return user.email.split("@")[0];
    }
  }
  return "";
};

const getDirectoryUserName = (userId) => {
  if (!userId) return "";
  try {
    const raw = localStorage.getItem("userDirectoryById");
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return "";
    const value = parsed[String(userId)];
    return typeof value === "string" ? value.trim() : "";
  } catch {
    return "";
  }
};

const normalizeText = (value) => String(value ?? "").trim().toLowerCase();

const decodeBase64Url = (value) => {
  const normalized = String(value ?? "")
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);

  try {
    if (typeof atob === "function") {
      return atob(padded);
    }
  } catch {
    // no-op
  }

  return "";
};

const parseJwtPayload = (token) => {
  const parts = String(token ?? "").split(".");
  if (parts.length < 2) return null;

  const decoded = decodeBase64Url(parts[1]);
  if (!decoded) return null;

  try {
    return JSON.parse(decoded);
  } catch {
    return null;
  }
};

const getReviewAuthorHandle = (review) => {
  const user =
    review?.user ??
    review?.reviewer ??
    review?.created_by ??
    review?.author ??
    null;

  if (typeof review?.username === "string" && review.username.trim()) {
    return review.username.trim();
  }
  if (typeof review?.user_username === "string" && review.user_username.trim()) {
    return review.user_username.trim();
  }
  if (typeof user === "object" && user && typeof user.username === "string" && user.username.trim()) {
    return user.username.trim();
  }
  return "";
};

const getReviewAuthorEmail = (review) => {
  const user =
    review?.user ??
    review?.reviewer ??
    review?.created_by ??
    review?.author ??
    null;

  if (typeof review?.user_email === "string" && review.user_email.trim()) {
    return review.user_email.trim();
  }
  if (typeof review?.email === "string" && review.email.trim()) {
    return review.email.trim();
  }
  if (typeof user === "object" && user && typeof user.email === "string" && user.email.trim()) {
    return user.email.trim();
  }
  return "";
};

const normalizeReview = (review, index) => {
  const rawId = pickId(
    review?.id ?? review?.review_id ?? review?.pk ?? review?.url ?? null,
  );
  const userId = pickId(
    review?.user_id ??
      review?.reviewer_id ??
      review?.created_by_id ??
      review?.author_id ??
      review?.user ??
      review?.reviewer ??
      review?.created_by ??
      review?.author ??
      null,
  );
  const turfId = pickId(
    review?.turf ??
      review?.turf_id ??
      review?.turfId ??
      review?.venue ??
      review?.venue_id ??
      review?.ground ??
      review?.ground_id ??
      null,
  );

  const rawUserName = getReviewAuthorName(review);
  const resolvedUserName = rawUserName;

  const directoryUserName = getDirectoryUserName(userId);
  const finalUserName =
    directoryUserName ? directoryUserName : resolvedUserName;

  return {
    id: rawId ?? `review-${index}`,
    reviewId: rawId,
    turfId,
    userId,
    isOwnerByApi: Boolean(
      review?.is_owner ??
        review?.is_own ??
        review?.is_mine ??
        review?.mine ??
        review?.can_edit ??
        false,
    ),
    userName: finalUserName,
    userHandle: getReviewAuthorHandle(review),
    userEmail: getReviewAuthorEmail(review),
    rating: normalizeRating(
      review?.rating ??
        review?.stars ??
        review?.score ??
        review?.average_rating ??
        0,
    ),
    comment: String(
      review?.comment ??
        review?.review ??
        review?.review_text ??
        review?.text ??
        review?.message ??
        "",
    ).trim(),
    createdAt:
      review?.created_at ??
      review?.createdAt ??
      review?.updated_at ??
      review?.date ??
      null,
  };
};

export const getCurrentUserId = (user) => {
  const fromUser = pickId(
    user?.id ??
      user?.user_id ??
      user?.pk ??
      user?.profile?.id ??
      user?.profile?.user_id ??
      null,
  );
  if (fromUser) return fromUser;

  const token = localStorage.getItem("access");
  if (!token) return null;
  const payload = parseJwtPayload(token);
  if (!payload) return null;

  return pickId(payload?.user_id ?? payload?.id ?? payload?.sub ?? null);
};

const getUserIdentityKeys = (user) => {
  const keys = new Set();
  const add = (value) => {
    const normalized = normalizeText(value);
    if (normalized) keys.add(normalized);
  };

  add(user?.username);
  add(user?.email);

  const emailPrefix = String(user?.email ?? "").split("@")[0];
  add(emailPrefix);

  const fullName = [user?.first_name, user?.last_name]
    .map((part) => String(part ?? "").trim())
    .filter(Boolean)
    .join(" ");
  add(fullName);

  return keys;
};

const getReviewIdentityKeys = (review) => {
  const keys = new Set();
  const add = (value) => {
    const normalized = normalizeText(value);
    if (normalized) keys.add(normalized);
  };

  add(review?.userName);
  add(review?.userHandle);
  add(review?.userEmail);
  const emailPrefix = String(review?.userEmail ?? "").split("@")[0];
  add(emailPrefix);

  return keys;
};

export const doesReviewBelongToUser = (review, user) => {
  if (!review || !user) return false;
  if (review?.isOwnerByApi === true) return true;

  const currentUserId = getCurrentUserId(user);
  const reviewUserId = pickId(review?.userId ?? null);

  if (currentUserId && reviewUserId) {
    return String(currentUserId) === String(reviewUserId);
  }

  const userKeys = getUserIdentityKeys(user);
  const reviewKeys = getReviewIdentityKeys(review);

  if (userKeys.size === 0 || reviewKeys.size === 0) return false;

  for (const key of userKeys) {
    if (reviewKeys.has(key)) return true;
  }
  return false;
};

export const computeReviewSummary = (reviews = []) => {
  const values = reviews
    .map((review) => normalizeRating(review?.rating))
    .filter((value) => value > 0);
  if (values.length === 0) {
    return { average: 0, count: 0 };
  }
  const total = values.reduce((acc, value) => acc + value, 0);
  return {
    average: Number((total / values.length).toFixed(1)),
    count: values.length,
  };
};

export const formatReviewDate = (value) => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString();
};

export const fetchTurfReviews = async (turfId) => {
  if (!turfId) return [];

  const result = await runAttempts(
    [
      { path: `/api/reviews/?turf=${turfId}` },
      { path: `/api/turfs/${turfId}/reviews/` },
      { path: `/api/turf/${turfId}/reviews/` },
    ],
    "Could not load reviews for this turf.",
  );

  const normalized = parseReviewList(result).map((item, index) =>
    normalizeReview(item, index),
  );
  const targetTurfId = String(turfId);
  const hasTurfIds = normalized.some((review) => review.turfId != null);

  if (!hasTurfIds) {
    return normalized;
  }

  return normalized.filter(
    (review) => review.turfId != null && String(review.turfId) === targetTurfId,
  );
};

// export const createTurfReview = async ({ turfId, rating, comment, userName = "" }) => {
//   const token = localStorage.getItem("access");
//   if (!token) {
//     throw new Error("Please login to add a review.");
//   }

//   const cleanComment = String(comment ?? "").trim();
//   if (!cleanComment) {
//     throw new Error("Review comment is required.");
//   }

//   const safeRating = normalizeRating(rating);
//   if (!safeRating) {
//     throw new Error("Rating must be between 1 and 5.");
//   }

//   let cleanUserName = String(userName ?? "").trim();
//   if (!cleanUserName || cleanUserName.toLowerCase() === "user") {
//     cleanUserName = await fetchProfileReviewerName();
//   }

//   const tokenPayload = parseJwtPayload(token);
//   const currentUserId = pickId(
//     tokenPayload?.user_id ?? tokenPayload?.id ?? tokenPayload?.sub ?? null,
//   );

//   const buildCandidateBodies = (baseBody) => {
//     const variants = [];
//     const add = (body) => {
//       const key = JSON.stringify(body);
//       if (variants.some((entry) => JSON.stringify(entry) === key)) return;
//       variants.push(body);
//     };

//     if (cleanUserName) {
//       add({ ...baseBody, user_name: cleanUserName });
//       add({ ...baseBody, reviewer_name: cleanUserName });
//       add({ ...baseBody, author_name: cleanUserName });
//       add({ ...baseBody, name: cleanUserName });
//     }

//     if (currentUserId) {
//       add({ ...baseBody, user: currentUserId });
//       add({ ...baseBody, user_id: currentUserId });
//       add({ ...baseBody, created_by: currentUserId });
//     }

//     add(baseBody);
//     return variants;
//   };

//   const buildAttemptGroup = (path, baseBodies) =>
//     baseBodies.flatMap((baseBody) =>
//       buildCandidateBodies(baseBody).map((body) => ({
//         path,
//         method: "POST",
//         body,
//       })),
//     );

//   const attempts = [];

//   attempts.push(
//     ...buildAttemptGroup("/api/turf-reviews/", [
//       { turf: turfId, rating: safeRating, comment: cleanComment },
//       { turf: turfId, rating: safeRating, review: cleanComment },
//     ]),
//     ...buildAttemptGroup("/api/reviews/", [
//       { turf: turfId, rating: safeRating, comment: cleanComment },
//       { turf_id: turfId, rating: safeRating, comment: cleanComment },
//     ]),
//     ...buildAttemptGroup(`/api/turfs/${turfId}/reviews/`, [
//       { rating: safeRating, comment: cleanComment },
//     ]),
//     ...buildAttemptGroup(`/api/turf/${turfId}/reviews/`, [
//       { rating: safeRating, comment: cleanComment },
//     ]),
//   );

//   await runAttempts(attempts, "Could not submit review.");
// };

export const createTurfReview = async ({
  turfId,
  turf,
  rating,
  comment,
  booking,
}) => {
  const token =
    localStorage.getItem("access") || localStorage.getItem("access_token");

  if (!token) {
    throw new Error("Please login to add a review.");
  }

  const resolvedTurfId = turfId ?? turf;
  if (!resolvedTurfId) {
    throw new Error("Invalid turf id.");
  }

  const cleanComment = String(comment ?? "").trim();
  if (!cleanComment) {
    throw new Error("Review comment is required.");
  }

  const safeRating = Number(rating);
  if (!safeRating || safeRating < 1 || safeRating > 5) {
    throw new Error("Rating must be between 1 and 5.");
  }

  const nestedBody =
    booking == null
      ? { rating: safeRating, comment: cleanComment }
      : { rating: safeRating, comment: cleanComment, booking };

  const directBody = {
    turf: resolvedTurfId,
    booking: booking ?? null,
    rating: safeRating,
    comment: cleanComment,
  };

  const attempts = [
    {
      path: "/api/reviews/",
      method: "POST",
      body: directBody,
    },
    {
      path: `/api/turfs/${resolvedTurfId}/reviews/`,
      method: "POST",
      body: nestedBody,
    },
    {
      path: `/api/turf/${resolvedTurfId}/reviews/`,
      method: "POST",
      body: nestedBody,
    },
  ];

  return runAttempts(attempts, "Could not submit review.");
};


export const updateTurfReview = async ({ turfId, reviewId, rating, comment }) => {
  const token = localStorage.getItem("access");
  if (!token) {
    throw new Error("Please login to edit your review.");
  }
  if (!reviewId) {
    throw new Error("This review cannot be edited.");
  }

  const cleanComment = String(comment ?? "").trim();
  if (!cleanComment) {
    throw new Error("Review comment is required.");
  }

  const safeRating = normalizeRating(rating);
  if (!safeRating) {
    throw new Error("Rating must be between 1 and 5.");
  }

  await runAttempts(
    [
      {
        path: `/api/reviews/${reviewId}/`,
        method: "PATCH",
        body: { rating: safeRating, comment: cleanComment },
      },
      {
        path: `/api/reviews/${reviewId}/`,
        method: "PATCH",
        body: { rating: safeRating, review: cleanComment },
      },
      {
        path: `/api/turfs/${turfId}/reviews/${reviewId}/`,
        method: "PATCH",
        body: { rating: safeRating, comment: cleanComment },
      },
      {
        path: `/api/turf/${turfId}/reviews/${reviewId}/`,
        method: "PATCH",
        body: { rating: safeRating, comment: cleanComment },
      },
      {
        path: `/api/reviews/${reviewId}/`,
        method: "PUT",
        body: { rating: safeRating, comment: cleanComment },
      },
    ],
    "Could not update review.",
  );
};

export const deleteTurfReview = async ({ turfId, reviewId }) => {
  const token = localStorage.getItem("access");
  if (!token) {
    throw new Error("Please login to delete your review.");
  }
  if (!reviewId) {
    throw new Error("This review cannot be deleted.");
  }

  await runAttempts(
    [
      { path: `/api/reviews/${reviewId}/`, method: "DELETE" },
      { path: `/api/turfs/${turfId}/reviews/${reviewId}/`, method: "DELETE" },
      { path: `/api/turf/${turfId}/reviews/${reviewId}/`, method: "DELETE" },
    ],
    "Could not delete review.",
  );
};

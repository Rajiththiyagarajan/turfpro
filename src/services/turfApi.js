// import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
// import { logout, setCredentials } from "../features/auth/authSlice";

// const PUBLIC_ENDPOINTS = new Set([
//   "getSlots",
// ]);

// const baseUrl = "https://turf-python-project.onrender.com/";

// const rawBaseQuery = fetchBaseQuery({
//   baseUrl,
//   prepareHeaders: (headers, { endpoint }) => {
//     if (PUBLIC_ENDPOINTS.has(endpoint)) return headers;
//     const token = localStorage.getItem("access");
//     if (token) {
//       headers.set("Authorization", `Bearer ${token}`);
//     }
//     return headers;
//   },
//   responseHandler: async (response) => {
//     const text = await response.text();
//     if (!text) return null;
//     try {
//       return JSON.parse(text);
//     } catch {
//       return text;
//     }
//   },
// });

// const refreshBaseQuery = fetchBaseQuery({
//   baseUrl,
//   responseHandler: async (response) => {
//     const text = await response.text();
//     if (!text) return null;
//     try {
//       return JSON.parse(text);
//     } catch {
//       return text;
//     }
//   },
// });

// export const turfApi = createApi({
//   reducerPath: "turfApi",
//   tagTypes: ["Turfs", "Bookings", "AdminBookings", "UserProfile", "OwnerDetail", "Users"],
//   baseQuery: async (args, api, extraOptions) => {
//     let result = await rawBaseQuery(args, api, extraOptions);
//     const refresh = localStorage.getItem("refresh");

//     if (result?.error?.status === 401 && refresh) {
//       const refreshResult = await refreshBaseQuery(
//         {
//           url: "api/token/refresh/",
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: { refresh },
//         },
//         api,
//         extraOptions
//       );

//       if (refreshResult?.data?.access) {
//         const state = api.getState();
//         const user = state?.auth?.user || JSON.parse(localStorage.getItem("user"));
//         const newAccess = refreshResult.data.access;

//         localStorage.setItem("access", newAccess);
//         api.dispatch(
//           setCredentials({
//             user,
//             access: newAccess,
//             refresh,
//           })
//         );

//         result = await rawBaseQuery(args, api, extraOptions);
//       } else {
//         api.dispatch(logout());
//       }
//     }

//     if (result?.error?.status === "PARSING_ERROR") {
//       return {
//         error: {
//           status: result.error.status,
//           data:
//             typeof result.error.data === "string"
//               ? result.error.data.slice(0, 300)
//               : result.error.data,
//         },
//       };
//     }
//     return result;
//   },
//   endpoints: (builder) => ({
//     getTurfs: builder.query({
//       query: () => "api/turfs/",
//       providesTags: (result) =>
//         Array.isArray(result)
//           ? [
//               ...result.map((turf) => ({ type: "Turfs", id: turf.id })),
//               { type: "Turfs", id: "LIST" },
//             ]
//           : [{ type: "Turfs", id: "LIST" }],
//     }),
//     getTurfDetail: builder.query({
//       query: (turfId) => `api/turfs/${turfId}/`,
//       providesTags: (result, error, turfId) => [{ type: "Turfs", id: turfId }],
//     }),
//     getSlots: builder.query({
//       query: () => "api/slots/",
//     }),
//     getSlotsWithBookingDetails: builder.query({
//       query: ({ turfId, date, sport }) => ({
//         url: "api/slot-bookings/",
//         params: { turf_id: turfId, date, sport },
//       }),
//     }),
//     getBookings: builder.query({
//       query: () => "api/bookings/",
//       providesTags: [{ type: "Bookings", id: "LIST" }],
//     }),
//     adminAllBookings: builder.query({
//       query: () => "api/admin/bookings/",
//       providesTags: [{ type: "AdminBookings", id: "LIST" }],
//     }),
//     createBooking: builder.mutation({
//       query: (body) => ({
//         url: "booking/confirm/",
//         method: "POST",
//         body,
//       }),
//     }),
//     getUserProfile: builder.query({
//       query: () => "api/user/profile/",
//       providesTags: [{ type: "UserProfile", id: "ME" }],
//     }),
//     getUsers: builder.query({
//       query: () => "api/users/",
//       providesTags: (result) =>
//         Array.isArray(result)
//           ? [
//               ...result.map((u) => ({ type: "Users", id: u.id })),
//               { type: "Users", id: "LIST" },
//             ]
//           : [{ type: "Users", id: "LIST" }],
//     }),
//     getUserById: builder.query({
//       query: (userId) => `api/users/${userId}/`,
//       providesTags: (result, error, userId) => [{ type: "Users", id: userId }],
//     }),
//     getBookingFull: builder.query({
//       query: (bookingId) => `api/bookings/${bookingId}/full/`,
//     }),
//     updateBookingStatus: builder.mutation({
//       query: ({ bookingId, ...body }) => ({
//         url: `api/bookings/${bookingId}/`,
//         method: "PATCH",
//         body,
//       }),
//     }),
//     adminUpdateBookingStatus: builder.mutation({
//       query: ({ bookingId, ...body }) => ({
//         url: `api/admin/bookings/${bookingId}/`,
//         method: "PATCH",
//         body,
//       }),
//     }),
//     adminReviewOwnerRequest: builder.mutation({
//       query: ({ userId, status }) => ({
//         url: `api/admin/owner-requests/${userId}/review/`,
//         method: "POST",
//         body: { status },
//       }),
//     }),
//     adminOwnerDetail: builder.query({
//       query: (ownerId) => `api/admin-panel/owners/${ownerId}/`,
//       providesTags: (result, error, ownerId) => [
//         { type: "OwnerDetail", id: ownerId },
//       ],
//     }),
//     deleteTurf: builder.mutation({
//       query: (turfId) => ({
//         url: `api/turfs/${turfId}/`,
//         method: "DELETE",
//       }),
//       invalidatesTags: (result, error, turfId) => [
//         { type: "Turfs", id: turfId },
//         { type: "Turfs", id: "LIST" },
//       ],
//     }),
//     updateTurf: builder.mutation({
//       query: ({ turfId, ...body }) => ({
//         url: `api/turfs/${turfId}/`,
//         method: "PATCH",
//         body,
//       }),
//       invalidatesTags: (result, error, { turfId }) => [
//         { type: "Turfs", id: turfId },
//         { type: "Turfs", id: "LIST" },
//       ],
//     }),
//     replaceTurf: builder.mutation({
//       query: ({ turfId, ...body }) => ({
//         url: `api/turfs/${turfId}/`,
//         method: "PUT",
//         body,
//       }),
//       invalidatesTags: (result, error, { turfId }) => [
//         { type: "Turfs", id: turfId },
//         { type: "Turfs", id: "LIST" },
//       ],
//     }),
//     createGround: builder.mutation({
//       query: (body) => ({
//         url: "api/grounds/",
//         method: "POST",
//         body,
//       }),
//       invalidatesTags: [{ type: "Turfs", id: "LIST" }],
//     }),
//     getGrounds: builder.query({
//       query: ({ turfId } = {}) => ({
//         url: "api/grounds/",
//         params: turfId ? { turf: turfId } : undefined,
//       }),
//     }),
//     replaceGround: builder.mutation({
//       query: ({ groundId, ...body }) => ({
//         url: `api/grounds/${groundId}/`,
//         method: "PUT",
//         body,
//       }),
//       invalidatesTags: [{ type: "Turfs", id: "LIST" }],
//     }),
//     updateGround: builder.mutation({
//       query: ({ groundId, ...body }) => ({
//         url: `api/grounds/${groundId}/`,
//         method: "PATCH",
//         body,
//       }),
//       invalidatesTags: [{ type: "Turfs", id: "LIST" }],
//     }),
//     deleteGround: builder.mutation({
//       query: (groundId) => ({
//         url: `api/grounds/${groundId}/`,
//         method: "DELETE",
//       }),
//       invalidatesTags: [{ type: "Turfs", id: "LIST" }],
//     }),
//     deleteAddress: builder.mutation({
//       query: (addressId) => ({
//         url: `api/addresses/${addressId}/`,
//         method: "DELETE",
//       }),
//     }),
//     getTurfAddressById: builder.query({
//       query: (addressId) => `api/turf-addresses/${addressId}/`,
//     }),
//     updateTurfAddressById: builder.mutation({
//       query: ({ addressId, ...body }) => ({
//         url: `api/turf-addresses/${addressId}/`,
//         method: "PUT",
//         body,
//       }),
//     }),
//     deleteTurfAddressById: builder.mutation({
//       query: (addressId) => ({
//         url: `api/turf-addresses/${addressId}/`,
//         method: "DELETE",
//       }),
//     }),
//   }),
// });

// export const {
//   useGetTurfsQuery,
//   useGetTurfDetailQuery,
//   useGetSlotsQuery,
//   useGetSlotsWithBookingDetailsQuery,
//   useGetBookingsQuery,
//   useAdminAllBookingsQuery,
//   useCreateBookingMutation,
//   useGetUserProfileQuery,
//   useGetUsersQuery,
//   useGetUserByIdQuery,
//   useGetBookingFullQuery,
//   useUpdateBookingStatusMutation,
//   useAdminUpdateBookingStatusMutation,
//   useAdminReviewOwnerRequestMutation,
//   useAdminOwnerDetailQuery,
//   useDeleteTurfMutation,
//   useUpdateTurfMutation,
//   useReplaceTurfMutation,
//   useCreateGroundMutation,
//   useGetGroundsQuery,
//   useReplaceGroundMutation,
//   useUpdateGroundMutation,
//   useDeleteGroundMutation,
//   useDeleteAddressMutation,
//   useGetTurfAddressByIdQuery,
//   useUpdateTurfAddressByIdMutation,
//   useDeleteTurfAddressByIdMutation,
// } = turfApi;

// import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
// import { logout, setCredentials } from "../features/auth/authSlice";

// const PUBLIC_ENDPOINTS = new Set(["getSlots"]);

// const baseUrl = "https://turf-python-project.onrender.com/";

// const rawBaseQuery = fetchBaseQuery({
//   baseUrl,
//   prepareHeaders: (headers, { endpoint }) => {
//     if (PUBLIC_ENDPOINTS.has(endpoint)) return headers;
//     const token = localStorage.getItem("access");
//     if (token) {
//       headers.set("Authorization", `Bearer ${token}`);
//     }
//     return headers;
//   },
//   responseHandler: async (response) => {
//     const text = await response.text();
//     if (!text) return null;
//     try {
//       return JSON.parse(text);
//     } catch {
//       return text;
//     }
//   },
// });

// const refreshBaseQuery = fetchBaseQuery({
//   baseUrl,
//   responseHandler: async (response) => {
//     const text = await response.text();
//     if (!text) return null;
//     try {
//       return JSON.parse(text);
//     } catch {
//       return text;
//     }
//   },
// });

// export const turfApi = createApi({
//   reducerPath: "turfApi",
//   tagTypes: [
//     "Turfs",
//     "Bookings",
//     "AdminBookings",
//     "UserProfile",
//     "OwnerDetail",
//     "Users",
//   ],
//   baseQuery: async (args, api, extraOptions) => {
//     let result = await rawBaseQuery(args, api, extraOptions);
//     const refresh = localStorage.getItem("refresh");

//     if (result?.error?.status === 401 && refresh) {
//       const refreshResult = await refreshBaseQuery(
//         {
//           url: "api/token/refresh/",
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: { refresh },
//         },
//         api,
//         extraOptions,
//       );

//       if (refreshResult?.data?.access) {
//         const state = api.getState();
//         const user =
//           state?.auth?.user || JSON.parse(localStorage.getItem("user"));
//         const newAccess = refreshResult.data.access;

//         localStorage.setItem("access", newAccess);
//         api.dispatch(
//           setCredentials({
//             user,
//             access: newAccess,
//             refresh,
//           }),
//         );

//         result = await rawBaseQuery(args, api, extraOptions);
//       } else {
//         api.dispatch(logout());
//       }
//     }

//     if (result?.error?.status === "PARSING_ERROR") {
//       return {
//         error: {
//           status: result.error.status,
//           data:
//             typeof result.error.data === "string"
//               ? result.error.data.slice(0, 300)
//               : result.error.data,
//         },
//       };
//     }
//     return result;
//   },
//   endpoints: (builder) => ({
//     getTurfs: builder.query({
//       query: () => "api/turfs/",
//       providesTags: (result) =>
//         Array.isArray(result)
//           ? [
//               ...result.map((turf) => ({ type: "Turfs", id: turf.id })),
//               { type: "Turfs", id: "LIST" },
//             ]
//           : [{ type: "Turfs", id: "LIST" }],
//     }),
//     // Admin: Get all owner applications
//     getAdminOwnerApplications: builder.query({
//       query: () => "api/admin/owner-applications/",
//       providesTags: [{ type: "OwnerDetail", id: "LIST" }],
//     }),
//     getTurfDetail: builder.query({
//       query: (turfId) => `api/turfs/${turfId}/`,
//       providesTags: (result, error, turfId) => [{ type: "Turfs", id: turfId }],
//     }),
//     getSlots: builder.query({
//       query: () => "api/slots/",
//     }),
//     getSlotsWithBookingDetails: builder.query({
//       query: ({ turfId, date, sport }) => ({
//         url: "api/slot-bookings/",
//         params: { turf_id: turfId, date, sport },
//       }),
//     }),
//     getBookings: builder.query({
//       query: () => "api/bookings/",
//       providesTags: [{ type: "Bookings", id: "LIST" }],
//     }),
//     adminAllBookings: builder.query({
//       query: () => "api/admin/bookings/",
//       providesTags: [{ type: "AdminBookings", id: "LIST" }],
//     }),
//     createBooking: builder.mutation({
//       query: (body) => ({
//         url: "booking/confirm/",
//         method: "POST",
//         body,
//       }),
//     }),
//     getUserProfile: builder.query({
//       query: () => "api/user/profile/",
//       providesTags: [{ type: "UserProfile", id: "ME" }],
//     }),
//     getUsers: builder.query({
//       query: () => "api/users/",
//       providesTags: (result) =>
//         Array.isArray(result)
//           ? [
//               ...result.map((u) => ({ type: "Users", id: u.id })),
//               { type: "Users", id: "LIST" },
//             ]
//           : [{ type: "Users", id: "LIST" }],
//     }),
//     getUserById: builder.query({
//       query: (userId) => `api/users/${userId}/`,
//       providesTags: (result, error, userId) => [{ type: "Users", id: userId }],
//     }),
//     // Add the delete user mutation
//     deleteUser: builder.mutation({
//       query: (userId) => ({
//         url: `api/users/${userId}/`,
//         method: "DELETE",
//       }),
//       invalidatesTags: (result, error, userId) => [
//         { type: "Users", id: userId },
//         { type: "Users", id: "LIST" },
//       ],
//     }),
//     getBookingFull: builder.query({
//       query: (bookingId) => `api/bookings/${bookingId}/full/`,
//     }),
//     updateBookingStatus: builder.mutation({
//       query: ({ bookingId, ...body }) => ({
//         url: `api/bookings/${bookingId}/`,
//         method: "PATCH",
//         body,
//       }),
//     }),
//     adminUpdateBookingStatus: builder.mutation({
//       query: ({ bookingId, ...body }) => ({
//         url: `api/admin/bookings/${bookingId}/`,
//         method: "PATCH",
//         body,
//       }),
//     }),
//     adminReviewOwnerRequest: builder.mutation({
//       query: ({ userId, requestId, status }) => ({
//         url: `api/admin/owner-requests/${requestId ?? userId}/review/`,
//         method: "POST",
//         body: { status },
//       }),
//       invalidatesTags: (result, error, { userId }) => [
//         { type: "Users", id: userId },
//         { type: "Users", id: "LIST" },
//         { type: "UserProfile", id: "ME" },
//         { type: "OwnerDetail", id: userId },
//       ],
//     }),
//     adminPatchUser: builder.mutation({
//       query: ({ userId, ...body }) => ({
//         url: `api/users/${userId}/`,
//         method: "PATCH",
//         body,
//       }),
//       invalidatesTags: (result, error, { userId }) => [
//         { type: "Users", id: userId },
//         { type: "Users", id: "LIST" },
//         { type: "UserProfile", id: "ME" },
//         { type: "OwnerDetail", id: userId },
//       ],
//     }),
//     adminOwnerDetail: builder.query({
//       query: (ownerId) => `api/admin/owner-applications/${ownerId}/`,
//       providesTags: (result, error, ownerId) => [
//         { type: "OwnerDetail", id: ownerId },
//       ],
//     }),
//     deleteTurf: builder.mutation({
//       query: (turfId) => ({
//         url: `api/turfs/${turfId}/`,
//         method: "DELETE",
//       }),
//       invalidatesTags: (result, error, turfId) => [
//         { type: "Turfs", id: turfId },
//         { type: "Turfs", id: "LIST" },
//       ],
//     }),
//     updateTurf: builder.mutation({
//       query: ({ turfId, formData, ...body }) => ({
//         url: `api/turfs/${turfId}/`,
//         method: "PATCH",
//         body: formData ?? body,
//       }),
//       invalidatesTags: (result, error, { turfId }) => [
//         { type: "Turfs", id: turfId },
//         { type: "Turfs", id: "LIST" },
//       ],
//     }),
//     replaceTurf: builder.mutation({
//       query: ({ turfId, ...body }) => ({
//         url: `api/turfs/${turfId}/`,
//         method: "PUT",
//         body,
//       }),
//       invalidatesTags: (result, error, { turfId }) => [
//         { type: "Turfs", id: turfId },
//         { type: "Turfs", id: "LIST" },
//       ],
//     }),
//     createGround: builder.mutation({
//       query: (body) => ({
//         url: "api/grounds/",
//         method: "POST",
//         body,
//       }),
//       invalidatesTags: [{ type: "Turfs", id: "LIST" }],
//     }),
//     getGrounds: builder.query({
//       query: ({ turfId } = {}) => ({
//         url: "api/grounds/",
//         params: turfId ? { turf: turfId } : undefined,
//       }),
//     }),
//     replaceGround: builder.mutation({
//       query: ({ groundId, ...body }) => ({
//         url: `api/grounds/${groundId}/`,
//         method: "PUT",
//         body,
//       }),
//       invalidatesTags: [{ type: "Turfs", id: "LIST" }],
//     }),
//     updateGround: builder.mutation({
//       query: ({ groundId, ...body }) => ({
//         url: `api/grounds/${groundId}/`,
//         method: "PATCH",
//         body,
//       }),
//       invalidatesTags: [{ type: "Turfs", id: "LIST" }],
//     }),
//     deleteGround: builder.mutation({
//       query: (groundId) => ({
//         url: `api/grounds/${groundId}/`,
//         method: "DELETE",
//       }),
//       invalidatesTags: [{ type: "Turfs", id: "LIST" }],
//     }),
//     deleteAddress: builder.mutation({
//       query: (addressId) => ({
//         url: `api/addresses/${addressId}/`,
//         method: "DELETE",
//       }),
//     }),
//     getTurfAddressById: builder.query({
//       query: (addressId) => `api/turf-addresses/${addressId}/`,
//     }),
//     updateTurfAddressById: builder.mutation({
//       query: ({ addressId, ...body }) => ({
//         url: `api/turf-addresses/${addressId}/`,
//         method: "PUT",
//         body,
//       }),
//     }),
//     deleteTurfAddressById: builder.mutation({
//       query: (addressId) => ({
//         url: `api/turf-addresses/${addressId}/`,
//         method: "DELETE",
//       }),
//     }),
//   }),
// });

// export const {
//   useGetTurfsQuery,
//   useGetTurfDetailQuery,
//   useGetSlotsQuery,
//   useGetSlotsWithBookingDetailsQuery,
//   useGetBookingsQuery,
//   useAdminAllBookingsQuery,
//   useCreateBookingMutation,
//   useGetUserProfileQuery,
//   useGetUsersQuery,
//   useGetUserByIdQuery,
//   useDeleteUserMutation,
//   useGetBookingFullQuery,
//   useUpdateBookingStatusMutation,
//   useAdminUpdateBookingStatusMutation,
//   useAdminReviewOwnerRequestMutation,
//   useAdminPatchUserMutation,
//   useAdminOwnerDetailQuery,
//   useDeleteTurfMutation,
//   useUpdateTurfMutation,
//   useReplaceTurfMutation,
//   useCreateGroundMutation,
//   useGetGroundsQuery,
//   useReplaceGroundMutation,
//   useUpdateGroundMutation,
//   useDeleteGroundMutation,
//   useDeleteAddressMutation,
//   useGetTurfAddressByIdQuery,
//   useUpdateTurfAddressByIdMutation,
//   useDeleteTurfAddressByIdMutation,
//   useGetAdminOwnerApplicationsQuery,
// } = turfApi;













import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logout, setCredentials } from "../features/auth/authSlice";

const PUBLIC_ENDPOINTS = new Set(["getSlots"]);

const baseUrl = "https://turf-python-project.onrender.com/";

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: (headers, { endpoint }) => {
    if (PUBLIC_ENDPOINTS.has(endpoint)) return headers;
    const token = localStorage.getItem("access");
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
  responseHandler: async (response) => {
    const text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  },
});

const refreshBaseQuery = fetchBaseQuery({
  baseUrl,
  responseHandler: async (response) => {
    const text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  },
});

export const turfApi = createApi({
  reducerPath: "turfApi",
  tagTypes: [
    "Turfs",
    "Bookings",
    "AdminBookings",
    "UserProfile",
    "OwnerDetail",
    "Users",
    "OwnerApplications",
  ],
  baseQuery: async (args, api, extraOptions) => {
    let result = await rawBaseQuery(args, api, extraOptions);
    const refresh = localStorage.getItem("refresh");

    if (result?.error?.status === 401 && refresh) {
      const refreshResult = await refreshBaseQuery(
        {
          url: "api/token/refresh/",
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: { refresh },
        },
        api,
        extraOptions,
      );

      if (refreshResult?.data?.access) {
        const state = api.getState();
        const user =
          state?.auth?.user || JSON.parse(localStorage.getItem("user"));
        const newAccess = refreshResult.data.access;

        localStorage.setItem("access", newAccess);
        api.dispatch(
          setCredentials({
            user,
            access: newAccess,
            refresh,
          }),
        );

        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        api.dispatch(logout());
      }
    }

    if (result?.error?.status === "PARSING_ERROR") {
      return {
        error: {
          status: result.error.status,
          data:
            typeof result.error.data === "string"
              ? result.error.data.slice(0, 300)
              : result.error.data,
        },
      };
    }
    return result;
  },
  endpoints: (builder) => ({
    getTurfs: builder.query({
      query: () => "api/turfs/",
      providesTags: (result) =>
        Array.isArray(result)
          ? [
              ...result.map((turf) => ({ type: "Turfs", id: turf.id })),
              { type: "Turfs", id: "LIST" },
            ]
          : [{ type: "Turfs", id: "LIST" }],
    }),
    // Admin: Get all owner applications
    getAdminOwnerApplications: builder.query({
      query: () => "api/admin/owner-applications/",
      providesTags: [{ type: "OwnerApplications", id: "LIST" }],
    }),
    // Admin: Approve owner application
    approveOwnerApplication: builder.mutation({
      query: (id) => ({
        url: `api/admin/owner-applications/${id}/approve/`,
        method: "PATCH",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "OwnerApplications", id: "LIST" },
        { type: "OwnerApplications", id },
        { type: "Users", id: "LIST" },
        { type: "OwnerDetail", id },
      ],
    }),
    // Admin: Reject owner application
    rejectOwnerApplication: builder.mutation({
      query: (id) => ({
        url: `api/admin/owner-applications/${id}/reject/`,
        method: "PATCH",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "OwnerApplications", id: "LIST" },
        { type: "OwnerApplications", id },
        { type: "Users", id: "LIST" },
        { type: "OwnerDetail", id },
      ],
    }),
    getTurfDetail: builder.query({
      query: (turfId) => `api/turfs/${turfId}/`,
      providesTags: (result, error, turfId) => [{ type: "Turfs", id: turfId }],
    }),
    getSlots: builder.query({
      query: () => "api/slots/",
    }),
    getSlotsWithBookingDetails: builder.query({
      query: ({ turfId, date, sport }) => ({
        url: "api/slot-bookings/",
        params: { turf_id: turfId, date, sport },
      }),
    }),
    getBookings: builder.query({
      query: () => "api/bookings/",
      providesTags: [{ type: "Bookings", id: "LIST" }],
    }),
    adminAllBookings: builder.query({
      query: () => "api/admin/bookings/",
      providesTags: [{ type: "AdminBookings", id: "LIST" }],
    }),
    createBooking: builder.mutation({
      query: (body) => ({
        url: "booking/confirm/",
        method: "POST",
        body,
      }),
    }),
    getUserProfile: builder.query({
      query: () => "api/user/profile/",
      providesTags: [{ type: "UserProfile", id: "ME" }],
    }),
    getUsers: builder.query({
      query: () => "api/users/",
      providesTags: (result) =>
        Array.isArray(result)
          ? [
              ...result.map((u) => ({ type: "Users", id: u.id })),
              { type: "Users", id: "LIST" },
            ]
          : [{ type: "Users", id: "LIST" }],
    }),
    getUserById: builder.query({
      query: (userId) => `api/users/${userId}/`,
      providesTags: (result, error, userId) => [{ type: "Users", id: userId }],
    }),
    // Add the delete user mutation
    deleteUser: builder.mutation({
      query: (userId) => ({
        url: `api/users/${userId}/`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, userId) => [
        { type: "Users", id: userId },
        { type: "Users", id: "LIST" },
      ],
    }),
    getBookingFull: builder.query({
      query: (bookingId) => `api/bookings/${bookingId}/full/`,
    }),
    updateBookingStatus: builder.mutation({
      query: ({ bookingId, ...body }) => ({
        url: `api/bookings/${bookingId}/`,
        method: "PATCH",
        body,
      }),
    }),
    adminUpdateBookingStatus: builder.mutation({
      query: ({ bookingId, ...body }) => ({
        url: `api/admin/bookings/${bookingId}/`,
        method: "PATCH",
        body,
      }),
    }),
    adminReviewOwnerRequest: builder.mutation({
      query: ({ userId, requestId, status }) => ({
        url: `api/admin/owner-requests/${requestId ?? userId}/review/`,
        method: "POST",
        body: { status },
      }),
      invalidatesTags: (result, error, { userId }) => [
        { type: "Users", id: userId },
        { type: "Users", id: "LIST" },
        { type: "UserProfile", id: "ME" },
        { type: "OwnerDetail", id: userId },
      ],
    }),
    adminPatchUser: builder.mutation({
      query: ({ userId, ...body }) => ({
        url: `api/users/${userId}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { userId }) => [
        { type: "Users", id: userId },
        { type: "Users", id: "LIST" },
        { type: "UserProfile", id: "ME" },
        { type: "OwnerDetail", id: userId },
      ],
    }),
    adminOwnerDetail: builder.query({
      query: (ownerId) => `api/admin/owner-applications/${ownerId}/`,
      providesTags: (result, error, ownerId) => [
        { type: "OwnerDetail", id: ownerId },
      ],
    }),
    deleteTurf: builder.mutation({
      query: (turfId) => ({
        url: `api/turfs/${turfId}/`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, turfId) => [
        { type: "Turfs", id: turfId },
        { type: "Turfs", id: "LIST" },
      ],
    }),
    updateTurf: builder.mutation({
      query: ({ turfId, formData, ...body }) => ({
        url: `api/turfs/${turfId}/`,
        method: "PATCH",
        body: formData ?? body,
      }),
      invalidatesTags: (result, error, { turfId }) => [
        { type: "Turfs", id: turfId },
        { type: "Turfs", id: "LIST" },
      ],
    }),
    replaceTurf: builder.mutation({
      query: ({ turfId, ...body }) => ({
        url: `api/turfs/${turfId}/`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (result, error, { turfId }) => [
        { type: "Turfs", id: turfId },
        { type: "Turfs", id: "LIST" },
      ],
    }),
    createGround: builder.mutation({
      query: (body) => ({
        url: "api/grounds/",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Turfs", id: "LIST" }],
    }),
    getGrounds: builder.query({
      query: ({ turfId } = {}) => ({
        url: "api/grounds/",
        params: turfId ? { turf: turfId } : undefined,
      }),
    }),
    replaceGround: builder.mutation({
      query: ({ groundId, ...body }) => ({
        url: `api/grounds/${groundId}/`,
        method: "PUT",
        body,
      }),
      invalidatesTags: [{ type: "Turfs", id: "LIST" }],
    }),
    updateGround: builder.mutation({
      query: ({ groundId, ...body }) => ({
        url: `api/grounds/${groundId}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "Turfs", id: "LIST" }],
    }),
    deleteGround: builder.mutation({
      query: (groundId) => ({
        url: `api/grounds/${groundId}/`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Turfs", id: "LIST" }],
    }),
    deleteAddress: builder.mutation({
      query: (addressId) => ({
        url: `api/addresses/${addressId}/`,
        method: "DELETE",
      }),
    }),
    getTurfAddressById: builder.query({
      query: (addressId) => `api/turf-addresses/${addressId}/`,
    }),
    updateTurfAddressById: builder.mutation({
      query: ({ addressId, ...body }) => ({
        url: `api/turf-addresses/${addressId}/`,
        method: "PUT",
        body,
      }),
    }),
    deleteTurfAddressById: builder.mutation({
      query: (addressId) => ({
        url: `api/turf-addresses/${addressId}/`,
        method: "DELETE",
      }),
    }),
  }),
});

export const {
  useGetTurfsQuery,
  useGetTurfDetailQuery,
  useGetSlotsQuery,
  useGetSlotsWithBookingDetailsQuery,
  useGetBookingsQuery,
  useAdminAllBookingsQuery,
  useCreateBookingMutation,
  useGetUserProfileQuery,
  useGetUsersQuery,
  useGetUserByIdQuery,
  useDeleteUserMutation,
  useGetBookingFullQuery,
  useUpdateBookingStatusMutation,
  useAdminUpdateBookingStatusMutation,
  useAdminReviewOwnerRequestMutation,
  useAdminPatchUserMutation,
  useAdminOwnerDetailQuery,
  useDeleteTurfMutation,
  useUpdateTurfMutation,
  useReplaceTurfMutation,
  useCreateGroundMutation,
  useGetGroundsQuery,
  useReplaceGroundMutation,
  useUpdateGroundMutation,
  useDeleteGroundMutation,
  useDeleteAddressMutation,
  useGetTurfAddressByIdQuery,
  useUpdateTurfAddressByIdMutation,
  useDeleteTurfAddressByIdMutation,
  useGetAdminOwnerApplicationsQuery,
  useApproveOwnerApplicationMutation,
  useRejectOwnerApplicationMutation,
} = turfApi;
// // In ownerAuthApi.js
// import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// export const ownerAuthApi = createApi({
//   reducerPath: "ownerAuthApi",
//   baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
//   endpoints: (builder) => ({
//     ownerLogin: builder.mutation({
//       query: (credentials) => ({
//         url: "owner/login",
//         method: "POST",
//         body: credentials,
//       }),
//     }),
//     // other endpoints...
//   }),
// });

// // Export the hooks
// export const { useOwnerLoginMutation } = ownerAuthApi;

// In ownerAuthApi.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const ownerAuthApi = createApi({
  reducerPath: "ownerAuthApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  endpoints: (builder) => ({
    ownerLogin: builder.mutation({
      query: (credentials) => ({
        url: "owner/login",
        method: "POST",
        body: credentials,
      }),
    }),
    // Add the ownerRegister endpoint
    ownerRegister: builder.mutation({
      query: (userData) => ({
        url: "owner/register",
        method: "POST",
        body: userData,
      }),
    }),
    // other endpoints...
  }),
});

// Export both hooks
export const {
  useOwnerLoginMutation,
  useOwnerRegisterMutation, // Add this export
} = ownerAuthApi;

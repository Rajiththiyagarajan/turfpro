import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const turfApi = createApi({
  reducerPath: "turfApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://turf-python-project.onrender.com/api/",
  }),
  endpoints: (builder) => ({
    getTurfs: builder.query({
      query: () => "turfs/",
    }),
  }),
});

export const { useGetTurfsQuery } = turfApi;

import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "../services/authApi";
import { ownerAuthApi } from "../services/ownerAuthApi";
import authReducer from "../features/auth/authSlice";
import { turfApi } from "../services/turfApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [ownerAuthApi.reducerPath]: ownerAuthApi.reducer,
    [turfApi.reducerPath]: turfApi.reducer, // <-- added turfApi
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApi.middleware)
      .concat(ownerAuthApi.middleware)
      .concat(turfApi.middleware), // <-- added middleware
});

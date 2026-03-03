import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: JSON.parse(localStorage.getItem("user")) || null,
  access: localStorage.getItem("access") || null,
  refresh: localStorage.getItem("refresh") || null,
  isAuthenticated: !!localStorage.getItem("access"),
  showAuthModal: false, // 🔥 GLOBAL MODAL STATE
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.access = action.payload.access;
      state.refresh = action.payload.refresh;
      state.isAuthenticated = true;
      state.showAuthModal = false;

      localStorage.setItem("user", JSON.stringify(action.payload.user));
      localStorage.setItem("access", action.payload.access);
      localStorage.setItem("refresh", action.payload.refresh);
    },

    logout: (state) => {
      state.user = null;
      state.access = null;
      state.refresh = null;
      state.isAuthenticated = false;
      localStorage.clear();
    },

    openAuthModal: (state) => {
      state.showAuthModal = true;
    },

    closeAuthModal: (state) => {
      state.showAuthModal = false;
    },
  },
});

export const {
  setCredentials,
  logout,
  openAuthModal,
  closeAuthModal,
} = authSlice.actions;

export default authSlice.reducer;

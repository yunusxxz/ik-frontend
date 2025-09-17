import { createSlice } from "@reduxjs/toolkit";

const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;

const slice = createSlice({
  name: "auth",
  initialState: {
    token: token,
    isAuthenticated: !!token,
    user: null
  },
  reducers: {
    loginSuccess(state, action) {
      state.token = action.payload.token;
      state.user = action.payload.user || null;
      state.isAuthenticated = true;
      localStorage.setItem("token", state.token);
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem("token");
    }
  }
});

export const { loginSuccess, logout } = slice.actions;
export default slice.reducer;

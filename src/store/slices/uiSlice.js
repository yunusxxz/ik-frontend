import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    alert: null // { severity: 'error'|'success'|'info'|'warning', message: string }
  },
  reducers: {
    showAlert(state, action) {
      state.alert = action.payload; // { severity, message }
    },
    hideAlert(state) {
      state.alert = null;
    }
  }
});

export const { showAlert, hideAlert } = uiSlice.actions;
export default uiSlice.reducer;



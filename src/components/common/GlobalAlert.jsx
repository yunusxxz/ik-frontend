import * as React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Snackbar, Alert } from "@mui/material";
import { hideAlert } from "../../store/slices/uiSlice";

export default function GlobalAlert() {
  const dispatch = useDispatch();
  const alert = useSelector(state => state.ui.alert);
  const open = Boolean(alert);

  const handleClose = (_e, reason) => {
    if (reason === 'clickaway') return;
    dispatch(hideAlert());
  };

  return (
    <Snackbar open={open} autoHideDuration={4000} onClose={handleClose} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
      <Alert onClose={handleClose} severity={alert?.severity || 'info'} variant="filled" sx={{ width: '100%' }}>
        {alert?.message || ''}
      </Alert>
    </Snackbar>
  );
}



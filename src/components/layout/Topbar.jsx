import { AppBar, Toolbar, Typography, Box, Button } from "@mui/material";
import { useDispatch } from "react-redux";
import { logout } from "../../store/slices/authSlice";

export default function Topbar() {
  const dispatch = useDispatch();
  return (
    <AppBar position="sticky" elevation={0} color="transparent" sx={{ borderBottom: "1px solid rgba(2,6,23,0.08)", backgroundColor: "#E3EDF9", boxShadow: "none", color: '#0F172A' }}>
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>Panel</Typography>
        <Box>
          <Button variant="contained" onClick={() => dispatch(logout())}>Çıkış</Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

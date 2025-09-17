import React, { useState } from "react";
import { Box, Paper, Typography, TextField, Button, InputAdornment, IconButton, Stack, Checkbox } from "@mui/material";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import LoginIcon from "@mui/icons-material/Login";
import CheckIcon from "@mui/icons-material/Check";
// removed unused helper icons
import { useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { loginSuccess } from "../../store/slices/authSlice";
import api from "../../services/api";

export default function Login() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  // Girişten sonra her zaman anasayfaya yönlendir
  const from = "/admin/dashboard";
  const primaryBlue = "#1E6BB8"; // Ana mavi
  const accentGold = "#BF9B30";   // Başlıkta "im" için altın tonu (kullanılmıyor)
  const outlineGray = "#CED4DA";  // Input kenarlığı için gri
  const helperMuted = "#6B7280";  // Yardımcı metin (kullanılmıyor)
  const [remember, setRemember] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/Auth/login", { userName: (userName || "").trim(), password });
      const data = res?.data || {};
      const token = data?.token ?? data?.Token;
      if (!token) throw new Error("Token alınamadı");
      localStorage.setItem("token", token);
      dispatch(loginSuccess({ token, user: { userName } }));
      navigate(from, { replace: true });
    } catch (err) {
      // Hata global alert ile gösterilecek (api interceptor)
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: 'center', bgcolor: "#1B333B", p: { xs: 2, md: 4 } }}>

      <Paper elevation={0} sx={{
        width: 479,
        height: 497,
        p: { xs: 3, md: 4 },
        borderRadius: 4,
        backgroundColor: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.18)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
        color: '#E5E7EB',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <Box sx={{ position:'absolute', inset: 0, pointerEvents:'none', background: 'linear-gradient(90deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.12) 40%, rgba(255,255,255,0.06) 70%, rgba(255,255,255,0.00) 100%)' }} />
        <Stack spacing={3} alignItems="center" sx={{ position:'relative', zIndex: 1 }}>
          {/* Logo */}
          <Box component="img" src="/nil-logo.png" alt="Nil Global" sx={{ width: 96, height: 96, objectFit: 'contain' }} />

          

          <Box component="form" onSubmit={handleSubmit} autoComplete="off" sx={{ width: 419 }}>
            {/* Kullanıcı Adı */}
            <TextField
              fullWidth
              placeholder="Kullanıcı adınız"
              value={userName}
              onChange={(e)=>setUserName(e.target.value)}
              name="login-username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              size="medium"
              sx={{
                mb: '53px',
                '& .MuiOutlinedInput-root': {
                  height: 50,
                  borderRadius: 1.5,
                  bgcolor: 'rgba(255,255,255,0.12)'
                },
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.28)' },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.38)' },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#7DD3FC' },
                input: { color: '#FFFFFF', fontWeight: 600 },
                '& .MuiInputBase-input::placeholder': { color: 'rgba(255,255,255,0.95)', opacity: 1 }
              }}
            />

            {/* Şifre */}
            <TextField
              fullWidth
              type={showPassword ? "text" : "password"}
              placeholder="Şifreniz"
              value={password}
              onChange={(e)=>setPassword(e.target.value)}
              name="login-password"
              autoComplete="current-password"
              size="medium"
              sx={{
                mb: '55px',
                '& .MuiOutlinedInput-root': {
                  height: 50,
                  borderRadius: 1.5,
                  bgcolor: 'rgba(255,255,255,0.12)'
                },
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.28)' },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.38)' },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#7DD3FC' },
                input: { color: '#FFFFFF', fontWeight: 600 },
                '& .MuiInputBase-input::placeholder': { color: 'rgba(255,255,255,0.95)', opacity: 1 }
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton aria-label="şifreyi göster" onClick={()=>setShowPassword(v=>!v)} edge="end" size="small">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />

            <Button fullWidth variant="contained" type="submit" size="large" endIcon={<LoginIcon />} sx={{
              backgroundColor: '#A5D9D0',
              color: "#fff",
              fontWeight: 800,
              py: 1.2,
              height: 50,
              borderRadius: 1.5,
              boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
              textTransform: "none",
              '&:hover': { backgroundColor: '#A4E3CF', boxShadow: '0 8px 20px rgba(0,0,0,0.3)' }
            }}>
              GİRİŞ
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
}

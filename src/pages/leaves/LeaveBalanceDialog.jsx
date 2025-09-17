import * as React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Grid,
  Box,
  Typography
} from "@mui/material";
import { LeaveTypes } from "../../services/leaves";

export default function LeaveBalanceDialog({ open, onClose, balance, onSave }) {
  const [formData, setFormData] = React.useState({
    employeeId: "",
    leaveTypeId: "",
    totalDays: "",
    usedDays: ""
  });

  const [errors, setErrors] = React.useState({});

  // Form verilerini sıfırla
  React.useEffect(() => {
    if (open) {
      if (balance) {
        setFormData({
          employeeId: balance.EmployeeId || balance.employeeId || "",
          leaveTypeId: balance.LeaveTypeId || balance.leaveTypeId || "",
          totalDays: balance.TotalDays || balance.totalDays || "",
          usedDays: balance.UsedDays || balance.usedDays || ""
        });
      } else {
        setFormData({
          employeeId: "",
          leaveTypeId: "",
          totalDays: "",
          usedDays: ""
        });
      }
      setErrors({});
    }
  }, [open, balance]);

  // Form değişikliklerini handle et
  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Hata temizle
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }
  };

  // Form validasyonu
  const validateForm = () => {
    const newErrors = {};

    if (!formData.employeeId) {
      newErrors.employeeId = "Çalışan seçimi zorunlu";
    }

    if (!formData.leaveTypeId) {
      newErrors.leaveTypeId = "İzin türü seçimi zorunlu";
    }

    if (!formData.totalDays || formData.totalDays < 0) {
      newErrors.totalDays = "Toplam gün sayısı 0 veya daha büyük olmalı";
    }

    if (formData.usedDays < 0) {
      newErrors.usedDays = "Kullanılan gün sayısı 0 veya daha büyük olmalı";
    }

    if (parseInt(formData.usedDays) > parseInt(formData.totalDays)) {
      newErrors.usedDays = "Kullanılan gün sayısı toplam gün sayısından fazla olamaz";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form gönderimi
  const handleSubmit = () => {
    if (validateForm()) {
      const submitData = {
        ...formData,
        employeeId: parseInt(formData.employeeId),
        leaveTypeId: parseInt(formData.leaveTypeId),
        totalDays: parseInt(formData.totalDays),
        usedDays: parseInt(formData.usedDays)
      };

      if (balance) {
        submitData.id = balance.Id || balance.id;
      }

      onSave(submitData);
    }
  };

  // Kalan gün hesaplama
  const remainingDays = React.useMemo(() => {
    const total = parseInt(formData.totalDays) || 0;
    const used = parseInt(formData.usedDays) || 0;
    return total - used;
  }, [formData.totalDays, formData.usedDays]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {balance ? "İzin Bakiyesi Düzenle" : "Yeni İzin Bakiyesi"}
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ pt: 2 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Çalışan ID"
                type="number"
                value={formData.employeeId}
                onChange={handleChange("employeeId")}
                error={!!errors.employeeId}
                helperText={errors.employeeId}
                disabled={!!balance} // Mevcut bakiyeyi düzenlerken çalışan değiştirilemez
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="İzin Türü"
                value={formData.leaveTypeId}
                onChange={handleChange("leaveTypeId")}
                error={!!errors.leaveTypeId}
                helperText={errors.leaveTypeId}
              >
                {Object.entries(LeaveTypes).map(([id, name]) => (
                  <MenuItem key={id} value={id}>
                    {name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Toplam Gün"
                type="number"
                value={formData.totalDays}
                onChange={handleChange("totalDays")}
                error={!!errors.totalDays}
                helperText={errors.totalDays}
                inputProps={{ min: 0 }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Kullanılan Gün"
                type="number"
                value={formData.usedDays}
                onChange={handleChange("usedDays")}
                error={!!errors.usedDays}
                helperText={errors.usedDays}
                inputProps={{ min: 0 }}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ 
                p: 2, 
                bgcolor: "grey.50", 
                borderRadius: 1,
                border: "1px solid",
                borderColor: "grey.200"
              }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Kalan Gün Sayısı
                </Typography>
                <Typography 
                  variant="h6" 
                  color={remainingDays >= 0 ? "success.main" : "error.main"}
                  sx={{ fontWeight: "bold" }}
                >
                  {remainingDays} gün
                </Typography>
                {remainingDays < 0 && (
                  <Typography variant="body2" color="error">
                    Uyarı: Kullanılan gün sayısı toplam gün sayısından fazla!
                  </Typography>
                )}
              </Box>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} variant="outlined">
          İptal
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained"
          disabled={remainingDays < 0}
        >
          {balance ? "Güncelle" : "Kaydet"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

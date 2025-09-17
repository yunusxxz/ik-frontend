import * as React from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Stack, Box, Typography } from "@mui/material";
import { LeaveTypes } from "../../services/leaves";

export default function LeaveRequestDialogApi({ open, onClose, onSave }) {
  const [form, setForm] = React.useState({ leaveTypeId: 2, startDate: "", endDate: "", reason: "" });
  const [loading, setLoading] = React.useState(false);
  const [errors, setErrors] = React.useState({});

  React.useEffect(() => { 
    if (!open) {
      setForm({ leaveTypeId: 2, startDate: "", endDate: "", reason: "" });
      setErrors({});
    }
  }, [open]);

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setForm(prev => ({ ...prev, [field]: value }));
    
    // Hata temizle
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.leaveTypeId) {
      newErrors.leaveTypeId = "İzin türü seçimi zorunlu";
    }

    if (!form.startDate) {
      newErrors.startDate = "Başlangıç tarihi zorunlu";
    }

    if (!form.endDate) {
      newErrors.endDate = "Bitiş tarihi zorunlu";
    }

    if (form.startDate && form.endDate && new Date(form.startDate) > new Date(form.endDate)) {
      newErrors.endDate = "Bitiş tarihi başlangıç tarihinden sonra olmalı";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submit = async () => {
    if (!validateForm()) return;

    try { 
      setLoading(true); 
      await onSave?.(form); 
      onClose?.(); 
    } 
    catch(e){ 
      alert(e?.response?.data?.message || e?.message || "Talep oluşturulamadı"); 
    }
    finally { 
      setLoading(false); 
    }
  };

  // Talep edilen gün sayısını hesapla
  const requestedDays = React.useMemo(() => {
    if (form.startDate && form.endDate) {
      const start = new Date(form.startDate);
      const end = new Date(form.endDate);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  }, [form.startDate, form.endDate]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>İzin Talebi Oluştur</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          <TextField 
            select 
            label="İzin Türü" 
            value={form.leaveTypeId} 
            onChange={handleChange("leaveTypeId")}
            error={!!errors.leaveTypeId}
            helperText={errors.leaveTypeId}
            fullWidth
          >
            {Object.entries(LeaveTypes).map(([id, name]) => (
              <MenuItem key={id} value={parseInt(id)}>{name}</MenuItem>
            ))}
          </TextField>
          
          <TextField 
            type="date" 
            label="Başlangıç Tarihi" 
            InputLabelProps={{ shrink: true }} 
            value={form.startDate} 
            onChange={handleChange("startDate")}
            error={!!errors.startDate}
            helperText={errors.startDate}
            fullWidth
          />
          
          <TextField 
            type="date" 
            label="Bitiş Tarihi" 
            InputLabelProps={{ shrink: true }} 
            value={form.endDate} 
            onChange={handleChange("endDate")}
            error={!!errors.endDate}
            helperText={errors.endDate}
            fullWidth
          />
          
          <TextField 
            multiline 
            minRows={3} 
            label="Açıklama" 
            value={form.reason} 
            onChange={handleChange("reason")}
            placeholder="İzin talebinizin nedenini açıklayın..."
            fullWidth
          />

          {requestedDays > 0 && (
            <Box sx={{ 
              p: 2, 
              bgcolor: "primary.50", 
              borderRadius: 1,
              border: "1px solid",
              borderColor: "primary.200"
            }}>
              <Typography variant="subtitle2" color="primary">
                Talep Edilen Gün Sayısı: {requestedDays} gün
              </Typography>
            </Box>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} disabled={loading} variant="outlined">
          İptal
        </Button>
        <Button 
          variant="contained" 
          onClick={submit} 
          disabled={loading || requestedDays <= 0}
        >
          {loading ? "Kaydediliyor..." : "Talep Oluştur"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
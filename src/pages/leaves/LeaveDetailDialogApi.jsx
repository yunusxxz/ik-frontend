import * as React from "react";
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Button, 
  Stack, 
  Typography, 
  Box,
  Chip,
  Grid,
  Paper,
  Divider
} from "@mui/material";
import { preApprove, approve, updateLeave, LeaveStatus } from "../../services/leaves";

// Durum chip'i
function StatusChip({ statusId, statusName }) {
  const getColor = (id) => {
    switch(id) {
      case LeaveStatus.OnOnayBekliyor: return "warning";
      case LeaveStatus.OnayBekliyor: return "info";
      case LeaveStatus.Onaylandi: return "success";
      case LeaveStatus.Reddedildi: return "error";
      default: return "default";
    }
  };

  return (
    <Chip 
      label={statusName || "Bilinmiyor"} 
      color={getColor(statusId)} 
      size="small" 
    />
  );
}

export default function LeaveDetailDialogApi({ open, onClose, row, onChanged }) {
  const [loading, setLoading] = React.useState(false);
  if (!row) return null;

  const act = (fn) => async () => {
    try { 
      setLoading(true); 
      await fn(); 
      onChanged?.(); 
      onClose?.(); 
    }
    catch(e){ 
      alert(e?.response?.data?.message || e?.message || "İşlem başarısız"); 
    }
    finally { 
      setLoading(false); 
    }
  };

  const reject = act(() => updateLeave({
    id: row.id || row.Id,
    leaveTypeId: row.leaveTypeId || row.LeaveTypeId || 2,
    leaveStatusId: LeaveStatus.Reddedildi,
    startDate: row.startDate || row.StartDate,
    endDate: row.endDate || row.EndDate,
    reason: (row.reason || row.Reason || "") + " (Reddedildi)"
  }));

  const onPreApprove = act(() => preApprove(row.id || row.Id));
  const onApprove    = act(() => approve(row.id || row.Id));

  // Tarih formatla
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  // Talep edilen gün sayısını hesapla
  const requestedDays = React.useMemo(() => {
    const start = row.startDate || row.StartDate;
    const end = row.endDate || row.EndDate;
    if (start && end) {
      const startDate = new Date(start);
      const endDate = new Date(end);
      const diffTime = Math.abs(endDate - startDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  }, [row.startDate, row.StartDate, row.endDate, row.EndDate]);

  // Mevcut durum
  const currentStatus = row.leaveStatusId || row.LeaveStatusId;
  const isPending = currentStatus === LeaveStatus.OnOnayBekliyor || currentStatus === LeaveStatus.OnayBekliyor;
  const isApproved = currentStatus === LeaveStatus.Onaylandi;
  const isRejected = currentStatus === LeaveStatus.Reddedildi;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        <Typography variant="h6" component="div">
          İzin Talebi Detayı
        </Typography>
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ pt: 2 }}>
          <Grid container spacing={3}>
            {/* Sol taraf - Temel bilgiler */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                  Temel Bilgiler
                </Typography>
                
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Çalışan
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                      {row.employeeName || row.EmployeeName} {row.employeeSurname || row.EmployeeSurname}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      İzin Türü
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                      {row.leaveTypeName || row.LeaveTypeName}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Durum
                    </Typography>
                    <StatusChip 
                      statusId={currentStatus}
                      statusName={row.leaveStatusName || row.LeaveStatusName}
                    />
                  </Box>

                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Talep Edilen Gün Sayısı
                    </Typography>
                    <Typography variant="h6" color="primary" sx={{ fontWeight: 'bold' }}>
                      {requestedDays} gün
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Grid>

            {/* Sağ taraf - Tarih bilgileri */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                  Tarih Bilgileri
                </Typography>
                
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Başlangıç Tarihi
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                      {formatDate(row.startDate || row.StartDate)}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Bitiş Tarihi
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                      {formatDate(row.endDate || row.EndDate)}
                    </Typography>
                  </Box>

                  {row.approvedAt && (
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Onay Tarihi
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                        {formatDate(row.approvedAt || row.ApprovedAt)}
                      </Typography>
                    </Box>
                  )}

                  {row.approvedManager && (
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Onaylayan Yönetici
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                        {row.approvedManager || row.ApprovedManager}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </Paper>
            </Grid>

            {/* Açıklama */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                  Açıklama
                </Typography>
                <Typography variant="body1">
                  {row.reason || row.Reason || "Açıklama belirtilmemiş."}
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} variant="outlined">
          Kapat
        </Button>
        
        {isPending && (
          <>
            <Button 
              onClick={onPreApprove} 
              disabled={loading}
              variant="outlined"
              color="warning"
            >
              {loading ? "İşleniyor..." : "Ön Onay Ver"}
            </Button>
            
            <Button 
              onClick={onApprove} 
              disabled={loading}
              variant="contained"
              color="success"
            >
              {loading ? "İşleniyor..." : "Onayla"}
            </Button>
            
            <Button 
              onClick={reject} 
              disabled={loading}
              variant="contained"
              color="error"
            >
              {loading ? "İşleniyor..." : "Reddet"}
            </Button>
          </>
        )}

        {isApproved && (
          <Typography variant="body2" color="success.main" sx={{ fontWeight: 'medium' }}>
            ✓ Bu izin talebi onaylanmıştır
          </Typography>
        )}

        {isRejected && (
          <Typography variant="body2" color="error.main" sx={{ fontWeight: 'medium' }}>
            ✗ Bu izin talebi reddedilmiştir
          </Typography>
        )}
      </DialogActions>
    </Dialog>
  );
}
import * as React from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Stack, Typography } from "@mui/material";
import StatusChip from "./StatusChip";
export default function LeaveDetailDialog({ open, onClose, data, onApprove, onReject, onRevert }) {
  if (!data) return null;
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>İzin Talep Detayı — {data.no}</DialogTitle>
      <DialogContent>
        <Stack spacing={1.2} sx={{ mt: 1 }}>
          <Typography><b>Ad Soyad:</b> {data.name}</Typography>
          <Typography><b>Departman:</b> {data.dept}</Typography>
          <Typography><b>Tür:</b> {data.type}</Typography>
          <Typography><b>Başlangıç:</b> {data.start}</Typography>
          <Typography><b>Bitiş:</b> {data.end}</Typography>
          <Typography><b>Talep Tarihi:</b> {data.req}</Typography>
          <Typography><b>Durum:</b> <StatusChip value={data.status} /></Typography>
          {data.desc ? <Typography sx={{ whiteSpace:'pre-wrap' }}><b>Açıklama:</b> {data.desc}</Typography> : null}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onRevert}>Geri Al</Button>
        <Button onClick={onReject} color="error">Reddet</Button>
        <Button onClick={onApprove} variant="contained">Onayla</Button>
      </DialogActions>
    </Dialog>
  );
}

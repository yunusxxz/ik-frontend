import * as React from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Stack, TextField, MenuItem } from "@mui/material";
const DEPTS = ["İK","Muhasebe","Tasarım","Satınalma","Rafineri","Operasyon","Sevkiyat","Üretim","AR-GE","Personel"];
const REASONS = ["Maaş Avansı","İaşe","Yol","Konaklama","Diğer"];
export default function AdvanceRequestDialog({ open, onClose, onSave }) {
  const [form, setForm] = React.useState({ name: "", dept: "İK", reason: "Maaş Avansı", date: "", amount: "" });
  React.useEffect(() => { if (open) setForm({ name: "", dept: "İK", reason: "Maaş Avansı", date: "", amount: "" }); }, [open]);
  const ch = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const submit = () => { if (!form.name || !form.date || !form.amount) return; onSave?.(form); };
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Avans Talebi</DialogTitle>
      <DialogContent>
        <Stack spacing={1.5} sx={{ mt: 1 }}>
          <TextField label="Çalışan adı" value={form.name} onChange={ch("name")} autoFocus />
          <Stack direction={{ xs:"column", sm:"row" }} spacing={1.5}>
            <TextField select label="Departman" value={form.dept} onChange={ch("dept")} sx={{ minWidth: 200 }}>
              {DEPTS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
            </TextField>
            <TextField select label="Neden" value={form.reason} onChange={ch("reason")} sx={{ minWidth: 200 }}>
              {REASONS.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </Stack>
          <Stack direction={{ xs:"column", sm:"row" }} spacing={1.5}>
            <TextField type="date" label="Tarih" InputLabelProps={{ shrink: true }} value={form.date} onChange={ch("date")} fullWidth />
            <TextField label="Tutar (₺)" type="number" value={form.amount} onChange={ch("amount")} fullWidth />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>İptal</Button>
        <Button variant="contained" onClick={submit}>Kaydet</Button>
      </DialogActions>
    </Dialog>
  );
}

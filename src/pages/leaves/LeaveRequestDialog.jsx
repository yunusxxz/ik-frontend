import * as React from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Stack, TextField, MenuItem } from "@mui/material";

const DEPTS = ["İK","Muhasebe","Tasarım","Satınalma","Rafineri","Operasyon","Sevkiyat","Üretim","AR-GE","Personel"];
const TYPES = ["Yıllık","Mazeret","Ücretsiz","Raporlu"];

export default function LeaveRequestDialog({ open, onClose, onSave }) {
  const [form, setForm] = React.useState({ name: "", dept: "İK", type: "Yıllık", start: "", end: "", desc: "" });

  React.useEffect(() => {
    if (open) setForm({ name: "", dept: "İK", type: "Yıllık", start: "", end: "", desc: "" });
  }, [open]);

  const ch = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = () => {
    if (!form.name || !form.start || !form.end) return;
    onSave?.(form);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>İzin Talebi</DialogTitle>
      <DialogContent>
        <Stack spacing={1.5} sx={{ mt: 1 }}>
          <TextField label="Çalışan adı" value={form.name} onChange={ch("name")} autoFocus />
          <Stack direction={{ xs:"column", sm:"row" }} spacing={1.5}>
            <TextField select label="Departman" value={form.dept} onChange={ch("dept")} sx={{ minWidth: 200 }}>
              {DEPTS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
            </TextField>
            <TextField select label="Tür" value={form.type} onChange={ch("type")} sx={{ minWidth: 200 }}>
              {TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </Stack>
          <Stack direction={{ xs:"column", sm:"row" }} spacing={1.5}>
            <TextField type="date" label="Başlangıç" InputLabelProps={{ shrink: true }} value={form.start} onChange={ch("start")} fullWidth />
            <TextField type="date" label="Bitiş" InputLabelProps={{ shrink: true }} value={form.end} onChange={ch("end")} fullWidth />
          </Stack>
          <TextField
            label="Açıklama / İzin Sebebi"
            placeholder="Örn. Ailevi nedenler, sağlık, taşınma vb."
            value={form.desc}
            onChange={ch("desc")}
            multiline
            minRows={3}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>İptal</Button>
        <Button variant="contained" onClick={submit}>Kaydet</Button>
      </DialogActions>
    </Dialog>
  );
}

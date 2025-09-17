// src/pages/dashboard/components/AnnouncementDialog.jsx
import * as React from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Stack, TextField, Button, Checkbox, FormControlLabel } from "@mui/material";

const DEPTS = ["Genel","İK","Muhasebe","Tasarım","Satınalma","Rafineri","Operasyon","Sevkiyat","Üretim","AR-GE","Personel"];

export default function AnnouncementDialog({ open, onClose, onSave, initial }) {
  const [form, setForm] = React.useState({ title: "", content: "", dept: "Genel", author: "İK", startAt: "", endAt: "", pinned: false, link: "" });
  React.useEffect(()=>{
    if(open){
      setForm({
        title: initial?.title || "",
        content: initial?.content || "",
        dept: initial?.dept || "Genel",
        author: initial?.author || "İK",
        startAt: (initial?.startAt || "").slice(0,16),
        endAt: (initial?.endAt || "").slice(0,16),
        pinned: !!initial?.pinned,
        link: initial?.link || ""
      });
    }
  },[open, initial]);
  const ch = (k)=>(e)=> setForm(f=>({ ...f, [k]: e.target.value }));
  const submit = ()=>{
    if(!form.title.trim()) return;
    onSave?.({
      ...form,
      startAt: form.startAt ? new Date(form.startAt).toISOString() : null,
      endAt: form.endAt ? new Date(form.endAt).toISOString() : null,
    });
  };
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initial ? "Duyuruyu Düzenle" : "Yeni Duyuru"}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={1.5} sx={{ mt: 0.5 }}>
          <TextField label="Başlık" value={form.title} onChange={ch("title")} fullWidth autoFocus />
          <TextField label="İçerik" value={form.content} onChange={ch("content")} fullWidth multiline minRows={4} />
          <Stack direction={{ xs:"column", sm:"row" }} spacing={1.5}>
            <TextField select SelectProps={{ native:true }} label="Departman" value={form.dept} onChange={ch("dept")} sx={{ minWidth: 200 }}>
              {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
            </TextField>
            <TextField label="Yayınlayan" value={form.author} onChange={ch("author")} />
          </Stack>
          <Stack direction={{ xs:"column", sm:"row" }} spacing={1.5}>
            <TextField type="datetime-local" label="Yayın Başlangıcı" InputLabelProps={{ shrink: true }} value={form.startAt} onChange={ch("startAt")} />
            <TextField type="datetime-local" label="Yayın Bitişi" InputLabelProps={{ shrink: true }} value={form.endAt} onChange={ch("endAt")} />
          </Stack>
          <TextField label="Bağlantı (opsiyonel)" value={form.link} onChange={ch("link")} placeholder="https://..." />
          <FormControlLabel control={<Checkbox checked={form.pinned} onChange={(e)=> setForm(f=>({...f, pinned:e.target.checked}))} />} label="Sabitlensin (Üstte görünsün)" />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>İptal</Button>
        <Button variant="contained" onClick={submit}>{initial ? "Güncelle" : "Kaydet"}</Button>
      </DialogActions>
    </Dialog>
  );
}
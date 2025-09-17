import * as React from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Stack } from "@mui/material";
import { addAnnouncement, updateAnnouncement } from "../../services/announcements";
import api from "../../services/api";

export default function AnnounceDialog({ open, onClose, editing, onSaved }){
  const [form, setForm] = React.useState({ title:"", content:"", startDate:"", endDate:"", companyIds:[], departmentIds:[], locationIds:[] });
  const [lookups, setLookups] = React.useState({ companies:[], departments:[], locations:[] });
  const [loading, setLoading] = React.useState(false);

  React.useEffect(()=>{
    if (!open) return;
    (async()=>{
      const [companies, departments, locations] = await Promise.all([
        api.get("/Company/GetAll"), api.get("/Department/GetAll"), api.get("/Location/GetAll")
      ]);
      const norm = (resp)=> (resp?.data?.data || resp?.data?.Data || []).map(x=>({ id: x.id || x.Id, name: x.name || x.Name }));
      setLookups({ companies:norm(companies), departments:norm(departments), locations:norm(locations) });
    })();
  }, [open]);

  React.useEffect(()=>{
    if (open) {
      if (editing) {
        const toNumArray = (val) => {
          if (Array.isArray(val)) return val.map((x)=> Number(x)).filter((x)=> !Number.isNaN(x));
          if (typeof val === 'string') {
            try { const parsed = JSON.parse(val); if (Array.isArray(parsed)) return parsed.map((x)=>Number(x)).filter((x)=>!Number.isNaN(x)); } catch {}
            return val.split(/[,\s]+/).map((x)=>Number(x)).filter((x)=>!Number.isNaN(x));
          }
          return [];
        };
        setForm({
          id: editing.id || editing.Id,
          title: editing.title || editing.Title || "",
          content: editing.content || editing.Content || "",
          startDate: String(editing.startDate || editing.StartDate || "").slice(0,10),
          endDate: String(editing.endDate || editing.EndDate || "").slice(0,10),
          companyIds: toNumArray(editing.companyIds ?? editing.CompanyIds),
          departmentIds: toNumArray(editing.departmentIds ?? editing.DepartmentIds),
          locationIds: toNumArray(editing.locationIds ?? editing.LocationIds)
        });
      } else {
        setForm({ title:"", content:"", startDate:"", endDate:"", companyIds:[], departmentIds:[], locationIds:[] });
      }
    }
  }, [open, editing]);

  const ch = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    try {
      setLoading(true);
      if (editing) await updateAnnouncement(form); else await addAnnouncement(form);
      onSaved?.(); onClose?.();
    } catch (e) {
      // Hata global alert ile gösterilecek (api interceptor)
    } finally { setLoading(false); }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{editing ? "Duyuru Düzenle" : "Yeni Duyuru"}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField label="Başlık" value={form.title} onChange={ch("title")} fullWidth />
          <TextField label="İçerik" value={form.content} onChange={ch("content")} fullWidth multiline minRows={3} />
          <Stack direction={{ xs:'column', sm:'row' }} spacing={2}>
            <TextField type="date" label="Başlangıç" InputLabelProps={{ shrink: true }} value={form.startDate} onChange={ch("startDate")} fullWidth />
            <TextField type="date" label="Bitiş" InputLabelProps={{ shrink: true }} value={form.endDate} onChange={ch("endDate")} fullWidth />
          </Stack>
          <TextField select label="Şirket(ler)" value={form.companyIds} onChange={ch("companyIds")} SelectProps={{ multiple:true }} fullWidth>
            {lookups.companies.map(o=> <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField>
          <TextField select label="Departman(lar)" value={form.departmentIds} onChange={ch("departmentIds")} SelectProps={{ multiple:true }} fullWidth>
            {lookups.departments.map(o=> <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField>
          <TextField select label="Lokasyon(lar)" value={form.locationIds} onChange={ch("locationIds")} SelectProps={{ multiple:true }} fullWidth>
            {lookups.locations.map(o=> <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>İptal</Button>
        <Button variant="contained" onClick={submit} disabled={loading}>{editing ? "Güncelle" : "Kaydet"}</Button>
      </DialogActions>
    </Dialog>
  );
}



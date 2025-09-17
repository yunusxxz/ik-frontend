import * as React from "react";
import { Card, CardContent, Stack, TextField, MenuItem, Button, Grid } from "@mui/material";
import { addAnnouncement } from "../../services/announcements";
import api from "../../services/api";

export default function NewAnnouncementInline({ onCreated }) {
  const [form, setForm] = React.useState({ title:"", content:"", startDate:"", endDate:"", companyIds:[], departmentIds:[], locationIds:[] });
  const [lookups, setLookups] = React.useState({ companies:[], departments:[], locations:[] });
  const [loading, setLoading] = React.useState(false);

  React.useEffect(()=>{
    (async()=>{
      try {
        const [companies, departments, locations] = await Promise.all([
          api.get("/Company/GetAll"), api.get("/Department/GetAll"), api.get("/Location/GetAll")
        ]);
        const norm = (resp)=> (resp?.data?.data || resp?.data?.Data || []).map(x=>({ id: x.id || x.Id, name: x.name || x.Name }));
        setLookups({ companies:norm(companies), departments:norm(departments), locations:norm(locations) });
      } catch {}
    })();
  }, []);

  const ch = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    try {
      setLoading(true);
      await addAnnouncement(form);
      setForm({ title:"", content:"", startDate:"", endDate:"", companyIds:[], departmentIds:[], locationIds:[] });
      onCreated?.();
    } finally { setLoading(false); }
  };

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      height: 44,
      bgcolor: '#E9F2FF'
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: '#D6E4FF'
    },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#D6E4FF' },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#93C5FD' }
  };
  const labelProps = { sx: { fontWeight: 600, color: '#4B5563' } };
  const contentSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      bgcolor: '#E9F2FF',
      alignItems: 'start'
    },
    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#D6E4FF' }
  };

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <CardContent>
        <Grid container spacing={2}>
          {/* Başlık - tam genişlik */}
          <Grid item xs={12}>
            <TextField label="Başlık" value={form.title} onChange={ch("title")} fullWidth size="small" sx={fieldSx} InputLabelProps={labelProps} />
          </Grid>

          {/* Çoklu seçimler - üçlü kolon */}
          <Grid item xs={12} md={4}>
            <TextField select label="Şirket(ler)" value={form.companyIds} onChange={ch("companyIds")} SelectProps={{ multiple:true }} fullWidth size="small" sx={fieldSx} InputLabelProps={labelProps}>
              {lookups.companies.map(o=> <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField select label="Departman(lar)" value={form.departmentIds} onChange={ch("departmentIds")} SelectProps={{ multiple:true }} fullWidth size="small" sx={fieldSx} InputLabelProps={labelProps}>
              {lookups.departments.map(o=> <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField select label="Lokasyon(lar)" value={form.locationIds} onChange={ch("locationIds")} SelectProps={{ multiple:true }} fullWidth size="small" sx={fieldSx} InputLabelProps={labelProps}>
              {lookups.locations.map(o=> <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
            </TextField>
          </Grid>

          {/* Tarihler - ikili kolon */}
          <Grid item xs={12} md={6}>
            <TextField type="date" label="Başlangıç" InputLabelProps={{ shrink: true, ...labelProps }} value={form.startDate} onChange={ch("startDate")} fullWidth size="small" sx={fieldSx} />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField type="date" label="Bitiş" InputLabelProps={{ shrink: true, ...labelProps }} value={form.endDate} onChange={ch("endDate")} fullWidth size="small" sx={fieldSx} />
          </Grid>

          {/* İçerik - tam genişlik */}
          <Grid item xs={12}>
            <TextField label="İçerik" value={form.content} onChange={ch("content")} fullWidth multiline minRows={4} size="small" sx={contentSx} InputLabelProps={labelProps} />
          </Grid>

          {/* Aksiyon - sola hizalı buton */}
          <Grid item xs={12}>
            <Button variant="contained" onClick={submit} disabled={loading}>Duyuru Oluştur</Button>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}



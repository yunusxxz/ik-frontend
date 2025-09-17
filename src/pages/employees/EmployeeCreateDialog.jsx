
import React, { useEffect, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Stack, Grid, MenuItem, FormControlLabel, Checkbox, Typography
} from "@mui/material";
import api from "../../services/api";

function validateForm(f) {
  const emailOk = !f.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(f.email));
  const phoneDigits = String(f.phone || "").replace(/\D/g, "");
  if (!String(f.name || "").trim()) return "Ad zorunludur";
  if (!String(f.surname || "").trim()) return "Soyad zorunludur";
  if (!f.companyId) return "Şirket seçiniz";
  if (!f.departmentId) return "Departman seçiniz";
  if (!String(f.title || "").trim() || String(f.title).trim().length < 2) return "Ünvan en az 2 karakter olmalıdır";
  if (!phoneDigits || phoneDigits.length < 11) return "Telefon numarası en az 11 haneli olmalıdır";
  if (!emailOk) return "Geçerli bir e‑posta giriniz";
  if (!f.startDate) return "İşe başlama tarihi zorunludur";
  return null;
}

export default function EmployeeCreateDialog({ open, onClose, onSave, initialForm }) {
  const [form, setForm] = useState({
    name: "", surname: "", identityNumber: "",
    birthDate: "", phone: "", email: "",
    title: "", startDate: "",
    companyId: "", branchId: "", departmentId: "", unitId: "", locationId: "",
    educationTypeId: "", employeeTypeId: "", genderId: "", statuId: "",
    managerId: "", isRetired: false,
    bloodGroupId: ""
  });
  const [opts, setOpts] = useState({
    companies: [], branches: [], departments: [], units: [], locations: [],
    eduTypes: [], empTypes: [], genders: [], statusList: [], employees: [], bloodTypes: []
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const [
          companies, branches, departments, units, locations,
          eduTypes, empTypes, genders, statusList, allEmployees
        ] = await Promise.all([
          api.get("/Company/GetAll"),
          api.get("/Branch/GetAll"),
          api.get("/Department/GetAll"),
          api.get("/Unit/GetAll"),
          api.get("/Location/GetAll"),
          api.get("/EducationType/GetAll"),
          api.get("/EmployeeType/GetAll"),
          api.get("/Gender/GetAll"),
          api.get("/Statu/GetAll"),
          api.get("/Employee/GetEmployeeDetails"),
        ]);
        if (!active) return;
        const norm = (resp) => (resp?.data?.data || resp?.data?.Data || []).map(x => ({ id: x.id ?? x.Id, name: x.name ?? x.Name }));
        setOpts({
          companies: norm(companies),
          branches: norm(branches),
          departments: norm(departments),
          units: norm(units),
          locations: norm(locations),
          eduTypes: norm(eduTypes),
          empTypes: norm(empTypes),
          genders: norm(genders),
          statusList: norm(statusList),
          employees: (allEmployees?.data?.data || allEmployees?.data?.Data || []).map(e => ({
            id: e.id ?? e.Id, name: [e.name ?? e.Name, e.surname ?? e.Surname].filter(Boolean).join(" ")
          })),
          bloodTypes: [
            { id: "A+", name: "A RH+" }, { id: "A-", name: "A RH-" },
            { id: "B+", name: "B RH+" }, { id: "B-", name: "B RH-" },
            { id: "AB+", name: "AB RH+" }, { id: "AB-", name: "AB RH-" },
            { id: "0+", name: "0 RH+" }, { id: "0-", name: "0 RH-" }
          ]
        });
      } catch (e) {
        const msg = typeof e?.response?.data === "string" ? e.response.data : (e?.response?.data?.message || e?.message || "Seçim listeleri yüklenemedi");
        alert(msg);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [open]);

  // If editing, hydrate form from initialForm
  React.useEffect(() => {
    if (open && initialForm) {
      setForm((f) => ({ ...f, ...initialForm }));
    }
  }, [open, initialForm]);


  const ch = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const chId = (k) => (e) => setForm((f) => ({ ...f, [k]: (e && e.target && e.target.value !== undefined) ? Number(e.target.value) : "" }));
  const submit = async () => {
    if (!form.name.trim() || !form.surname.trim()) {
      alert("Ad ve Soyad zorunludur");
      return;
    }
    if (!form.startDate) {
      alert("İşe başlama tarihi zorunludur");
      return;
    }
    onSave?.(form);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{initialForm ? "Personel Güncelle" : "Yeni Personel"}</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={1.2}>
          {/** Helper row component inline */}
          {(() => null)()}

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}><span style={{color:'#DC2626'}}>*</span> Ad</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField fullWidth size="small" value={form.name} onChange={ch("name")} /></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}><span style={{color:'#DC2626'}}>*</span> Soyad</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField fullWidth size="small" value={form.surname} onChange={ch("surname")} /></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>TC No</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField fullWidth size="small" value={form.identityNumber} onChange={ch("identityNumber")} /></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Doğum Tarihi</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField type="date" fullWidth size="small" InputLabelProps={{ shrink: true }} value={form.birthDate} onChange={ch("birthDate")} /></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Cinsiyet</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField select fullWidth size="small" value={form.genderId} onChange={chId("genderId")}>
            {opts.genders.map(o => <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Kan Grubu</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField select fullWidth size="small" value={form.bloodGroupId} onChange={ch("bloodGroupId")}>
            <MenuItem value="">Seçiniz</MenuItem>
            {(opts.bloodTypes||[]).map(o=> (
              <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
            ))}
          </TextField></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Telefon</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField fullWidth size="small" value={form.phone} onChange={ch("phone")} /></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Email</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField fullWidth size="small" value={form.email} onChange={ch("email")} /></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Eğitim</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField select fullWidth size="small" value={form.educationTypeId} onChange={chId("educationTypeId")}>
            {opts.eduTypes.map(o => <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Employee</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField select fullWidth size="small" value={form.employeeTypeId} onChange={chId("employeeTypeId")}>
            {opts.empTypes.map(o => <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}><span style={{color:'#DC2626'}}>*</span> Şirket</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField select fullWidth size="small" value={form.companyId} onChange={chId("companyId")}>
            {opts.companies.map(o => <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Şube</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField select fullWidth size="small" value={form.branchId} onChange={chId("branchId")}>
            {opts.branches.map(o => <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}><span style={{color:'#DC2626'}}>*</span> Departman</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField select fullWidth size="small" value={form.departmentId} onChange={chId("departmentId")}>
            {opts.departments.map(o => <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Birim</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField select fullWidth size="small" value={form.unitId} onChange={chId("unitId")}>
            {opts.units.map(o => <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Konum</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField select fullWidth size="small" value={form.locationId} onChange={chId("locationId")}>
            {opts.locations.map(o => <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Durum</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField select fullWidth size="small" value={form.statuId} onChange={chId("statuId")}>
            {opts.statusList.map(o => <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Yönetici</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField select fullWidth size="small" value={form.managerId} onChange={chId("managerId")}>
            <MenuItem value="">Seçiniz</MenuItem>
            {opts.employees.map(o => <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
          </TextField></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}>Title</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField fullWidth size="small" value={form.title} onChange={ch("title")} /></Grid>

          <Grid item xs={12} sm={4} md={3}><Typography sx={{ color:'#0B1220', fontSize:13 }}><span style={{color:'#DC2626'}}>*</span> İşe Başlama</Typography></Grid>
          <Grid item xs={12} sm={8} md={9}><TextField type="date" fullWidth size="small" InputLabelProps={{ shrink: true }} value={form.startDate} onChange={ch("startDate")} /></Grid>

          <Grid item xs={12} sm={4} md={3}></Grid>
          <Grid item xs={12} sm={8} md={9} sx={{ display: "flex", alignItems: "center" }}>
            <FormControlLabel control={<Checkbox checked={form.isRetired} onChange={ch("isRetired")} />} label="Emekli (isRetired)" />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>İptal</Button>
        <Button variant="contained" onClick={submit} disabled={loading}>Kaydet</Button>
      </DialogActions>
    </Dialog>
  );
}

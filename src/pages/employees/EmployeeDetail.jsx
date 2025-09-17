import * as React from "react";
function fmtDateYMD(v){try{if(!v)return "";const d=new Date(v);if(Number.isNaN(d.getTime()))return "";return d.toISOString().slice(0,10);}catch{return ""}}
import { useParams, useNavigate } from "react-router-dom";
import { Box, Paper, Tabs, Tab, Stack, Typography, Divider, Chip, Avatar, Grid, Button } from "@mui/material";
import { employeesService } from "../../services/employees";
import EmployeeCreateDialog from "./EmployeeCreateDialog";
import api from "../../services/api";

// Edit dialog state
const useEditState = () => {
  const [openEdit, setOpenEdit] = React.useState(false);
  const [editForm, setEditForm] = React.useState(null);
  return { openEdit, setOpenEdit, editForm, setEditForm };
};

function a11yProps(i){ return { id:`emp-tab-${i}`, "aria-controls":`emp-tabpanel-${i}` } }
function TabPanel({children, value, index}){ if(value!==index) return null; return <Box sx={{pt:2}}>{children}</Box>; }

const STATUS_COLORS = {
  Aktif:{ bg:"rgba(76,175,80,.14)", color:"#81C784" },
  Pasif:{ bg:"rgba(244,67,54,.14)", color:"#E57373" },
  İzinli:{ bg:"rgba(33,150,243,.14)", color:"#64B5F6" },
  Deneme:{ bg:"rgba(255,193,7,.14)", color:"#FFD54F" },
};

const INFO_CARD_SX = { p:1.5, borderRadius:2.5, bgcolor:"#E9F2FF", border:"1px solid #D6E4FF" };
function InfoCard({label, value}){
  return (
    <Paper elevation={0} sx={INFO_CARD_SX}>
      <Typography variant="caption" sx={{ color: '#4B5563', fontWeight: 600, fontSize: 12 }}>{label}</Typography>
      <Typography sx={{ mt:.5, fontWeight: 600, fontSize: 14, color: '#1F2937' }}>{value||"—"}</Typography>
    </Paper>
  );
}

function LeaveSection({ employeeId }){
  const [rows, setRows] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  React.useEffect(()=>{
    let mounted = true;
    (async()=>{
      try{
        setLoading(true);
        const [req, bal] = await Promise.all([
          api.get("/LeaveRequest/GetLeaveRequestDetails"),
          api.get("/LeaveBalance/getallleavebalancedetails")
        ]);
        const reqList = (req?.data?.data || req?.data?.Data || []).filter(r => String(r.employeeId ?? r.EmployeeId) === String(employeeId));
        const balList = (bal?.data?.data || bal?.data?.Data || []).filter(r => String(r.employeeId ?? r.EmployeeId) === String(employeeId));
        setRows([{ type:"Talepler", items:reqList }, { type:"Bakiye", items:balList }]);
      } finally { if(mounted) setLoading(false); }
    })();
    return ()=>{ mounted=false; };
  }, [employeeId]);
  if (loading) return <Typography color="text.secondary">Yükleniyor…</Typography>;
  return (
    <Stack spacing={2}>
      {rows.map(section => (
        <Box key={section.type}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>{section.type}</Typography>
          <Box sx={{ borderRadius: 2, border: "1px solid rgba(255,255,255,0.08)" }}>
            <Grid container sx={{ p: 1, fontWeight: 600, opacity: 0.7 }}>
              <Grid item xs={3}>Tip</Grid>
              <Grid item xs={3}>Durum</Grid>
              <Grid item xs={3}>Başlangıç</Grid>
              <Grid item xs={3}>Bitiş</Grid>
            </Grid>
            {section.items.length === 0 ? (
              <Typography sx={{ p: 2 }} color="text.secondary">Kayıt yok.</Typography>
            ) : section.items.map((it, idx) => (
              <Grid key={idx} container sx={{ p: 1, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <Grid item xs={3}>{it.leaveTypeName ?? it.LeaveTypeName ?? "—"}</Grid>
                <Grid item xs={3}>{it.leaveStatusName ?? it.LeaveStatusName ?? (it.remainingDays!=null ? "Bakiye" : "—")}</Grid>
                <Grid item xs={3}>{(it.startDate ?? it.StartDate) ? new Date(it.startDate ?? it.StartDate).toLocaleDateString('tr-TR') : "—"}</Grid>
                <Grid item xs={3}>{(it.endDate ?? it.EndDate) ? new Date(it.endDate ?? it.EndDate).toLocaleDateString('tr-TR') : "—"}</Grid>
              </Grid>
            ))}
          </Box>
        </Box>
      ))}
    </Stack>
  );
}

export default function EmployeeDetail({ id: idProp, compact=false }){
  const { openEdit, setOpenEdit, editForm, setEditForm } = useEditState();
  const params = useParams();
  const id = idProp ?? params.id;
  const navigate = useNavigate();
  const [tab, setTab] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [data, setData] = React.useState(null);

  React.useEffect(()=>{
    let mounted = true;
    (async()=>{
      try{
        setLoading(true);
        const res = await employeesService?.getById?.(id);
        if(mounted){
          setData(res);
}
      } finally { if(mounted) setLoading(false); }
    })();
    return ()=>{ mounted=false; }
  },[id]);

  const e = data || {};
  if (!loading && !data) {
    return (
      <Box sx={{p:2}}>
        <Typography variant="h6">Kayıt bulunamadı</Typography>
        <Typography color="text.secondary">Geçersiz personel ID veya erişim yetkiniz yok.</Typography>
      </Box>
    );
  }
  const initials = String(e.name||"").split(" ").map(w=>(w[0]||"").toUpperCase()).slice(0,2).join("");
  const statusStyle = STATUS_COLORS[e.status] || STATUS_COLORS.Aktif;
  const onDelete = async ()=>{
    if(!window.confirm("Bu personeli silmek istediğinize emin misiniz?")) return;
    try {
      await employeesService.remove(e.id);
      alert("Personel silindi");
      navigate("/admin/employees");
    } catch(err) {
      alert(err?.response?.data?.message || err?.message || "Silme başarısız");
    }
  };

  
const onSave = async ()=>{
    try {
      // Fetch raw details to get numeric IDs
      const res = await api.get("/Employee/GetEmployeeDetails", { params: {} });
      const list = (res?.data?.data || res?.data?.Data || []);
      const d = list.find(x => String(x.id ?? x.Id) === String(e.id));
      if (!d) throw new Error("Personel bulunamadı");
      setEditForm({
        id: d.id ?? d.Id,
        name: [d.name ?? d.Name, d.surname ?? d.Surname].filter(Boolean).join(" "),
        surname: d.surname ?? d.Surname ?? "",
        identityNumber: d.identityNumber ?? d.IdentityNumber ?? "",
        email: d.email ?? d.Email ?? "",
        phone: d.phoneNumber ?? d.PhoneNumber ?? "",
        title: d.title ?? d.Title ?? "",
        startDate: fmtDateYMD(d.startDate ?? d.StartDate) || "",
        endDate: fmtDateYMD(d.endDate ?? d.EndDate) || "",
        birthDate: fmtDateYMD(d.birthDate ?? d.BirthDate) || "",
        companyId: d.companyId ?? d.CompanyId ?? "",
        branchId: d.branchId ?? d.BranchId ?? "",
        departmentId: d.departmentId ?? d.DepartmentId ?? "",
        unitId: d.unitId ?? d.UnitId ?? "",
        locationId: d.locationId ?? d.LocationId ?? "",
        educationTypeId: d.educationTypeId ?? d.EducationTypeId ?? "",
        employeeTypeId: d.employeeTypeId ?? d.EmployeeTypeId ?? "",
        genderId: d.genderId ?? d.GenderId ?? "",
        statuId: d.statuId ?? d.StatuId ?? "",
        managerId: d.managerId ?? d.ManagerId ?? "",
        isRetired: !!(d.isRetired ?? d.IsRetired)
      });
      setOpenEdit(true);
    } catch(err) {
      alert(err?.message || "Form hazırlanamadı");
    }
  };


  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{mb:2}}>
        <Typography variant="h6" sx={{fontWeight:700}}>{e.name||"—"} — Detay</Typography>
        <Stack direction="row" spacing={1}>
</Stack>
      </Stack>

      <Paper elevation={0} sx={{ p:2.5, borderRadius:3, border:'1px solid #E5E7EB', boxShadow:'0 10px 30px rgba(0,0,0,0.08)', bgcolor:'#FFFFFF' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{mb:2}}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ width:48, height:48, fontWeight:700 }}>{initials||"?"}</Avatar>
            <Box>
              <Typography sx={{ fontWeight:800, fontSize:18 }}>{e.title||"—"}</Typography>
              <Typography variant="body2" sx={{ color:'#6B7280', fontWeight:700, fontSize:13 }}>{e.dept||"—"}</Typography>
            </Box>
          </Stack>
          <Chip label={e.status||"Aktif"} sx={{bgcolor:statusStyle.bg, color:statusStyle.color, fontWeight:600}} />
        </Stack>

        <Tabs value={tab} onChange={(_,v)=>setTab(v)} variant="scrollable" scrollButtons="auto" sx={{ mb:1 }}>
          <Tab label="Özet" {...a11yProps(0)} sx={{ fontWeight:700, fontSize:14 }} />
          <Tab label="Kimlik" {...a11yProps(1)} sx={{ fontWeight:700, fontSize:14 }} />
          <Tab label="İletişim" {...a11yProps(2)} sx={{ fontWeight:700, fontSize:14 }} />
          <Tab label="Çalışma" {...a11yProps(3)} sx={{ fontWeight:700, fontSize:14 }} />
          <Tab label="Sözleşme" {...a11yProps(4)} sx={{ fontWeight:700, fontSize:14 }} />
          <Tab label="Eğitim" {...a11yProps(5)} sx={{ fontWeight:700, fontSize:14 }} />
        </Tabs>
        <Divider sx={{ opacity:.2, mb:2 }} />

        <TabPanel value={tab} index={0}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}><InfoCard label="Departman" value={e.dept} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Rol" value={e.role||e.title} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Lokasyon" value={e.location||e.city} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Tel" value={e.phone} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="İşe Giriş" value={e.hireDate} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Üst Yönetici" value={e.manager} /></Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tab} index={1}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}><InfoCard label="T.C. Kimlik No" value={e.nationalId} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Doğum Tarihi" value={e.birthDate} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Cinsiyet" value={e.gender} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Medeni Hali" value={e.marital} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Kan Grubu" value={e.blood} /></Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tab} index={2}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}><InfoCard label="Telefon" value={e.phone} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="E-posta" value={e.email} /></Grid>
            <Grid item xs={12}><InfoCard label="Adres" value={[e.address,e.city,e.district].filter(Boolean).join(" / ")||"—"} /></Grid>
          </Grid>
        </TabPanel>

        
        <TabPanel value={tab} index={3}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}><InfoCard label="Şirket" value={e.company} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Şube" value={e.branch} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Departman" value={e.dept} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Birim" value={e.unit} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Çalışan Tipi" value={e.role} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Ünvan" value={e.title} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="İşe Başlama" value={e.hireDate} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Durum" value={e.status} /></Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tab} index={4}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}><InfoCard label="Sözleşme Başlangıcı" value={e.hireDate} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Şirket" value={e.company} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Pozisyon" value={e.title} /></Grid>
            <Grid item xs={12} md={6}><InfoCard label="Statü" value={e.status} /></Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tab} index={5}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}><InfoCard label="Eğitim Durumu" value={e.education} /></Grid>
          </Grid>
        </TabPanel>
</Paper>

      <EmployeeCreateDialog open={openEdit} onClose={() => setOpenEdit(false)} initialForm={editForm} onSave={async (form)=>{
        try {
          await employeesService.update(form);
          alert("Personel güncellendi");
          setOpenEdit(false);
          // Refresh details
          window.location.reload();
        } catch(err) {
          alert(err?.response?.data?.message || err?.message || "Güncelleme başarısız");
        }
      }} />

      {loading && <Typography variant="body2" color="text.secondary" sx={{mt:1}}>Yükleniyor…</Typography>}
    </Box>
  );
}
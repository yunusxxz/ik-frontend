
import * as React from "react";
function fmtDateYMD(v){ try{ if(!v) return ""; const d=new Date(v); if(Number.isNaN(d.getTime())) return ""; return d.toISOString().slice(0,10);}catch{return ""} }
import { DataGrid, GridToolbarContainer, GridToolbarExport, GridToolbarQuickFilter, GridToolbarDensitySelector } from "@mui/x-data-grid";
import { Typography, Box, Button, Stack, Chip, TextField, MenuItem, Dialog, DialogTitle, DialogContent } from "@mui/material";
import api from "../../services/api";
import EmployeeDetail from "./EmployeeDetail";
import { useNavigate } from "react-router-dom";
import NilCard from "../../components/common/NilCard";
import InitialsAvatar from "../../components/common/InitialsAvatar";
import { employeesService } from "../../services/employees";
import EmployeeCreateDialog from "./EmployeeCreateDialog";


function Toolbar({ onCreate, onExcel, q, setQ, dept, setDept, deptOptions }) {
  return (
    <GridToolbarContainer sx={{ display: "flex", justifyContent: "space-between", p: 1 }}>
      <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
        <TextField size="small" select value={dept} onChange={(e)=>setDept(e.target.value)} label="Departman" sx={{ minWidth: 180 }}>
          <MenuItem value="">Tümü</MenuItem>
          {deptOptions.map(o=> (
            <MenuItem key={o.id} value={o.name}>{o.name}</MenuItem>
          ))}
        </TextField>
        <GridToolbarQuickFilter />
      </Box>
      <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
        <GridToolbarDensitySelector />
        <GridToolbarExport csvOptions={{ fileName: "personeller" }} />
        <Button size="small" onClick={onExcel}>Excel</Button>
        <Button variant="contained" onClick={onCreate}>Yeni Ekle</Button>
      </Box>
    </GridToolbarContainer>
  );
}


export default function EmployeesList() {
  const navigate = useNavigate();

  // Create/Edit dialogs
  const [openCreate, setOpenCreate] = React.useState(false);
  const [openEdit, setOpenEdit] = React.useState(false);
  const [openDetails, setOpenDetails] = React.useState(false);
  const [detailId, setDetailId] = React.useState(null);
  const [editForm, setEditForm] = React.useState(null);

  // Table state
  const [rows, setRows] = React.useState([]);
  const [rowCount, setRowCount] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [paginationModel, setPaginationModel] = React.useState({ page: 0, pageSize: 25 });
  const [sortModel, setSortModel] = React.useState([]);
  const [q, setQ] = React.useState("");
  const [dept, setDept] = React.useState("");
  const [deptOptions, setDeptOptions] = React.useState([]);

  React.useEffect(()=>{
    (async()=>{
      try {
        const res = await api.get("/Department/GetAll");
        const list = (res?.data?.data || res?.data?.Data || []).map(x=>({ id: x.id || x.Id, name: x.name || x.Name }));
        setDeptOptions(list);
      } catch {}
    })();
  }, []);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const sortField = sortModel[0]?.field;
      const sortOrder = sortModel[0]?.sort;
      const { items, total } = await employeesService.list({
        page: paginationModel.page,
        pageSize: paginationModel.pageSize,
        sortField,
        sortOrder,
        q,
        dept
      });
      setRows(items);
      setRowCount(total);
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || err?.message || "Liste yüklenemedi");
    } finally {
      setLoading(false);
    }
  }, [paginationModel.page, paginationModel.pageSize, sortModel, q, dept]);

  React.useEffect(() => { load(); }, [load]);

  const onExcel = async () => {
    try {
      await employeesService.exportToExcel?.(rows);
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || "Excel oluşturulamadı");
    }
  };

  const onEdit = async (row) => {
    try {
      // Backend'ten ham kayıt: numeric ID'lerle formu doldur
      const res = await employeesService.getById(row.id);
      if (!res) throw new Error("Personel bulunamadı");
      setEditForm({
        id: res.id,
        name: res.name,
        surname: (res.name || "").split(" ").slice(-1)[0],
        identityNumber: res.nationalId || res.identityNumber || "",
        email: res.email || "",
        phone: res.phone || "",
        title: res.title || "",
        startDate: fmtDateYMD(res.hireDate) || "",
        endDate: fmtDateYMD(res.endDate) || "",
        birthDate: fmtDateYMD(res.birthDate) || "",
        address: res.address || "",
        city: res.city || "",
        district: res.district || "",
        companyId: res.companyId || "",
        branchId: res.branchId || "",
        departmentId: res.departmentId || "",
        unitId: res.unitId || "",
        locationId: res.locationId || "",
        educationTypeId: res.educationTypeId || "",
        employeeTypeId: res.employeeTypeId || "",
        bloodTyypeId: res.bloodTypeId || "",
        genderId: res.genderId || "",
        statuId: res.statuId || "",
        managerId: res.managerId || "",
        isRetired: !!res.isRetired
      });
      setOpenEdit(true);
    } catch (err) {
      alert(err?.message || "Düzenleme formu hazırlanamadı");
    }
  };

  const onDelete = async (row) => {
    if (!window.confirm(`${row.name} kaydını silmek istiyor musunuz?`)) return;
    try {
      await employeesService.remove(row.id);
      await load();
      alert("Personel silindi");
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || "Silme başarısız");
    }
  };

  const columns = [
    {
      field: "name", headerName: "Name(s)", flex: 1.2, minWidth: 200,
      renderCell: (p) => (
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 0.5 }}>
          <InitialsAvatar name={p.value} />
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{p.value}</Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 0.5, flexWrap: "wrap" }}>
              {[...(p.row.title ? [p.row.title] : []), ...(p.row.dept ? [p.row.dept] : [])].map((t, i) => (
                <Chip key={i} label={t} size="small" variant="outlined" />
              ))}
            </Stack>
          </Box>
        </Stack>
      )
    },
    { field: "dept", headerName: "Dept", width: 120 },
    { field: "title", headerName: "Job Title", width: 160 },
    { field: "startDate", headerName: "Start Date", width: 120 },
    { field: "category", headerName: "Category", width: 120 },
    { field: "gender", headerName: "Gender", width: 100 },
    {
      field: "actions", headerName: "Actions", width: 260, sortable: false, filterable: false,
      renderCell: (p) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" variant="contained" color="inherit" sx={{ backgroundColor: '#17A2B8 !important', color: '#fff', '&:hover': { backgroundColor: '#13899D !important' } }} onClick={()=>{ setDetailId(p.row.id); setOpenDetails(true); }}>Detay</Button>
          <Button size="small" variant="contained" color="inherit" sx={{ backgroundColor: '#6C757D !important', color: '#fff', '&:hover': { backgroundColor: '#5B636B !important' } }} onClick={()=>onEdit(p.row)}>Düzenle</Button>
          <Button size="small" variant="contained" color="inherit" sx={{ backgroundColor: '#FF0000 !important', color: '#fff', '&:hover': { backgroundColor: '#CC0000 !important' } }} onClick={()=>onDelete(p.row)}>Sil</Button>
        </Stack>
      )
    }
  ];

  return (
    <>
      <Box sx={{ mb: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>Personel İşlemleri</Typography>
      </Box>

      <NilCard sx={{ height: 720, p: 0 }}>
        <DataGrid
          getRowId={(r)=>r.id}
          rows={rows}
          columns={columns}
          loading={loading}
          rowCount={rowCount}
          paginationMode="server"
          pageSizeOptions={[10, 25, 50, 100]}
          sortingMode="server"
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          sortModel={sortModel}
          onSortModelChange={setSortModel}
          density="comfortable"
          slots={{ toolbar: Toolbar }}
          slotProps={{ toolbar: { onCreate: ()=>setOpenCreate(true), onExcel, q, setQ, dept, setDept, deptOptions, onExit: ()=>navigate(-1) } }}
          sx={{
            border: "none",
            borderRadius: 2,
            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: "#FFFFFF",
              borderBottom: "none"
            },
            "& .MuiDataGrid-row:nth-of-type(odd)": {
              backgroundColor: "#E3EDF9"
            },
            "& .MuiDataGrid-row:hover": {
              backgroundColor: "#EEF4FF"
            }
          }}
        />
      </NilCard>

      {/* Orta alanda sekmeli detay dialogu */}
      <Dialog open={openDetails} onClose={()=>setOpenDetails(false)} fullWidth maxWidth="md" PaperProps={{ sx: { bgcolor: '#E3EDF9' } }}>
        <DialogTitle>Personel Detay</DialogTitle>
        <DialogContent sx={{ p: 2, bgcolor: '#E3EDF9' }}>
          {detailId && (
            <div style={{ height: '70vh', overflow: 'auto' }}>
              <EmployeeDetail id={detailId} compact={true} />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create */}
      <EmployeeCreateDialog
        open={openCreate}
        onClose={()=>setOpenCreate(false)}
        onSave={async (form)=>{
          try {
            await employeesService.create(form);
            setOpenCreate(false);
            await load();
            alert("Personel eklendi");
          } catch(err) {
            alert(err?.response?.data?.message || err?.message || "Ekleme başarısız");
          }
        }}
      />

      {/* Edit */}
      <EmployeeCreateDialog
        open={openEdit}
        initialForm={editForm}
        onClose={()=>setOpenEdit(false)}
        onSave={async (form)=>{
          try {
            await employeesService.update(form);
            console.log(form);
            setOpenEdit(false);
            await load();
            alert("Personel güncellendi");
          } catch(err) {
            alert(err?.response?.data?.message || err?.message || "Güncelleme başarısız");
          }
        }}
      />
    </>
  );
}

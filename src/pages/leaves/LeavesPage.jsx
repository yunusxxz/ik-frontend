import * as React from "react";
import { 
  Box, 
  Typography, 
  Tabs, 
  Tab, 
  Card, 
  CardContent,
  Button,
  Stack,
  Chip,
  Grid,
  Paper
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { useLocation, useNavigate } from "react-router-dom";
import { getRolesFromToken } from "../../utils/auth";
import { 
  listMine, 
  listMyBalances, 
  listMyPast,
  listByManagerId, 
  listSubordinatesBalances,
  createLeave,
  preApprove,
  approve,
  reject,
  LeaveStatus,
  LeaveTypes,
  splitByDate 
} from "../../services/leaves";
import LeaveRequestDialogApi from "./LeaveRequestDialogApi";
import LeaveDetailDialogApi from "./LeaveDetailDialogApi";
import LeaveBalanceDialog from "./LeaveBalanceDialog";

// Tab panel component
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`leaves-tabpanel-${index}`}
      aria-labelledby={`leaves-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

// İstatistik kartı
function StatCard({ label, value, color = "primary" }) {
  return (
    <Paper sx={{ p: 2, textAlign: 'center', minHeight: 80, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Typography variant="h4" color={color} sx={{ fontWeight: 'bold' }}>
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Paper>
  );
}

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

export default function LeavesPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const roles = React.useMemo(() => getRolesFromToken(), []);
  const isManager = React.useMemo(() => roles.map(r => String(r).toLowerCase()).includes("hr.manager"), [roles]);
  
  // URL'ye göre tab değerini belirle
  const getInitialTabValue = () => {
    if (location.pathname.includes('/leaves/subordinates')) return isManager ? 1 : 0;  // Alt Çalışanlar sadece manager
    return 0; // default: İzin Taleplerim
  };
  
  const [tabValue, setTabValue] = React.useState(getInitialTabValue);
  const [loading, setLoading] = React.useState(false);
  
  // İzinlerim tab'ı için state'ler
  const [myLeaves, setMyLeaves] = React.useState({ past: [], future: [] });
  const [myPastLeaves, setMyPastLeaves] = React.useState([]);
  const [myBalances, setMyBalances] = React.useState([]);
  const [openCreateLeave, setOpenCreateLeave] = React.useState(false);
  const [reqSubTab, setReqSubTab] = React.useState(0); // 0: Aktif, 1: Geçmiş
  
  
  // İzin Talepleri tab'ı için state'ler
  const [subordinatesBalances, setSubordinatesBalances] = React.useState([]);
  const [subLeavesByStatus, setSubLeavesByStatus] = React.useState({ 1: [], 2: [], 3: [], 4: [] });
  const [openLeaveDetail, setOpenLeaveDetail] = React.useState(false);
  const [selectedLeave, setSelectedLeave] = React.useState(null);
  const [subTab, setSubTab] = React.useState(0);
  
  // İzin Bakiyeleri tab'ı için state'ler
  const [allBalances, setAllBalances] = React.useState([]);
  const [openBalanceDialog, setOpenBalanceDialog] = React.useState(false);
  const [editingBalance, setEditingBalance] = React.useState(null);

  // Ortak DataGrid stili: kolon başlıkları beyaz, alt sınır yok
  const gridSx = {
    border: 'none',
    '& .MuiDataGrid-columnHeaders': {
      backgroundColor: '#FFFFFF',
      borderBottom: 'none'
    },
    '& .MuiDataGrid-withBorderColor': {
      borderColor: 'transparent'
    }
  };

  // Veri yükleme fonksiyonları
  const loadMyData = async () => {
    setLoading(true);
    try {
      const [leaves, balances, pastApi] = await Promise.all([
        listMine(),
        listMyBalances(),
        listMyPast()
      ]);
      const { past: pastSplit, future } = splitByDate(leaves);
      setMyLeaves({ past: pastSplit, future });
      setMyPastLeaves(pastApi);
      setMyBalances(balances);
    } catch (error) {
      console.error("Kendi verilerim yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadSubordinatesData = async () => {
    setLoading(true);
    try {
      const [pre, wait, ok, rej, balances] = await Promise.all([
        listByManagerId(LeaveStatus.OnOnayBekliyor),
        listByManagerId(LeaveStatus.OnayBekliyor),
        listByManagerId(LeaveStatus.Onaylandi),
        listByManagerId(LeaveStatus.Reddedildi),
        listSubordinatesBalances()
      ]);
      setSubLeavesByStatus({ 1: pre || [], 2: wait || [], 3: ok || [], 4: rej || [] });
      setSubordinatesBalances(balances || []);
    } catch (error) {
      console.error("Alt çalışan verileri yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadAllBalances = async () => {
    setLoading(true);
    try {
      const balances = await listSubordinatesBalances();
      setAllBalances(balances);
    } catch (error) {
      console.error("Tüm bakiyeler yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  // URL ile sekmeyi senkronize et; yetkisi yoksa İzinlerim'e yönlendir
  React.useEffect(() => {
    if (!isManager && location.pathname.includes('/leaves/subordinates')) {
      navigate('/admin/leaves', { replace: true });
      setTabValue(0);
      return;
    }
    setTabValue(getInitialTabValue());
  }, [location.pathname, isManager]);

  // Tab değiştiğinde ilgili verileri yükle
  React.useEffect(() => {
    if (tabValue === 0) {
      // İzin Taleplerim (kendi alanım)
      loadMyData();
    } else if (tabValue === 1) {
      // Alt Çalışanlar
      loadSubordinatesData();
    }
  }, [tabValue]);

  // İzin talebi oluşturma
  const handleCreateLeave = async (formData) => {
    try {
      await createLeave(formData);
      await loadMyData();
      setOpenCreateLeave(false);
    } catch (error) {
      console.error("İzin talebi oluşturulurken hata:", error);
    }
  };

  // İzin detayı açma
  const handleLeaveDetail = (leave) => {
    setSelectedLeave(leave);
    setOpenLeaveDetail(true);
  };

  // İzin bakiyesi düzenleme
  const handleEditBalance = (balance) => {
    setEditingBalance(balance);
    setOpenBalanceDialog(true);
  };

  // İzin bakiyesi kaydetme
  const handleSaveBalance = async (formData) => {
    try {
      if (editingBalance) {
        // Güncelleme
        // await updateLeaveBalance(formData);
      } else {
        // Yeni ekleme
        // await createLeaveBalance(formData);
      }
      await loadAllBalances();
      setOpenBalanceDialog(false);
      setEditingBalance(null);
    } catch (error) {
      console.error("İzin bakiyesi kaydedilirken hata:", error);
    }
  };

  // Tab değiştirme
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    if (newValue === 0) navigate('/admin/leaves');
    if (newValue === 1 && isManager) navigate('/admin/leaves/subordinates');
  };

  // İzinlerim tab'ı için kolonlar
  const myLeavesColumns = [
    { 
      field: "LeaveTypeName", 
      headerName: "İzin Türü", 
      flex: 1,
      valueGetter: (params) => params.row.LeaveTypeName || params.row.leaveTypeName
    },
    { 
      field: "LeaveStatusName", 
      headerName: "Durum", 
      flex: 1,
      renderCell: (params) => (
        <StatusChip 
          statusId={params.row.LeaveStatusId || params.row.leaveStatusId}
          statusName={params.row.LeaveStatusName || params.row.leaveStatusName}
        />
      )
    },
    { 
      field: "Reason", 
      headerName: "Açıklama", 
      flex: 1.5,
      valueGetter: (params) => params.row.Reason || params.row.reason || "-"
    },
    { 
      field: "StartDate", 
      headerName: "Başlangıç", 
      width: 120,
      valueGetter: (params) => {
        const date = params.row.StartDate || params.row.startDate;
        if (!date) return '';
        const s = String(date);
        return s.includes('T') ? s.split('T')[0] : new Date(s).toISOString().slice(0,10);
      }
    },
    { 
      field: "EndDate", 
      headerName: "Bitiş", 
      width: 120,
      valueGetter: (params) => {
        const date = params.row.EndDate || params.row.endDate;
        if (!date) return '';
        const s = String(date);
        return s.includes('T') ? s.split('T')[0] : new Date(s).toISOString().slice(0,10);
      }
    },
    { 
      field: "RequestedDays", 
      headerName: "Gün", 
      width: 80,
      valueGetter: (params) => params.row.RequestedDays || params.row.requestedDays
    }
  ];

  // Alt çalışanlar tab'ı için kolonlar
  const subordinatesColumns = [
    { 
      field: "EmployeeName", 
      headerName: "Çalışan", 
      flex: 1,
      valueGetter: (params) => {
        const name = params.row.EmployeeName || params.row.employeeName;
        const surname = params.row.EmployeeSurname || params.row.employeeSurname;
        return `${name} ${surname}`.trim();
      }
    },
    { 
      field: "LeaveTypeName", 
      headerName: "İzin Türü", 
      flex: 1,
      valueGetter: (params) => params.row.LeaveTypeName || params.row.leaveTypeName
    },
    { 
      field: "LeaveStatusName", 
      headerName: "Durum", 
      flex: 1,
      renderCell: (params) => (
        <StatusChip 
          statusId={params.row.LeaveStatusId || params.row.leaveStatusId}
          statusName={params.row.LeaveStatusName || params.row.leaveStatusName}
        />
      )
    },
    { 
      field: "Reason", 
      headerName: "Açıklama", 
      flex: 1.5,
      valueGetter: (params) => params.row.Reason || params.row.reason || "-"
    },
    { 
      field: "StartDate", 
      headerName: "Başlangıç", 
      width: 120,
      valueGetter: (params) => {
        const date = params.row.StartDate || params.row.startDate;
        return date ? new Date(date).toLocaleDateString('tr-TR') : '';
      }
    },
    { 
      field: "EndDate", 
      headerName: "Bitiş", 
      width: 120,
      valueGetter: (params) => {
        const date = params.row.EndDate || params.row.endDate;
        return date ? new Date(date).toLocaleDateString('tr-TR') : '';
      }
    },
    { 
      field: "RequestedDays", 
      headerName: "Gün", 
      width: 80,
      valueGetter: (params) => params.row.RequestedDays || params.row.requestedDays
    }
  ];

  // İzin bakiyeleri tab'ı için kolonlar
  const balancesColumns = [
    { 
      field: "EmployeeName", 
      headerName: "Çalışan", 
      flex: 1,
      valueGetter: (params) => {
        const name = params.row.EmployeeName || params.row.employeeName;
        const surname = params.row.EmployeeSurname || params.row.employeeSurname;
        return `${name} ${surname}`.trim();
      }
    },
    { 
      field: "LeaveTypeName", 
      headerName: "İzin Türü", 
      flex: 1,
      valueGetter: (params) => params.row.LeaveTypeName || params.row.leaveTypeName
    },
    { 
      field: "TotalDays", 
      headerName: "Toplam", 
      width: 80,
      valueGetter: (params) => params.row.TotalDays || params.row.totalDays
    },
    { 
      field: "UsedDays", 
      headerName: "Kullanılan", 
      width: 100,
      valueGetter: (params) => params.row.UsedDays || params.row.usedDays
    },
    { 
      field: "RemainingDays", 
      headerName: "Kalan", 
      width: 80,
      valueGetter: (params) => params.row.RemainingDays || params.row.remainingDays
    }
  ];

  return (
    <Box sx={{ bgcolor: '#E9F2FF' }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
        İzin İşlemleri
      </Typography>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2, bgcolor: '#E9F2FF' }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="İzin işlemleri">
          <Tab label="İzin Taleplerim" />
          {isManager && <Tab label="Alt Çalışanlar" />}
        </Tabs>
      </Box>

      

      {/* İzin Taleplerim Tab */}
      <TabPanel value={tabValue} index={0}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
          <Typography variant="h6">İzin Taleplerim</Typography>
          <Button variant="contained" onClick={() => setOpenCreateLeave(true)}>Yeni İzin Talebi</Button>
        </Stack>
        
        {/* Alt sekmeler: Aktif / Geçmiş */}
        <Tabs value={reqSubTab} onChange={(e,v)=>setReqSubTab(v)} aria-label="İzin talepleri alt sekmeleri" sx={{ mb: 2 }}>
          <Tab label="İzin Taleplerim" />
          <Tab label="Geçmiş İzin Taleplerim" />
        </Tabs>

        {reqSubTab === 0 && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle1" sx={{ mb: 2 }}>İzin Bakiyelerim</Typography>
              <div style={{ height: 260, width: "100%" }}>
                <DataGrid
                  rows={myBalances.map((x, i)=> ({ id: x.Id || x.id || i, ...x }))}
                  columns={[
                    { field: 'LeaveTypeName', headerName: 'İzin Türü', flex: 1, valueGetter:(p)=> p.row.LeaveTypeName || p.row.leaveTypeName },
                    { field: 'TotalDays', headerName: 'Toplam', width: 120, valueGetter:(p)=> p.row.TotalDays || p.row.totalDays },
                    { field: 'UsedDays', headerName: 'Kullanılan', width: 140, valueGetter:(p)=> p.row.UsedDays || p.row.usedDays },
                    { field: 'RemainingDays', headerName: 'Kalan', width: 120, valueGetter:(p)=> p.row.RemainingDays || p.row.remainingDays }
                  ]}
                  loading={loading}
                  slots={{ toolbar: GridToolbar }}
                  sx={gridSx}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Kendi İzin Taleplerim - Tek tablo */}
        <Card>
          <CardContent>
            <Typography variant="subtitle1" sx={{ mb: 2 }}>{reqSubTab === 0 ? "İzin Taleplerim" : "Geçmiş İzin Taleplerim"}</Typography>
            <div style={{ height: 420, width: "100%" }}>
              <DataGrid
                rows={(reqSubTab === 0 ? (myLeaves.future || []) : (myPastLeaves || [])).map((item, index) => ({ id: item.Id || item.id || index, ...item }))}
                columns={myLeavesColumns}
                loading={loading}
                slots={{ toolbar: GridToolbar }}
                sx={gridSx}
                onRowClick={(params) => handleLeaveDetail(params.row)}
              />
            </div>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Alt Çalışanlar Tab */}
      <TabPanel value={tabValue} index={1}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
          <Typography variant="h6">Alt Çalışanlar: İzin Talepleri ve Bakiyeleri</Typography>
        </Stack>

        {/* Alt Çalışan Bakiyeleri - Tablo */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ mb: 2 }}>Alt Çalışanların İzin Bakiyeleri</Typography>
            <div style={{ height: 380, width: "100%" }}>
              <DataGrid
                rows={subordinatesBalances.map((x, i)=> ({ id: x.Id || x.id || i, ...x }))}
                columns={[
                  { field: 'Employee', headerName: 'Çalışan', flex: 1, valueGetter: (p)=> `${p.row.EmployeeName || p.row.employeeName} ${p.row.EmployeeSurname || p.row.employeeSurname}`.trim() },
                  { field: 'LeaveTypeName', headerName: 'İzin Türü', flex: 1, valueGetter:(p)=> p.row.LeaveTypeName || p.row.leaveTypeName },
                  { field: 'TotalDays', headerName: 'Toplam', width: 120, valueGetter:(p)=> p.row.TotalDays || p.row.totalDays },
                  { field: 'UsedDays', headerName: 'Kullanılan', width: 140, valueGetter:(p)=> p.row.UsedDays || p.row.usedDays },
                  { field: 'RemainingDays', headerName: 'Kalan', width: 120, valueGetter:(p)=> p.row.RemainingDays || p.row.remainingDays }
                ]}
                loading={loading}
                slots={{ toolbar: GridToolbar }}
                sx={gridSx}
              />
            </div>
          </CardContent>
        </Card>

        {/* Alt Çalışan İzin Talepleri - Alt tab'lar */}
        <Box sx={{ mt: 2 }}>
          <Tabs value={subTab} onChange={(e,v)=>setSubTab(v)} aria-label="Alt çalışan talepleri tabları" sx={{ mb: 2 }}>
            <Tab label="Ön Onay Bekleyen" />
            <Tab label="Onay Bekleyen" />
            <Tab label="Onaylanan" />
            <Tab label="Reddedilen" />
          </Tabs>

          {[LeaveStatus.OnOnayBekliyor, LeaveStatus.OnayBekliyor, LeaveStatus.Onaylandi, LeaveStatus.Reddedildi].map((statusId, idx)=> (
            subTab === idx && (
              <div key={statusId} style={{ height: 420, width: "100%" }}>
                <DataGrid
                  rows={(subLeavesByStatus[statusId] || []).map((x, i)=> ({ id: x.Id || x.id || i, ...x }))}
                  columns={(
                    statusId === LeaveStatus.OnOnayBekliyor || statusId === LeaveStatus.OnayBekliyor
                  ) ? [
                    ...subordinatesColumns,
                    {
                      field: 'Actions',
                      headerName: 'İşlem',
                      width: 240,
                      sortable: false,
                      filterable: false,
                      renderCell: (p) => (
                        <Stack direction="row" spacing={1}>
                          {statusId === LeaveStatus.OnOnayBekliyor && (
                            <Button size="small" variant="outlined" onClick={async()=>{ await preApprove(p.row.id || p.row.Id); await loadSubordinatesData(); }}>Ön Onay</Button>
                          )}
                          <Button size="small" variant="contained" onClick={async()=>{ await approve(p.row.id || p.row.Id); await loadSubordinatesData(); }}>Onay</Button>
                          <Button size="small" color="error" variant="outlined" onClick={async()=>{ await reject(p.row.id || p.row.Id); await loadSubordinatesData(); }}>Reddet</Button>
                        </Stack>
                      )
                    }
                  ] : subordinatesColumns}
                  loading={loading}
                  slots={{ toolbar: GridToolbar }}
                  sx={gridSx}
                />
              </div>
            )
          ))}
        </Box>
      </TabPanel>

      {/* Dialog'lar */}
      <LeaveRequestDialogApi
        open={openCreateLeave}
        onClose={() => setOpenCreateLeave(false)}
        onSave={handleCreateLeave}
      />

      <LeaveDetailDialogApi
        open={openLeaveDetail}
        onClose={() => setOpenLeaveDetail(false)}
        row={selectedLeave}
        onChanged={() => {
          if (tabValue === 0) loadMyData();
          if (tabValue === 1) loadSubordinatesData();
        }}
      />

      <LeaveBalanceDialog
        open={openBalanceDialog}
        onClose={() => {
          setOpenBalanceDialog(false);
          setEditingBalance(null);
        }}
        balance={editingBalance}
        onSave={handleSaveBalance}
      />
    </Box>
  );
}

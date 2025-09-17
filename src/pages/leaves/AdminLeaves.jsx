import * as React from "react";
import { Box, Typography, Card, CardContent, Grid, Paper, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Stack } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { listAll, listAllBalances, createLeaveBalance, updateLeaveBalance, deleteLeaveBalance } from "../../services/leaves";
import { employeesService } from "../../services/employees";

export default function AdminLeaves(){
  const [loading, setLoading] = React.useState(false);
  const [requests, setRequests] = React.useState([]);
  const [balances, setBalances] = React.useState([]);
  const [employees, setEmployees] = React.useState([]);
  const [openDlg, setOpenDlg] = React.useState(false);
  const [editRow, setEditRow] = React.useState(null);
  const [form, setForm] = React.useState({ employeeId: "", leaveTypeId: "", totalDays: "0", usedDays: "0" });

  const load = async () => {
    setLoading(true);
    try {
      const [req, bal, emps] = await Promise.all([listAll(), listAllBalances(), employeesService.list({ pageSize: 1000 })]);
      setRequests(req.map((x, i)=> ({ id: x.id || x.Id || i, ...x })));
      setBalances(bal);
      setEmployees(emps.items || []);
    } finally { setLoading(false); }
  };
  React.useEffect(()=>{ load(); }, []);

  const reqCols = [
    { field: "EmployeeName", headerName: "Çalışan", flex: 1, valueGetter:(p)=> (p.row.employeeName || p.row.EmployeeName) + " " + (p.row.employeeSurname || p.row.EmployeeSurname || "") },
    { field: "LeaveTypeName", headerName: "Tür", flex: 1, valueGetter:(p)=> p.row.leaveTypeName || p.row.LeaveTypeName },
    { field: "LeaveStatusName", headerName: "Durum", flex: 1, valueGetter:(p)=> p.row.leaveStatusName || p.row.LeaveStatusName },
    { field: "StartDate", headerName: "Başlangıç", width: 140, valueGetter:(p)=> String(p.row.startDate || p.row.StartDate).slice(0,10) },
    { field: "EndDate", headerName: "Bitiş", width: 140, valueGetter:(p)=> String(p.row.endDate || p.row.EndDate).slice(0,10) }
  ];

  return (
    <Box sx={{ p: 2, display: 'grid', gap: 2 }}>
      <Typography variant="h6">Personel İzin İşlemleri (Admin)</Typography>

      <Card>
        <CardContent>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>Tüm İzin Talepleri</Typography>
          <div style={{ height: 520, width: '100%' }}>
            <DataGrid rows={requests} columns={reqCols} loading={loading} slots={{ toolbar: GridToolbar }} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
            <Typography variant="subtitle1">Tüm İzin Bakiyeleri</Typography>
            <Button variant="contained" onClick={()=>{ setEditRow(null); setForm({ employeeId: "", leaveTypeId: "", totalDays: "0", usedDays: "0" }); setOpenDlg(true); }}>Yeni İzin Bakiyesi</Button>
          </Stack>

          <div style={{ height: 560, width: '100%' }}>
            <DataGrid
              rows={(balances || []).map((b, i)=> ({ id: b.Id || b.id || i, ...b }))}
              columns={[
                { field: 'Employee', headerName: 'Çalışan', flex: 1, valueGetter:(p)=> `${p.row.EmployeeName || p.row.employeeName || ''} ${p.row.EmployeeSurname || p.row.employeeSurname || ''}`.trim() },
                { field: 'LeaveTypeName', headerName: 'İzin Türü', flex: 1, valueGetter:(p)=> p.row.LeaveTypeName || p.row.leaveTypeName },
                { field: 'TotalDays', headerName: 'Toplam', width: 120, valueGetter:(p)=> p.row.TotalDays || p.row.totalDays },
                { field: 'UsedDays', headerName: 'Kullanılan', width: 140, valueGetter:(p)=> p.row.UsedDays || p.row.usedDays },
                { field: 'RemainingDays', headerName: 'Kalan', width: 120, valueGetter:(p)=> p.row.RemainingDays || p.row.remainingDays },
                {
                  field: 'actions', headerName: 'İşlem', width: 220, sortable:false, filterable:false,
                  renderCell: (p)=> (
                    <Stack direction="row" spacing={1}>
                      <Button size="small" variant="outlined" onClick={()=>{ const b = p.row; setEditRow(b); setForm({ id: b.Id || b.id, employeeId: b.EmployeeId || b.employeeId, leaveTypeId: b.LeaveTypeId || b.leaveTypeId, totalDays: b.TotalDays || b.totalDays, usedDays: b.UsedDays || b.usedDays }); setOpenDlg(true); }}>Düzenle</Button>
                      <Button size="small" color="error" variant="outlined" onClick={async()=>{ const b = p.row; await deleteLeaveBalance({ id: b.Id || b.id, leaveTypeId: b.LeaveTypeId || b.leaveTypeId, totalDays: b.TotalDays || b.totalDays, usedDays: b.UsedDays || b.usedDays }); await load(); }}>Sil</Button>
                    </Stack>
                  )
                }
              ]}
              loading={loading}
              slots={{ toolbar: GridToolbar }}
              slotProps={{ toolbar: { showQuickFilter: true, quickFilterProps: { debounceMs: 300 } } }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={openDlg} onClose={()=>setOpenDlg(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editRow ? "İzin Bakiyesi Düzenle" : "Yeni İzin Bakiyesi"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField select fullWidth label="Çalışan" value={form.employeeId} onChange={(e)=>setForm(f=>({...f, employeeId: e.target.value}))} disabled={!!editRow}>
              {(employees||[]).map(emp=> (
                <MenuItem key={emp.id} value={emp.id}>{emp.name}</MenuItem>
              ))}
            </TextField>
            <TextField select fullWidth label="İzin Türü" value={form.leaveTypeId} onChange={(e)=>setForm(f=>({...f, leaveTypeId: e.target.value}))}>
              <MenuItem value={2}>Yıllık İzin</MenuItem>
              <MenuItem value={3}>Hastalık İzni</MenuItem>
              <MenuItem value={4}>Ücretsiz İzin</MenuItem>
              <MenuItem value={5}>Ölüm İzni</MenuItem>
            </TextField>
            <TextField fullWidth type="number" label="Toplam Gün" value={form.totalDays} onChange={(e)=>setForm(f=>({...f, totalDays: e.target.value}))} />
            <TextField fullWidth type="number" label="Kullanılan Gün" value={form.usedDays} onChange={(e)=>setForm(f=>({...f, usedDays: e.target.value}))} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setOpenDlg(false)}>İptal</Button>
          <Button variant="contained" onClick={async()=>{
            if (editRow) {
              await updateLeaveBalance({ id: form.id, leaveTypeId: form.leaveTypeId, totalDays: form.totalDays, usedDays: form.usedDays });
            } else {
              await createLeaveBalance({ employeeId: form.employeeId, leaveTypeId: form.leaveTypeId, totalDays: form.totalDays, usedDays: form.usedDays });
            }
            setOpenDlg(false);
            await load();
          }}>{editRow ? "Güncelle" : "Kaydet"}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}



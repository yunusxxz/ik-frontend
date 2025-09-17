import * as React from "react";
import { Box, Button, Card, CardContent, Divider, Typography } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { listMine, splitByDate, createLeave, listMyBalances } from "../../services/leaves";
import LeaveRequestDialogApi from "./LeaveRequestDialogApi";

export default function MyLeaves() {
  const [rowsPast, setRowsPast] = React.useState([]);
  const [rowsFuture, setRowsFuture] = React.useState([]);
  const [balances, setBalances] = React.useState([]);
  const [openCreate, setOpenCreate] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [items, bals] = await Promise.all([listMine(), listMyBalances()]);
      const { past, future } = splitByDate(items);
      setRowsPast(past.map((x, i) => ({ id: x.id || x.Id || i, ...x })));
      setRowsFuture(future.map((x, i) => ({ id: x.id || x.Id || i, ...x })));
      setBalances(bals);
    } finally { setLoading(false); }
  };
  React.useEffect(() => { load(); }, []);

  const onSave = async (form) => { await createLeave(form); await load(); };

  const cols = [
    { field: "EmployeeName", headerName: "Çalışan", flex: 1, valueGetter: (p)=> p.row.employeeName || p.row.EmployeeName },
    { field: "LeaveTypeName", headerName: "Tür", flex: 1, valueGetter: (p)=> p.row.leaveTypeName || p.row.LeaveTypeName },
    { field: "LeaveStatusName", headerName: "Durum", flex: 1, valueGetter: (p)=> p.row.leaveStatusName || p.row.LeaveStatusName },
    { field: "StartDate", headerName: "Başlangıç", width: 140, valueGetter: (p)=> String(p.row.startDate || p.row.StartDate).slice(0,10) },
    { field: "EndDate", headerName: "Bitiş", width: 140, valueGetter: (p)=> String(p.row.endDate || p.row.EndDate).slice(0,10) }
  ];

  return (
    <Box sx={{ p: 2, display: "grid", gap: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h6">İzinlerim</Typography>
        <Button variant="contained" onClick={()=>setOpenCreate(true)}>İzin Talebi Oluştur</Button>
      </Box>

      <Card>
        <CardContent>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>Gelecek İzinler</Typography>
          <div style={{ height: 320, width: "100%" }}>
            <DataGrid rows={rowsFuture} columns={cols} loading={loading} slots={{ toolbar: GridToolbar }} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>Geçmiş İzinler</Typography>
          <div style={{ height: 320, width: "100%" }}>
            <DataGrid rows={rowsPast} columns={cols} loading={loading} slots={{ toolbar: GridToolbar }} />
          </div>
        </CardContent>
      </Card>

      <Divider />

      <Card>
        <CardContent>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>İzin Bakiyelerim</Typography>
          <ul style={{ margin: 0 }}>
            {balances.map((b, i)=>(
              <li key={i}>{(b.leaveTypeName || b.LeaveTypeName)}: {(b.usedDays || b.UsedDays || 0)}/{(b.totalDays || b.TotalDays || 0)} gün</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <LeaveRequestDialogApi open={openCreate} onClose={()=>setOpenCreate(false)} onSave={onSave} />
    </Box>
  );
}
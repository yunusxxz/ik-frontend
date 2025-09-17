import * as React from "react";
import { Box, Typography } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { listAll } from "../../services/leaves";
import LeaveDetailDialogApi from "./LeaveDetailDialogApi";

export default function AllLeaves() {
  const [rows, setRows] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const items = await listAll();
      setRows(items.map((x, i)=> ({ id: x.id || x.Id || i, ...x })));
    } finally { setLoading(false); }
  };
  React.useEffect(()=>{ load(); }, []);

  const cols = [
    { field: "EmployeeName", headerName: "Çalışan", flex: 1, valueGetter:(p)=> p.row.employeeName || p.row.EmployeeName },
    { field: "LeaveTypeName", headerName: "Tür", flex: 1, valueGetter:(p)=> p.row.leaveTypeName || p.row.LeaveTypeName },
    { field: "LeaveStatusName", headerName: "Durum", flex: 1, valueGetter:(p)=> p.row.leaveStatusName || p.row.LeaveStatusName },
    { field: "StartDate", headerName: "Başlangıç", width: 140, valueGetter:(p)=> String(p.row.startDate || p.row.StartDate).slice(0,10) },
    { field: "EndDate", headerName: "Bitiş", width: 140, valueGetter:(p)=> String(p.row.endDate || p.row.EndDate).slice(0,10) }
  ];

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>Personel İzin İşlemleri</Typography>
      <div style={{ height: 600, width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={cols}
          loading={loading}
          onRowClick={(p)=>{ setSelected(p.row); setOpen(true); }}
          slots={{ toolbar: GridToolbar }}
        />
      </div>

      <LeaveDetailDialogApi open={open} onClose={()=>setOpen(false)} row={selected} onChanged={load} />
    </Box>
  );
}
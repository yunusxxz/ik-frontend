import * as React from "react";
import { Box, Card, CardContent, Stack, Typography, Button, TextField, InputAdornment } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { listAnnouncements, deleteAnnouncement } from "../../services/announcements";
import AnnounceDialog from "./AnnounceDialog";
import NewAnnouncementInline from "./NewAnnouncementInline";

export default function Announcements(){
  const [rows, setRows] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const list = await listAnnouncements();
      setRows(list.map((x,i)=>({ id: x.Id || x.id || i, ...x })));
    } finally { setLoading(false); }
  };
  React.useEffect(()=>{ load(); }, []);

  const columns = [
    { field: 'Title', headerName: 'Başlık', flex: 1, valueGetter:(p)=> p.row.Title || p.row.title },
    { field: 'Content', headerName: 'İçerik', flex: 2, valueGetter:(p)=> p.row.Content || p.row.content },
    { field: 'StartDate', headerName: 'Başlangıç', width: 140, valueGetter:(p)=> (String(p.row.StartDate || p.row.startDate || '').split('T')[0]) },
    { field: 'EndDate', headerName: 'Bitiş', width: 140, valueGetter:(p)=> (String(p.row.EndDate || p.row.endDate || '').split('T')[0]) },
    {
      field: 'actions', headerName: 'İşlem', width: 220, sortable:false, filterable:false,
      renderCell: (p)=> (
        <Stack direction="row" spacing={1}>
          <Button size="small" variant="outlined" onClick={()=>{ setEditing(p.row); setOpen(true); }}>Düzenle</Button>
          <Button size="small" color="error" variant="outlined" onClick={async()=>{ await deleteAnnouncement(p.row.id || p.row.Id); await load(); }}>Sil</Button>
        </Stack>
      )
    }
  ];

  return (
    <Box sx={{ p: 2 }}>
      <Stack spacing={2} sx={{ mb: 2 }}>
        <Typography variant="h6">Duyurular</Typography>
        <TextField placeholder="Başlık veya içerik" fullWidth />
        <NewAnnouncementInline onCreated={load} />
      </Stack>

      <Card>
        <CardContent>
          <div style={{ height: 600, width: '100%' }}>
            <DataGrid rows={rows} columns={columns} loading={loading} slots={{ toolbar: GridToolbar }} />
          </div>
        </CardContent>
      </Card>

      <AnnounceDialog open={open} onClose={()=>setOpen(false)} editing={editing} onSaved={load} />
    </Box>
  );
}



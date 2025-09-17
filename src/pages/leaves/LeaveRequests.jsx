import * as React from "react";
import {
  Box, Typography, Stack, Paper, TextField, MenuItem,
  TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Button, Chip
} from "@mui/material";
import LeaveRequestDialog from "./LeaveRequestDialog";
import LeaveDetailDialog from "./LeaveDetailDialog";
import StatusChip from "./StatusChip";

const DEPTS = ["İK","Muhasebe","Tasarım","Satınalma","Rafineri","Operasyon","Sevkiyat","Üretim","AR-GE","Personel"];
const STATUS = ["Bekliyor","Onaylandı","Reddedildi"];

function StatCard({ label, value }) {
  return (
    <Paper sx={{ p:2, minWidth: 160, textAlign:'center' }} elevation={0}>
      <Typography variant="overline" color="text.secondary">{label}</Typography>
      <Typography variant="h4" sx={{ mt: 1 }}>{value}</Typography>
    </Paper>
  );
}

export default function LeaveRequests(){
  const [openNewLeave, setOpenNewLeave] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [dept, setDept] = React.useState("Tüm Departmanlar");
  const [state, setState] = React.useState("Tüm Durumlar");
  const [detail, setDetail] = React.useState(null);
  const [detailOpen, setDetailOpen] = React.useState(false);

  const [rows, setRows] = React.useState(() => {
    const names = ["Yiğit Kılıç","Burak Yılmaz","Burak Kaplan","Seda Kaplan","Ece Demir","Umut Koç","Deniz Polat","Deniz Arslan","Elif Doğu","Sezen Yıldız","Tuna Kar"];
    const types = ["Yıllık","Mazeret","Ücretsiz","Raporlu"];
    const states = STATUS;
    const list = [];
    for(let i=0;i<28;i++){
      const name = names[i % names.length];
      const dept = DEPTS[i % DEPTS.length];
      const type = types[i % types.length];
      const st = states[i % states.length];
      const start = new Date(2025, (i%12), 10+ (i%15)).toLocaleDateString('tr-TR');
      const end = new Date(2025, (i%12), 12+ (i%15)).toLocaleDateString('tr-TR');
      const req = new Date(2025, (i%12), 5+ (i%10)).toLocaleDateString('tr-TR');
      list.push({ no: `L-${1000+i}`, name, dept, type, start, end, req, status: st, desc: i%3===0 ? "Ailevi nedenler" : "" });
    }
    return list;
  });

  const filtered = rows.filter(r =>
    (dept === "Tüm Departmanlar" || r.dept === dept) &&
    (state === "Tüm Durumlar" || r.status === state) &&
    (!search || `${r.no} ${r.name} ${r.type} ${r.desc||""}`.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>İzin Talepleri</Typography>
        <Button variant="contained" onClick={() => setOpenNewLeave(true)}>İzin Talebi</Button>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>İK modülü kurumsal mock</Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <StatCard label="Toplam Personel" value={300} />
        <StatCard label="Departman" value={6} />
        <StatCard label="Bekleyen İzin" value={322} />
        <StatCard label="Bekleyen Avans" value={219} />
        <StatCard label="Zimmet Talebi" value={36} />
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md:'center' }} sx={{ mb: 2 }}>
        <TextField fullWidth placeholder="Ad, tür, talep no" value={search} onChange={(e)=>setSearch(e.target.value)} />
        <TextField select value={dept} onChange={(e)=>setDept(e.target.value)} sx={{ minWidth:220 }}>
          {["Tüm Departmanlar", ...DEPTS].map(d=> <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>
        <TextField select value={state} onChange={(e)=>setState(e.target.value)} sx={{ minWidth:220 }}>
          {["Tüm Durumlar", ...STATUS].map(d=> <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>
      </Stack>

      <TableContainer component={Paper} elevation={0} sx={{ overflowX:'auto' }}>
        <Table size="medium" sx={{ '& th, & td': { borderBottom: '1px solid rgba(255,255,255,0.06)' } }}>
          <TableHead>
            <TableRow>
              <TableCell>Talep No</TableCell>
              <TableCell>Ad Soyad</TableCell>
              <TableCell>Departman</TableCell>
              <TableCell>Tür</TableCell>
              <TableCell>Açıklama</TableCell>
              <TableCell>Başlangıç</TableCell>
              <TableCell>Bitiş</TableCell>
              <TableCell>Talep Tarihi</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell align="right">İşlem</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((r)=> (
              <TableRow key={r.no} hover>
                <TableCell>{r.no}</TableCell>
                <TableCell>{r.name}</TableCell>
                <TableCell>{r.dept}</TableCell>
                <TableCell>{r.type}</TableCell>
                <TableCell sx={{ maxWidth: 260 }} title={r.desc || ''}>
                  <span style={{ display:'-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{r.desc || '-'}</span>
                </TableCell>
                <TableCell>{r.start}</TableCell>
                <TableCell>{r.end}</TableCell>
                <TableCell>{r.req}</TableCell>
                <TableCell><StatusChip value={r.status} /></TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Button size="small" variant="outlined" onClick={()=>{ setDetail(r); setDetailOpen(true); }}>Detay</Button>
                    <Button size="small" variant="contained" onClick={()=> setRows(prev => prev.map(x => x.no===r.no ? {...x, status: "Onaylandı"} : x))}>Onayla</Button>
                    <Button size="small" variant="outlined" onClick={()=> setRows(prev => prev.map(x => x.no===r.no ? {...x, status: "Reddedildi"} : x))}>Reddet</Button>
                    <Button size="small" variant="outlined" onClick={()=> setRows(prev => prev.map(x => x.no===r.no ? {...x, status: "Bekliyor"} : x))}>Geri Al</Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <LeaveDetailDialog
        open={detailOpen}
        data={detail}
        onClose={()=>setDetailOpen(false)}
        onApprove={()=>{ setRows(prev => prev.map(x => x.no===detail.no ? {...x, status:'Onaylandı'} : x)); setDetail(prev=>({...prev, status:'Onaylandı'})); }}
        onReject={()=>{ setRows(prev => prev.map(x => x.no===detail.no ? {...x, status:'Reddedildi'} : x)); setDetail(prev=>({...prev, status:'Reddedildi'})); }}
        onRevert={()=>{ setRows(prev => prev.map(x => x.no===detail.no ? {...x, status:'Bekliyor'} : x)); setDetail(prev=>({...prev, status:'Bekliyor'})); }}
      />

      <LeaveRequestDialog
        open={openNewLeave}
        onClose={() => setOpenNewLeave(false)}
        onSave={(form) => {
          const no = `L-${1000 + rows.length}`;
          const newRow = {
            no,
            name: form.name,
            dept: form.dept,
            type: form.type,
            desc: form.desc,
            start: new Date(form.start).toLocaleDateString('tr-TR'),
            end: new Date(form.end).toLocaleDateString('tr-TR'),
            req: new Date().toLocaleDateString('tr-TR'),
            status: "Bekliyor"
          };
          setRows(prev => [newRow, ...prev]);
          setOpenNewLeave(false);
          setDetail(newRow);
          setDetailOpen(true);
        }}
      />
    </Box>
  );
}

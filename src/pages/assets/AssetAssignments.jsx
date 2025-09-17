import * as React from "react";
import {
  Box, Typography, Stack, Paper, TextField, MenuItem,
  TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Button, Chip
} from "@mui/material";
import { Autocomplete } from "@mui/material";

const DEPTS = ["İK","Muhasebe","Tasarım","Satınalma","Rafineri","Operasyon","Sevkiyat","Üretim","AR-GE","Personel"];
const STATUS = ["Bekliyor","Teslim Edildi","Geri Alındı","Hasarlı"];

function StatCard({ label, value }) {
  return (
    <Paper sx={{ p:2, minWidth: 160, textAlign:'center' }} elevation={0}>
      <Typography variant="overline" color="text.secondary">{label}</Typography>
      <Typography variant="h4" sx={{ mt: 1 }}>{value}</Typography>
    </Paper>
  );
}

const STATUS_COLORS = {
  Bekliyor: { bg: "rgba(255, 193, 7, 0.15)", color: "#FFD54F" },
  "Teslim Edildi": { bg: "rgba(76, 175, 80, 0.15)", color: "#81C784" },
  "Geri Alındı": { bg: "rgba(33, 150, 243, 0.15)", color: "#64B5F6" },
  Hasarlı: { bg: "rgba(244, 67, 54, 0.15)", color: "#E57373" },
};

function StatusChip({ value }) {
  const s = STATUS_COLORS[value] || STATUS_COLORS.Bekliyor;
  return <Chip label={value} size="small" sx={{ bgcolor: s.bg, color: s.color, fontWeight: 600 }} />;
}

export default function AssetAssignments(){
  const [search, setSearch] = React.useState("");
  const [dept, setDept] = React.useState("Tüm Departmanlar");
  const [state, setState] = React.useState("Tüm Durumlar");
  const [assetType, setAssetType] = React.useState("Laptop");

  const rows = React.useMemo(()=>{
    const names = ["Yiğit Kılıç","Burak Yılmaz","Burak Kaplan","Seda Kaplan","Ece Demir","Umut Koç","Deniz Polat","Deniz Arslan","Elif Doğu","Sezen Yıldız","Tuna Kar"];
    const assets = ["Laptop","Telefon","Monitör","Masaüstü","Tablet","Yazıcı","Kulaklık"];
    const brands = ["Lenovo","Dell","HP","Apple","Samsung","Xiaomi","Logitech"];
    const list = [];
    for(let i=0;i<26;i++){
      const name = names[i % names.length];
      const dept = DEPTS[i % DEPTS.length];
      const type = assets[i % assets.length];
      const brand = brands[i % brands.length];
      const serial = `${brand.slice(0,3).toUpperCase()}-${(100000+i).toString(36).toUpperCase()}`;
      const assign = new Date(2025, (i%12), 5+ (i%10)).toLocaleDateString('tr-TR');
      const due = new Date(2026, (i%12), 5+ (i%10)).toLocaleDateString('tr-TR');
      const st = STATUS[i % STATUS.length];
      list.push({ no: `Z-${3000+i}`, name, dept, asset: `${brand} ${type}`, serial, assign, due, status: st });
    }
    return list;
  }, []);

  const filtered = rows.filter(r =>
    (dept === "Tüm Departmanlar" || r.dept === dept) &&
    (state === "Tüm Durumlar" || r.status === state) &&
    (assetType === "Tüm Varlıklar" || r.asset.toLowerCase().includes(assetType.toLowerCase())) &&
    (!search || `${r.no} ${r.name} ${r.asset} ${r.serial}`.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>Zimmet</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Varlık zimmetleri mock listesi</Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <StatCard label="Toplam Varlık" value={850} />
        <StatCard label="Zimmetli" value={642} />
        <StatCard label="Stok" value={178} />
        <StatCard label="Hasarlı" value={30} />
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md:'center' }} sx={{ mb: 2 }}>
        <TextField fullWidth placeholder="Ad, zimmet no, varlık, seri no" value={search} onChange={(e)=>setSearch(e.target.value)} />
        <TextField select value={dept} onChange={(e)=>setDept(e.target.value)} sx={{ minWidth:220 }}>
          {["Tüm Departmanlar", ...DEPTS].map(d=> <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>
        <TextField select value={state} onChange={(e)=>setState(e.target.value)} sx={{ minWidth:220 }}>
          {["Tüm Durumlar", ...STATUS].map(d=> <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>
        <Autocomplete freeSolo options={["Laptop","Telefon","Monitör","Masaüstü","Tablet","Yazıcı","Kulaklık"]}
  value={assetType}
  onChange={(e,val)=>setAssetType(typeof val==="string"?val:(val||""))}
  onInputChange={(e,inp)=>setAssetType(inp||"")}
  renderInput={(params)=>(<TextField {...params} label="Varlık" placeholder="Örn. Notebook, iPhone 15" />)}
  sx={{ minWidth: 180 }}
/>
      </Stack>

      <Paper elevation={0} sx={{ p:2, mb:3 }}>
        <Typography variant="subtitle1" sx={{ mb:1, fontWeight:700 }}>Yeni Zimmet</Typography>
        <Stack direction={{ xs:'column', md:'row' }} spacing={1.5}>
          <TextField fullWidth placeholder="Çalışan adı" defaultValue="Yiğit İncedal" />
          <Autocomplete freeSolo options={["Laptop","Telefon","Monitör","Masaüstü","Tablet","Yazıcı","Kulaklık"]}
  value={assetType}
  onChange={(e,val)=>setAssetType(typeof val==="string"?val:(val||""))}
  onInputChange={(e,inp)=>setAssetType(inp||"")}
  renderInput={(params)=>(<TextField {...params} label="Varlık" placeholder="Örn. Notebook, iPhone 15" />)}
  sx={{ minWidth: 180 }}
/>
          <TextField label="Seri No" placeholder="ABC-1A2B3C" />
          <TextField type="date" label="Zimmet Tarihi" InputLabelProps={{ shrink: true }} defaultValue="2025-09-03" />
        </Stack>
        <Button variant="contained" fullWidth sx={{ mt:1.5 }}>Zimmet Oluştur</Button>
      </Paper>

      <TableContainer component={Paper} elevation={0} sx={{ overflowX:'auto' }}>
        <Table size="medium" sx={{ '& th, & td': { borderBottom: '1px solid rgba(255,255,255,0.06)' } }}>
          <TableHead>
            <TableRow>
              <TableCell>Zimmet No</TableCell>
              <TableCell>Ad Soyad</TableCell>
              <TableCell>Departman</TableCell>
              <TableCell>Varlık</TableCell>
              <TableCell>Seri No</TableCell>
              <TableCell>Zimmet Tarihi</TableCell>
              <TableCell>İade Tarihi</TableCell>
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
                <TableCell>{r.asset}</TableCell>
                <TableCell>{r.serial}</TableCell>
                <TableCell>{r.assign}</TableCell>
                <TableCell>{r.due}</TableCell>
                <TableCell><StatusChip value={r.status} /></TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Button size="small" variant="contained" onClick={()=> setRows(prev => prev.map(x => x.no===r.no ? {...x, status: "Geri Alındı"} : x))}>Teslim Al</Button>
                    <Button size="small" variant="outlined" onClick={()=> setRows(prev => prev.map(x => x.no===r.no ? {...x, status: "Hasarlı"} : x))}>Hasarlı</Button>
                    <Button size="small" variant="outlined" onClick={()=> setRows(prev => prev.map(x => x.no===r.no ? {...x, status: "Kayboldu"} : x))}>Kayboldu</Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

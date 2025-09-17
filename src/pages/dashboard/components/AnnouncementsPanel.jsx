// src/pages/dashboard/components/AnnouncementsPanel.jsx
import * as React from "react";
import { Paper, Stack, Typography, Button, IconButton, TextField, MenuItem, Chip, Tooltip, Divider, Link } from "@mui/material";
import PushPinIcon from "@mui/icons-material/PushPin";
import PushPinOutlinedIcon from "@mui/icons-material/PushPinOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import AddIcon from "@mui/icons-material/Add";
import AnnouncementDialog from "./AnnouncementDialog";
import * as svc from "../../../services/announcements";

const CARD = { p: 2, borderRadius: 2, bgcolor: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" };
const DEPTS = ["Tümü","Genel","İK","Muhasebe","Tasarım","Satınalma","Rafineri","Operasyon","Sevkiyat","Üretim","AR-GE","Personel"];
const FILTERS = ["Tümü","Sabitlenenler","Okunmamış"];

function Meta({ a }) {
  const dt = a.startAt ? new Date(a.startAt).toLocaleString("tr-TR") : "";
  return (<Typography variant="caption" color="text.secondary">{a.author || "—"} · {a.dept || "Genel"} · {dt}</Typography>);
}
function Item({ a, onPin, onRead, onEdit, onDelete }) {
  const isRead = (a.readBy || []).includes("me");
  return (
    <Paper elevation={0} sx={{ ...CARD, borderColor: a.pinned ? "rgba(0,115,230,0.45)" : CARD.border }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
        <Stack spacing={0.5} sx={{ pr: 1 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{a.title}</Typography>
            {a.pinned && <Chip size="small" label="Sabit" color="primary" />}
            {!isRead && <Chip size="small" label="Yeni" />}
          </Stack>
          <Meta a={a} />
          {a.content && <Typography sx={{ mt: .5, whiteSpace: "pre-wrap" }}>{a.content}</Typography>}
          {a.link && <Typography sx={{ mt: .5 }}><Link href={a.link} target="_blank" rel="noreferrer">Bağlantıyı aç</Link></Typography>}
        </Stack>
        <Stack direction="row" spacing={0.5}>
          <Tooltip title={a.pinned ? "Sabitlemeyi kaldır" : "Sabitle"}>
            <IconButton size="small" onClick={() => onPin(a.id)}>{a.pinned ? <PushPinIcon /> : <PushPinOutlinedIcon />}</IconButton>
          </Tooltip>
          <Tooltip title={isRead ? "Okunmadı yap" : "Okundu işaretle"}>
            <IconButton size="small" onClick={() => onRead(a.id)}>{isRead ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}</IconButton>
          </Tooltip>
          <Tooltip title="Düzenle"><IconButton size="small" onClick={() => onEdit(a)}><EditOutlinedIcon /></IconButton></Tooltip>
          <Tooltip title="Sil"><IconButton size="small" onClick={() => onDelete(a.id)}><DeleteOutlineIcon /></IconButton></Tooltip>
        </Stack>
      </Stack>
    </Paper>
  );
}

export default function AnnouncementsPanel(){
  const [items, setItems] = React.useState([]);
  const [q, setQ] = React.useState("");
  const [dept, setDept] = React.useState("Tümü");
  const [flt, setFlt] = React.useState("Tümü");
  const [open, setOpen] = React.useState(false);
  const [editItem, setEditItem] = React.useState(null);

  const load = React.useCallback(()=> setItems(svc.getAll()), []);
  React.useEffect(()=>{ load(); }, [load]);

  const onSave = (data)=>{ editItem ? svc.update(editItem.id, data) : svc.create(data); setOpen(false); setEditItem(null); load(); };
  const onPin = (id)=>{ svc.togglePin(id); load(); };
  const onRead = (id)=>{ svc.toggleRead(id, "me"); load(); };
  const onDelete = (id)=>{ svc.remove(id); load(); };

  const filtered = items.filter(a => {
    if (dept !== "Tümü" && a.dept !== dept) return false;
    if (flt === "Sabitlenenler" && !a.pinned) return false;
    if (flt === "Okunmamış" && (a.readBy || []).includes("me")) return false;
    const hay = (a.title + " " + a.content + " " + (a.author||"") + " " + (a.dept||"")).toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  return (
    <Paper elevation={0} sx={CARD}>
      <Stack direction={{ xs:"column", md:"row" }} spacing={1.5} alignItems={{ md:"center" }} justifyContent="space-between">
        <Typography sx={{ fontWeight: 700 }}>Duyurular</Typography>
        <Stack direction={{ xs:"column", sm:"row" }} spacing={1.5}>
          <TextField placeholder="Ara (başlık, içerik…)" value={q} onChange={(e)=>setQ(e.target.value)} />
          <TextField select label="Departman" value={dept} onChange={(e)=>setDept(e.target.value)} sx={{ minWidth: 180 }}>
            {DEPTS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
          </TextField>
          <TextField select label="Filtre" value={flt} onChange={(e)=>setFlt(e.target.value)} sx={{ minWidth: 180 }}>
            {["Tümü","Sabitlenenler","Okunmamış"].map(f => <MenuItem key={f} value={f}>{f}</MenuItem>)}
          </TextField>
          <Button variant="contained" startIcon={<AddIcon />} onClick={()=>{ setEditItem(null); setOpen(true); }}>Yeni</Button>
        </Stack>
      </Stack>
      <Divider sx={{ my: 2, opacity: .08 }} />
      <Stack spacing={1.5}>
        {filtered.length === 0 ? (
          <Typography color="text.secondary">Henüz duyuru yok.</Typography>
        ) : filtered.map(a => (
          <Item key={a.id} a={a} onPin={onPin} onRead={onRead} onEdit={(x)=>{ setEditItem(x); setOpen(true); }} onDelete={onDelete} />
        ))}
      </Stack>
      <AnnouncementDialog open={open} onClose={()=>{ setOpen(false); setEditItem(null); }} onSave={onSave} initial={editItem} />
    </Paper>
  );
}
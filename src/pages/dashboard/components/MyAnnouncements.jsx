import * as React from "react";
import { Paper, Stack, Typography, Divider } from "@mui/material";
import { listMyAnnouncements } from "../../../services/myAnnouncements";

export default function MyAnnouncements(){
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const list = await listMyAnnouncements();
      setItems(list);
    } finally { setLoading(false); }
  };
  React.useEffect(()=>{ load(); }, []);

  return (
    <Paper elevation={0} sx={{ p: 2, borderRadius: 2, bgcolor: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <Typography sx={{ fontWeight: 700, mb: 1 }}>Duyurularım</Typography>
      <Divider sx={{ my: 1, opacity: .08 }} />
      <Stack spacing={1.25}>
        {loading ? (
          <Typography color="text.secondary">Yükleniyor…</Typography>
        ) : items.length === 0 ? (
          <Typography color="text.secondary">Henüz duyuru yok.</Typography>
        ) : items.map((a, i) => (
          <Stack key={i} spacing={0.5} sx={{ p: 1.5, borderRadius: 1, bgcolor: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{a.title || a.Title}</Typography>
            <Typography variant="caption" color="text.secondary">
              {String(a.startDate || a.StartDate || "").slice(0,10)} - {String(a.endDate || a.EndDate || "").slice(0,10)}
            </Typography>
            {a.content && <Typography sx={{ whiteSpace: 'pre-wrap' }}>{a.content || a.Content}</Typography>}
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}



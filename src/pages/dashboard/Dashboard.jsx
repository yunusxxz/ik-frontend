import { Grid, Typography, Box } from "@mui/material";
import NilCard from "../../components/common/NilCard";
import MyAnnouncements from "./components/MyAnnouncements";
import FeatureTiles from "./components/FeatureTiles";

export default function Dashboard() {
  const stats = [
    { label: "Toplam Personel", value: 128 },
    { label: "İzin Talepleri", value: 6 },
    { label: "Aktif İlanlar", value: 3 },
  ];
  return (
    <>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>Dashboard</Typography>
      <Grid container spacing={2}>
        {stats.map((s) => (
          <Grid item xs={12} sm={6} md={4} key={s.label}>
            <NilCard>
              <Typography variant="overline" color="text.secondary">{s.label}</Typography>
              <Typography variant="h4" sx={{ mt: 1 }}>{s.value}</Typography>
            </NilCard>
          </Grid>
        ))}
      <Grid item xs={12} sx={{ mt: 1 }}>
        <FeatureTiles />
      </Grid>
      <Grid item xs={12} sx={{ mt: 2 }}>
        <MyAnnouncements />
      </Grid>
</Grid>
    </>
  );
}

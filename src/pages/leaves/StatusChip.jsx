import * as React from "react";
import { Chip } from "@mui/material";
const STATUS_COLORS = {
  Bekliyor: { bg: "rgba(255, 193, 7, 0.15)", color: "#FFD54F" },
  Onaylandı: { bg: "rgba(76, 175, 80, 0.15)", color: "#81C784" },
  Reddedildi: { bg: "rgba(244, 67, 54, 0.15)", color: "#E57373" },
};
export default function StatusChip({ value }) {
  const s = STATUS_COLORS[value] || STATUS_COLORS.Bekliyor;
  return <Chip label={value} size="small" sx={{ bgcolor: s.bg, color: s.color, fontWeight: 600 }} />;
}

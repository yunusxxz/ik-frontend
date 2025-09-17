import { Paper } from "@mui/material";

export default function NilCard({ children, sx }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        border: "1px solid rgba(2,6,23,0.12)",
        transition: "border-color 0.2s ease, transform 0.2s ease",
        "&:hover": {
          borderColor: "rgba(2,6,23,0.24)",
          transform: "translateY(-1px)"
        },
        ...sx
      }}
    >
      {children}
    </Paper>
  );
}

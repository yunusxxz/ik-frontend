import { Avatar } from "@mui/material";

function stringToInitials(name) {
  const parts = (name || "").split(" ").filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0,2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function InitialsAvatar({ name, size=48 }) {
  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        bgcolor: "#121C3E",
        color: "primary.contrastText",
        fontWeight: 700
      }}
    >
      {stringToInitials(name)}
    </Avatar>
  );
}

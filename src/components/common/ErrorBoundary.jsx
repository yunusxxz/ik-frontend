import React from "react";
import { Box, Typography } from "@mui/material";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, info) { console.error("UI ErrorBoundary:", error, info); }
  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>Bir şeyler ters gitti.</Typography>
          <Typography variant="body2" color="text.secondary">
            Sayfayı yenilemeyi deneyin. Hata detayları konsolde.
          </Typography>
        </Box>
      );
    }
    return this.props.children;
  }
}

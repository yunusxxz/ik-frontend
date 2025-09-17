import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import theme from "./theme";
import App from "./App";
import store from "./store";
import { setStoreRef } from "./services/api";
import "./styles/global.css";
import GlobalAlert from "./components/common/GlobalAlert";

// Store referansını API servisine set et
setStoreRef(store);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <App />
          <GlobalAlert />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </React.StrictMode>
);

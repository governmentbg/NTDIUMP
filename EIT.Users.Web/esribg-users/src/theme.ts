import { createTheme } from "@mui/material/styles";


export const lightTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#015B94",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#26c6da",
    },
    background: {
      default: "#f8fafc",
      paper: "#ffffff",
    },
    success: {
      main: "#2e7d32",
    },
    error: {
      main: "#d32f2f",
    },
    warning: {
      main: "#f9a825",
    },
    info: {
      main: "#0288d1",
    },
    text: {
      primary: "#1e293b",
      secondary: "#64748b",
    },
    divider: "#e2e8f0",
  },
  typography: {
    fontFamily: "'Raleway', 'Inter', 'Segoe UI', 'Roboto', 'Arial', sans-serif",
    fontSize: 14,
    h1: { fontWeight: 600, letterSpacing: "0.5px" },
    h2: { fontWeight: 600 },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: {
      textTransform: "none",
      fontWeight: 500,
      letterSpacing: "0.3px",
    },
  },
  shape: {
    borderRadius: 4,
  },
});

export const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#cdd6f4",
    },
    secondary: {
      main: "#8b5cf6",
    },
    background: {
      default: "#0f0f10",
      paper: "#1a1a1d",
    },
    success: {
      main: "#4ade80",
    },
    error: {
      main: "#f87171",
    },
    warning: {
      main: "#facc15",
    },
    info: {
      main: "#60a5fa",
    },
    text: {
      primary: "#e2e8f0",
      secondary: "#94a3b8",
    },
  },
  typography: {
    fontFamily: "'Raleway', 'Inter', 'Roboto', 'Arial', sans-serif",
    fontSize: 14,
    h1: { fontWeight: 600, letterSpacing: "0.5px" },
    h2: { fontWeight: 600 },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: {
      textTransform: "none",
      fontWeight: 500,
      letterSpacing: "0.3px",
    },
  },
  shape: {
    borderRadius: 4,
  },
});

import { createTheme } from "@mui/material/styles";

export const lightTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#015b94",
    },
    secondary: {
      main: "#f50057",
    },
    background: {
      default: "#f9fafb",
      paper: "#ffffff"
    }
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', 'Arial', sans-serif",
  },
});

export const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#195794",
    },
    secondary: {
      main: "#4caf50",
    },
    background: {
      default: "#121212",
      paper: "#1e1e1e"
    }
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', 'Arial', sans-serif",
  },
});
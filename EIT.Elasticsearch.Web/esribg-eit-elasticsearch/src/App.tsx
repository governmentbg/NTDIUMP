import { useMemo, useState } from "react";
import { HashRouter as Router, Routes, Route } from "react-router-dom";
import DrawerComponent from "./components/DrawerComponent";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ElasticsearchLogsPage from "./pages/ElasticsearchLogs/ElasticsearchLogsPage";
import GoTopButton from "./components/GoTopButton";
import FunctionalitySettingsPage from "./pages/FunctionalitySettings/FunctionalitySettingsPage";
import IndexPatternSettingsPage from "./pages/IndexPatternSettings/IndexPatternSettingsPage";
import ApplicationSettingsPage from "./pages/ApplicationSettings/ApplicationSettingsPage";
import ModuleSettingsPage from "./pages/ModuleSettings/ModuleSettingsPage";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { lightTheme, darkTheme } from "./theme";
import useMediaQuery from "@mui/material/useMediaQuery";
import { ThemeContext } from "./context/ThemeContext";
import IdPElasticsearchLogsPage from "./pages/IdPElasticsearchLogs/IdPElasticsearchLogsPage";

export default function App() {
  const queryClient = new QueryClient();

  const prefersDarkMode = useMediaQuery("(prefers-color-scheme: dark)");
  const [forceDark, setForceDark] = useState(false);

  const theme = useMemo(() => {
    return forceDark ? darkTheme : lightTheme;
  }, [forceDark]);

  return (
    <ThemeContext.Provider value={{ forceDark, setForceDark }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="bg">
            <Router>
              <QueryClientProvider client={queryClient}>
                <DrawerComponent>
                  <Routes>
                    <Route
                      path="/"
                      element={
                        <ProtectedRoute>
                          <ElasticsearchLogsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/logs"
                      element={
                        <ProtectedRoute>
                          <ElasticsearchLogsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/idplogs"
                      element={
                        <ProtectedRoute>
                          <IdPElasticsearchLogsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/settings/functionalities"
                      element={
                        <ProtectedRoute>
                          <FunctionalitySettingsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/settings/index-patterns"
                      element={
                        <ProtectedRoute>
                          <IndexPatternSettingsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/settings/applications"
                      element={
                        <ProtectedRoute>
                          <ApplicationSettingsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/settings/modules"
                      element={
                        <ProtectedRoute>
                          <ModuleSettingsPage />
                        </ProtectedRoute>
                      }
                    />
                  </Routes>
                </DrawerComponent>
                <GoTopButton />
              </QueryClientProvider>
            </Router>
          </LocalizationProvider>
        </AuthProvider>
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}

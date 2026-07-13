import { useMemo, useState } from "react";
import { HashRouter as Router, Routes, Route } from "react-router-dom";
import DrawerComponent from "./components/DrawerComponent";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import EITUserRequests from "./pages/eit/EITUserRequests/EITUserRequestsPage";
import EITUsers from "./pages/eit/EITUsers/EITUsersPage";
import GoTopButton from "./components/GoTopButton";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { lightTheme, darkTheme } from "./theme";
import useMediaQuery from "@mui/material/useMediaQuery";
import { ThemeContext } from "./context/ThemeContext";
import EITRoles from "./pages/eit/EITRoles/EITRolesPage";
import SubsystemEntitiesPage from "./pages/eit/SubsystemEntities/SubsystemEntitiesPage";
import EITUserRequestsHistoryPage from "./pages/eit/EITUserRequestsHistory/EITUserRequestsHistoryPage";
import EITPermissionsPage from "./pages/eit/EITPermissions/EITPermissionsPage";
import NAPUserRequestsHistoryPage from "./pages/nap/NAPUserRequestsHistory/NAPUserRequestsHistoryPage";
import NAPUserRequestsPage from "./pages/nap/NAPUserRequests/NAPUserRequestsPage";
import NAPUsers from "./pages/nap/NAPUsers/NAPUsersPage";
import UserSessions from "./pages/UserSessions/UserSessionsPage";
import NAPDashboardPage from "./pages/nap/NAPDashboard/NAPDashboard";
import EITDashboardPage from "./pages/eit/EITDashboard/EITDashboard";
import EITMenuPage from "./pages/eit/EITMenu/EITMenu";
import NAPMenuPage from "./pages/nap/NAPMenu/NAPMenu";
import EITEmailTemplatesPage from "./pages/eit/EITEmailTemplates/EITEmailTemplates";
import EITSentEmailsHistoryPage from "./pages/eit/EITSentEmailsHistoryPage/EITSentEmailsHistoryPage";
import NAPOrganizations from "./pages/nap/NAPOrganizations/NAPOrganizations";
import NAPRoles from "./pages/nap/NAPRoles/NAPRolesPage";
import NAPPermissionsPage from "./pages/nap/NAPPermissions/NAPPermissionsPage";
import NAPEmailTemplatesPage from "./pages/nap/NAPEmailTemplates/NAPEmailTemplates";
import NAPSentEmailsHistoryPage from "./pages/nap/NAPSentEmailsHistoryPage/NAPSentEmailsHistoryPage";
import UnauthorizedPage from "./pages/UnauthorizedPage";
import NAPDataClassesPage from "./pages/nap/NAPDataClasses/NAPDataClassesPage";
import NAPMunicipalities from "./pages/nap/NAPMunicipalities/NAPMunicipalities";
import NAPOrganizationTypesPage from "./pages/nap/NAPOrganizationTypes/NAPOrganizationTypesPage";
import HomeRouter from "./components/HomeRouter";

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleDrawerOpen = () => {
    setDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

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
                <DrawerComponent
                  open={drawerOpen}
                  onDrawerOpen={handleDrawerOpen}
                  onDrawerClose={handleDrawerClose}
                >
                  <Routes>
                    <Route
                      path="unauthorized"
                      element={
                        <UnauthorizedPage />
                      }
                    />
                    <Route
                      path="pages/eit"
                      element={
                        <ProtectedRoute requiredRoles={["EIT_Admin"]}>
                          <EITMenuPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/nap"
                      element={
                        <ProtectedRoute requiredRoles={["NAP_Admin"]}>
                          <NAPMenuPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/"
                      element={
                        <ProtectedRoute>
                          <HomeRouter />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/napdashboard"
                      element={
                        <ProtectedRoute requiredRoles={["NAP_Admin"]}>
                          <NAPDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/napusers"
                      element={
                        <ProtectedRoute requiredRoles={["NAP_Admin"]}>
                          <NAPUsers />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/napuserrequests"
                      element={
                        <ProtectedRoute requiredRoles={["NAP_Admin"]}>
                          <NAPUserRequestsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/napuserrequestshistory"
                      element={
                        <ProtectedRoute requiredRoles={["NAP_Admin"]}>
                          <NAPUserRequestsHistoryPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/naproles"
                      element={
                        <ProtectedRoute requiredRoles={["NAP_Admin"]}>
                          <NAPRoles />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/nappermissions"
                      element={
                        <ProtectedRoute requiredRoles={["NAP_Admin"]}>
                          <NAPPermissionsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/naporganizations"
                      element={
                        <ProtectedRoute>
                          <NAPOrganizations />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/napdataclasses"
                      element={
                        <ProtectedRoute>
                          <NAPDataClassesPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/napmunicipalities"
                      element={
                        <ProtectedRoute>
                          <NAPMunicipalities />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/napemailtemplates"
                      element={
                        <ProtectedRoute requiredRoles={["NAP_Admin"]}>
                          <NAPEmailTemplatesPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/napsendmails"
                      element={
                        <ProtectedRoute requiredRoles={["NAP_Admin"]}>
                          <NAPSentEmailsHistoryPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/usersessions"
                      element={
                        <ProtectedRoute>
                          <UserSessions />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/eitemailtemplates"
                      element={
                        <ProtectedRoute requiredRoles={["EIT_Admin"]}>
                          <EITEmailTemplatesPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/eitsentemailshistory"
                      element={
                        <ProtectedRoute requiredRoles={["EIT_Admin"]}>
                          <EITSentEmailsHistoryPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/eitdashboard"
                      element={
                        <ProtectedRoute requiredRoles={["EIT_Admin"]}>
                          <EITDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/eituserrequests"
                      element={
                        <ProtectedRoute requiredRoles={["EIT_Admin"]}>
                          <EITUserRequests />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/eituserrequestshistory"
                      element={
                        <ProtectedRoute requiredRoles={["EIT_Admin"]}>
                          <EITUserRequestsHistoryPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/eitusers"
                      element={
                        <ProtectedRoute requiredRoles={["EIT_Admin"]}>
                          <EITUsers />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/eitroles"
                      element={
                        <ProtectedRoute requiredRoles={["EIT_Admin"]}>
                          <EITRoles />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/eitpermissions"
                      element={
                        <ProtectedRoute requiredRoles={["EIT_Admin"]}>
                          <EITPermissionsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/eitorgtypes"
                      element={
                        <ProtectedRoute requiredRoles={["EIT_Admin"]}>
                          <SubsystemEntitiesPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="pages/naporgtypes"
                      element={
                        <ProtectedRoute requiredRoles={["NAP_Admin"]}>
                          <NAPOrganizationTypesPage />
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
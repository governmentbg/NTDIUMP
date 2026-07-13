import * as React from "react";
import { styled, useTheme } from "@mui/material/styles";
import {
  Box,
  Drawer,
  CssBaseline,
  AppBar as MuiAppBar,
  Toolbar,
  Typography,
  IconButton,
  Tooltip,
  Avatar,
  Button,
  Menu,
  MenuItem,
} from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import {
  Login as LoginIcon,
  Logout as LogoutIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Brightness4 as Brightness4Icon,
  Brightness7 as Brightness7Icon,
} from "@mui/icons-material";
import { useAuth } from "../context/AuthContext";
import { useThemeContext } from "../context/ThemeContext";
import LoginPrompt from "./LoginPrompt";
import UserAvatar from "./UserAvatar";
import { AppBarProps } from "../types/common";

const drawerWidth = 260;

const menuItems = [
  {
    text: "Потребителски сесии",
    path: "/pages/usersessions",
  },
  {
    text: "ЕИТ",
    requiredRoles: ["EIT_Admin"],
    subMenu: [
      { text: "Заявки за регистрация", path: "/pages/eituserrequests" },
      { text: "История на заявките", path: "/pages/eituserrequestshistory" },
      { text: "Потребители", path: "/pages/eitusers" },
      { text: "Роли", path: "/pages/eitroles" },
      { text: "Привилегии", path: "/pages/eitpermissions" },
      { text: "Типове организации", path: "/pages/eitorgtypes" },
      { text: "Имейл шаблони", path: "/pages/eitemailtemplates" },
      { text: "Изпратени имейли", path: "/pages/eitsentemailshistory" },
    ],
  },
  {
    text: "НТД",
    requiredRoles: ["NAP_Admin"],
    subMenu: [
      { text: "Заявки за регистрация", path: "/pages/napuserrequests" },
      { text: "История на заявките", path: "/pages/napuserrequestshistory" },
      { text: "Потребители", path: "/pages/napusers" },
      { text: "Роли", path: "/pages/naproles" },
      { text: "Привилегии", path: "/pages/nappermissions" },
      { text: "Организации", path: "/pages/naporganizations" },
      { text: "Типове организации", path: "/pages/naporgtypes" },
      { text: "Класове данни", path: "/pages/napdataclasses" },
      { text: "Общини", path: "/pages/napmunicipalities" },
      { text: "Имейл шаблони", path: "/pages/napemailtemplates" },
      { text: "Изпратени имейли", path: "/pages/napsendmails" },
    ],
  },
];

const Main = styled("main", { shouldForwardProp: (prop) => prop !== "open" })<{
  open?: boolean;
}>(({ theme, open }) => ({
  flexGrow: 1,
  padding: theme.spacing(3),
  marginLeft: open ? 0 : `-${drawerWidth}px`,
  transition: theme.transitions.create("margin", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
}));

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})<AppBarProps>(({ theme, open }) => ({
  width: open ? `calc(100% - ${drawerWidth}px)` : "100%",
  transition: theme.transitions.create(["margin", "width"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
}));

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

export default function DrawerComponent({
  open,
  onDrawerOpen,
  onDrawerClose,
  children,
}: {
  open: boolean;
  onDrawerOpen: () => void;
  onDrawerClose: () => void;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  const location = useLocation();
  const { forceDark, setForceDark } = useThemeContext();
  const { isAuthenticated, user, login, logout, hasRole } = useAuth();

  const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(null);
  const [anchorElMenu, setAnchorElMenu] = React.useState<{ [key: string]: HTMLElement | null }>({});

  const handleOpenSubMenu = (event: React.MouseEvent<HTMLElement>, key: string) =>
    setAnchorElMenu((prev) => ({ ...prev, [key]: event.currentTarget }));

  const handleCloseSubMenu = (key: string) =>
    setAnchorElMenu((prev) => ({ ...prev, [key]: null }));

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) =>
    setAnchorElUser(event.currentTarget);

  const handleCloseUserMenu = () => setAnchorElUser(null);

  const toggleTheme = () => setForceDark(!forceDark);

  const isPathActive = (path: string) => location.pathname === path;

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar position="fixed" open={open}>
        <Toolbar>
          <Typography variant="h6" noWrap>
            Администриране на потребители
          </Typography>
          <Box sx={{ display: "flex", ml: 4, flexGrow: 1 }}>
            {isAuthenticated &&
              menuItems
                .filter((item) =>
                  !item.requiredRoles ||
                  item.requiredRoles.some((r) => hasRole(r))
                )
                .map((item) =>
                  item.subMenu ? (
                    <React.Fragment key={item.text}>
                      <Button
                        color="inherit"
                        onClick={(e) => handleOpenSubMenu(e, item.text)}
                        sx={{
                          borderRadius: 0,
                          borderBottom: item.subMenu.some((sub) => isPathActive(sub.path))
                            ? "1px solid white"
                            : "",
                          fontWeight: item.subMenu.some((sub) => isPathActive(sub.path))
                            ? "bold"
                            : "normal",
                        }}
                      >
                        {item.text}
                      </Button>
                      <Menu
                        anchorEl={anchorElMenu[item.text]}
                        open={Boolean(anchorElMenu[item.text])}
                        onClose={() => handleCloseSubMenu(item.text)}
                        PaperProps={{ sx: { borderRadius: 0, minWidth: 180 } }}
                        MenuListProps={{ sx: { padding: 0 } }}
                      >
                        {item.subMenu.map((sub, idx) => (
                          <MenuItem
                            key={sub.text}
                            component={Link}
                            to={sub.path}
                            onClick={() => handleCloseSubMenu(item.text)}
                            sx={{
                              fontWeight: isPathActive(sub.path) ? "bold" : "normal",
                              borderBottom:
                                idx < item.subMenu.length - 1
                                  ? "1px solid rgb(193, 194, 195)"
                                  : "none",
                              py: 0.8,
                              px: 2,
                              width: "100%",
                              "&:hover": {
                                color: "#015B94",
                                borderBottom:
                                  idx < item.subMenu.length - 1
                                    ? "1px solid #015B94"
                                    : "none",
                              },
                            }}
                          >
                            {sub.text}
                          </MenuItem>
                        ))}
                      </Menu>
                    </React.Fragment>
                  ) : (
                    <Button
                      key={item.text}
                      color="inherit"
                      component={Link}
                      to={item.path}
                      sx={{
                        borderRadius: 0,
                        borderBottom: isPathActive(item.path)
                          ? "1px solid white"
                          : "",
                        fontWeight: isPathActive(item.path) ? "bold" : "normal",
                      }}
                    >
                      {item.text}
                    </Button>
                  )
                )}
          </Box>
          <Tooltip title={`Смени на ${forceDark ? "светла" : "тъмна"} тема`}>
            <IconButton
              size="small"
              onClick={toggleTheme}
              sx={{
                m: 1,
                color: theme.palette.getContrastText(theme.palette.background.paper),
                backgroundColor: theme.palette.background.default,
                transition: "0.3s ease",
                "&:hover": {
                  backgroundColor: theme.palette.action.hover,
                  transform: "scale(1.1)",
                },
              }}
            >
              {forceDark ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Tooltip>
          {isAuthenticated ? (
            <>
              <Typography variant="subtitle1" sx={{ ml: 2, mr: 2 }}>
                Здравейте, {user?.fullName}
              </Typography>
              <UserAvatar />
              <Button sx={{ ml: 2 }} color="inherit" onClick={logout}>
                <LogoutIcon fontSize="small" /> &nbsp; Изход
              </Button>
            </>
          ) : (
            <>
              <Tooltip title="Потребител">
                <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                  <Avatar />
                </IconButton>
              </Tooltip>
              <Menu
                sx={{ mt: "10px" }}
                anchorEl={anchorElUser}
                open={Boolean(anchorElUser)}
                onClose={handleCloseUserMenu}
              >
                <MenuItem onClick={login}>
                  <LoginIcon fontSize="small" /> &nbsp; Вход
                </MenuItem>
              </Menu>
            </>
          )}
        </Toolbar>
      </AppBar>
      <Drawer
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
          display: !isAuthenticated ? "none" : "block",
        }}
        variant="persistent"
        anchor="left"
        open={open}
      >
        <DrawerHeader>
          <IconButton onClick={onDrawerClose}>
            {theme.direction === "ltr" ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          </IconButton>
        </DrawerHeader>
      </Drawer>
      <Main open={open}>
        <DrawerHeader />
        {children}
        {!isAuthenticated && <LoginPrompt />}
      </Main>
    </Box>
  );
}
import * as React from "react";
import {
  AppBar as MuiAppBar,
  Toolbar,
  Typography,
  IconButton,
  Tooltip,
  Avatar,
  Menu,
  MenuItem,
  Button,
  Box,
} from "@mui/material";
import { styled, useTheme } from "@mui/material/styles";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useThemeContext } from "../context/ThemeContext";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import LoginIcon from "@mui/icons-material/Login";
import LogoutIcon from "@mui/icons-material/Logout";
import UserAvatar from "./UserAvatar";
import LoginPrompt from "./LoginPrompt";

const AppBar = styled(MuiAppBar)(() => ({
  zIndex: 1201,
}));

const menuItems = [
  {
    text: "Търсене",
    path: "/pages/logs",
  },
  {
    text: "Журнал за достъп",
    path: "/pages/idplogs",
  },
  {
    text: "Номенклатури",
    subMenu: [
      {
        text: "Приложения",
        path: "/pages/settings/applications",
      },
      {
        text: "Модули",
        path: "/pages/settings/modules",
      },
      {
        text: "Индекси",
        path: "/pages/settings/index-patterns",
      },
      {
        text: "Функционалности",
        path: "/pages/settings/functionalities",
      },
    ],
  }
];

export default function TopMenuLayout({ children }: { children: React.ReactNode }) {
  const { forceDark, setForceDark } = useThemeContext();
  const { isAuthenticated, user, login, logout } = useAuth();
  const theme = useTheme();

  const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(null);
  const [anchorElMenu, setAnchorElMenu] = React.useState<{ [key: string]: HTMLElement | null }>({});

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };
  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleOpenSubMenu = (event: React.MouseEvent<HTMLElement>, key: string) => {
    setAnchorElMenu((prev) => ({ ...prev, [key]: event.currentTarget }));
  };
  const handleCloseSubMenu = (key: string) => {
    setAnchorElMenu((prev) => ({ ...prev, [key]: null }));
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <AppBar position="fixed">
        <Toolbar>
          <Typography variant="h6" sx={{ flexShrink: 0 }}>
            Журнал
          </Typography>
          <Box sx={{ display: "flex", ml: 4, flexGrow: 1 }}>
            {isAuthenticated && menuItems.map((item) =>
              item.subMenu ? (
                <React.Fragment key={item.text}>
                  <Button
                    color="inherit"
                    onClick={(e) => handleOpenSubMenu(e, item.text)}
                  >
                    {item.text}
                  </Button>
                  <Menu
                    anchorEl={anchorElMenu[item.text]}
                    open={Boolean(anchorElMenu[item.text])}
                    onClose={() => handleCloseSubMenu(item.text)}
                    PaperProps={{
                      sx: {
                        borderRadius: 0,
                        minWidth: 180,
                      },
                    }}
                    MenuListProps={{
                      sx: {
                        padding: 0,
                      },
                    }}
                  >
                    {item.subMenu.map((sub, idx) => (
                      <React.Fragment key={sub.text}>
                        <MenuItem
                          component={Link}
                          to={sub.path}
                          onClick={() => handleCloseSubMenu(item.text)}
                          sx={{
                            borderBottom:
                              idx < item.subMenu.length - 1
                                ? "1px solid #015B94"
                                : "none",
                            minHeight: "unset",
                            py: 0.8,
                            px: 2,
                            width: "100%",
                            display: "block",
                            "&:hover": {
                              backgroundColor: "#E6F3FA",
                              color: "#015B94",
                            },
                          }}
                        >
                          {sub.text}
                        </MenuItem>

                      </React.Fragment>
                    ))}
                  </Menu>
                </React.Fragment>
              ) : (
                <Button
                  key={item.text}
                  color="inherit"
                  component={Link}
                  to={item.path}
                >
                  {item.text}
                </Button>
              )
            )}
          </Box>

          <Tooltip title={`Смени на ${forceDark ? "светла" : "тъмна"} тема`}>
            <IconButton
              size="small"
              onClick={() => setForceDark(!forceDark)}
              sx={{
                m: 1,
                color: theme.palette.getContrastText(theme.palette.background.paper),
                backgroundColor: theme.palette.background.default,
              }}
            >
              {forceDark ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Tooltip>
          {isAuthenticated && (
            <Typography variant="subtitle1" sx={{ ml: 3, mr: 2 }}>
              Здравейте, <strong>{user?.fullName}</strong>
            </Typography>
          )}
          {isAuthenticated && (<UserAvatar />)}

          {!isAuthenticated && (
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
                {!isAuthenticated && (
                  <MenuItem onClick={login}>
                    <LoginIcon fontSize="small" />
                    &nbsp; Вход
                  </MenuItem>
                )}
              </Menu></>)}

          {isAuthenticated && (
            <Button sx={{ ml: 3 }} color="inherit" onClick={logout}>
              <LogoutIcon fontSize="small" />
              &nbsp; Изход
            </Button>
          )}
        </Toolbar>
      </AppBar>
      <Toolbar />
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        {children}
        {!isAuthenticated && <LoginPrompt />}
      </Box>
    </Box>
  );
}
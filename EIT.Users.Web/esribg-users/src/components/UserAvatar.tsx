import React from "react";
import { Avatar, Badge, IconButton, Menu, MenuItem, Tooltip } from "@mui/material";
import { styled } from "@mui/material/styles";
import { AccountCircle as AccountCircleIcon } from "@mui/icons-material";

declare const window: Window & { config: { API_URL: string; PROFILE_URL?: string } };

const OnlineBadge = styled(Badge)(({ theme }) => ({
  "& .MuiBadge-badge": {
    backgroundColor: "#44b700",
    color: "#44b700",
    boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    borderRadius: "50%",
    height: "12px",
    minWidth: "12px",
  },
}));

export default function UserAvatar() {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleOpen = (event: React.MouseEvent<HTMLElement>) =>
    setAnchorEl(event.currentTarget);

  const handleClose = () => setAnchorEl(null);

  const handleProfile = () => {
    const url = window.config?.PROFILE_URL;
    if (url) window.open(url, "_blank", "noopener,noreferrer");
    handleClose();
  };

  return (
    <>
      <Tooltip title="Потребителско меню">
        <IconButton sx={{ p: 0, ml: 3 }} onClick={handleOpen}>
          <OnlineBadge
            overlap="circular"
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            variant="dot"
          >
            <Avatar />
          </OnlineBadge>
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        sx={{ mt: "8px" }}
        PaperProps={{ sx: { borderRadius: 0, minWidth: 160 } }}
        MenuListProps={{ sx: { padding: 0 } }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <MenuItem
          onClick={handleProfile}
          sx={{
            py: 0.9,
            px: 2,
            gap: 1,
            "&:hover": { color: "#015B94" },
          }}
        >
          <AccountCircleIcon fontSize="small" />
          Профил
        </MenuItem>
      </Menu>
    </>
  );
}

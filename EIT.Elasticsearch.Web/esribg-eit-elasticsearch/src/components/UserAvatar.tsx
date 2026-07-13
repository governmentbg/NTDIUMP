import { Avatar, Badge, IconButton, Tooltip } from "@mui/material";
import { styled } from "@mui/material/styles";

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
  return (
    <Tooltip title="Потребител">
      <IconButton sx={{ p: 0, ml: 3 }}>
        <OnlineBadge
          overlap="circular"
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          variant="dot"
        >
          <Avatar />
        </OnlineBadge>
      </IconButton>
    </Tooltip>
  );
}
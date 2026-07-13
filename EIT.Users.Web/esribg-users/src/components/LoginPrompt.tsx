import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  useTheme,
} from "@mui/material";
import LoginIcon from "@mui/icons-material/Login";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";

const LoginPrompt = () => {
  const { isAuthenticated, login } = useAuth();
  const [visible, setVisible] = useState(false);
  const theme = useTheme();

  useEffect(() => {
    setVisible(false);
    setTimeout(() => {
      if (!isAuthenticated) {
        setVisible(true);
      }
    }, 1000);
  }, [isAuthenticated]);

  return (
    <Box
      sx={{
        position: "absolute",
        top: "45%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: "100%",
        display: visible ? "flex" : "none",
        justifyContent: "center",
      }}
    >
      <Card
        sx={{
          maxWidth: 500,
          padding: 3,
          borderRadius: 1,
          boxShadow: 3,
          textAlign: "center",
          color: theme.palette.primary.main,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <CardContent>
          <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ mb: 5 }}>
            Добре дошли!
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9, mb: 5, color: "#000000DE" }}>
            Влезте, за да получите достъп до съдържанието.
          </Typography>
          <Button
            variant="contained"
            size="large"
            startIcon={<LoginIcon />}
            sx={{
              backgroundColor: theme.palette.primary.main,
              color: theme.palette.primary.contrastText,
              fontWeight: "bold",
              borderRadius: 2,
              paddingX: 3,
              transition: "0.3s ease-in-out",
              "&:hover": {
                backgroundColor: theme.palette.primary.dark,
                transform: "scale(1.05)",
              },
            }}
            onClick={login}
          >
            Вход
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LoginPrompt;

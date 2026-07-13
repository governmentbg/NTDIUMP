import React from "react";
import { Box, Paper, Typography, Button, Stack } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { useNavigate } from "react-router-dom";

const UnauthorizedPage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <Box
            sx={{
                minHeight: "70vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                p: 2,
            }}
        >
            <Paper
                elevation={6}
                sx={{
                    maxWidth: 780,
                    width: "100%",
                    borderRadius: 2,
                    p: { xs: 3, sm: 5 },
                    textAlign: "center",
                }}
            >
                <Box
                    sx={{
                        mb: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <ErrorOutlineIcon color="error" sx={{ fontSize: 56, mr: 1 }} />
                    <Typography variant="h4" component="h1">
                        Нямате достъп
                    </Typography>
                </Box>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                    Нямате необходимите права за достъп до тази страница.
                </Typography>
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    justifyContent="center"
                    sx={{ mt: 3 }}
                >
                    <Button variant="outlined" onClick={() => navigate("/")}>
                        Към начална страница
                    </Button>
                </Stack>
            </Paper>
        </Box>
    );
};

export default UnauthorizedPage;
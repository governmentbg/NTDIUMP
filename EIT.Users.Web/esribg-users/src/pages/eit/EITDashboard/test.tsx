import { Box, Card, CardActionArea, Typography, Grid, useTheme } from "@mui/material";
import {
    Business,
    Search,
    AddCircle,
    PendingActions,
    Map,
    Layers,
    AdminPanelSettings,
    Sync,
    LocationCity,
} from "@mui/icons-material";
import { JSX } from "react";

type HubItem = {
    label: string;
    icon: JSX.Element;
    color: string;
    onClick: () => void;
};

type Props = {
    onCreateOrg: () => void;
    onSearchOrg: () => void;
    onPending: () => void;
    onMunicipalities: () => void;
    onClasses: () => void;
    onSync: () => void;
    onUsers: () => void;
};

export default function NavigationHub({
    onCreateOrg,
    onSearchOrg,
    onPending,
    onMunicipalities,
    onClasses,
    onSync,
    onUsers
}: Props) {

    const theme = useTheme();

    const items: HubItem[] = [
        { label: "Нова организация", icon: <AddCircle fontSize="large" />, color: "#4caf50", onClick: onCreateOrg },
        { label: "Търсене на организации", icon: <Search fontSize="large" />, color: "#2196f3", onClick: onSearchOrg },
        { label: "Чакащи одобрение", icon: <PendingActions fontSize="large" />, color: "#ff9800", onClick: onPending },
        { label: "Общини", icon: <LocationCity fontSize="large" />, color: "#9c27b0", onClick: onMunicipalities },
        { label: "Класове данни", icon: <Layers fontSize="large" />, color: "#3f51b5", onClick: onClasses },
        { label: "ArcGIS синхронизация", icon: <Sync fontSize="large" />, color: "#009688", onClick: onSync },
        { label: "Потребители и роли", icon: <AdminPanelSettings fontSize="large" />, color: "#795548", onClick: onUsers },
    ];

    return (
        <Box sx={{ p: 4 }}>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 600 }}>
                Navigation Hub
            </Typography>

            <Grid container spacing={3}>
                {items.map((item, idx) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={idx}>
                        <Card
                            elevation={4}
                            sx={{
                                borderRadius: 3,
                                transition: "0.2s",
                                "&:hover": {
                                    transform: "translateY(-4px)",
                                    boxShadow: 8,
                                },
                            }}
                        >
                            <CardActionArea onClick={item.onClick}>
                                <Box
                                    sx={{
                                        p: 3,
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        textAlign: "center",
                                        color: theme.palette.getContrastText(item.color),
                                        backgroundColor: item.color,
                                        borderTopLeftRadius: 12,
                                        borderTopRightRadius: 12,
                                    }}
                                >
                                    {item.icon}
                                </Box>

                                <Box sx={{ p: 2 }}>
                                    <Typography variant="h6" align="center">
                                        {item.label}
                                    </Typography>
                                </Box>
                            </CardActionArea>
                        </Card>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
}

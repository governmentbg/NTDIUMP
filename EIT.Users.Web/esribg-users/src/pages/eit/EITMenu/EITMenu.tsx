
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  useTheme,
} from "@mui/material";

import { useNavigate } from "react-router-dom";

import PeopleIcon from "@mui/icons-material/People";
import HistoryIcon from "@mui/icons-material/History";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import MailIcon from "@mui/icons-material/Mail";
import SecurityIcon from "@mui/icons-material/Security";
import BusinessIcon from "@mui/icons-material/Business";
import EmailIcon from "@mui/icons-material/Email";
import GroupsIcon from "@mui/icons-material/Groups";

import ChevronRightIcon from "@mui/icons-material/ChevronRight";

import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import ApartmentIcon from "@mui/icons-material/Apartment";
import AlternateEmailIcon from "@mui/icons-material/AlternateEmail";

import { motion } from "framer-motion";

const sectionColors = {
  requests: "#2563EB",
  history: "#EA580C",
  users: "#0F766E",
  roles: "#7C3AED",
  permissions: "#475569",
  organizations: "#9333EA",
  emailTemplates: "#15803D",
  sentEmails: "#0891B2",
};

const sectionGroups = [
  {
    title: "Управление на достъп",
    icon: <AdminPanelSettingsIcon />,
    sections: [
      {
        title: "Заявки за регистрация",
        subtitle: "Нови заявки за достъп",
        path: "/pages/eituserrequests",
        icon: <PersonAddIcon />,
        color: sectionColors.requests,
      },
      {
        title: "История на заявките",
        subtitle: "Архив на обработените заявки",
        path: "/pages/eituserrequestshistory",
        icon: <HistoryIcon />,
        color: sectionColors.history,
      },
      {
        title: "Потребители",
        subtitle: "Управление на акаунти",
        path: "/pages/eitusers",
        icon: <PeopleIcon />,
        color: sectionColors.users,
      },
      {
        title: "Роли",
        subtitle: "Потребителски роли",
        path: "/pages/eitroles",
        icon: <GroupsIcon />,
        color: sectionColors.roles,
      },
      {
        title: "Привилегии",
        subtitle: "Контрол на достъпа",
        path: "/pages/eitpermissions",
        icon: <SecurityIcon />,
        color: sectionColors.permissions,
      },
    ],
  },

  {
    title: "Организации",
    icon: <ApartmentIcon />,
    sections: [
      {
        title: "Типове организации",
        subtitle: "Конфигурация на типовете",
        path: "/pages/eitorgtypes",
        icon: <BusinessIcon />,
        color: sectionColors.organizations,
      },
    ],
  },

  {
    title: "Имейли и комуникация",
    icon: <AlternateEmailIcon />,
    sections: [
      {
        title: "Имейл шаблони",
        subtitle: "Управление на шаблони",
        path: "/pages/eitemailtemplates",
        icon: <EmailIcon />,
        color: sectionColors.emailTemplates,
      },
      {
        title: "Изпратени имейли",
        subtitle: "История на кореспонденцията",
        path: "/pages/eitsentemailshistory",
        icon: <MailIcon />,
        color: sectionColors.sentEmails,
      },
    ],
  },
];

export default function EITMenuPage() {
  const navigate = useNavigate();
  const theme = useTheme();

  const isDark = theme.palette.mode === "dark";

  return (
    <Box sx={{ p: 4 }}>
      <Typography
        variant="h4"
        sx={{
          mb: 5,
          fontWeight: 800,
          letterSpacing: "-0.04em",
          color: isDark ? "#F1F5F9" : "#0F172A",
        }}
      >
        ЕИТ Модул
      </Typography>

      {sectionGroups.map((group) => (
        <Box key={group.title} sx={{ mb: 5 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.2,
              mb: 2.5,
            }}
          >
            <Box
              sx={{
                color: isDark
                  ? "rgba(255,255,255,0.7)"
                  : "#475569",
              }}
            >
              {group.icon}
            </Box>

            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                fontSize: "1rem",
                letterSpacing: "-0.02em",

                color: isDark ? "#E2E8F0" : "#334155",
              }}
            >
              {group.title}
            </Typography>

            <Box
              sx={{
                flex: 1,
                height: "1px",
                background: isDark
                  ? "rgba(255,255,255,0.08)"
                  : "rgba(15,23,42,0.08)",
                ml: 1,
              }}
            />
          </Box>

          <Grid container spacing={2.2}>
            {group.sections.map((section) => (
              <Grid item xs={12} md={6} key={section.title}>
                <motion.div whileHover={{ y: -2 }}>
                  <Card
                    onClick={() => navigate(section.path)}
                    sx={{
                      cursor: "pointer",

                      borderRadius: "4px",

                      border: "1px solid",
                      borderColor: isDark
                        ? "rgba(255,255,255,0.08)"
                        : "rgba(15,23,42,0.08)",

                      background: isDark
                        ? "#111827"
                        : "#FFFFFF",

                      boxShadow: isDark
                        ? "0 1px 3px rgba(0,0,0,0.35)"
                        : "0 1px 3px rgba(15,23,42,0.06)",

                      transition: "all 0.18s ease",

                      "&:hover": {
                        borderColor: `${section.color}55`,

                        background: isDark
                          ? `${section.color}08`
                          : `${section.color}05`,

                        boxShadow: isDark
                          ? `0 8px 24px rgba(0,0,0,0.45),
                             inset 3px 0 0 ${section.color}`
                          : `0 8px 24px rgba(15,23,42,0.08),
                             inset 3px 0 0 ${section.color}`,
                      },
                    }}
                  >
                    <CardContent
                      sx={{
                        px: 2.5,
                        py: 2.3,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                          }}
                        >
                          <Box
                            sx={{
                              width: 42,
                              height: 42,

                              borderRadius: "4px",

                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",

                              backgroundColor: isDark
                                ? `${section.color}18`
                                : `${section.color}10`,

                              color: section.color,
                            }}
                          >
                            {section.icon}
                          </Box>

                          <Box>
                            <Typography
                              sx={{
                                fontWeight: 700,
                                fontSize: "0.96rem",
                                letterSpacing: "-0.02em",

                                color: isDark
                                  ? "#F8FAFC"
                                  : "#0F172A",
                              }}
                            >
                              {section.title}
                            </Typography>

                            <Typography
                              sx={{
                                mt: 0.3,
                                fontSize: "0.78rem",

                                color: isDark
                                  ? "rgba(255,255,255,0.45)"
                                  : "#64748B",
                              }}
                            >
                              {section.subtitle}
                            </Typography>
                          </Box>
                        </Box>

                        <ChevronRightIcon
                          sx={{
                            color: isDark
                              ? "rgba(255,255,255,0.22)"
                              : "rgba(15,23,42,0.20)",
                          }}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Box>
      ))}
    </Box>
  );
}
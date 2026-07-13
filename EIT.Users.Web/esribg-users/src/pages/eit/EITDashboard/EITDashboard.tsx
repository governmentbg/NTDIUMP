import React from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
  Avatar,
  LinearProgress,
  Chip,
} from "@mui/material";
import {
  People,
  PersonAdd,
  PersonOff,
  CheckCircle,
  Block,
  Password,
  Schedule,
  Security,
  TrendingUp,
  TrendingDown,
  AccessTime,
  AdminPanelSettings,
  Login,
} from "@mui/icons-material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import NavigationHub from "./test";

interface KPIProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  subtext?: string;
}

const KPI: React.FC<KPIProps> = ({ title, value, icon, color, subtext }) => (
  <Paper
    elevation={3}
    sx={{
      p: 2,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      borderLeft: `5px solid ${color}`,
      minWidth: 220,
      flex: 1,
    }}
  >
    <Box>
      <Typography variant="body2" color="text.secondary">
        {title}
      </Typography>
      <Typography variant="h5" fontWeight="bold">
        {value}
      </Typography>
      {subtext && (
        <Typography variant="caption" color="text.secondary">
          {subtext}
        </Typography>
      )}
    </Box>
    <Box sx={{ color }}>{icon}</Box>
  </Paper>
);

const EITDashboardPage: React.FC = () => {
  // KPI статистики
  const stats = {
    activeUsers: 842,
    newUsers: 52,
    inactive: 134,
    blocked: 9,
    passwordChanges: 58,
    avgSessionDuration: "42 мин.",
    failedLogins: 14,
    roleChanges: 23,
    approvalsThisWeek: 49,
    pendingRequests: 7,
  };

  // Данни за период (LineChart)
  const weeklyData = [
    { day: "Пн", newUsers: 5, logins: 210, passwordChanges: 8 },
    { day: "Вт", newUsers: 9, logins: 250, passwordChanges: 12 },
    { day: "Ср", newUsers: 6, logins: 265, passwordChanges: 9 },
    { day: "Чт", newUsers: 10, logins: 280, passwordChanges: 11 },
    { day: "Пт", newUsers: 14, logins: 295, passwordChanges: 10 },
    { day: "Сб", newUsers: 5, logins: 220, passwordChanges: 4 },
    { day: "Нд", newUsers: 3, logins: 180, passwordChanges: 4 },
  ];

  // Данни за роли
  const roleData = [
    { name: "Admin", value: 12 },
    { name: "Editor", value: 47 },
    { name: "Reviewer", value: 35 },
    { name: "Viewer", value: 90 },
  ];
  const ROLE_COLORS = ["#4caf50", "#2196f3", "#ff9800", "#9c27b0"];

  // Сигурност и инциденти
  const securityData = [
    { metric: "Успешни логвания", value: 95 },
    { metric: "Неуспешни логвания", value: 5 },
    { metric: "Смени на пароли", value: 58 },
    { metric: "Блокирани акаунти", value: 9 },
  ];

  // Активност по тип (RadarChart)
  const activityRadar = [
    { category: "Одобрения", value: 45 },
    { category: "Промени по роли", value: 23 },
    { category: "Създадени сесии", value: 160 },
    { category: "Заявки", value: 18 },
    { category: "Пароли", value: 58 },
  ];

  const activityFeed = [
    " Иван Иванов одобри заявка на Мария Петрова",
    " Петър Георгиев промени паролата си",
    " Добавена нова роля: DataManager",
    " Блокиран потребител: demo@demo.bg",
    " Сигурност: 3 неуспешни логина от 1 IP",
  ];
  const ipActivityData = [
    {
      ip: "83.12.77.43",
      country: "Bulgaria",
      city: "Sofia",
      coordinates: [23.3219, 42.6977],
      logins: 45,
      failedLogins: 2,
    },
    {
      ip: "91.210.45.122",
      country: "Germany",
      city: "Berlin",
      coordinates: [13.405, 52.52],
      logins: 15,
      failedLogins: 6,
    },
    {
      ip: "176.23.120.89",
      country: "United States",
      city: "New York",
      coordinates: [-74.006, 40.7128],
      logins: 22,
      failedLogins: 0,
    },
    {
      ip: "178.201.23.11",
      country: "France",
      city: "Paris",
      coordinates: [2.3522, 48.8566],
      logins: 10,
      failedLogins: 1,
    },
  ];
  const megaKPIData = [
    {
      category: "Потребители",
      items: [
        { title: "Активни", value: 842, color: "#4caf50" },
        { title: "Нови тази седмица", value: 52, color: "#2196f3" },
        { title: "Неактивни", value: 134, color: "#ff9800" },
        { title: "Блокирани", value: 9, color: "#f44336" },
        { title: "Промени на роли", value: 12, color: "#3f51b5" },
        { title: "Премахнати акаунти", value: 3, color: "#9c27b0" },
        { title: "Нова регистрация мобилно", value: 21, color: "#00bcd4" },
        { title: "Нови от партньори", value: 8, color: "#ff9800" },
        { title: "Възстановени акаунти", value: 6, color: "#4caf50" },
      ],
    },
    {
      category: "Логини / Сигурност",
      items: [
        { title: "Неуспешни логини", value: 14, color: "#e91e63" },
        { title: "Активни сесии", value: 218, color: "#00bcd4" },
        { title: "2FA активирани", value: 67, color: "#3f51b5" },
        { title: "Suspicious IPs", value: 3, color: "#ff5722" },
        { title: "Забранени устройства", value: 5, color: "#f44336" },
        { title: "Време за последен вход", value: "12h", color: "#9c27b0" },
        { title: "Много неуспешни опити", value: 2, color: "#e91e63" },
        { title: "Сесии през мобилно", value: 45, color: "#2196f3" },
        { title: "Логини през VPN", value: 8, color: "#00bcd4" },
      ],
    },
    {
      category: "Пароли",
      items: [
        { title: "Смени на пароли", value: 58, color: "#9c27b0" },
        { title: "Просрочени пароли", value: 12, color: "#ff9800" },
        { title: "Потребители без 2FA", value: 34, color: "#f44336" },
        { title: "Изискани reset-и", value: 7, color: "#2196f3" },
        { title: "Пароли със слаб рейтинг", value: 11, color: "#e91e63" },
      ],
    },
    {
      category: "Сесии / Система",
      items: [
        { title: "Средна сесия", value: "25m", color: "#00bcd4" },
        { title: "Максимална сесия", value: "2h", color: "#3f51b5" },
        { title: "Сесии днес", value: 240, color: "#4caf50" },
        { title: "Jobs в queue", value: 5, color: "#ff9800" },
        { title: "CPU usage", value: "62%", color: "#f44336" },
        { title: "Memory usage", value: "78%", color: "#9c27b0" },
        { title: "DB latency", value: "132ms", color: "#2196f3" },
        { title: "API latency", value: "120ms", color: "#00bcd4" },
        { title: "API uptime", value: "99.8%", color: "#4caf50" },
        { title: "Cache hits", value: "87%", color: "#3f51b5" },
      ],
    },
    {
      category: "Заявки / Одобрения",
      items: [
        { title: "Нови заявки", value: 14, color: "#2196f3" },
        { title: "Одобрени", value: 49, color: "#4caf50" },
        { title: "Отхвърлени", value: 6, color: "#f44336" },
        { title: "Средно време", value: "3.2h", color: "#ff9800" },
        { title: "Отложени", value: 2, color: "#9c27b0" },
        { title: "Cancelled", value: 1, color: "#e91e63" },
        { title: "Pending review", value: 5, color: "#00bcd4" },
        { title: "Overdue", value: 3, color: "#ff5722" },
      ],
    },
  ];
  const megaKPIDataWithTrend = megaKPIData.map((group) => ({
    ...group,
    items: group.items.map((item) => ({
      ...item,
      trend: Math.floor(Math.random() * 21 - 10),
      trendData: Array.from({ length: 7 }, () => Math.floor(Math.random() * 100)),
    })),
  }));

  return (
    <Box sx={{ p: 2 }}>
      <NavigationHub
        onCreateOrg={() => console.log("Create org")}
        onSearchOrg={() => console.log("Search org")}
        onPending={() => console.log("Pending")}
        onMunicipalities={() => console.log("Municipalities")}
        onClasses={() => console.log("Data classes")}
        onSync={() => console.log("Sync")}
        onUsers={() => console.log("Users")}
      />
      <Grid container spacing={2} mb={2}>
        {[
          {
            title: "Активни потребители",
            value: stats.activeUsers,
            icon: <People fontSize="large" />,
            color: "#4caf50",
          },
          {
            title: "Нови тази седмица",
            value: stats.newUsers,
            icon: <PersonAdd fontSize="large" />,
            color: "#2196f3",
            subtext: "+12% спрямо миналата",
          },
          {
            title: "Неактивни потребители",
            value: stats.inactive,
            icon: <PersonOff fontSize="large" />,
            color: "#ff9800",
          },
          {
            title: "Блокирани акаунти",
            value: stats.blocked,
            icon: <Block fontSize="large" />,
            color: "#f44336",
          },
          {
            title: "Смени на пароли",
            value: stats.passwordChanges,
            icon: <Password fontSize="large" />,
            color: "#9c27b0",
          },
          {
            title: "Средна сесия",
            value: stats.avgSessionDuration,
            icon: <AccessTime fontSize="large" />,
            color: "#00bcd4",
          },
          {
            title: "Неуспешни логини",
            value: stats.failedLogins,
            icon: <Security fontSize="large" />,
            color: "#e91e63",
          },
          {
            title: "Промени на роли",
            value: stats.roleChanges,
            icon: <AdminPanelSettings fontSize="large" />,
            color: "#3f51b5",
          },
        ].map((item, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <KPI {...item} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 2, height: 320 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={1}>
              Нови потребители, логвания и смени на пароли (седмично)
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line dataKey="newUsers" stroke="#2196f3" name="Нови" />
                <Line dataKey="logins" stroke="#4caf50" name="Логвания" />
                <Line dataKey="passwordChanges" stroke="#9c27b0" name="Пароли" />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3}>
          <Paper elevation={3} sx={{ p: 2, height: 320 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={1}>
              Разпределение по роли
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie
                  data={roleData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={80}
                  label
                >
                  {roleData.map((r, i) => (
                    <Cell key={i} fill={ROLE_COLORS[i % ROLE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3}>
          <Paper elevation={3} sx={{ p: 2, height: 320 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={1}>
              Метрики за сигурност
            </Typography>
            {securityData.map((s, i) => (
              <Box key={i} mb={1}>
                <Typography variant="body2">{s.metric}</Typography>
                <LinearProgress
                  variant="determinate"
                  value={s.value}
                  sx={{ height: 8, borderRadius: 5 }}
                />
              </Box>
            ))}
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 2, height: 340 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={1}>
              Активност по тип действия
            </Typography>
            <ResponsiveContainer width="100%" height="90%">
              <RadarChart data={activityRadar}>
                <PolarGrid />
                <PolarAngleAxis dataKey="category" />
                <PolarRadiusAxis />
                <Radar
                  name="Активност"
                  dataKey="value"
                  stroke="#2196f3"
                  fill="#2196f3"
                  fillOpacity={0.6}
                />
              </RadarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 2, height: 340, overflowY: "auto" }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={1}>
              Последни действия
            </Typography>
            <List>
              {activityFeed.map((act, index) => (
                <React.Fragment key={index}>
                  <ListItem>
                    <Avatar sx={{ mr: 2, bgcolor: "#e0e0e0" }}>
                      {act.charAt(0)}
                    </Avatar>
                    <ListItemText primary={act} />
                  </ListItem>
                  <Divider />
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EITDashboardPage;
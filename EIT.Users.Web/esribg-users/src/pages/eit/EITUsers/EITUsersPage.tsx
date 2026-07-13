import React, { useEffect, useMemo, useState } from "react";
import {
  MaterialReactTable,
  MRT_Row,
  useMaterialReactTable,
  type MRT_ColumnDef,
} from "material-react-table";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { MRT_Localization_BG } from "material-react-table/locales/bg";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import PeopleIcon from '@mui/icons-material/People';
import BlockIcon from '@mui/icons-material/Block';
import DoneIcon from '@mui/icons-material/Done';
import SecurityIcon from '@mui/icons-material/Security';
import AppsIcon from '@mui/icons-material/Apps';
import ModeEditIcon from '@mui/icons-material/Mode';
import SaveIcon from '@mui/icons-material/Save';
import { Alert, CircularProgress, Snackbar } from "@mui/material";
import CheckIcon from '@mui/icons-material/Check';
import LockClockIcon from '@mui/icons-material/LockClock';
import {
  Typography,
  Divider,
  Box,
  Button,
  Avatar,
  MenuItem,
  Card,
  CardContent,
  TableBody,
  TableRow,
  TableCell,
  TableHead,
  Table,
  DialogContent,
  DialogActions,
  Dialog,
  TextField,
  DialogTitle,
  IconButton,
  Chip,
  Tooltip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { Permission, Role, User, UsersApiResponse } from "../../../types/users";
import { RolesApiResponse } from "../../../types/roles";
import Menu from "@mui/material/Menu";
import dayjs from "dayjs";
import "dayjs/locale/bg";
import {
  getFormattedDateNow,
  IMG_MTC_LOGO_BASE64,
} from "../../../utils/common";
import UserRolesDialog from "../../../components/UserRolesDialog";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import BreadcrumbsWithIcons from "../../../components/BreadcrumbsWithIcons";
import UserPermissionsDialog from "../../../components/UserPermissionsDialog";
import { fetchAuth } from "../../../utils/fetchAuthGlobal";
import ReactQuill from "react-quill-new";
import { useTheme } from "@mui/material/styles";

dayjs.locale("bg");

const EITUsers = () => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [allRoleList, setAllRoleList] = useState<Role[]>([]);
  const [openRolesDialog, setOpenRolesDialog] = useState(false);

  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'block' | 'unblock' | null>(null);

  const [openPermissionsDialog, setOpenPermissionsDialog] = useState(false);
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);

  const [openEditModal, setOpenEditModal] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const handleEditOpen = (user: User) => {
    setEditUser(user);
    setOpenEditModal(true);
  };

  const handleEditClose = () => {
    setOpenEditModal(false);
    setEditUser(null);
  };

  const [openModal, setOpenModal] = useState(false);
  const [changeStatusModalMode, setChangeStatusModalMode] = useState(false);
  const [userRequest, setUserStatus] = useState<User | null>(null);

  const [openActivateTempBlockedModal, setOpenActivateTempBlockedModal] = useState(false);
  const [activateTempBlockedUser, setActivateTempBlockedUser] = useState<User | null>(null);

  const handleActivateOpen = (row: any) => {
    setChangeStatusModalMode(false);
    setUserStatus(row.original);
    setOpenModal(true);
  };

  const handleBlockOpen = (row: any) => {
    setChangeStatusModalMode(true);
    setUserStatus(row.original);
    setOpenModal(true);
  };

  const handleChangeStatusClose = () => {
    setOpenModal(false);
    setUserStatus(null);
  };

  const handleActivateTempBlockedOpen = (row: any) => {
    setActivateTempBlockedUser(row.original);
    setOpenActivateTempBlockedModal(true);
  };

  const handleActivateTempBlockedClose = () => {
    setOpenActivateTempBlockedModal(false);
    setActivateTempBlockedUser(null);
  };

  const handleSubmitActivateTempBlocked = async () => {
    if (!activateTempBlockedUser) return;

    setIsSaving(true);
    try {
      const fetchURL = new URL(
        window.config?.API_URL + '/bff/EITUsers/ActivateTempBlockedUser',
        window.location.origin
      );

      const res = await fetchAuth(fetchURL.href, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: activateTempBlockedUser.id }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Грешка при обработката");
      }

      setSnackbarSeverity("success");
      setSnackbarMessage(result.message || "Потребителят е активиран успешно.");
      setSnackbarOpen(true);

      await refetch();
      setOpenActivateTempBlockedModal(false);
      setActivateTempBlockedUser(null);
    } catch (error) {
      setSnackbarSeverity("error");
      setSnackbarMessage((error as Error).message || "Възникна грешка.");
      setSnackbarOpen(true);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    const fetchRoles = async () => {

      try {
        const fetchURL = new URL(
          window.config?.API_URL + "/bff/Roles/GetAllEITRolesOptions",
          window.location.origin
        );
        const res = await fetchAuth(fetchURL.href);
        const json = await res.json();
        setAllRoleList(json);
      } catch (err) {

      } finally {

      }
    };
    const fetchPermissions = async () => {

      try {
        const fetchURL = new URL(
          window.config?.API_URL + "/bff/Permissions/GetAllEITPermissionOptions",
          window.location.origin
        );
        const res = await fetchAuth(fetchURL.href);
        const json = await res.json();
        setAllPermissions(json);
      } catch (err) {

      } finally {

      }
    };

    fetchRoles();
    fetchPermissions();
  }, []);

  const handleExportPdf = (rows: MRT_Row<User>[]) => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const euBlue: [number, number, number] = [1, 91, 148]; // #015B94
    const euAccent: [number, number, number] = [200, 220, 235];
    const lightGray: [number, number, number] = [245, 247, 250];

    doc.setFont("Roboto_Condensed-Regular");

    const logoBarHeight = 20;
    doc.setFillColor("#fff");
    doc.rect(0, 0, pageWidth, logoBarHeight, "F");

    doc.addImage(
      IMG_MTC_LOGO_BASE64,
      "PNG",
      6,
      2,
      74,
      17
    );
    const blueBarY = logoBarHeight;
    const blueBarHeight = 18;
    doc.setFillColor(...euBlue);
    doc.rect(0, blueBarY, pageWidth, blueBarHeight, "F");

    doc.setFillColor(...euAccent);
    doc.rect(0, blueBarY + blueBarHeight, pageWidth, 2, "F");

    doc.setTextColor(255);
    doc.setFontSize(14);
    doc.text("Потребители", pageWidth / 2, blueBarY + 9, { align: "center" });

    doc.setFontSize(9);
    doc.setTextColor(230);
    doc.text("Административна справка", pageWidth / 2, blueBarY + 15, { align: "center" });

    doc.setFontSize(9);
    doc.setTextColor(255);
    doc.text(
      `Генериран на: ${dayjs().format("DD.MM.YYYY HH:mm")}`,
      pageWidth - 10,
      blueBarY + 9,
      { align: "right" }
    );

    doc.setFontSize(60);
    doc.setTextColor(248);

    const tableHeaders = [
      "Име на потребител",
      "Име на лице",
      "Електронна поща",
      "Организация",
      "Позиция",
      "Статус",
    ];

    const tableData = rows.map((row) => [
      row.original.username,
      row.original.personname,
      row.original.email,
      row.original.organizationName,
      row.original.jobtitle,
      row.original.status == 1 ? "Активен" : "Блокиран"
    ]);

    autoTable(doc, {
      startY: blueBarY + blueBarHeight + 5,
      head: [tableHeaders],
      body: tableData,

      theme: "grid",
      tableWidth: "auto",

      styles: {
        font: "Roboto_Condensed-Regular",
        fontSize: 8,
        cellPadding: 2,
        textColor: 50,
        lineColor: [220, 220, 220],
        lineWidth: 0.05,
        halign: "left",
        valign: "bottom"
      },

      headStyles: {
        fillColor: euBlue,
        textColor: 255,
        fontSize: 9,
        fontStyle: "normal",
        halign: "left",
        valign: "bottom",
      },

      alternateRowStyles: {
        fillColor: lightGray,
      },
      didDrawPage: (data) => {
        doc.setDrawColor(220);
        doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);

        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(
          "Министерство на транспорта и съобщенията",
          14,
          pageHeight - 8
        );

        doc.text(
          `Страница ${doc.getCurrentPageInfo().pageNumber}`,
          pageWidth / 2,
          pageHeight - 8,
          { align: "center" }
        );
      },
    });


    doc.save(`Потребители_${getFormattedDateNow()}.pdf`);
  };


  const handleExportExcel = async (rows: MRT_Row<User>[]) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Потребителски заявки");

    let tableRows = new Array();
    rows.forEach((row) => {
      tableRows.push([
        row.original.username,
        row.original.personname,
        row.original.email,
        row.original.organizationName,
        row.original.jobtitle,
        row.original.status == 1 ? "Активен" : "Блокиран"
      ]);
    });

    worksheet.addTable({
      name: "UserRequestsTable",
      ref: "A1",
      headerRow: true,
      style: {
        theme: "TableStyleMedium2",
        showRowStripes: true,
      },
      columns: [
        { name: "Име на потребител", filterButton: true },
        { name: "Име на лице", filterButton: true },
        { name: "Електронна поща", filterButton: true },
        { name: "Организация", filterButton: true },
        { name: "Позиция", filterButton: true },
        { name: "Статус", filterButton: true }
      ],
      rows: tableRows,
    });
    worksheet.addConditionalFormatting({
      ref: "G2:G" + tableRows.length + 1,
      rules: [
        {
          priority: 1,
          type: "containsText",
          operator: "containsText",
          text: "Error",
          style: {
            fill: {
              type: "pattern",
              pattern: "solid",
              bgColor: { argb: "FFff0066" },
              fgColor: { argb: "FFffffff" },
            },
          },
        },
        {
          priority: 1,
          type: "containsText",
          operator: "containsText",
          text: "Information",
          style: {
            fill: {
              type: "pattern",
              pattern: "solid",
              bgColor: { argb: "FF33ccff" },
            },
          },
        },
        {
          priority: 1,
          type: "containsText",
          operator: "containsText",
          text: "Warning",
          style: {
            font: { color: { argb: "FFff7733" }, bold: true },
          },
        },
        {
          priority: 1,
          type: "containsText",
          operator: "containsText",
          text: "Debug",
          style: {
            fill: {
              type: "pattern",
              pattern: "solid",
              bgColor: { argb: "FFd0d0e1" },
            },
          },
        },
      ],
    });
    worksheet.columns.forEach((column) => {
      column.width = 20;
    });
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, `Потребители_${getFormattedDateNow()}.xlsx`);
  };
  const ExportDropdown = ({
    label,
    rows,
    disabled,
  }: {
    label: string;
    rows: any[];
    disabled: boolean;
  }) => {
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
      setAnchorEl(event.currentTarget);
    };
    const handleClose = () => setAnchorEl(null);

    const handleExport = (format: "excel" | "pdf") => {
      if (format === "excel") handleExportExcel(rows);
      else handleExportPdf(rows);
      handleClose();
    };

    return (
      <>
        <Button
          variant="outlined"
          sx={{ textTransform: "none", minWidth: 220 }}
          onClick={handleOpen}
          disabled={disabled}
          startIcon={<FileDownloadIcon />}
          endIcon={<ArrowDropDownIcon />}
        >
          {label}
        </Button>
        <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
          <MenuItem onClick={() => handleExport("pdf")}>Експорт в PDF</MenuItem>
          <MenuItem onClick={() => handleExport("excel")}>Експорт в Excel</MenuItem>
        </Menu>
      </>
    );
  };

  const colorsArray = [
    "rgb(246, 133, 17)",
    "rgb(232, 198, 0)",
    "rgb(152, 197, 10)",
    "rgb(39, 187, 54)",
    "rgb(0, 122, 77)",
    "rgb(0, 119, 114)",
    "rgb(0, 113, 159)",
    "rgb(2, 101, 220)",
    "rgb(82, 88, 228)",
    "rgb(137, 61, 231)",
    "rgb(182, 34, 183)",
    "rgb(200, 34, 105)",
  ];

  const getColorForUser = (colors: string[], seed: string): string => {
    if (colors.length === 0) {
      throw new Error("Color array cannot be empty");
    }
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const { data: rolesData } = useQuery<RolesApiResponse>({
    queryKey: ["eit-roles-all"],
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    queryFn: async () => {
      const fetchURL = new URL(
        window.config?.API_URL + "/bff/Roles/GetAllEIT",
        window.location.origin
      );
      const response = await fetchAuth(fetchURL.href);
      return response.json();
    },
  });

  const {
    data: { data = [], meta } = {},
    isError,
    isRefetching,
    isLoading,
    refetch,
  } = useQuery<UsersApiResponse>({
    queryKey: ["users-list"],
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    queryFn: async () => {
      const fetchURL = new URL(
        window.config?.API_URL + "/bff/EITUsers/Get",
        window.location.origin
      );
      const response = await fetchAuth(fetchURL.href);
      const json = await response.json() as UsersApiResponse;
      let allUsers: User[] = [...json.data];
      if (allUsers && allUsers?.length > 0) {
        for (var i = 0; i < allUsers.length; i++) {
          allUsers[i].color = getColorForUser(colorsArray, allUsers[i].username ?? allUsers[i].id?.toString() ?? String(i));
        }
        json.data = allUsers;
      }
      return json;
    },
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<MRT_ColumnDef<User>[]>(
    () => [
      {
        accessorKey: "username",
        header: "Име на потребителя",
        size: 225
      },
      {
        accessorKey: "personname",
        header: "Име на лице",
        size: 230,
        Cell: ({ row, cell }) =>
        (<><Avatar
          sx={{
            width: 28,
            height: 28,
            backgroundColor: row.original.color,
          }}
        >
          <Typography
            sx={{
              fontSize: 12,
              color: "#ffffff",
            }}
          >
            {row.original.personname?.split(' ').length == 2
              ? (row.original.personname?.split(' ')[0]?.substring(0, 1) + " " + row.original.personname?.split(' ')[1]?.substring(0, 1))
              : row.original.personname?.split(' ').length == 1
                ? row.original.personname?.split(' ')[0]?.substring(0, 1) :
                row.original.personname?.split(' ').length == 3
                  ?
                  (row.original.personname?.split(' ')[0]?.substring(0, 1) + " " + row.original.personname?.split(' ')[2]?.substring(0, 1))
                  : ''}
          </Typography>
        </Avatar>
          &nbsp;&nbsp;&nbsp;{row.original.personname}
        </>)
      },
      {
        accessorKey: "email", header: "Електронна поща", size: 230,
        Cell: ({ cell }) => (
          <a href={`mailto:${cell.getValue<string>()}`} style={{ color: "inherit" }}>
            {cell.getValue<string>()}
          </a>
        ),
      },
      { accessorKey: "organizationName", header: "Организация", size: 230 },
      { accessorKey: "jobtitle", header: "Позиция", size: 230 },
      {
        accessorKey: "status", header: "Статус",
        Cell: ({ row, cell }) =>
          row.original.status == 1
            ? <><DoneIcon color="success"
            />Активен</>
            : <><BlockIcon color="error"
            />Блокиран</>

      },
      {
        accessorKey: "isTempLocked", header: "Временно блокиран",
        Cell: ({ row, cell }) =>
          row.original.isTempLocked !== true
            ? <>-</>
            : <><BlockIcon color="error"
            />Блокиран</>
      }
    ],
    []
  );

  const table = useMaterialReactTable({
    columns,
    data,
    enableColumnResizing: true,
    enableColumnFilterModes: true,
    enableRowSelection: true,
    enableColumnOrdering: true,
    enableGrouping: true,
    enableColumnPinning: true,
    enableFacetedValues: true,
    enableRowActions: true,
    initialState: {
      columnSizing: {
        "mrt-row-actions": 100,
      },
      showColumnFilters: false,
      showGlobalFilter: false,
      density: "compact",
    },
    state: {
      isLoading,
      showProgressBars: isRefetching,
    },
    paginationDisplayMode: "pages",
    positionToolbarAlertBanner: "bottom",
    muiSearchTextFieldProps: {
      size: "small",
      variant: "outlined",
    },
    muiPaginationProps: {
      color: "secondary",
      rowsPerPageOptions: [10, 20, 50, 100],
      shape: "rounded",
      variant: "outlined",
    },
    localization: MRT_Localization_BG,
    renderRowActionMenuItems: ({ row, closeMenu }) => [
      <MenuItem
        key={"edit" + row.original.id}
        sx={{
          color: 'primary.main',
          '&:hover': {
            backgroundColor: 'primary.light',
            color: 'primary.contrastText',
          },
        }}
        onClick={() => { closeMenu(); handleEditOpen(row.original); }}
      >
        <ModeEditIcon fontSize="small" />&nbsp;Редактиране
      </MenuItem>,
      <MenuItem
        key={"roles" + row.original.id}
        sx={{
          color: 'primary.main',
          '&:hover': {
            backgroundColor: 'primary.light',
            color: 'primary.contrastText',
          },
        }}
        onClick={() => {
          closeMenu();
          setSelectedUser(row.original);
          setOpenRolesDialog(true);
        }}
      >
        <SecurityIcon fontSize="small" />&nbsp;Промяна на роли
      </MenuItem>,
      <MenuItem
        key={"permissions" + row.original.id}
        sx={{
          color: 'primary.main',
          '&:hover': {
            backgroundColor: 'primary.light',
            color: 'primary.contrastText',
          },
        }}
        onClick={() => {
          closeMenu();
          setSelectedUser(row.original);
          setOpenPermissionsDialog(true);
        }}
      >
        <SecurityIcon fontSize="small" /> &nbsp;Промяна на привилегии
      </MenuItem>,
      row.original.status == 1 && (
        <MenuItem
          key="block"
          sx={{
            color: 'error.main',
            '&:hover': {
              backgroundColor: 'error.light',
              color: 'error.contrastText',
              '& svg': { color: 'error.contrastText' },
            },
          }}
          onClick={() => { closeMenu(); handleBlockOpen(row); }}
        >
          <BlockIcon fontSize="small" color="error" /> &nbsp;Блокиране
        </MenuItem>
      ),
      row.original.status == 2 && (
        <MenuItem
          key="activate"
          sx={{
            color: 'success.main',
            '&:hover': {
              backgroundColor: 'success.light',
              color: 'success.contrastText',
              '& svg': { color: 'success.contrastText' },
            },
          }}
          onClick={() => { closeMenu(); handleActivateOpen(row); }}
        >
          <CheckIcon fontSize="small" color="success" /> &nbsp;Активирай
        </MenuItem>
      ),
      row.original.isTempLocked === true && (
        <MenuItem
          key="activate-temp-blocked"
          sx={{
            color: 'warning.main',
            '&:hover': {
              backgroundColor: 'warning.light',
              color: 'warning.contrastText',
              '& svg': { color: 'warning.contrastText' },
            },
          }}
          onClick={() => { closeMenu(); handleActivateTempBlockedOpen(row); }}
        >
          <CheckIcon fontSize="small" color="warning" /> &nbsp;Активирай (временно блокиран)
        </MenuItem>
      )
    ],
    renderDetailPanel: ({ row }) => {
      const u = row.original;
      const individualPerms = u.permissions?.filter((p) => p.source === "individual") ?? [];
      const inheritedPerms = u.permissions?.filter((p) => p.source === "role") ?? [];
      const revokedPerms = u.revokedPermissions ?? [];
      return (
        <Box sx={{ p: 1.5, display: "flex", flexDirection: "column", gap: 1.5 }}>

          {/* Допълнителна информация */}
          <Card sx={{ boxShadow: 2, borderRadius: 0, backgroundColor: "background.paper" }}>
            <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
              <Typography variant="subtitle2" color="primary" gutterBottom>Допълнителна информация</Typography>
              <Divider sx={{ mb: 1 }} />
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
                {u.contactData && (
                  <Box sx={{ minWidth: 200, flex: "1 1 45%" }}>
                    <Typography variant="caption" color="text.secondary">Данни за контакт</Typography>
                    <Typography variant="body2">{u.contactData}</Typography>
                  </Box>
                )}
                {u.additionalInfo && (
                  <Box sx={{ minWidth: 200, flex: "1 1 100%" }}>
                    <Typography variant="caption" color="text.secondary">Допълнителна информация</Typography>
                    <Box
                      component="div"
                      dangerouslySetInnerHTML={{ __html: u.additionalInfo }}
                      sx={{ mt: 0.5, fontSize: "0.875rem", lineHeight: 1.5 }}
                    />
                  </Box>
                )}
                {!u.contactData && !u.additionalInfo && (
                  <Typography variant="body2" color="text.secondary">Няма допълнителна информация</Typography>
                )}
              </Box>
            </CardContent>
          </Card>

          {/* Временно блокиране */}
          {(u.isTempLocked || u.lastFailedLogin) && (
            <Card sx={{ boxShadow: 2, borderRadius: 0, backgroundColor: "background.paper", border: 1, borderColor: u.isTempLocked ? "warning.main" : "divider" }}>
              <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                  <LockClockIcon fontSize="small" color={u.isTempLocked ? "warning" : "disabled"} />
                  <Typography variant="subtitle2" color={u.isTempLocked ? "warning.main" : "text.primary"}>
                    Временно блокиране
                  </Typography>
                  {u.isTempLocked && (
                    <Chip label="Активно" size="small" color="warning" sx={{ ml: 1 }} />
                  )}
                </Box>
                <Divider sx={{ mb: 1 }} />
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
                  <Box sx={{ minWidth: 200, flex: "1 1 45%" }}>
                    <Typography variant="caption" color="text.secondary">Статус</Typography>
                    <Typography variant="body2">
                      {u.isTempLocked ? "Временно блокиран" : "Не е блокиран"}
                    </Typography>
                  </Box>
                  {u.lastFailedLogin && (
                    <Box sx={{ minWidth: 200, flex: "1 1 45%" }}>
                      <Typography variant="caption" color="text.secondary">Последен неуспешен вход</Typography>
                      <Typography variant="body2">{dayjs(u.lastFailedLogin).format("DD.MM.YYYY HH:mm:ss")}</Typography>
                    </Box>
                  )}
                  {u.lockedUntil && (
                    <Box sx={{ minWidth: 200, flex: "1 1 45%" }}>
                      <Typography variant="caption" color="text.secondary">Блокиран до</Typography>
                      <Typography variant="body2" color={u.isTempLocked ? "warning.main" : "text.primary"} fontWeight={u.isTempLocked ? 600 : 400}>
                        {dayjs(u.lockedUntil).format("DD.MM.YYYY HH:mm:ss")}
                      </Typography>
                    </Box>
                  )}
                  {u.isTempLocked && u.lockedUntil && (
                    <Box sx={{ minWidth: 200, flex: "1 1 45%" }}>
                      <Typography variant="caption" color="text.secondary">Оставащо време</Typography>
                      <Typography variant="body2" color="warning.main" fontWeight={600}>
                        {(() => {
                          const diff = dayjs(u.lockedUntil).diff(dayjs(), "minute");
                          if (diff <= 0) return "Изтекъл";
                          if (diff < 60) return `${diff} мин.`;
                          return `${Math.floor(diff / 60)} ч. ${diff % 60} мин.`;
                        })()}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>
          )}

          {/* Роли */}
          <Card sx={{ boxShadow: 2, borderRadius: 0, backgroundColor: "background.paper" }}>
            <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
              <Typography variant="subtitle2" color="primary" gutterBottom>Роли</Typography>
              <Divider sx={{ mb: 1 }} />
              {u.roles.length === 0 ? (
                <Typography variant="body2" color="text.secondary">Няма назначени роли</Typography>
              ) : (
                <Table size="small" sx={{ border: 1, borderColor: "divider" }}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: "bold", py: 0.5, px: 1, borderRight: 1, borderColor: "divider", width: 40 }}>#</TableCell>
                      <TableCell sx={{ fontWeight: "bold", py: 0.5, px: 1, borderRight: 1, borderColor: "divider" }}>Роля</TableCell>
                      <TableCell sx={{ fontWeight: "bold", py: 0.5, px: 1, borderColor: "divider" }}>Описание</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {u.roles.map((r, index) => {
                      const description = rolesData?.data?.find((rd) => rd.id === r.id)?.description ?? r.description;
                      return (
                        <TableRow key={r.id} sx={{ "&:last-child td": { borderBottom: 0 } }}>
                          <TableCell sx={{ py: 0.5, px: 1, borderRight: 1, borderColor: "divider" }}>{index + 1}</TableCell>
                          <TableCell sx={{ py: 0.5, px: 1, borderRight: 1, borderColor: "divider" }}>{r.name}</TableCell>
                          <TableCell sx={{ py: 0.5, px: 1, borderColor: "divider" }}>{description}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Права */}
          <Card sx={{ boxShadow: 2, borderRadius: 0, backgroundColor: "background.paper" }}>
            <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
              <Typography variant="subtitle2" color="primary" gutterBottom>Права</Typography>
              <Divider sx={{ mb: 1 }} />
              {individualPerms.length === 0 && inheritedPerms.length === 0 && revokedPerms.length === 0 ? (
                <Typography variant="body2" color="text.secondary">Няма назначени права</Typography>
              ) : (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {individualPerms.length > 0 && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: "block" }}>Индивидуални</Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {individualPerms.map((p) => (
                          <Tooltip key={p.id} title={p.description ?? ""} placement="top">
                            <Chip label={p.name} size="small" color="primary" variant="outlined" />
                          </Tooltip>
                        ))}
                      </Box>
                    </Box>
                  )}
                  {inheritedPerms.length > 0 && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: "block" }}>Наследени от роля</Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {inheritedPerms.map((p) => (
                          <Tooltip key={p.id} title={p.description ?? ""} placement="top">
                            <Chip label={p.name} size="small" variant="outlined" />
                          </Tooltip>
                        ))}
                      </Box>
                    </Box>
                  )}
                  {revokedPerms.length > 0 && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: "block" }}>Отнети</Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {revokedPerms.map((p) => (
                          <Tooltip key={p.id} title={p.description ?? ""} placement="top">
                            <Chip label={p.name} size="small" color="error" variant="outlined" />
                          </Tooltip>
                        ))}
                      </Box>
                    </Box>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>

        </Box>
      );
    },
    renderTopToolbarCustomActions: ({ table }) => {
      const allRows = table.getPrePaginationRowModel().rows;
      const pageRows = table.getRowModel().rows;
      const selectedRows = table.getSelectedRowModel().rows;
      const hasSelection = table.getIsSomeRowsSelected() || table.getIsAllRowsSelected();

      return (
        <Box
          sx={{
            display: "flex",
            gap: "16px",
            padding: "8px",
            flexWrap: "wrap",
          }}
        >
          <ExportDropdown
            label="Експорт (всички редове)"
            rows={allRows}
            disabled={allRows.length === 0}
          />
          <ExportDropdown
            label="Експорт (на страницата)"
            rows={pageRows}
            disabled={pageRows.length === 0}
          />
          <ExportDropdown
            label="Експорт (маркирани редове)"
            rows={selectedRows}
            disabled={!hasSelection}
          />
        </Box>
      );
    }
  });

  const handleEditSubmit = async () => {
    if (!editUser) return;

    setIsSaving(true);
    try {

      const fetchURL = new URL(
        window.config?.API_URL + '/bff/EITUsers/UpdateUser',
        window.location.origin
      );

      const res = await fetchAuth(fetchURL.href, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editUser.id,
          jobTitle: editUser.jobtitle,
          contactData: editUser.contactData,
          additionalInfo: editUser.additionalInfo
        }),
      });

      if (!res.ok) throw new Error("Failed to save user");
      await refetch();
      setOpenEditModal(false);
      setEditUser(null);
      setSnackbarSeverity("success");
      setSnackbarMessage("Данните за потребителят са успешно записани.");
      setSnackbarOpen(true);
    } catch (error) {
      setSnackbarSeverity("error");
      setSnackbarMessage("Възникна грешка.");
      setSnackbarOpen(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmitUserStatus = async () => {
    if (!userRequest) return;

    setIsSaving(true);
    try {
      const method = "POST";
      const url = changeStatusModalMode == true
        ? `/bff/EITUsers/BlockUser`
        : `/bff/EITUsers/ActivateUser`;
      const fetchURL = new URL(
        window.config?.API_URL + url,
        window.location.origin
      );

      const res = await fetchAuth(fetchURL.href, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userRequest.id }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Грешка при обработката");
      }

      setSnackbarSeverity("success");
      setSnackbarMessage(result.message || (changeStatusModalMode == true ? "Потребителят е блокиран успешно." : "Потребителят е активиран успешно."));
      setSnackbarOpen(true);

      await refetch();
      setOpenModal(false);
      setUserStatus(null);
    } catch (error) {
      setSnackbarSeverity("error");
      setSnackbarMessage((error as Error).message || "Възникна грешка.");
      setSnackbarOpen(true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <BreadcrumbsWithIcons
        items={[
          { label: "ЕИТ", icon: <AppsIcon fontSize="small" />, to: "/pages/eit" },
          { label: "Потребители", icon: <PeopleIcon fontSize="small" /> },
        ]}
      />
      <Typography
        variant="h6"
        component="h1"
        gutterBottom
        sx={{
          display: "flex",
          alignItems: "center",
          textAlign: "left",
          fontWeight: "bold",
          mt: 0,
        }}
      >
        <PeopleIcon />
        &nbsp;Потребители
      </Typography>
      <Divider />
      <Box
        sx={{
          marginTop: "16px",
          pb: 6,
        }}
      >
        <MaterialReactTable table={table} />
        <Dialog
          open={openModal}
          onClose={handleChangeStatusClose}
          PaperProps={{
            sx: {
              width: { xs: "95%", sm: "90%", md: "600px" },
              maxWidth: "600px",
            },
          }}
        >
          <DialogTitle
            sx={{
              backgroundColor: (theme) => theme.palette.primary.main,
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              py: 1.5,
              pr: 2,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 500 }}>
              {changeStatusModalMode
                ? "Блокиране на потребител"
                : "Активиране на потребител"}
            </Typography>
            <IconButton
              aria-label="close"
              onClick={handleEditClose}
              sx={{ color: "white" }}
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent
            dividers
            sx={{
              textAlign: "center",
              pt: 3,
              pb: 2,
            }}
          >
            <Typography variant="body1" sx={{ mb: 3 }}>
              {changeStatusModalMode
                ? "Сигурни ли сте, че искате да блокирате потребител "
                : "Сигурни ли сте, че искате да активирате потребител "}
              <strong style={{ color: "#1976d2" }}>
                {userRequest?.username}
              </strong>
              ?
            </Typography>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "1rem",
                marginTop: "1rem",
              }}
            >
              <Button
                variant="outlined"
                color="inherit"
                size="small"
                onClick={handleChangeStatusClose}
                disabled={isSaving}
              >
                Назад
              </Button>
              <Button
                variant="contained"
                color="primary"
                size="small"
                onClick={handleSubmitUserStatus}
                disabled={isSaving}
                startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : null}
              >
                {changeStatusModalMode
                  ? "БЛОКИРАЙ"
                  : "АКТИВИРАЙ"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        <Dialog
          open={openActivateTempBlockedModal}
          onClose={handleActivateTempBlockedClose}
          slotProps={{
            paper: {
              sx: {
                width: { xs: "95%", sm: "90%", md: "600px" },
                maxWidth: "600px",
              },
            },
          }}
        >
          <DialogTitle
            sx={{
              backgroundColor: (theme) => theme.palette.primary.main,
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              py: 1.5,
              pr: 2,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 500 }}>
              Активиране на временно блокиран потребител
            </Typography>
            <IconButton
              aria-label="close"
              onClick={handleActivateTempBlockedClose}
              sx={{ color: "white" }}
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent
            dividers
            sx={{
              textAlign: "center",
              pt: 3,
              pb: 2,
            }}
          >
            <Typography variant="body1" sx={{ mb: 3 }}>
              Сигурни ли сте, че искате да активирате временно блокирания потребител{" "}
              <strong style={{ color: "#1976d2" }}>
                {activateTempBlockedUser?.username}
              </strong>
              ?
            </Typography>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "1rem",
                marginTop: "1rem",
              }}
            >
              <Button
                variant="outlined"
                color="inherit"
                size="small"
                onClick={handleActivateTempBlockedClose}
                disabled={isSaving}
              >
                Назад
              </Button>
              <Button
                variant="contained"
                color="primary"
                size="small"
                onClick={handleSubmitActivateTempBlocked}
                disabled={isSaving}
                startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : null}
              >
                АКТИВИРАЙ
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        <Dialog open={openEditModal} onClose={handleEditClose} maxWidth="md" fullWidth>
          <DialogTitle
            sx={{
              backgroundColor: (theme) => theme.palette.primary.main,
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              py: 1.5,
              pr: 2,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 500 }}>
              Редактиране на потребител <strong>{editUser?.username}</strong>
            </Typography>
            <IconButton
              aria-label="close"
              onClick={handleEditClose}
              sx={{
                color: "white",
              }}
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <TextField
              fullWidth
              size="small"
              margin="normal"
              label="Позиция"
              value={editUser?.jobtitle || ""}
              onChange={(e) =>
                setEditUser((prev) =>
                  prev ? { ...prev, jobtitle: e.target.value } : null
                )
              }
            />
            <TextField
              fullWidth
              size="small"
              margin="normal"
              label="Данни за контакт"
              value={editUser?.contactData || ""}
              onChange={(e) =>
                setEditUser((prev) =>
                  prev ? { ...prev, contactData: e.target.value } : null
                )
              }
            />
            <Divider /><br />
            <Typography>Допълнителна информация</Typography>
            <ReactQuill
              theme="snow"
              value={editUser?.additionalInfo || ""}
              onChange={(value: any) =>
                setEditUser((prev) => prev && { ...prev, additionalInfo: value })
              }
              style={{
                height: 250,
                backgroundColor:
                  theme.palette.mode === "dark" ? "#121212" : "#fff",
              }}
            /><br /><br />
          </DialogContent>
          <DialogActions>
            <Button size="small" onClick={handleEditClose} disabled={isSaving}> Отказ </Button>
            <Button color="success" size="small" onClick={handleEditSubmit} disabled={isSaving} variant="contained"> <SaveIcon /> Запази </Button>
          </DialogActions>
        </Dialog>
        <UserRolesDialog
          open={openRolesDialog}
          onClose={() => setOpenRolesDialog(false)}
          user={selectedUser}
          allRoles={allRoleList}
          onSave={async (roleIds) => {
            await fetchAuth(window.config?.API_URL + `/bff/EITUsers/SaveRoles`, {
              credentials: 'include',
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ userId: selectedUser?.id, rolesIds: roleIds }),
            });
            refetch();
          }}
        />
        <UserPermissionsDialog
          open={openPermissionsDialog}
          onClose={() => setOpenPermissionsDialog(false)}
          user={selectedUser}
          allPermissions={allPermissions}
          onSave={async ({ newlyGranted, newlyRevoked, individualAdded, revokedFromRole }) => {
            await fetchAuth(window.config?.API_URL + `/bff/EITUsers/SavePermissions`, {
              credentials: 'include',
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId: selectedUser?.id,
                newlyGranted,
                newlyRevoked,
                individualAdded,
                revokedFromRole
              }),
            });
            refetch();
          }}
        />
        <ConfirmDialog
          open={openConfirmDialog}
          onClose={() => setOpenConfirmDialog(false)}
          action={confirmAction}
          username={selectedUser?.username}
          onConfirm={async () => {
            if (!selectedUser) return;
            await fetchAuth(window.config?.API_URL + `/bff/EITUsers/${selectedUser.id}/status`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                status: confirmAction === 'block' ? 0 : 1,
              }),
            });
            setOpenConfirmDialog(false);
            refetch();
          }}
        />
      </Box>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} variant="filled" sx={{ width: "100%" }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default EITUsers;
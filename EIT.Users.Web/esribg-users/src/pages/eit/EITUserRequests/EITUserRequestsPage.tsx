import React, { useState, useMemo } from "react";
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
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import NewReleasesIcon from '@mui/icons-material/NewReleases';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { CircularProgress, IconButton, Snackbar } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AppsIcon from '@mui/icons-material/Apps';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import PersonIcon from '@mui/icons-material/Person';
import BadgeIcon from '@mui/icons-material/Badge';
import BusinessIcon from '@mui/icons-material/Business';
import CategoryIcon from '@mui/icons-material/Category';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import GroupsIcon from '@mui/icons-material/Groups';
import ApartmentIcon from '@mui/icons-material/Apartment';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import {
  Typography,
  Divider,
  Box,
  Button,
  Card,
  CardContent,
  Alert,
  MenuItem,
  Chip,
  DialogContent,
  DialogActions,
  Dialog,
} from "@mui/material";
import { UserRequest, UserRequestsApiResponse } from "../../../types/userRequests";
import makeAnimated from "react-select/animated";
import Menu, { MenuProps } from "@mui/material/Menu";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/bg";
import {
  getFormattedDateNow,
  IMG_MTC_LOGO_BASE64,
} from "../../../utils/common";
import BreadcrumbsWithIcons from "../../../components/BreadcrumbsWithIcons";
import { fetchAuth } from "../../../utils/fetchAuthGlobal";

dayjs.locale("bg");

const EITUserRequests = () => {
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const handleExportPdf = (rows: MRT_Row<UserRequest>[]) => {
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
    doc.text("Заявки за регистрация", pageWidth / 2, blueBarY + 9, { align: "center" });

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
      "Дата",
      "Име на потребител",
      "Име на лице",
      "Електронна поща",
      "Позиция",
      "Организация",
      "Представител",
      "Одобрен от пред. орг."
    ];

    const tableData = rows.map((row) => [
      new Date(row.original.requestTime).toLocaleString("bg-BG"),
      row.original.username,
      row.original.personname,
      row.original.email,
      row.original.jobtitle,
      row.original.organizationName,
      row.original.externalflag == 1 ? "Да" : "Не",
      row.original.externalflag == 1 ? (row.original.externalrequeststatus == 1 ? "В изчакване" : (row.original.externalrequeststatus == 2 ? "Одобрено" : row.original.externalrequeststatus == 3 ? "Не" : "")) : "",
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
    doc.save(`Потребителски_заявки_за регистрация_${getFormattedDateNow()}.pdf`);
  };

  const handleExportExcel = async (rows: MRT_Row<UserRequest>[]) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Потребителски заявки");

    let tableRows = new Array();
    rows.forEach((row) => {
      tableRows.push([
        new Date(row.original.requestTime),
        row.original.username,
        row.original.personname,
        row.original.email,
        row.original.jobtitle,
        row.original.organizationName,
        row.original.externalflag == 1 ? "Да" : "Не",
        row.original.externalflag == 1 ? (row.original.externalrequeststatus == 1 ? "В изчакване" : (row.original.externalrequeststatus == 2 ? "Одобрено" : row.original.externalrequeststatus == 3 ? "Не" : "")) : "",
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
        { name: "Дата", filterButton: true },
        { name: "Име на потребител", filterButton: true },
        { name: "Име на лице", filterButton: true },
        { name: "Електронна поща", filterButton: true },
        { name: "Позиция", filterButton: true },
        { name: "Организация", filterButton: true },
        { name: "Представител", filterButton: true },
        { name: "Одобрен от пред. орг.", filterButton: true }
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
    saveAs(blob, `Потребителски_заявки_${getFormattedDateNow()}.xlsx`);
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

  const {
    data: { data = [], meta } = {},
    isError,
    isRefetching,
    isLoading,
    refetch,
  } = useQuery<UserRequestsApiResponse>({
    queryKey: ["user-requests-list"],
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const fetchURL = new URL(
        window.config?.API_URL + "/bff/UserRequests/Get",
        window.location.origin
      );

      const response = await fetchAuth(fetchURL.href);
      const json = await response.json();

      return json;
    },
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<MRT_ColumnDef<UserRequest>[]>(
    () => [
      {
        accessorFn: (row) => new Date(row.requestTime),
        id: "requestTime",
        header: "Дата",
        filterVariant: "datetime",
        sortingFn: "datetime",
        muiFilterDateTimePickerProps: {
          format: "DD.MM.YYYY HH:mm:ss",
          ampm: false,
        },
        Cell: ({ cell, row }) => {
          const isNew = dayjs().diff(dayjs(row.original.requestTime), "hour") < NEW_HOURS;
          return (
            <Box sx={{ position: "relative", pl: "16px" }}>
              {isNew && (
                <Box sx={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", width: 8, height: 8, borderRadius: "50%", backgroundColor: "#1e40af" }} />
              )}
              {dayjs(cell.getValue<Date>()).format("DD.MM.YYYY HH:mm:ss")}
            </Box>
          );
        },
      },
      { accessorKey: "username", header: "Име на потребителя" },
      { accessorKey: "personname", header: "Име на лице" },
      { accessorKey: "organizationName", header: "Организация" },
      { accessorKey: "jobtitle", header: "Позиция" },
      { accessorKey: "email", header: "Електронна поща" },
      {
        accessorKey: "externalflag",
        header: "Представител",
        Cell: ({ cell }) =>
          cell.getValue<number>() == 1 ? "Да" : "Не",
      },
      {
        id: "externalrequeststatus",
        accessorFn: (row) =>
          row.externalflag == 1
            ? row.externalrequeststatus == 1 ? "В изчакване"
              : row.externalrequeststatus == 2 ? "Одобрено"
                : row.externalrequeststatus == 3 ? "Не" : ""
            : "",
        header: "Одобрен от пред. орг.",
      },
    ],
    []
  );

  const [openModal, setOpenModal] = useState(false);
  const [approveModalMode, setApproveModalMode] = useState(false);
  const [userRequest, setUserRequestStatus] = useState<UserRequest | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleRejectOpen = (row: any) => {
    setApproveModalMode(false);
    setUserRequestStatus(row.original);
    setOpenModal(true);
  };

  const handleApproveOpen = (row: any) => {
    setApproveModalMode(true);
    setUserRequestStatus(row.original);
    setOpenModal(true);
  };

  const handleEditClose = () => {
    setOpenModal(false);
    setUserRequestStatus(null);
  };
  const NEW_HOURS = 24;
  const newCount = data.filter(
    (r) => dayjs().diff(dayjs(r.requestTime), "hour") < NEW_HOURS
  ).length;
  const pendingCount = data.filter(
    (r) => r.externalflag !== 1 || r.externalrequeststatus === 2
  ).length;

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
        key="approve"
        disabled={row.original.externalflag === 1 && row.original.externalrequeststatus !== 2}
        sx={{
          color: 'success.main',
          '&:hover': {
            backgroundColor: 'success.light',
            color: 'success.contrastText',
            '& svg': { color: 'success.contrastText' },
          },
        }}
        onClick={() => { closeMenu(); handleApproveOpen(row); }}
      >
        <CheckCircleIcon sx={{ mr: 1 }} />
        Одобряване
      </MenuItem>,
      <MenuItem
        key="decline"
        disabled={row.original.externalflag === 1 && row.original.externalrequeststatus !== 2}
        sx={{
          color: 'error.main',
          '&:hover': {
            backgroundColor: 'error.light',
            color: 'error.contrastText',
            '& svg': { color: 'error.contrastText' },
          },
        }}
        onClick={() => { closeMenu(); handleRejectOpen(row); }}
      >
        <CancelIcon sx={{ mr: 1 }} />
        Отказ
      </MenuItem>,
    ],
    renderDetailPanel: ({ row }) => {
      const externalStatus = row.original.externalrequeststatus;
      const isExternal = row.original.externalflag === 1;
      const statusChip = isExternal
        ? externalStatus === 1
          ? <Chip label="В изчакване" color="warning" size="small" icon={<PendingActionsIcon />} />
          : externalStatus === 2
            ? <Chip label="Одобрено" color="success" size="small" icon={<CheckCircleIcon />} />
            : externalStatus === 3
              ? <Chip label="Отказано" color="error" size="small" icon={<CancelIcon />} />
              : null
        : null;

      const alreadyActioned = row.original.externalflag === 1 && row.original.externalrequeststatus !== 2;

      return (
        <Box sx={{ maxWidth: 1400, mx: "auto", p: 2 }}>
          <Card sx={{ boxShadow: 4, borderRadius: 2, backgroundColor: "background.paper" }}>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                <Typography variant="h6" color="primary">
                  Детайли за потребителя
                </Typography>
                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button
                    variant="contained"
                    color="success"
                    size="small"
                    disabled={alreadyActioned}
                    startIcon={<CheckCircleIcon />}
                    onClick={() => handleApproveOpen(row)}
                  >
                    Одобри
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    disabled={alreadyActioned}
                    startIcon={<CancelIcon />}
                    onClick={() => handleRejectOpen(row)}
                  >
                    Откажи
                  </Button>
                </Box>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                  <Typography variant="subtitle2" color="text.secondary">Име на лице:</Typography>
                  <Typography variant="body1" fontWeight="medium">{row.original.personname}</Typography>
                </Box>
                <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                  <Typography variant="subtitle2" color="text.secondary">Електронна поща:</Typography>
                  <Typography variant="body1">
                    <a href={`mailto:${row.original.email}`} style={{ color: "inherit" }}>
                      {row.original.email}
                    </a>
                  </Typography>
                </Box>
                <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                  <Typography variant="subtitle2" color="text.secondary">Потребителско име:</Typography>
                  <Typography variant="body1">{row.original.username}</Typography>
                </Box>
                <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                  <Typography variant="subtitle2" color="text.secondary">Дата на заявката:</Typography>
                  <Typography variant="body1">{row.original.requestDateStr}</Typography>
                </Box>
                <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                  <Typography variant="subtitle2" color="text.secondary">Позиция:</Typography>
                  <Typography variant="body1">{row.original.jobtitle}</Typography>
                </Box>
                <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                  <Typography variant="subtitle2" color="text.secondary">Организация:</Typography>
                  <Typography variant="body1">{row.original.organizationName}</Typography>
                </Box>
                <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                  <Typography variant="subtitle2" color="text.secondary">Представител:</Typography>
                  <Typography variant="body1">{isExternal ? "Да" : "Не"}</Typography>
                </Box>
                {isExternal && (
                  <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                      Одобрен от представителна организация:
                    </Typography>
                    {statusChip}
                  </Box>
                )}
              </Box>
              {isExternal && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ mb: 1, display: "flex", alignItems: "center", gap: 0.75 }}>
                    <ApartmentIcon fontSize="small" color="primary" />
                    <Typography variant="subtitle1" fontWeight={600} color="primary">
                      Данни за представляваната организация
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                    {row.original.externalorgname && (
                      <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                        <Typography variant="subtitle2" color="text.secondary">Наименование:</Typography>
                        <Typography variant="body1">{row.original.externalorgname}</Typography>
                      </Box>
                    )}
                    {row.original.externalorgidentification && (
                      <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                        <Typography variant="subtitle2" color="text.secondary">ЕИК:</Typography>
                        <Typography variant="body1">{row.original.externalorgidentification}</Typography>
                      </Box>
                    )}
                    {row.original.externalorgemail && (
                      <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                        <Typography variant="subtitle2" color="text.secondary">Електронна поща:</Typography>
                        <Typography variant="body1">
                          <a href={`mailto:${row.original.externalorgemail}`} style={{ color: "inherit" }}>
                            {row.original.externalorgemail}
                          </a>
                        </Typography>
                      </Box>
                    )}
                    {row.original.externalorgcontactdata && (
                      <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                        <Typography variant="subtitle2" color="text.secondary">Контакт:</Typography>
                        <Typography variant="body1">{row.original.externalorgcontactdata}</Typography>
                      </Box>
                    )}
                    {row.original.externalorgaddress && (
                      <Box sx={{ flex: "1 1 100%", minWidth: 200 }}>
                        <Typography variant="subtitle2" color="text.secondary">Адрес:</Typography>
                        <Typography variant="body1">{row.original.externalorgaddress}</Typography>
                      </Box>
                    )}
                  </Box>
                </>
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
            alignItems: "center",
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

  const handleSubmit = async () => {
    if (!userRequest) return;

    setIsSaving(true);
    try {
      const method = "POST";
      const url = approveModalMode == true
        ? `/bff/UserRequests/Approve`
        : `/bff/UserRequests/Reject`;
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
      setSnackbarMessage(result.message || "Успешна операция.");
      setSnackbarOpen(true);

      await refetch();
      setOpenModal(false);
      setUserRequestStatus(null);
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
          { label: "Постъпили заявки за създаване на потребител", icon: <PendingActionsIcon fontSize="small" /> },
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
        <PendingActionsIcon />
        &nbsp;Постъпили заявки за създаване на потребител
      </Typography>
      <Divider />
      <Box
        sx={{
          marginTop: "16px",
          pb: 6,
        }}
      >
        {(newCount > 0 || pendingCount > 0) && (
          <Box sx={{ display: "flex", gap: 1.5, mb: 1.5, flexWrap: "wrap" }}>
            {newCount > 0 && (
              <Box sx={{
                display: "flex", alignItems: "center", gap: 0.75,
                px: 1.5, py: 0.6, borderRadius: 2,
                backgroundColor: "#dbeafe",
                color: "#1e40af",
                border: "1px solid #bfdbfe",
              }}>
                <NewReleasesIcon fontSize="small" />
                <Typography variant="body2" fontWeight={600}>
                  {newCount} нов{newCount === 1 ? "а" : "и"} заявк{newCount === 1 ? "а" : "и"} — последните 24 ч.
                </Typography>
              </Box>
            )}
            {pendingCount > 0 && (
              <Box sx={{
                display: "flex", alignItems: "center", gap: 0.75,
                px: 1.5, py: 0.6, borderRadius: 2,
                backgroundColor: "#dcfce7",
                color: "#166534",
                border: "1px solid #bbf7d0",
              }}>
                <HourglassEmptyIcon fontSize="small" />
                <Typography variant="body2" fontWeight={600}>
                  {pendingCount} чакащ{pendingCount === 1 ? "а" : "и"} за одобрение
                </Typography>
              </Box>
            )}
          </Box>
        )}
        <MaterialReactTable table={table} />
        <Dialog
          open={openModal}
          onClose={handleEditClose}
          PaperProps={{
            sx: {
              width: { xs: "95%", sm: "90%", md: "600px" },
              maxWidth: "600px",
            },
          }}
        >
          <DialogContent
            sx={{
              pt: 0,
              pb: 2,
              px: 0,
            }}
          >
            <Box sx={{ mb: 2.5, borderRadius: 0, border: "none", overflow: "hidden" }}>
              <Box sx={{
                px: 2, py: 1.25, backgroundColor: approveModalMode ? "success.main" : "#fde8e8",
                display: "flex", alignItems: "center", gap: 1.5,
              }}>
                <Box sx={{ flex: 1, display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Box sx={{
                    width: 36, height: 36, borderRadius: "50%",
                    backgroundColor: approveModalMode ? "rgba(255,255,255,0.2)" : "rgba(185,28,28,0.12)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}>
                    <Typography variant="body2" fontWeight={700} sx={{ color: approveModalMode ? "white" : "#991b1b", fontSize: 13 }}>
                      {userRequest?.personname
                        ? userRequest.personname.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase()
                        : userRequest?.username?.[0]?.toUpperCase()}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" fontWeight={700} sx={{ color: approveModalMode ? "white" : "#991b1b", lineHeight: 1.2 }}>
                      {userRequest?.personname || userRequest?.username}
                    </Typography>
                    <Typography variant="caption" sx={{ color: approveModalMode ? "rgba(255,255,255,0.8)" : "#b91c1c" }}>
                      {approveModalMode ? "Потвърждаване на заявка" : "Отхвърляне на заявка"}
                    </Typography>
                  </Box>
                </Box>
                <IconButton size="small" onClick={handleEditClose} sx={{ color: approveModalMode ? "white" : "#991b1b" }}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
              <Box sx={{ px: 2, py: 0.5, mx: 0 }}>
                {[
                  { label: "Потребителско име", value: userRequest?.username, bold: true, icon: <PersonIcon sx={{ fontSize: 14 }} /> },
                  { label: "Име на лице", value: userRequest?.personname, icon: <BadgeIcon sx={{ fontSize: 14 }} /> },
                  { label: "Организация", value: userRequest?.organizationName, icon: <BusinessIcon sx={{ fontSize: 14 }} /> },
                  { label: "Тип организация", value: userRequest?.organizationTypeName, icon: <CategoryIcon sx={{ fontSize: 14 }} /> },
                  { label: "Дата на заявката", value: userRequest?.requestDateStr, icon: <CalendarTodayIcon sx={{ fontSize: 14 }} /> },
                ].map(({ label, value, bold, icon }) => (
                  <Box key={label} sx={{ display: "flex", alignItems: "center", py: 0.9, borderBottom: "1px solid", borderColor: "grey.100" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, width: 155, flexShrink: 0, color: "text.secondary" }}>
                      {icon}
                      <Typography variant="caption" color="text.secondary">{label}</Typography>
                    </Box>
                    <Typography variant="body2" fontWeight={bold ? 700 : 400} color={bold ? "primary.main" : "text.primary"}>
                      {value || "—"}
                    </Typography>
                  </Box>
                ))}
                <Box sx={{ display: "flex", alignItems: "center", py: 0.9, borderBottom: "1px solid", borderColor: "grey.100" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, width: 155, flexShrink: 0, color: "text.secondary" }}>
                    <GroupsIcon sx={{ fontSize: 14 }} />
                    <Typography variant="caption" color="text.secondary">Представител</Typography>
                  </Box>
                  <Chip
                    size="small"
                    label={userRequest?.externalflag === 1 ? "Да" : "Не"}
                    color={userRequest?.externalflag === 1 ? "warning" : "default"}
                    variant="outlined"
                    sx={{ height: 20, fontSize: 11 }}
                  />
                </Box>
              </Box>
              {userRequest?.externalflag === 1 && (
                <>
                  <Divider />
                  <Box sx={{ px: 2, py: 1, backgroundColor: "warning.50", borderLeft: "3px solid", borderColor: "warning.main" }}>
                    <Typography variant="caption" color="warning.dark" sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.75, fontWeight: 600 }}>
                      <ApartmentIcon sx={{ fontSize: 13 }} />
                      Представляваната организация
                    </Typography>
                    {[
                      { label: "Наименование", value: userRequest?.externalorgname, icon: <ApartmentIcon sx={{ fontSize: 14 }} /> },
                      { label: "ЕИК", value: userRequest?.externalorgidentification, icon: <FingerprintIcon sx={{ fontSize: 14 }} /> },
                      { label: "Електронна поща", value: userRequest?.externalorgemail, icon: <EmailIcon sx={{ fontSize: 14 }} /> },
                      { label: "Контакт", value: userRequest?.externalorgcontactdata, icon: <PhoneIcon sx={{ fontSize: 14 }} /> },
                      { label: "Адрес", value: userRequest?.externalorgaddress, icon: <LocationOnIcon sx={{ fontSize: 14 }} /> },
                    ].filter(f => f.value).map(({ label, value, icon }) => (
                      <Box key={label} sx={{ display: "flex", alignItems: "center", py: 0.7, borderBottom: "1px solid", borderColor: "grey.100" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, width: 155, flexShrink: 0, color: "text.secondary" }}>
                          {icon}
                          <Typography variant="caption" color="text.secondary">{label}</Typography>
                        </Box>
                        <Typography variant="body2" color="text.primary">{value}</Typography>
                      </Box>
                    ))}
                  </Box>
                </>
              )}
              {approveModalMode && (
                <>
                  <Divider />
                  <Box sx={{ px: 2, py: 1.5, borderLeft: "3px solid", borderColor: "primary.main" }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1 }}>
                      <VpnKeyIcon sx={{ fontSize: 13 }} />
                      Ще получи роли:
                    </Typography>
                    {(userRequest?.predictedRoles?.length ?? 0) > 0 ? (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
                        {userRequest?.predictedRoles?.map((role) => (
                          <Box key={role.name} sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
                            <Typography variant="body2" fontWeight={700} color="primary.main" sx={{ flexShrink: 0, minWidth: 180 }}>
                              {role.name}
                            </Typography>
                            {role.description && (
                              <Typography variant="caption" color="text.secondary">
                                — {role.description}
                              </Typography>
                            )}
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <Typography variant="caption" color="warning.main">
                        Не са намерени роли за типа организация на тази заявка.
                      </Typography>
                    )}
                  </Box>
                </>
              )}
            </Box>
            <Box sx={{ display: "flex", gap: 1.5, mt: 1, px: 2 }}>
              <Button
                fullWidth
                variant="outlined"
                color="inherit"
                onClick={handleEditClose}
                disabled={isSaving}
                sx={{ borderRadius: 2, textTransform: "none", fontWeight: 500 }}
              >
                Назад
              </Button>
              <Button
                fullWidth
                variant="contained"
                color={approveModalMode ? "success" : "inherit"}
                onClick={handleSubmit}
                disabled={isSaving}
                startIcon={isSaving
                  ? <CircularProgress size={16} color="inherit" />
                  : approveModalMode ? <CheckCircleIcon /> : <CancelIcon />
                }
                sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, ...(!approveModalMode && { backgroundColor: "#fde8e8", color: "#991b1b", border: "1px solid #fca5a5", "&:hover": { backgroundColor: "#fbd5d5" } }) }}
              >
                {approveModalMode ? "Потвърди заявката" : "Отхвърли заявката"}
              </Button>
            </Box>
          </DialogContent>
        </Dialog>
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

export default EITUserRequests;
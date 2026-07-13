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
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { fetchAuth } from "../../utils/fetchAuthGlobal";
import {
  Typography,
  Divider,
  Box,
  Button,
  Alert,
  MenuItem,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
} from "@mui/material";
import Menu from "@mui/material/Menu";
import dayjs from "dayjs";
import "dayjs/locale/bg";
import {
  getFormattedDateNow,
  IMG_MTC_LOGO_BASE64,
} from "../../utils/common";
import { UserSession, UserSessionsApiResponse } from "../../types/userSessions";
import BreadcrumbsWithIcons from "../../components/BreadcrumbsWithIcons";

dayjs.locale("bg");

const UserSessions = () => {
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [sessionToRevoke, setSessionToRevoke] = useState<UserSession | null>(null);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const openRevokeDialog = (session: UserSession) => {
    setSessionToRevoke(session);
    setRevokeDialogOpen(true);
  };

  const closeRevokeDialog = () => {
    setRevokeDialogOpen(false);
    setSessionToRevoke(null);
  };

  const confirmRevokeSession = async () => {
    if (!sessionToRevoke) return;

    try {
      const res = await fetchAuth(
        `${window.config.API_URL}/bff/UserSessions/Revoke`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sessionToRevoke.sessionId),
        }
      );

      if (!res.ok) {
        throw new Error(await res.text());
      }

      setSnackbarSeverity("success");
      setSnackbarMessage("Сесията е прекратена успешно.");
      setSnackbarOpen(true);
      closeRevokeDialog();
      await refetch();
    } catch (err: any) {
      setSnackbarSeverity("error");
      setSnackbarMessage(err?.message || "Грешка при прекратяване на сесията.");
      setSnackbarOpen(true);
    }
  };

  const exportHeaders = [
    "Дата на създаване",
    "Статус",
    "Потребител",
    "Име",
    "ID на сесия",
    "Последна активност",
    "Изтича на",
    "Прекратена на",
    "Причина",
    "Клиенти",
  ];

  const mapExportRow = (row: UserSession) => {
    const status = getSessionStatus(row).label;

    return [
      dayjs(row.createdAt).format("DD.MM.YYYY HH:mm:ss"),
      status,
      row.username,
      row.fullName,
      row.sessionId,
      row.lastActivityUtc
        ? dayjs(row.lastActivityUtc).format("DD.MM.YYYY HH:mm:ss")
        : "-",
      row.expiresAtUtc
        ? dayjs(row.expiresAtUtc).format("DD.MM.YYYY HH:mm:ss")
        : "-",
      row.revokedAtUtc
        ? dayjs(row.revokedAtUtc).format("DD.MM.YYYY HH:mm:ss")
        : "-",
      row.reason || "-",
      row.clientCount,
    ];
  };

  const statusColorMap: Record<string, [number, number, number]> = {
    "Активна": [0, 153, 115],
    "Изтекла": [237, 108, 2],
    "Прекратена": [211, 47, 47],
  };

  const handleExportPdf = (rows: MRT_Row<UserSession>[]) => {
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
    doc.text("Потребителски сесии", pageWidth / 2, blueBarY + 9, { align: "center" });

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

    const tableData = rows.map((r) => mapExportRow(r.original));

    autoTable(doc, {
      startY: blueBarY + blueBarHeight + 5,
      head: [exportHeaders],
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

      didParseCell: (data) => {
        if (data.section === "body" && data.column.index === 1) {
          const status = data.cell.text[0];
          const color = statusColorMap[status];
          if (status == "Активна") {
            data.cell.styles.fillColor = color;
            data.cell.styles.textColor = 255;
            data.cell.styles.halign = "left";
            data.cell.styles.valign = "bottom";
            data.cell.styles.cellPadding = 2;
          } else {
            data.cell.styles.textColor = color;
            data.cell.styles.halign = "left";
            data.cell.styles.valign = "bottom";
            data.cell.styles.cellPadding = 2;
          }
        }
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

    doc.save(`Потребителски_сесии_${getFormattedDateNow()}.pdf`);
  }

  const handleExportExcel = async (rows: MRT_Row<UserSession>[]) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Потребителски заявки");

    let tableRows: any[] = [];
    rows.forEach((row) => {
      tableRows.push([
        new Date(row.original.createdAt),
        row.original.subject,
      ]);
    });

    worksheet.addTable({
      name: "UserSessions",
      ref: "A1",
      headerRow: true,
      style: {
        theme: "TableStyleMedium2",
        showRowStripes: true,
      },
      columns: exportHeaders.map((h) => ({ name: h })),
      rows: rows.map((r) => mapExportRow(r.original)),
    });

    worksheet.columns.forEach((column) => {
      column.width = 20;
    });
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, `Потребителски_сесии_${getFormattedDateNow()}.xlsx`);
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
  } = useQuery<UserSessionsApiResponse>({
    queryKey: ["user-sessions-list"],
    refetchOnWindowFocus: false,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const fetchURL = new URL(
        window.config.API_URL + "/bff/UserSessions/Get",
        window.location.origin
      );

      const response = await fetchAuth(fetchURL.href);
      const json = await response.json();

      return json as UserSessionsApiResponse;
    },
  });

  const columns = useMemo<MRT_ColumnDef<UserSession>[]>(
    () => [
      {
        accessorFn: (row) => new Date(row.createdAt),
        id: "createdAt",
        header: "Дата на създаване",
        Cell: ({ cell }) => dayjs(cell.getValue<Date>()).format("DD.MM.YYYY HH:mm:ss"),
      },
      {
        accessorFn: (row) => getSessionStatus(row).value,
        id: "status",
        header: "Статус",
        sortingFn: "basic",
        Cell: ({ row }) => {
          const status = getSessionStatus(row.original);
          return (
            <Chip
              label={status.label}
              color={status.color as any}
              size="small"
              variant="outlined"
            />
          );
        },
      },
      { accessorKey: "username", header: "Потребителско име" },
      { accessorKey: "fullName", header: "Име на лице" },
      { accessorKey: "sessionId", header: "ID на сесия" },
      {
        accessorFn: (row) => row.lastActivityUtc ? dayjs(row.lastActivityUtc).format("DD.MM.YYYY HH:mm:ss") : "-",
        id: "lastActivityUtc",
        header: "Последна активност",
      },
      {
        accessorFn: (row) => row.expiresAtUtc ? dayjs(row.expiresAtUtc).format("DD.MM.YYYY HH:mm:ss") : "-",
        id: "expiresAtUtc",
        header: "Изтича на",
      },
      {
        accessorFn: (row) => row.revokedAtUtc ? dayjs(row.revokedAtUtc).format("DD.MM.YYYY HH:mm:ss") : "-",
        id: "revokedAtUtc",
        header: "Прекратена на",
      },
      {
        accessorKey: "reason",
        header: "Причина",
      },
      {
        accessorKey: "clientCount",
        header: "Клиенти",
      },
    ],
    []
  );

  const getSessionStatus = (row: UserSession) => {
    if (row.revokedAtUtc) return { label: "Прекратена", value: 2, color: "error" };
    if (row.expiresAtUtc && dayjs().isAfter(row.expiresAtUtc))
      return { label: "Изтекла", value: 1, color: "warning" };
    return { label: "Активна", value: 0, color: "success" };
  };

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
    renderRowActions: ({ row }) => (
      <Button
        variant="outlined"
        color="error"
        size="small"
        onClick={() => openRevokeDialog(row.original)}
        disabled={!!row.original.revokedAtUtc}
      >
        Прекрати
      </Button>
    ),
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

  return (
    <div>
      <BreadcrumbsWithIcons
        items={[
          { label: "Потребителски сесии", icon: <AdminPanelSettingsIcon fontSize="small" />, to: "/pages/usersessions" },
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
        <AdminPanelSettingsIcon />
        &nbsp;Потребителски сесии
      </Typography>
      <Divider />
      <Box
        sx={{
          marginTop: "16px",
          pb: 6,
        }}
      >
        <MaterialReactTable table={table} />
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
      <Dialog open={revokeDialogOpen} onClose={closeRevokeDialog}>
        <DialogTitle>Потвърждение</DialogTitle>
        <DialogContent>
          <Typography>
            Сигурни ли сте, че искате да прекратите сесията на потребител
            <strong> {sessionToRevoke?.username}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeRevokeDialog}>Отказ</Button>
          <Button color="error" variant="contained" onClick={confirmRevokeSession}>
            Прекрати
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default UserSessions;
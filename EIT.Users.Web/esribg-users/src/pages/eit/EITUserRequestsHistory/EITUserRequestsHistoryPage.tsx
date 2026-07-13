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
import { Snackbar } from "@mui/material";
import HistoryIcon from '@mui/icons-material/History';
import AppsIcon from '@mui/icons-material/Apps';
import ApartmentIcon from '@mui/icons-material/Apartment';
import {
  Typography,
  Divider,
  Box,
  Button,
  Card,
  CardContent,
  Alert,
  MenuItem,
} from "@mui/material";
import { UserRequest, UserRequestsHistoryApiResponse } from "../../../types/userRequestsHistory";
import Menu from "@mui/material/Menu";
import Chip from "@mui/material/Chip";
import dayjs from "dayjs";
import "dayjs/locale/bg";
import {
  getFormattedDateNow,
  IMG_MTC_LOGO_BASE64,
} from "../../../utils/common";
import BreadcrumbsWithIcons from "../../../components/BreadcrumbsWithIcons";
import { fetchAuth } from "../../../utils/fetchAuthGlobal";

dayjs.locale("bg");

const EITUserRequestsHistoryPage = () => {
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarSeverity] = useState<"success" | "error">("success");
  const [snackbarMessage] = useState("");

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
    doc.text("История на заявки за регистрация", pageWidth / 2, blueBarY + 9, { align: "center" });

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
      "Дата на регистрация",
      "Статус",
      "Име на потребител",
      "Име на лице",
      "Електронна поща",
      "Позиция",
      "Организация",
    ];

    const tableData = rows.map((row) => [
      new Date(row.original.requestTime).toLocaleString("bg-BG"),
      row.original.requeststatus == 2
        ? "Одобрена"
        : row.original.requeststatus == 3
          ? "Отказана" : "",
      row.original.username,
      row.original.personname,
      row.original.email,
      row.original.jobtitle,
      row.original.organizationName,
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
      didDrawPage: (_data) => {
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

    doc.save(`История_на_Потребителски_заявки_${getFormattedDateNow()}.pdf`);
  };

  const handleExportExcel = async (rows: MRT_Row<UserRequest>[]) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Потребителски заявки");

    let tableRows = new Array();
    rows.forEach((row) => {
      tableRows.push([
        new Date(row.original.requestTime),
        row.original.requeststatus == 2
          ? "Одобрена"
          : row.original.requeststatus == 3
            ? "Отказана" : "",
        row.original.username,
        row.original.personname,
        row.original.email,
        row.original.jobtitle,
        row.original.organizationName,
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
        { name: "Дата на регистрация", filterButton: true },
        { name: "Статус", filterButton: true },
        { name: "Име на потребител", filterButton: true },
        { name: "Име на лице", filterButton: true },
        { name: "Електронна поща", filterButton: true },
        { name: "Позиция", filterButton: true },
        { name: "Организация", filterButton: true }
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
    saveAs(blob, `История_на_Потребителски_заявки_${getFormattedDateNow()}.xlsx`);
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
    data: { data = [] } = {},
    isRefetching,
    isLoading,
  } = useQuery<UserRequestsHistoryApiResponse>({
    queryKey: ["user-requests-history-list"],
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const fetchURL = new URL(
        window.config?.API_URL + "/bff/UserRequests/GetAllHistory",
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
        header: "Дата на регистрация",
        filterVariant: "datetime",
        sortingFn: "datetime",
        muiFilterDateTimePickerProps: {
          format: "DD.MM.YYYY HH:mm:ss",
          ampm: false,
        },
        Cell: ({ cell }) =>
          dayjs(cell.getValue<Date>()).format("DD.MM.YYYY HH:mm:ss"),
      },
      {
        accessorKey: "requeststatus",
        header: "Статус",
        Cell: ({ row }) =>
          row.original.requeststatus == 2
            ? <Chip size="small" color="success"
              sx={{
                backgroundColor: 'success.light',
                color: 'success.contrastText',
              }}
              label={"Одобрена"} />
            : row.original.requeststatus == 3
              ? <Chip size="small" sx={{
                backgroundColor: 'error.light',
                color: 'error.contrastText',

              }} label={"Отказана"} />
              : ''
      },
      {
        accessorFn: (row) => row.decisionDate ? new Date(row.decisionDate) : null,
        id: "decisionDate",
        header: "Дата на обработка",
        filterVariant: "datetime",
        sortingFn: "datetime",
        muiFilterDateTimePickerProps: {
          format: "DD.MM.YYYY HH:mm:ss",
          ampm: false,
        },
        Cell: ({ cell }) => {
          const value = cell.getValue<Date | null>();
          return value
            ? dayjs(value).format("DD.MM.YYYY HH:mm:ss")
            : "—";
        },
      },
      { accessorKey: "username", header: "Име на потребителя" },
      { accessorKey: "personname", header: "Име на лице" },
      { accessorKey: "organizationName", header: "Организация" },
      { accessorKey: "jobtitle", header: "Позиция" },
      { accessorKey: "email", header: "Електронна поща" },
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
    renderDetailPanel: ({ row }) => {
      const status = row.original.requeststatus;
      const isExternal = row.original.externalflag === 1;
      const statusChip = status === 2
        ? <Chip size="small" color="success" label="Одобрена" />
        : status === 3
          ? <Chip size="small" color="error" label="Отказана" />
          : null;

      return (
        <Box sx={{ maxWidth: 1400, mx: "auto", p: 2 }}>
          <Card sx={{ boxShadow: 4, borderRadius: 2, backgroundColor: "background.paper" }}>
            <CardContent>
              <Typography variant="h6" color="primary" gutterBottom>
                Детайли за потребителя
              </Typography>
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
                <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                  <Typography variant="subtitle2" color="text.secondary">Статус:</Typography>
                  <Box sx={{ mt: 0.5 }}>{statusChip}</Box>
                </Box>
                <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
                  <Typography variant="subtitle2" color="text.secondary">Дата на обработка:</Typography>
                  <Typography variant="body1">
                    {row.original.decisionDate
                      ? dayjs(row.original.decisionDate).format("DD.MM.YYYY HH:mm:ss")
                      : "—"}
                  </Typography>
                </Box>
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
          { label: "ЕИТ", icon: <AppsIcon fontSize="small" />, to: "/pages/eit" },
          { label: "История на заявки за регистрация", icon: <HistoryIcon fontSize="small" /> },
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
        <HistoryIcon />
        &nbsp;История на заявки за регистрация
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
    </div>
  );
};

export default EITUserRequestsHistoryPage;
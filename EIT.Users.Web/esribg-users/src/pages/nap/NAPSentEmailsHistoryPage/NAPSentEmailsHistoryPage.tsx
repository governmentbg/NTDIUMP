import React, { useMemo, useState } from "react";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
  MRT_Row,
} from "material-react-table";
import {
  Box,
  Button,
  Typography,
  Divider,
  Menu,
  MenuItem,
  Card,
  CardContent,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { MRT_Localization_BG } from "material-react-table/locales/bg";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import HistoryIcon from "@mui/icons-material/History";
import AppsIcon from "@mui/icons-material/Apps";
import BreadcrumbsWithIcons from "../../../components/BreadcrumbsWithIcons";
import { getFormattedDateNow } from "../../../utils/common";
import { fetchAuth } from "../../../utils/fetchAuthGlobal";

interface SentEmail {
  id: string;
  recipient: string;
  subject: string;
  body: string;
  sentDate: string;
  status: number;
  errorMessage: string | null;
  createdAt: string;
}

export default function NAPSentEmailsHistoryPage() {
  const theme = useTheme();

  const {
    data: { data = [] } = {},
    isLoading,
  } = useQuery<{ data: SentEmail[] }>({
    queryKey: ["nap-sent-emails-history"],
    queryFn: async () => {
      const res = await fetchAuth(window.config?.API_URL + "/bff/Emails/GetAllNAPSentEmailsHistory");
      return res.json();
    },
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<MRT_ColumnDef<SentEmail>[]>(
    () => [
      { accessorKey: "recipient", header: "Получател", size: 250 },
      { accessorKey: "subject", header: "Тема", size: 250 },
      {
        accessorKey: "sentDate",
        header: "Дата на изпращане",
        size: 200,
        Cell: ({ cell }) => new Date(cell.getValue<string>()).toLocaleString("bg-BG"),
      },
      {
        accessorKey: "status",
        header: "Статус",
        size: 150,
        Cell: ({ cell }) => (
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: cell.getValue<number>() === 1 ? "success.main" : "error.main",
            }}
          >
            {cell.getValue<number>() === 1 ? "Изпратен" : "Грешка"}
          </Typography>
        ),
      },
      {
        accessorKey: "errorMessage",
        header: "Грешка",
        size: 300,
        Cell: ({ cell }) => cell.getValue<string | null>() ?? "—",
      },
    ],
    []
  );

  const statusLabel = (s: number) => (s === 1 ? "Изпратен" : "Грешка");

  const exportPdf = (rows: MRT_Row<SentEmail>[]) => {
    const doc = new jsPDF({ orientation: "landscape" });
    autoTable(doc, {
      head: [["Получател", "Тема", "Дата", "Статус", "Грешка"]],
      body: rows.map((r) => [
        r.original.recipient,
        r.original.subject,
        new Date(r.original.sentDate).toLocaleString("bg-BG"),
        statusLabel(r.original.status),
        r.original.errorMessage ?? "",
      ]),
    });
    doc.save(`SentEmails_${getFormattedDateNow()}.pdf`);
  };

  const exportExcel = async (rows: MRT_Row<SentEmail>[]) => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Sent Emails");
    ws.addRow(["Получател", "Тема", "Дата", "Статус", "Грешка"]);
    rows.forEach((r) =>
      ws.addRow([
        r.original.recipient,
        r.original.subject,
        new Date(r.original.sentDate).toLocaleString("bg-BG"),
        statusLabel(r.original.status),
        r.original.errorMessage ?? "",
      ])
    );
    const buffer = await wb.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `SentEmails_${getFormattedDateNow()}.xlsx`);
  };

  const ExportDropdown = ({
    rows,
    label,
    disabled,
  }: {
    rows: MRT_Row<SentEmail>[];
    label: string;
    disabled: boolean;
  }) => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const handleClose = () => setAnchorEl(null);

    return (
      <>
        <Button
          variant="outlined"
          sx={{ textTransform: "none", minWidth: 220 }}
          startIcon={<FileDownloadIcon />}
          endIcon={<ArrowDropDownIcon />}
          onClick={(e) => setAnchorEl(e.currentTarget)}
          disabled={disabled}
        >
          {label}
        </Button>
        <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
          <MenuItem onClick={() => { exportPdf(rows); handleClose(); }}>Експорт в PDF</MenuItem>
          <MenuItem onClick={() => { exportExcel(rows); handleClose(); }}>Експорт в Excel</MenuItem>
        </Menu>
      </>
    );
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
    enableRowActions: false,
    initialState: {
      columnSizing: {
        "mrt-row-actions": 100,
      },
      sorting: [{ id: "sentDate", desc: true }],
      showColumnFilters: false,
      showGlobalFilter: false,
      density: "compact",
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
    renderTopToolbarCustomActions: ({ table }) => {
      const allRows = table.getPrePaginationRowModel().rows;
      const pageRows = table.getRowModel().rows;
      const selectedRows = table.getSelectedRowModel().rows;
      const hasSelection = table.getIsSomeRowsSelected() || table.getIsAllRowsSelected();

      return (
        <Box sx={{ display: "flex", gap: "16px", padding: "8px", flexWrap: "wrap" }}>
          <ExportDropdown label="Експорт (всички редове)" rows={allRows} disabled={!allRows.length} />
          <ExportDropdown label="Експорт (на страницата)" rows={pageRows} disabled={!pageRows.length} />
          <ExportDropdown label="Експорт (маркирани редове)" rows={selectedRows} disabled={!hasSelection} />
        </Box>
      );
    },
    renderDetailPanel: ({ row }) => (
      <Box sx={{ maxWidth: 800, mx: "auto", p: 1 }}>
        <Card sx={{ boxShadow: 3, borderRadius: 0, backgroundColor: "background.paper" }}>
          <CardContent sx={{ p: 1 }}>
            <Typography variant="subtitle1" color="primary" gutterBottom>
              Съдържание на имейл
            </Typography>
            <Divider sx={{ mb: 1 }} />

            <Table size="small" sx={{ border: 1, mr: 3, borderColor: "divider" }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: "bold", py: 0.5, px: 1, borderRight: 1, borderColor: "divider" }}>
                    До
                  </TableCell>
                  <TableCell sx={{ fontWeight: "bold", py: 0.5, px: 1, borderRight: 1, borderColor: "divider" }}>
                    Тема
                  </TableCell>
                  <TableCell sx={{ fontWeight: "bold", py: 0.5, px: 1, borderColor: "divider" }}>
                    Дата
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell sx={{ py: 0.5, px: 1, borderRight: 1, borderColor: "divider" }}>
                    {row.original.recipient}
                  </TableCell>
                  <TableCell sx={{ py: 0.5, px: 1, borderRight: 1, borderColor: "divider" }}>
                    {row.original.subject}
                  </TableCell>
                  <TableCell sx={{ py: 0.5, px: 1, borderColor: "divider" }}>
                    {new Date(row.original.sentDate).toLocaleString("bg-BG")}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>

            <Divider sx={{ my: 1 }} />
            <Box
              sx={{
                backgroundColor: theme.palette.mode === "dark" ? "#121212" : "#fff",
                p: 2,
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                minHeight: "200px",
              }}
              dangerouslySetInnerHTML={{ __html: row.original.body }}
            />
          </CardContent>
        </Card>
      </Box>
    ),
  });

  return (
    <div>
      <BreadcrumbsWithIcons
        items={[
          { label: "НТД", icon: <AppsIcon fontSize="small" />, to: "/pages/nap" },
          { label: "История на изпратени имейли", icon: <HistoryIcon fontSize="small" /> },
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
        &nbsp;История на изпратени имейли
      </Typography>
      <Divider />

      <Box sx={{ marginTop: "16px", pb: 6 }}>
        <MaterialReactTable table={table} />
      </Box>
    </div>
  );
}
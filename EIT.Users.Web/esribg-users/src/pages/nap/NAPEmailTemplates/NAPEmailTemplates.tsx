import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
  MRT_Row,
} from "material-react-table";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import ModeEditIcon from "@mui/icons-material/ModeEdit";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  Box,
  ListItemText,
  Button,
  Typography,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Menu,
  MenuItem,
  TableCell,
  TableBody,
  Table,
  TableHead,
  TableRow,
  Card,
  CardContent,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useAuth } from "../../../context/AuthContext";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { MRT_Localization_BG } from "material-react-table/locales/bg";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import EmailIcon from "@mui/icons-material/Email";
import AppsIcon from "@mui/icons-material/Apps";
import BreadcrumbsWithIcons from "../../../components/BreadcrumbsWithIcons";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { getFormattedDateNow } from "../../../utils/common";
import { DeleteConfirmDialog } from "../../../components/DeleteConfirmDialog";
import { fetchAuth } from "../../../utils/fetchAuthGlobal";

interface EmailTemplate {
  id: string;
  code: string;
  name: string;
  subject: string;
  body: string;
}

const NAPEmailTemplatesPage = () => {
  const theme = useTheme();

  const [openModal, setOpenModal] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState<EmailTemplate | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    data: { data = [] } = {},
    refetch,
  } = useQuery<{ data: EmailTemplate[] }>({
    queryKey: ["nap-email-templates"],
    queryFn: async () => {
      const res = await fetchAuth(window.config?.API_URL + "/bff/Emails/GetAllNAPEmailTemplates");
      return res.json();
    },
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<MRT_ColumnDef<EmailTemplate>[]>(
    () => [
      { accessorKey: "code", header: "Код" },
      { accessorKey: "name", header: "Име на шаблон" },
      { accessorKey: "subject", header: "Тема" },
      {
        accessorKey: "body",
        header: "Съдържание",
        Cell: ({ cell }) => {
          const plain = cell.getValue<string>().replace(/<[^>]*>/g, "");
          return (
            <Typography variant="body2" noWrap sx={{ maxWidth: 400 }}>
              {plain.length > 120 ? plain.slice(0, 120) + "…" : plain}
            </Typography>
          );
        },
      },
    ],
    []
  );

  const table = useMaterialReactTable({
    columns,
    data,
    localization: MRT_Localization_BG,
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
    renderDetailPanel: ({ row }) => (
      <Box sx={{ p: 2 }}>
        <Card sx={{ boxShadow: 3, borderRadius: 0, backgroundColor: "background.paper" }}>
          <CardContent sx={{ p: 1.5 }}>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              {row.original.name} — преглед на съдържанието
            </Typography>
            <Divider sx={{ mb: 1.5 }} />
            <Box
              sx={{ "& *": { maxWidth: "100%" } }}
              dangerouslySetInnerHTML={{ __html: row.original.body }}
            />
          </CardContent>
        </Card>
      </Box>
    ),
    renderRowActionMenuItems: ({ row, closeMenu }) => [
      <MenuItem
        key="edit"
        sx={{
          color: 'primary.main',
          '&:hover': { backgroundColor: 'primary.light', color: 'primary.contrastText' },
        }}
        onClick={() => { closeMenu(); handleEdit(row.original); }}
      >
        <ModeEditIcon fontSize="small" />&nbsp;Редактирай
      </MenuItem>,
      <MenuItem
        key="delete"
        sx={{
          color: 'error.main',
          '&:hover': { backgroundColor: 'error.light', color: 'error.contrastText', '& svg': { color: 'error.contrastText' } },
        }}
        onClick={() => { closeMenu(); handleDeleteClick({ id: row.original.id, name: row.original.name }); }}
      >
        <DeleteIcon fontSize="small" />&nbsp;Изтрий
      </MenuItem>,
    ],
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
          <Button
            variant="contained"
            color="success"
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            Нов шаблон
          </Button>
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
        </Box>)
    },
  });

  const ExportDropdown = ({
    rows,
    label,
    disabled,
  }: {
    rows: MRT_Row<EmailTemplate>[];
    label: string;
    disabled: boolean;
  }) => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleExport = (format: "pdf" | "excel") => {
      if (format === "pdf") exportPdf(rows);
      else exportExcel(rows);
      setAnchorEl(null);
    };

    return (
      <>
        <Button
          variant="outlined"
          startIcon={<FileDownloadIcon />}
          endIcon={<ArrowDropDownIcon />}
          onClick={(e) => setAnchorEl(e.currentTarget)}
          disabled={disabled}
        >
          {label}
        </Button>
        <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
          <MenuItem onClick={() => handleExport("pdf")}>Експорт в PDF</MenuItem>
          <MenuItem onClick={() => handleExport("excel")}>Експорт в Excel</MenuItem>
        </Menu>
      </>
    );
  };

  const exportPdf = (rows: MRT_Row<EmailTemplate>[]) => {
    const doc = new jsPDF({ orientation: "landscape" });

    doc.setFont("Roboto_Condensed-Regular");

    const tableHeaders = [
      "Код",
      "Име",
      "Тема",
      "Съдържание",
    ];

    const tableData = rows.map((row) => [
      row.original.code,
      row.original.name,
      row.original.subject,
      row.original.body,
    ]);

    autoTable(doc, {
      tableWidth: "auto",
      margin: { left: 5, right: 5 },
      head: [tableHeaders],
      body: tableData,
      styles: { font: "Roboto_Condensed-Regular", fontSize: 8 },
      headStyles: {
        font: "Roboto_Condensed-Regular",
        fontStyle: "normal",
        fontSize: 9,
        fillColor: [220, 220, 220],
        textColor: 20,
      },
      bodyStyles: { font: "Roboto_Condensed-Regular" },
    });

    doc.save(`EmailTemplates_${getFormattedDateNow()}.pdf`);
  };

  const exportExcel = async (rows: MRT_Row<EmailTemplate>[]) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Имейл_шаблони");

    let tableRows = new Array();
    rows.forEach((row) => {
      tableRows.push([
        row.original.code,
        row.original.name,
        row.original.subject,
        row.original.body,
      ]);
    });

    worksheet.addTable({
      name: "EmailTemplates",
      ref: "A1",
      headerRow: true,
      style: {
        theme: "TableStyleMedium2",
        showRowStripes: true,
      },
      columns: [
        { name: "Код", filterButton: true },
        { name: "Име", filterButton: true },
        { name: "Тема", filterButton: true },
        { name: "Съдържание", filterButton: true },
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
    saveAs(blob, `EmailTemplates_${getFormattedDateNow()}.xlsx`);
  };

  const handleCreate = () => {
    setCurrentTemplate({ id: "", code: "", name: "", subject: "", body: "" });
    setOpenModal(true);
  };

  const handleEdit = (template: EmailTemplate) => {
    setCurrentTemplate(template);
    setOpenModal(true);
  };

  const handleSave = async () => {
    if (!currentTemplate) return;
    setIsSaving(true);
    try {
      const url = currentTemplate.id
        ? "/bff/Emails/UpdateEmailTemplate"
        : "/bff/Emails/CreateNAPEmailTemplate";
      await fetchAuth(window.config?.API_URL + url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentTemplate),
      });
      await refetch();
      setOpenModal(false);
    } finally {
      setIsSaving(false);
    }
  };

  const placeholders = [
    {
      key: "{{UserName}}",
      label: "Име на потребителя",
      description: "Показва името на получателя (пример: Иван Иванов)",
      example: "Здравей, {{UserName}}!",
    },
    {
      key: "{{UserEmail}}",
      label: "Имейл на потребителя",
      description: "Имейл адресът, с който е регистриран потребителят.",
      example: "Вашият имейл е {{UserEmail}}",
    },
    {
      key: "{{ResetPasswordLink}}",
      label: "Линк за смяна на парола",
      description: "Динамичен линк за възстановяване на паролата.",
      example: "Натиснете тук: {{ResetPasswordLink}}",
    },
    {
      key: "{{LoginLink}}",
      label: "Линк за вход",
      description: "Добавя линк към страницата за вход в системата.",
      example: "Влез в системата тук: {{LoginLink}}",
    },
  ];

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [openHelp, setOpenHelp] = useState(false);
  const quillRef = useRef<any>(null);

  const openMenu = Boolean(anchorEl);

  const handleInsert = (ph: string) => {
    setAnchorEl(null);
    const editor = quillRef.current?.getEditor?.();
    if (editor) {
      const range = editor.getSelection();
      if (range) {
        editor.insertText(range.index, ph);
      } else {
        editor.insertText(editor.getLength(), ph);
      }
    } else {
      setCurrentTemplate((prev) => prev && { ...prev, body: (prev.body || "") + " " + ph });
    }
  };

  const handleDeleteClick = (template: any) => {
    setSelectedTemplate(template);
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedTemplate) return;
    setIsDeleting(true);
    try {
      await fetchAuth(
        `${window.config?.API_URL}/bff/Emails/DeleteEmailTemplate/${selectedTemplate.id}`,
        { method: "DELETE" }
      );
      await refetch();
      setOpenDeleteModal(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Box>
      <BreadcrumbsWithIcons
        items={[
          { label: "НТД", icon: <AppsIcon fontSize="small" />, to: "/pages/nap" },
          { label: "Имейл шаблони", icon: <EmailIcon fontSize="small" /> },
        ]}
      />
      <Typography variant="h6" fontWeight="bold" sx={{ mb: 1, display: "flex", alignItems: "center" }}>
        <EmailIcon sx={{ mr: 1 }} /> Имейл шаблони
      </Typography>
      <Divider />
      <Box sx={{ mt: 2 }}>
        <MaterialReactTable table={table} />
      </Box>
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {currentTemplate?.id ? "Редактиране на шаблон" : "Нов шаблон"}
        </DialogTitle>
        <DialogContent dividers>
          <TextField
            label="Код"
            fullWidth
            size="small"
            margin="normal"
            value={currentTemplate?.code || ""}
            onChange={(e) =>
              setCurrentTemplate((prev) => prev && { ...prev, code: e.target.value })
            }
            disabled={!!currentTemplate?.id}
          />
          <TextField
            label="Име"
            fullWidth
            size="small"
            margin="normal"
            value={currentTemplate?.name || ""}
            onChange={(e) =>
              setCurrentTemplate((prev) => prev && { ...prev, name: e.target.value })
            }
          />
          <TextField
            label="Тема"
            fullWidth
            size="small"
            margin="normal"
            value={currentTemplate?.subject || ""}
            onChange={(e) =>
              setCurrentTemplate((prev) => prev && { ...prev, subject: e.target.value })
            }
          />
          <Typography sx={{ mt: 2 }}>Съдържание</Typography>
          <Divider sx={{ mb: 1 }} />
          <Button
            size="small"
            variant="text"
            onClick={(e) => setAnchorEl(e.currentTarget)}
          >
            Вмъкни маркер
          </Button>&nbsp;
          <Button
            size="small"
            variant="text"
            startIcon={<HelpOutlineIcon />}
            onClick={() => setOpenHelp(true)}
          >
            Помощ за маркери
          </Button>
          <Menu
            anchorEl={anchorEl}
            open={openMenu}
            onClose={() => setAnchorEl(null)}
            PaperProps={{
              sx: { width: 360, maxHeight: 400 },
            }}
          >
            <Typography variant="subtitle2" sx={{ p: 1.5, pb: 0 }}>
              Маркери
            </Typography>
            <Divider sx={{ mb: 1 }} />
            {placeholders.map((ph) => (
              <MenuItem
                key={ph.key}
                onClick={() => handleInsert(ph.key)}
                sx={{ alignItems: "flex-start", whiteSpace: "normal" }}
              >
                <ListItemText
                  primary={
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {ph.key} — {ph.label}
                    </Typography>
                  }
                  secondary={
                    <Typography variant="body2" color="text.secondary">
                      {ph.description}
                    </Typography>
                  }
                />
              </MenuItem>
            ))}
          </Menu>
          <ReactQuill
            theme="snow"
            value={currentTemplate?.body || ""}
            onChange={(value: any) =>
              setCurrentTemplate((prev) => prev && { ...prev, body: value })
            }
            style={{
              height: 250,
              backgroundColor:
                theme.palette.mode === "dark" ? "#121212" : "#fff",
            }}
          />
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 1, display: "block" }}
          >
            <i>Използвай маркерите, за да вмъкваш динамични стойности при изпращане на имейли.</i>
          </Typography>
          <Dialog
            open={openHelp}
            onClose={() => setOpenHelp(false)}
            maxWidth="md"
            fullWidth
          >
            <DialogTitle>Описание на маркерите</DialogTitle>
            <DialogContent dividers>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell><b>Маркер</b></TableCell>
                    <TableCell><b>Описание</b></TableCell>
                    <TableCell><b>Пример</b></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {placeholders.map((ph) => (
                    <TableRow key={ph.key}>
                      <TableCell>
                        <Typography sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                          {ph.key}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {ph.label}
                        </Typography>
                      </TableCell>
                      <TableCell>{ph.description}</TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {ph.example}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenHelp(false)}>Затвори</Button>
            </DialogActions>
          </Dialog>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenModal(false)}>Отказ</Button>
          <Button
            onClick={handleSave}
            color="success"
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={isSaving}
          >
            Запази
          </Button>
        </DialogActions>
      </Dialog>
      <DeleteConfirmDialog
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        itemName={selectedTemplate?.name}
        isDeleting={isDeleting}
      />
    </Box>
  );
};

export default NAPEmailTemplatesPage;
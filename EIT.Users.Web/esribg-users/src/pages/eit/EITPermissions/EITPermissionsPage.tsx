import React, { useState, useEffect, useMemo } from "react";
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
import { useTheme } from "@mui/material/styles";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import SaveIcon from '@mui/icons-material/Save';
import LockIcon from '@mui/icons-material/Lock';
import ModeEditIcon from '@mui/icons-material/Mode';
import {
  Typography,
  Divider,
  Box,
  Button,
  TextField,
  MenuItem,
  DialogTitle,
  DialogContent,
  DialogActions,
  Dialog,
} from "@mui/material";
import Menu from "@mui/material/Menu";
import dayjs from "dayjs";
import "dayjs/locale/bg";
import {
  getFormattedDateNow,
  IMG_MTC_LOGO_BASE64,
} from "../../../utils/common";
import { Permission, PermissionApiResponse } from "../../../types/permissions";
import BreadcrumbsWithIcons from "../../../components/BreadcrumbsWithIcons";
import AppsIcon from '@mui/icons-material/Apps';
import { fetchAuth } from "../../../utils/fetchAuthGlobal";

dayjs.locale("bg");

const EITPermissionsPage = () => {
  const [formErrors, setFormErrors] = useState<{
    code?: string;
    name?: string;
    description?: string;
  }>({});
  const theme = useTheme();
  const customStyles = {
    control: (base: any, state: any) => ({
      ...base,
      backgroundColor: theme.palette.background.paper,
      borderColor: state.isFocused
        ? theme.palette.primary.main
        : theme.palette.divider,
      boxShadow: state.isFocused
        ? `0 0 0 2px ${theme.palette.primary.main}33`
        : "none",
      "&:hover": {
        borderColor: theme.palette.primary.main,
      },
      color: theme.palette.text.primary,
    }),
    menu: (base: any) => ({
      ...base,
      backgroundColor: theme.palette.background.paper,
      zIndex: 9999,
    }),
    menuPortal: (base: any) => ({
      ...base,
      zIndex: 9999,
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isSelected
        ? theme.palette.primary.main
        : state.isFocused
          ? theme.palette.action.hover
          : "transparent",
      color: state.isSelected
        ? theme.palette.primary.contrastText
        : theme.palette.text.primary,
      "&:hover": {
        backgroundColor: theme.palette.action.hover,
      },
    }),
    multiValue: (base: any) => ({
      ...base,
      backgroundColor: theme.palette.primary.light,
      color: theme.palette.primary.contrastText,
    }),
    multiValueLabel: (base: any) => ({
      ...base,
      color: theme.palette.primary.contrastText,
    }),
    multiValueRemove: (base: any) => ({
      ...base,
      color: theme.palette.primary.contrastText,
      ':hover': {
        backgroundColor: theme.palette.primary.dark,
        color: theme.palette.primary.contrastText,
      },
    }),
    placeholder: (base: any) => ({
      ...base,
      color: theme.palette.text.disabled,
    }),
    input: (base: any) => ({
      ...base,
      color: theme.palette.text.primary,
    }),
  };

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleExportPdf = (rows: MRT_Row<Permission>[]) => {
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
    doc.text("Привилегии", pageWidth / 2, blueBarY + 9, { align: "center" });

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
      "Име",
      "Описание",
    ];

    const tableData = rows.map((row) => [
      row.original.name,
      row.original.description,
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

    doc.save(`Привилегии_${getFormattedDateNow()}.pdf`);
  };

  const handleExportExcel = async (rows: MRT_Row<Permission>[]) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Привилегии");

    let tableRows = new Array();
    rows.forEach((row) => {
      tableRows.push([
        row.original.code,
        row.original.name,
        row.original.description,
      ]);
    });

    worksheet.addTable({
      name: "PermissionsTable",
      ref: "A1",
      headerRow: true,
      style: {
        theme: "TableStyleMedium2",
        showRowStripes: true,
      },
      columns: [
        { name: "Код", filterButton: true },
        { name: "Име", filterButton: true },
        { name: "Описание", filterButton: true },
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
    saveAs(blob, `Привилегии_${getFormattedDateNow()}.xlsx`);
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

  useEffect(() => {
  }, []);

  const {
    data: { data = [], meta } = {},
    isError,
    isRefetching,
    isLoading,
    refetch,
  } = useQuery<PermissionApiResponse>({
    queryKey: ["permissions-list"],
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const fetchURL = new URL(
        window.config?.API_URL + "/bff/Permissions/GetAllEIT",
        window.location.origin
      );

      const response = await fetchAuth(fetchURL.href);
      const json = await response.json();

      return json;
    },
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<MRT_ColumnDef<Permission>[]>(
    () => [
      { accessorKey: "code", header: "Код", size: 200 },
      { accessorKey: "name", header: "Име", size: 500 },
      { accessorKey: "description", header: "Описание", size: 500 },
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
        onClick={() => { closeMenu(); handleEditOpen(row.original); }}
      >
        <ModeEditIcon fontSize="small" />&nbsp;Редактиране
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
          {/*<Button onClick={() => handleCreateOpen()} color="success"><AddIcon /> Нова</Button>*/}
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

  const [openEditModal, setOpenEditModal] = useState(false);
  const [editRole, setEditRole] = useState<Permission | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const validateForm = () => {
    const errors: typeof formErrors = {};

    if (!editRole?.code?.trim()) {
      errors.code = "Кодът е задължителен";
    }

    if (!editRole?.name?.trim()) {
      errors.name = "Името е задължително";
    }

    if (!editRole?.description?.trim()) {
      errors.description = "Описанието е задължително";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEditOpen = (role: Permission) => {
    setFormErrors({});
    setEditRole(role);
    setOpenEditModal(true);
  };

  //const handleCreateOpen = () => {
  //  setEditRole({ id: "", code: "", name: "", description: "" });
  //  setFormErrors({});
  //  setOpenEditModal(true);
  //};

  const handleEditClose = () => {
    setOpenEditModal(false);
    setEditRole(null);
  };

  const handleEditSubmit = async () => {
    if (!editRole) return;

    if (!validateForm()) return;

    setIsSaving(true);
    try {
      const method = "POST";
      const url = editRole.id
        ? `/bff/Permissions/UpdatePermission`
        : `/bff/Permissions/CreateEITPermission`;
      const fetchURL = new URL(
        window.config?.API_URL + url,
        window.location.origin
      );

      const res = await fetchAuth(fetchURL.href, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editRole),
      });

      if (!res.ok) throw new Error("Failed to save role");
      await refetch();
      setOpenEditModal(false);
      setEditRole(null);
    } catch (error) {
      alert("Error saving role: " + (error as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  /*const handleDelete = async (role: Permission) => {
    if (!window.confirm(`Сигурни ли сте, че искате да изтриете привилегия: ${role.name}?`))
      return;

    try {
      const res = await fetchAuth(`/bff/Permissions/Delete/${role.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete role");
      await refetch();
    } catch (error) {
      alert("Error deleting permission: " + (error as Error).message);
    }
  };*/
  return (
    <div>
      <BreadcrumbsWithIcons
        items={[
          { label: "ЕИТ", icon: <AppsIcon fontSize="small" />, to: "/pages/eit" },
          { label: "Привилегии", icon: <LockIcon fontSize="small" /> },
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
        <LockIcon />
        &nbsp;Привилегии
      </Typography>
      <Divider />
      <Box
        sx={{
          marginTop: "16px",
          pb: 6,
        }}
      >
        <MaterialReactTable table={table} />
        <Dialog open={openEditModal} onClose={handleEditClose} maxWidth="sm" fullWidth>
          <DialogTitle>{editRole?.id ? "Редактиране на привилегия" : "Добавяне на нова привилегия"}</DialogTitle>
          <DialogContent dividers>
            <TextField
              fullWidth
              size="small"
              margin="normal"
              label="Код"
              value={editRole?.code || ""}
              error={!!formErrors.code}
              helperText={formErrors.code}
              onChange={(e) =>
                setEditRole((prev) => (prev ? { ...prev, code: e.target.value } : null))
              }
              slotProps={{
                input: {
                  readOnly: true
                }
              }}
            />
            <TextField
              fullWidth
              size="small"
              margin="normal"
              label="Име"
              value={editRole?.name || ""}
              error={!!formErrors.name}
              helperText={formErrors.name}
              onChange={(e) =>
                setEditRole((prev) => (prev ? { ...prev, name: e.target.value } : null))
              }
            />
            <TextField
              fullWidth
              size="small"
              margin="normal"
              label="Описание"
              value={editRole?.description || ""}
              error={!!formErrors.description}
              helperText={formErrors.description}
              onChange={(e) =>
                setEditRole((prev) => (prev ? { ...prev, description: e.target.value } : null))
              }
            />
          </DialogContent>
          <DialogActions>
            <Button size="small" onClick={handleEditClose} disabled={isSaving}>
              Отказ
            </Button>
            <Button color="success" size="small" onClick={handleEditSubmit} disabled={isSaving} variant="contained">
              <SaveIcon /> Запази
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </div>
  );
};

export default EITPermissionsPage;
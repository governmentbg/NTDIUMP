import React, { useMemo } from "react";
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
import CategoryIcon from "@mui/icons-material/Category";
import AppsIcon from "@mui/icons-material/Apps";
import {
  Typography,
  Divider,
  Box,
  Button,
  MenuItem,
} from "@mui/material";
import Menu from "@mui/material/Menu";
import dayjs from "dayjs";
import "dayjs/locale/bg";
import { getFormattedDateNow, IMG_MTC_LOGO_BASE64 } from "../../../utils/common";
import { NAPOrganizationType } from "../../../types/napOrganizationTypes";
import BreadcrumbsWithIcons from "../../../components/BreadcrumbsWithIcons";
import { fetchAuth } from "../../../utils/fetchAuthGlobal";

dayjs.locale("bg");

const NAPOrganizationTypesPage = () => {

  const handleExportPdf = (rows: MRT_Row<NAPOrganizationType>[]) => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const euBlue: [number, number, number] = [1, 91, 148];
    const euAccent: [number, number, number] = [200, 220, 235];
    const lightGray: [number, number, number] = [245, 247, 250];

    doc.setFont("Roboto_Condensed-Regular");

    const logoBarHeight = 20;
    doc.setFillColor("#fff");
    doc.rect(0, 0, pageWidth, logoBarHeight, "F");

    doc.addImage(IMG_MTC_LOGO_BASE64, "PNG", 6, 2, 74, 17);

    const blueBarY = logoBarHeight;
    const blueBarHeight = 18;
    doc.setFillColor(...euBlue);
    doc.rect(0, blueBarY, pageWidth, blueBarHeight, "F");

    doc.setFillColor(...euAccent);
    doc.rect(0, blueBarY + blueBarHeight, pageWidth, 2, "F");

    doc.setTextColor(255);
    doc.setFontSize(14);
    doc.text("Типове организации (НТД)", pageWidth / 2, blueBarY + 9, { align: "center" });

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

    autoTable(doc, {
      startY: blueBarY + blueBarHeight + 5,
      head: [["#", "Наименование"]],
      body: rows.map((row, i) => [i + 1, row.original.name]),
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
        valign: "bottom",
      },
      headStyles: {
        fillColor: euBlue,
        textColor: 255,
        fontSize: 9,
        fontStyle: "normal",
        halign: "left",
        valign: "bottom",
      },
      alternateRowStyles: { fillColor: lightGray },
      didDrawPage: (data) => {
        doc.setDrawColor(220);
        doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text("Министерство на транспорта и съобщенията", 14, pageHeight - 8);
        doc.text(
          `Страница ${doc.getCurrentPageInfo().pageNumber}`,
          pageWidth / 2,
          pageHeight - 8,
          { align: "center" }
        );
      },
    });

    doc.save(`Типове_организации_НТД_${getFormattedDateNow()}.pdf`);
  };

  const handleExportExcel = async (rows: MRT_Row<NAPOrganizationType>[]) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Типове организации");

    worksheet.addTable({
      name: "OrgTypesTable",
      ref: "A1",
      headerRow: true,
      style: { theme: "TableStyleMedium2", showRowStripes: true },
      columns: [
        { name: "#", filterButton: true },
        { name: "Наименование", filterButton: true },
      ],
      rows: rows.map((row, i) => [i + 1, row.original.name]),
    });

    worksheet.columns.forEach((col) => (col.width = 30));
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      `Типове_организации_НТД_${getFormattedDateNow()}.xlsx`
    );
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

    return (
      <>
        <Button
          variant="outlined"
          sx={{ textTransform: "none", minWidth: 220 }}
          onClick={(e) => setAnchorEl(e.currentTarget)}
          disabled={disabled}
          startIcon={<FileDownloadIcon />}
          endIcon={<ArrowDropDownIcon />}
        >
          {label}
        </Button>
        <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
          <MenuItem onClick={() => { handleExportPdf(rows); setAnchorEl(null); }}>
            Експорт в PDF
          </MenuItem>
          <MenuItem onClick={() => { handleExportExcel(rows); setAnchorEl(null); }}>
            Експорт в Excel
          </MenuItem>
        </Menu>
      </>
    );
  };

  const {
    data = [],
    isLoading,
  } = useQuery<NAPOrganizationType[]>({
    queryKey: ["nap-org-types-list"],
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const fetchURL = new URL(
        window.config?.API_URL + "/bffnap/Organizations/GetAllOrganizationTypesOptions",
        window.location.origin
      );
      const response = await fetchAuth(fetchURL.href);
      return await response.json();
    },
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<MRT_ColumnDef<NAPOrganizationType>[]>(
    () => [
      {
        accessorKey: "id",
        header: "Код",
        size: 100,
        sortingFn: (a, b) => Number(a.original.id) - Number(b.original.id),
      },
      { accessorKey: "name", header: "Наименование", size: 600 },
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
    enableRowActions: false,
    state: { isLoading },
    initialState: {
      showColumnFilters: false,
      showGlobalFilter: false,
      density: "compact",
      sorting: [{ id: "id", desc: false }],
    },
    paginationDisplayMode: "pages",
    positionToolbarAlertBanner: "bottom",
    muiSearchTextFieldProps: { size: "small", variant: "outlined" },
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
    },
  });

  return (
    <div>
      <BreadcrumbsWithIcons
        items={[
          { label: "НТД", icon: <AppsIcon fontSize="small" />, to: "/pages/nap" },
          { label: "Типове организации", icon: <CategoryIcon fontSize="small" /> },
        ]}
      />
      <Typography
        variant="h6"
        component="h1"
        gutterBottom
        sx={{
          display: "flex",
          alignItems: "center",
          fontWeight: "bold",
          mt: 0,
        }}
      >
        <CategoryIcon />
        &nbsp;Типове организации
      </Typography>
      <Divider />
      <Box sx={{ marginTop: "16px", pb: 6 }}>
        <MaterialReactTable table={table} />
      </Box>
    </div>
  );
};

export default NAPOrganizationTypesPage;

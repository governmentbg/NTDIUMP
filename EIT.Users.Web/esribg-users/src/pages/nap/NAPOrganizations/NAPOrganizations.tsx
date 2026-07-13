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
import {
  Typography,
  Divider,
  Box,
  Button,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
  Tooltip,
  Menu,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";

import Avatar from "@mui/material/Avatar";
import BusinessIcon from "@mui/icons-material/Business";
import ModeEditIcon from "@mui/icons-material/ModeEdit";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import AppsIcon from "@mui/icons-material/Apps";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LanguageIcon from "@mui/icons-material/Language";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import SourceIcon from "@mui/icons-material/Source";

import BreadcrumbsWithIcons from "../../../components/BreadcrumbsWithIcons";
import dayjs from "dayjs";
import "dayjs/locale/bg";
import { getFormattedDateNow, IMG_MTC_LOGO_BASE64 } from "../../../utils/common";
import { fetchAuth } from "../../../utils/fetchAuthGlobal";
import EditOrgDialog, { SelectOpt } from "../../../components/EditOrgDialog";
import { OrgRecord } from "../../../types/organizations";
import makeAnimated from "react-select/animated";

dayjs.locale("bg");


interface OrganizationsApiResponse {
  data: OrgRecord[];
  meta?: any;
}

export interface DataClassOption {
  id: string;
  name: string;
}

export interface MunicipalityOption {
  id: string;
  name: string;
  regionId: string;
  regionName: string;
}

export interface TypeOption {
  id: string;
  name: string;
}

export interface LevelOption {
  id: string;
  name: string;
}

export interface StatusOption {
  id: string;
  name: string;
}

const NAPOrganizations = () => {
  const theme = useTheme();
  const animatedComponents = makeAnimated();
  const [openEditModal, setOpenEditModal] = useState(false);
  const [editOrg, setEditOrg] = useState<OrgRecord | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [types, setTypes] = useState<SelectOpt[]>([]);
  const [levels, setLevels] = useState<SelectOpt[]>([]);
  const [statuses, setStatuses] = useState<SelectOpt[]>([]);

  const [dataClasses, setDataClassesOptions] = useState<SelectOpt[]>([]);
  const [municipalities, setMunicipalitiesOptions] = useState<MunicipalityOption[]>([]);

  const {
    data: { data = [], meta } = {},
    isError,
    isRefetching,
    isLoading,
    refetch,
  } = useQuery<OrganizationsApiResponse>({
    queryKey: ["nap-organizations-list"],
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const fetchURL = new URL(
        window.config?.API_URL + "/bffnap/Organizations/GetAll",
        window.location.origin
      );
      const response = await fetchAuth(fetchURL.href);
      return await response.json();
    },
    placeholderData: keepPreviousData,
  });

  const handleExportPdf = (rows: MRT_Row<OrgRecord>[]) => {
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
    doc.text("Организации", pageWidth / 2, blueBarY + 9, { align: "center" });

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

    const tableHeaders = ["Наименование", "ЕИК/Булстат", "Тип", "Ниво", "Статус", "Имейл", "Телефон", "Адрес", "Описание"];
    const tableData = rows.map((r) => [
      r.original.name,
      r.original.idCode,
      r.original.organizationTypeDesc || "",
      r.original.organizationLevelDesc || "",
      r.original.organizationStatusDesc || "",
      r.original.email || "",
      r.original.phone || "",
      r.original.address || "",
      r.original.competencies || "",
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

    doc.save(`Организации_${getFormattedDateNow()}.pdf`);
  };

  const handleExportExcel = async (rows: MRT_Row<OrgRecord>[]) => {
    const workbook = new ExcelJS.Workbook();
    const ws = workbook.addWorksheet("Организации");

    const tableRows = rows.map((r) => [
      r.original.name,
      r.original.idCode,
      r.original.organizationTypeDesc || "",
      r.original.organizationLevelDesc || "",
      r.original.organizationStatusDesc || "",
      r.original.email || "",
      r.original.phone || "",
      r.original.address || "",
      r.original.competencies || "",
    ]);

    ws.addTable({
      name: "OrganizationsTable",
      ref: "A1",
      headerRow: true,
      style: { theme: "TableStyleMedium2", showRowStripes: true },
      columns: [
        { name: "Наименование" },
        { name: "ЕИК/Булстат" },
        { name: "Тип" },
        { name: "Ниво" },
        { name: "Статус" },
        { name: "Имейл" },
        { name: "Телефон" },
        { name: "Адрес" },
        { name: "Описание" },
      ],
      rows: tableRows,
    });

    ws.columns.forEach((col) => (col.width = 25));
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      `Организации_${getFormattedDateNow()}.xlsx`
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
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    return (
      <>
        <Button
          variant="outlined"
          startIcon={<FileDownloadIcon />}
          endIcon={<ArrowDropDownIcon />}
          sx={{ textTransform: "none", minWidth: 220 }}
          disabled={disabled}
          onClick={(e) => setAnchorEl(e.currentTarget)}
        >
          {label}
        </Button>
        <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
          <MenuItem
            onClick={() => {
              handleExportPdf(rows);
              setAnchorEl(null);
            }}
          >
            Експорт в PDF
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleExportExcel(rows);
              setAnchorEl(null);
            }}
          >
            Експорт в Excel
          </MenuItem>
        </Menu>
      </>
    );
  };

  useEffect(() => {
    fetchStatuses();
    fetchTypes();
    fetchLevels();
    fetchDataClasses();
    fetchMunicipalities();
  }, []);

  const columns = useMemo<MRT_ColumnDef<OrgRecord>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Наименование",
        size: 220,
        Cell: ({ cell }) => {
          const name = cell.getValue<string>() ?? "";
          const words = name.trim().split(/[\s\-–—]+/)
            .map((w) => w.replace(/^[^\p{L}\p{N}]+/u, ""))
            .filter((w) => w.length > 0);
          const initials = (words.length >= 2 ? words[0][0] + words[1][0] : words[0]?.[0] ?? "?").toUpperCase();
          let hash = 0;
          for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
          const colors = ["#2563EB", "#0F766E", "#7C3AED", "#EA580C", "#0369A1", "#15803D", "#B45309", "#be185d", "#0891B2", "#4338CA"];
          const bg = colors[Math.abs(hash) % colors.length];
          return (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Avatar sx={{ width: 26, height: 26, fontSize: "0.65rem", fontWeight: 700, bgcolor: bg, flexShrink: 0 }}>
                {initials}
              </Avatar>
              <Typography variant="body2">{name}</Typography>
            </Box>
          );
        },
      },
      { accessorKey: "idCode", header: "ЕИК/Булстат", size: 130 },
      { accessorKey: "organizationTypeDesc", header: "Тип", size: 160 },
      { accessorKey: "organizationLevelDesc", header: "Ниво", size: 130 },
      {
        accessorKey: "organizationStatusDesc",
        header: "Статус",
        size: 120,
        Cell: ({ cell }) => {
          const val = cell.getValue<string>();
          if (!val) return null;
          const isActive = val.toLowerCase().includes("актив");
          return (
            <Chip
              label={val}
              size="small"
              color={isActive ? "success" : "default"}
              variant="outlined"
              sx={{ height: 20, fontSize: "0.72rem" }}
            />
          );
        },
      },
      {
        id: "contact_info",
        header: "Контакт",
        size: 100,
        enableSorting: false,
        enableColumnFilter: false,
        Cell: ({ row }) => {
          const { email, phone, address } = row.original;
          if (!email && !phone && !address) return null;
          return (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              {email && (
                <Tooltip title={email} arrow>
                  <a href={`mailto:${email}`} style={{ color: "inherit", display: "flex" }}>
                    <EmailIcon sx={{ fontSize: 15, color: "text.secondary" }} />
                  </a>
                </Tooltip>
              )}
              {phone && (
                <Tooltip title={phone} arrow>
                  <PhoneIcon sx={{ fontSize: 15, color: "text.secondary", cursor: "default" }} />
                </Tooltip>
              )}
              {address && (
                <Tooltip title={address} arrow>
                  <LocationOnIcon sx={{ fontSize: 15, color: "text.secondary", cursor: "default" }} />
                </Tooltip>
              )}
            </Box>
          );
        },
      },
      {
        id: "municipalities_count",
        header: "Общини",
        size: 90,
        accessorFn: (row) => row.municipalities?.length ?? 0,
        aggregationFn: "sum",
        AggregatedCell: ({ cell }) => (
          <Tooltip title="Общо общини в групата">
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <AccountBalanceIcon sx={{ fontSize: 13, color: "primary.main" }} />
              <Typography variant="caption" fontWeight={700} color="primary.main">{cell.getValue<number>()}</Typography>
            </Box>
          </Tooltip>
        ),
        Cell: ({ row }) => {
          const count = row.original.municipalities?.length ?? 0;
          return (
            <Chip label={count} size="small" variant="outlined" color={count > 0 ? "primary" : "default"} sx={{ height: 20, fontSize: "0.72rem", minWidth: 32 }} />
          );
        },
      },
      {
        id: "dataclasses_count",
        header: "Кл. данни",
        size: 90,
        accessorFn: (row) => row.dataClasses?.length ?? 0,
        aggregationFn: "sum",
        AggregatedCell: ({ cell }) => (
          <Tooltip title="Общо класове данни в групата">
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <SourceIcon sx={{ fontSize: 13, color: "secondary.main" }} />
              <Typography variant="caption" fontWeight={700} color="secondary.main">{cell.getValue<number>()}</Typography>
            </Box>
          </Tooltip>
        ),
        Cell: ({ row }) => {
          const count = row.original.dataClasses?.length ?? 0;
          return (
            <Chip label={count} size="small" variant="outlined" color={count > 0 ? "secondary" : "default"} sx={{ height: 20, fontSize: "0.72rem", minWidth: 32 }} />
          );
        },
      },
      {
        id: "datex_count",
        header: "DATEX",
        size: 80,
        accessorFn: (row) => (row.is_datex_listed ? 1 : 0),
        aggregationFn: "sum",
        enableSorting: false,
        enableColumnFilter: false,
        AggregatedCell: ({ cell }) => {
          const count = cell.getValue<number>();
          const total = cell.row.subRows?.length ?? 0;
          return (
            <Tooltip title={`${count} от ${total} с DATEX интеграция`}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <CheckCircleIcon sx={{ fontSize: 13, color: count > 0 ? "success.main" : "text.disabled" }} />
                <Typography variant="caption" fontWeight={700} color={count > 0 ? "success.main" : "text.disabled"}>
                  {count}/{total}
                </Typography>
              </Box>
            </Tooltip>
          );
        },
        Cell: ({ row }) => (
          row.original.is_datex_listed
            ? <CheckCircleIcon sx={{ fontSize: 16, color: "success.main" }} />
            : <CancelIcon sx={{ fontSize: 16, color: "text.disabled" }} />
        ),
      },
      {
        id: "gtfs_count",
        header: "GTFS",
        size: 80,
        accessorFn: (row) => (row.is_gtfs_listed ? 1 : 0),
        aggregationFn: "sum",
        enableSorting: false,
        enableColumnFilter: false,
        AggregatedCell: ({ cell }) => {
          const count = cell.getValue<number>();
          const total = cell.row.subRows?.length ?? 0;
          return (
            <Tooltip title={`${count} от ${total} с GTFS интеграция`}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <CheckCircleIcon sx={{ fontSize: 13, color: count > 0 ? "success.main" : "text.disabled" }} />
                <Typography variant="caption" fontWeight={700} color={count > 0 ? "success.main" : "text.disabled"}>
                  {count}/{total}
                </Typography>
              </Box>
            </Tooltip>
          );
        },
        Cell: ({ row }) => (
          row.original.is_gtfs_listed
            ? <CheckCircleIcon sx={{ fontSize: 16, color: "success.main" }} />
            : <CancelIcon sx={{ fontSize: 16, color: "text.disabled" }} />
        ),
      },
      { accessorKey: "competencies", header: "Описание", size: 220 },
    ],
    []
  );

  const table = useMaterialReactTable({
    columns,
    data,
    enableRowActions: true,
    enableRowSelection: true,
    enableGrouping: true,
    enableColumnPinning: true,
    localization: MRT_Localization_BG,
    initialState: {
      columnSizing: {
        "mrt-row-actions": 100,
      },
      density: "compact",
    },
    renderDetailPanel: ({ row }) => {
      const o = row.original;



      const orgName = o.name ?? "";
      const words = orgName.trim().split(/[\s\-–—]+/)
        .map((w) => w.replace(/^[^\p{L}\p{N}]+/u, ""))
        .filter((w) => w.length > 0);
      const initials = (words.length >= 2 ? words[0][0] + words[1][0] : words[0]?.[0] ?? "?").toUpperCase();
      let hash = 0;
      for (let i = 0; i < orgName.length; i++) hash = orgName.charCodeAt(i) + ((hash << 5) - hash);
      const paletteColors = ["#2563EB", "#0F766E", "#7C3AED", "#EA580C", "#0369A1", "#15803D", "#B45309", "#be185d", "#0891B2", "#4338CA"];
      const avatarColor = paletteColors[Math.abs(hash) % paletteColors.length];
      const isActive = o.organizationStatusDesc?.toLowerCase().includes("актив");

      const munByRegion = (o.municipalities ?? []).reduce<Record<string, string[]>>((acc, munId) => {
        const mun = municipalities.find((m) => m.id === munId);
        const region = mun?.regionName ?? "Друг";
        if (!acc[region]) acc[region] = [];
        acc[region].push(mun?.name ?? munId);
        return acc;
      }, {});
      const regionGroups = Object.entries(munByRegion);

      // Card with colored top border and clean white body
      const SectionCard = ({ color, icon, title, children }: { color: string; icon: React.ReactNode; title: string; children: React.ReactNode }) => (
        <Box sx={{
          flex: 1, minWidth: 0,
          border: "1px solid", borderColor: "divider",
          borderRadius: "6px", overflow: "hidden",
          display: "flex", flexDirection: "column",
          boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
          bgcolor: "background.paper",
        }}>
          <Box sx={{
            display: "flex", alignItems: "center", gap: 1.2,
            px: 1.8, py: 1,
            borderBottom: "1px solid", borderColor: "divider",
            bgcolor: "grey.50",
            borderLeft: `3px solid ${color}`,
          }}>
            <Box sx={{ color, display: "flex", opacity: 0.85 }}>{icon}</Box>
            <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "text.secondary" }}>
              {title}
            </Typography>
          </Box>
          <Box sx={{ p: 1.8, flex: 1 }}>{children}</Box>
        </Box>
      );

      const Field = ({ icon, value, href }: { icon: React.ReactNode; value?: string | null; href?: string }) =>
        value ? (
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.8, py: 0.45, borderBottom: "1px solid", borderColor: "grey.100" }}>
            <Box sx={{ color: "text.disabled", flexShrink: 0, pt: "2px", display: "flex" }}>{icon}</Box>
            {href ? (
              <Typography component="a" href={href} target={href.startsWith("mailto") ? undefined : "_blank"} rel="noopener noreferrer"
                sx={{ fontSize: "0.78rem", color: "primary.main", textDecoration: "none", lineHeight: 1.4, "&:hover": { textDecoration: "underline" } }}>
                {value}
              </Typography>
            ) : (
              <Typography sx={{ fontSize: "0.78rem", color: "text.primary", lineHeight: 1.4 }}>{value}</Typography>
            )}
          </Box>
        ) : null;

      const IntegRow = ({ label, active }: { label: string; active: boolean }) => (
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", py: 0.55, borderBottom: "1px solid", borderColor: "grey.100" }}>
          <Typography sx={{ fontSize: "0.76rem", color: active ? "text.primary" : "text.disabled" }}>{label}</Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.4, px: 0.7, py: 0.15, borderRadius: "12px", bgcolor: active ? "#dcfce7" : "#f3f4f6" }}>
            {active ? <CheckCircleIcon sx={{ fontSize: 11, color: "#16a34a" }} /> : <CancelIcon sx={{ fontSize: 11, color: "#9ca3af" }} />}
            <Typography sx={{ fontSize: "0.65rem", fontWeight: 600, color: active ? "#16a34a" : "#9ca3af" }}>{active ? "Да" : "Не"}</Typography>
          </Box>
        </Box>
      );

      return (
        <Box sx={{ px: 1.5, py: 1.5 }}>
          <Box sx={{
            border: "1px solid", borderColor: "divider",
            borderRadius: "10px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
            bgcolor: "background.paper",
            overflow: "hidden",
            p: 1.5,
            display: "flex", flexDirection: "column", gap: 1.2,
            maxWidth: 1690,
          }}>

            {/* ── Header ── */}
            <Box sx={{
              display: "flex", alignItems: "center", gap: 1.8,
              px: 2, py: 1.2, mb: 1.2,
              borderRadius: "8px",
              border: "1px solid", borderColor: "divider",
              bgcolor: "background.paper",
              overflow: "hidden",
              position: "relative",
            }}>
              <Avatar sx={{ width: 42, height: 42, bgcolor: avatarColor, flexShrink: 0, fontSize: "0.9rem", fontWeight: 700 }}>
                {initials}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography fontWeight={700} sx={{ fontSize: "0.92rem", lineHeight: 1.25, mb: 0.4 }}>{o.name}</Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.7, flexWrap: "wrap" }}>
                  {o.idCode && (
                    <Typography sx={{ fontSize: "0.68rem", color: "text.secondary" }}>ЕИК {o.idCode}</Typography>
                  )}
                  {o.organizationTypeDesc && <Chip label={o.organizationTypeDesc} size="small" color="primary" sx={{ height: 18, fontSize: "0.67rem" }} />}
                  {o.organizationLevelDesc && <Chip label={o.organizationLevelDesc} size="small" color="info" variant="outlined" sx={{ height: 18, fontSize: "0.67rem" }} />}
                  {o.organizationStatusDesc && (
                    <Chip
                      icon={isActive ? <CheckCircleIcon sx={{ fontSize: "12px !important" }} /> : <CancelIcon sx={{ fontSize: "12px !important" }} />}
                      label={o.organizationStatusDesc}
                      size="small"
                      color={isActive ? "success" : "default"}
                      sx={{ height: 18, fontSize: "0.67rem" }}
                    />
                  )}
                </Box>
              </Box>
            </Box>

            {/* ── Section cards ── */}
            <Box sx={{ display: "flex", gap: 1.2 }}>

              <SectionCard color="#0369A1" icon={<EmailIcon sx={{ fontSize: 14 }} />} title="Контакти">
                <Field icon={<EmailIcon sx={{ fontSize: 12 }} />} value={o.email} href={o.email ? `mailto:${o.email}` : undefined} />
                <Field icon={<PhoneIcon sx={{ fontSize: 12 }} />} value={o.phone} />
                <Field icon={<LanguageIcon sx={{ fontSize: 12 }} />} value={o.site} href={o.site ?? undefined} />
                <Field icon={<LocationOnIcon sx={{ fontSize: 12 }} />} value={o.address} />
                {o.competencies && (
                  <Box sx={{ mt: 1, pt: 0.8, borderTop: "1px dashed", borderColor: "divider" }}>
                    <Typography sx={{ fontSize: "0.6rem", color: "text.disabled", textTransform: "uppercase", letterSpacing: "0.06em", mb: 0.4 }}>Описание</Typography>
                    <Typography sx={{ fontSize: "0.75rem", color: "text.secondary", lineHeight: 1.5 }}>{o.competencies}</Typography>
                  </Box>
                )}
              </SectionCard>

              <SectionCard color="#0F766E" icon={<AccountTreeIcon sx={{ fontSize: 14 }} />} title="Интеграции">
                <IntegRow label="DATEX" active={o.is_datex_listed} />
                <IntegRow label="DATEX real-time" active={o.supports_datex_realtime} />
                <IntegRow label="GTFS" active={o.is_gtfs_listed} />
                <IntegRow label="GTFS real-time" active={o.supports_gtfs_realtime} />
              </SectionCard>

              <SectionCard color="#0369A1" icon={<AccountBalanceIcon sx={{ fontSize: 14 }} />} title={`Общини (${o.municipalities?.length ?? 0})`}>
                {regionGroups.length > 0 ? (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    {regionGroups.map(([region, muns]) => (
                      <Box key={region}>
                        <Typography sx={{ fontSize: "0.6rem", fontWeight: 700, color: "#0369A1", letterSpacing: "0.06em", textTransform: "uppercase", mb: 0.4 }}>
                          {region}
                        </Typography>
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.4 }}>
                          {muns.map((mn) => (
                            <Chip key={mn} label={mn} size="small" sx={{ height: 19, fontSize: "0.65rem", bgcolor: "#e0f2fe", color: "#0369A1", border: "none", fontWeight: 500 }} />
                          ))}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography sx={{ fontSize: "0.75rem", color: "text.disabled" }}>Няма</Typography>
                )}
              </SectionCard>

              <SectionCard color="#0369A1" icon={<SourceIcon sx={{ fontSize: 14 }} />} title={`Класове данни (${o.dataClasses?.length ?? 0})`}>
                {o.dataClasses?.length > 0 ? (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {o.dataClasses.map((dcId) => {
                      const dc = dataClasses.find((d) => d.value === dcId);
                      const label = dc ? dc.label : dcId;
                      return (
                        <Chip key={dcId} label={label} size="small"
                          sx={{
                            height: "auto", fontSize: "0.65rem", bgcolor: "#dbeafe", color: "#1e40af", border: "none", fontWeight: 600,
                            "& .MuiChip-label": { whiteSpace: "normal", py: 0.4 }
                          }} />
                      );
                    })}
                  </Box>
                ) : (
                  <Typography sx={{ fontSize: "0.75rem", color: "text.disabled" }}>Няма</Typography>
                )}
              </SectionCard>

            </Box>
          </Box>
        </Box>
      );
    },
    renderRowActionMenuItems: ({ row, closeMenu }) => [
      <MenuItem
        key={"edit" + row.original.id}
        onClick={() => { closeMenu(); handleEditOpen(row.original); }}
      >
        <ModeEditIcon fontSize="small" /> &nbsp;Редактиране
      </MenuItem>
    ],
    renderTopToolbarCustomActions: ({ table }) => {
      const allRows = table.getPrePaginationRowModel().rows;
      const pageRows = table.getRowModel().rows;
      const selectedRows = table.getSelectedRowModel().rows;
      const hasSelection = table.getIsSomeRowsSelected() || table.getIsAllRowsSelected();
      return (
        <Box sx={{ display: "flex", gap: "16px", p: "8px" }}>
          <Button color="success" onClick={handleCreateOpen}>
            <AddIcon /> Нова организация
          </Button>
          <ExportDropdown
            label="Експорт (всички)"
            rows={allRows}
            disabled={allRows.length === 0}
          />
          <ExportDropdown
            label="Експорт (страница)"
            rows={pageRows}
            disabled={pageRows.length === 0}
          />
          <ExportDropdown
            label="Експорт (избрани)"
            rows={selectedRows}
            disabled={!hasSelection}
          />
        </Box>
      );
    },
  });

  const fetchDataClasses = async () => {
    try {
      const fetchURL = new URL(
        window.config?.API_URL + "/bffnap/NAPDataClasses/GetAllDataClassesOptions",
        window.location.origin
      );
      const response = await fetchAuth(fetchURL.href);

      if (response.ok) {
        const result = await response.json();
        const fetchedDataClasses: DataClassOption[] =
          result as DataClassOption[];
        const dataClassesOptions: SelectOpt[] = fetchedDataClasses.map(
          (a) => ({
            value: a.id,
            label: a.name,
          })
        );
        setDataClassesOptions(dataClassesOptions);
      } else {
        console.error("Failed to fetch dataClassesOptions");
      }
    } catch (error) {
      console.error("Error fetching dataClassesOptions:", error);
    }
  };

  const fetchMunicipalities = async () => {
    try {
      const fetchURL = new URL(
        window.config?.API_URL + "/bffnap/NAPMunicipalities/GetAllMunicipalitiesOptions",
        window.location.origin
      );
      const response = await fetchAuth(fetchURL.href);
      if (response.ok) {
        const result = await response.json();
        const fetchedMunicipalities = result as Array<{ id: string; name: string; regionId: string; regionName: string }>;
        setMunicipalitiesOptions(fetchedMunicipalities.map(a => ({
          id: a.id,
          name: a.name,
          regionId: a.regionId,
          regionName: a.regionName,
        })));
      } else {
        console.error("Failed to fetch municipalityOptions");
      }
    } catch (error) {
      console.error("Error fetching municipalityOptions:", error);
    }
  };

  const fetchStatuses = async () => {
    try {
      const fetchURL = new URL(
        window.config?.API_URL + "/bffnap/Organizations/GetAllOrganizationStatusesOptions",
        window.location.origin
      );
      const response = await fetchAuth(fetchURL.href);
      if (response.ok) {
        const result = await response.json();
        const fetchedStatuses: StatusOption[] =
          result as StatusOption[];
        const statusesOptions: SelectOpt[] = fetchedStatuses.map(
          (a) => ({
            value: a.id,
            label: a.name,
          })
        );
        setStatuses(statusesOptions);
      } else {
        console.error("Failed to fetch statuses");
      }
    } catch (error) {
      console.error("Error fetching statuses:", error);
    }
  };

  const fetchTypes = async () => {
    try {
      const fetchURL = new URL(
        window.config?.API_URL + "/bffnap/Organizations/GetAllOrganizationTypesOptions",
        window.location.origin
      );
      const response = await fetchAuth(fetchURL.href);
      if (response.ok) {
        const result = await response.json();
        const fetchedTypes: TypeOption[] =
          result as TypeOption[];
        const typeOptions: SelectOpt[] = fetchedTypes.map(
          (a) => ({
            value: a.id,
            label: a.name,
          })
        );
        setTypes(typeOptions);
      } else {
        console.error("Failed to fetch types");
      }
    } catch (error) {
      console.error("Error fetching types:", error);
    }
  };

  const fetchLevels = async () => {
    try {
      const fetchURL = new URL(
        window.config?.API_URL + "/bffnap/Organizations/GetAllOrganizationLevelOptions",
        window.location.origin
      );
      const response = await fetchAuth(fetchURL.href);
      if (response.ok) {
        const result = await response.json();
        const fetchedLevels: LevelOption[] =
          result as LevelOption[];
        const levelOptions: SelectOpt[] = fetchedLevels.map(
          (a) => ({
            value: a.id,
            label: a.name,
          })
        );
        setLevels(levelOptions);
      } else {
        console.error("Failed to fetch levels");
      }
    } catch (error) {
      console.error("Error fetching levels:", error);
    }
  };

  const handleCreateOpen = () => {
    setEditOrg({ id: "", name: "", competencies: "", idCode: "", email: "", municipalities: [], dataClasses: [], is_datex_listed: false, is_gtfs_listed: false, supports_datex_realtime: false, supports_gtfs_realtime: false });
    setOpenEditModal(true);
  };

  const handleEditOpen = (org: OrgRecord) => {
    setEditOrg(org);
    setOpenEditModal(true);
  };

  const handleEditClose = () => {
    setOpenEditModal(false);
    setEditOrg(null);
  };

  const handleDelete = async (org: OrgRecord) => {
    if (!window.confirm(`Да се изтрие ли организация: ${org.name}?`)) return;
    try {
      const res = await fetchAuth(`/bff/NAPOrganizations/Delete/${org.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Неуспешно изтриване");
      await refetch();
    } catch (err) {
      alert("Error: " + (err as Error).message);
    }
  };

  return (
    <div>
      <BreadcrumbsWithIcons
        items={[
          { label: "НТД", icon: <AppsIcon fontSize="small" />, to: "/pages/nap" },
          { label: "Организации", icon: <BusinessIcon fontSize="small" /> },
        ]}
      />
      <Typography
        variant="h6"
        component="h1"
        sx={{ display: "flex", alignItems: "center", fontWeight: "bold", mt: 0 }}
      >
        <BusinessIcon /> &nbsp;Организации
      </Typography>
      <Divider />
      <Box sx={{ mt: 2, pb: 6 }}>
        <MaterialReactTable table={table} />
      </Box>
      <EditOrgDialog
        open={openEditModal}
        onClose={() => setOpenEditModal(false)}
        initialData={editOrg}
        levelsOptions={levels}
        statusesOptions={statuses}
        typesOptions={types}
        municipalitiesData={municipalities}
        dataClassesOptions={dataClasses}
        onSave={async (data) => {
          console.log(data);
          if (!editOrg) return;
          setIsSaving(true);
          try {
            const method = "POST";
            const url = data.id
              ? "/bffnap/Organizations/Edit"
              : "/bffnap/Organizations/Create";
            const fetchURL = new URL(window.config?.API_URL + url, window.location.origin);
            const res = await fetchAuth(fetchURL.href, {
              credentials: 'include',
              method,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Грешка при запис");
            await refetch();
            handleEditClose();
            var json = await res.json();
            return json.success;
          } catch (err) {
            alert("Error: " + (err as Error).message);
          } finally {
            setIsSaving(false);
          }
        }}
      />
    </div>
  );
};

export default NAPOrganizations;
import React, { useState, useEffect, useMemo } from "react";
import {
  MaterialReactTable,
  MRT_Row,
  useMaterialReactTable,
  type MRT_ColumnDef,
} from "material-react-table";
import Select, { MultiValue, SingleValue } from "react-select";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { MRT_Localization_BG } from "material-react-table/locales/bg";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ClearIcon from "@mui/icons-material/Clear";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { useAuth } from "../../context/AuthContext";
import { TinyColor } from '@ctrl/tinycolor';
import { useTheme } from "@mui/material/styles";
import {
  Typography,
  Divider,
  Box,
  Grid2,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Alert,
} from "@mui/material";
import ListAltIcon from "@mui/icons-material/ListAlt";
import { IndexPattern } from "../../types/indexPatternSettings";
import { ModuleSetting } from "../../types/moduleSettings";
import { EventType, FunctionalitySetting } from "../../types/functionalitySettings";
import { ApplicationSetting } from "../../types/applicationSettings";
import SearchIcon from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Log, LogsApiResponse } from "../../types/logs";
import makeAnimated from "react-select/animated";
import { SelectOpt } from "../../types/common";
import { excel } from "../../services/Excel";
import { styled, alpha } from "@mui/material/styles";
import Menu, { MenuProps } from "@mui/material/Menu";
import Stack from "@mui/material/Stack";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { renderTimeViewClock } from "@mui/x-date-pickers/timeViewRenderers";
import dayjs, { Dayjs } from "dayjs";
import CircularProgress from "@mui/material/CircularProgress";
import { components } from "react-select";
import "dayjs/locale/bg";
import {
  addMinutes,
  addHours,
  addDays,
  addYear,
  startOfWeek,
  getFormattedDateNow,
} from "../../utils/common";
import CustomChip from "../../components/CustomChip";
import RefreshIcon from "@mui/icons-material/Refresh";
import { fetchAuth } from "../../utils/fetchAuthGlobal";
dayjs.locale("bg");

const StyledMenu = styled((props: MenuProps) => (
  <Menu
    anchorOrigin={{
      vertical: "bottom",
      horizontal: "right",
    }}
    transformOrigin={{
      vertical: "top",
      horizontal: "right",
    }}
    {...props}
  />
))(({ theme }) => ({
  "& .MuiPaper-root": {
    borderRadius: 6,
    border: "1px solid #bdbdbd",
    marginTop: theme.spacing(0.9),
    color: "rgb(55, 65, 81)",
    "& .MuiMenuItem-root": {
      "& .MuiSvgIcon-root": {
        fontSize: 18,
        color: theme.palette.text.secondary,
        marginRight: theme.spacing(1.5),
      },
      "&:active": {
        backgroundColor: alpha(
          theme.palette.primary.main,
          theme.palette.action.selectedOpacity
        ),
      },
    },
    ...theme.applyStyles("dark", {
      color: theme.palette.grey[300],
    }),
  },
}));

const MultiValueLabelWithBadge = (props: any) => {
  const { data } = props;
  const badgeColor = new TinyColor(data.badgeColor || data.color || "#888");
  const isDark = badgeColor.isDark();

  return (
    <components.MultiValueLabel {...props}>
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        paddingRight: 2,
      }}>
        <span>{data.label}</span>

        {data.badge && (
          <span
            style={{
              fontSize: 10,
              padding: "2px 6px",
              borderRadius: 4,
              border: `1px solid ${badgeColor.darken(5).toString()}`,
              backgroundColor: badgeColor.tint(20).toString(),
              color: isDark ? "#fff" : "#000",
              fontWeight: 500,
              lineHeight: 1,
            }}
          >
            {data.badge}
          </span>
        )}
      </div>
    </components.MultiValueLabel>
  );
};

const OptionWithBadge = (props: any) => {
  const { data, isSelected, isFocused } = props;

  return (
    <components.Option {...props}>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8
      }}>
        <span>{data.label}</span>

        {data.badge && (
          <span
            style={{
              fontSize: 11,
              padding: "2px 6px",
              borderRadius: 6,
              backgroundColor: data.badgeColor,
              color: "#fff",
              fontWeight: 500,
              whiteSpace: "nowrap"
            }}
          >
            {data.badge}
          </span>
        )}
      </div>
    </components.Option>
  );
};

const ElasticsearchLogsPage = () => {

  const [applications, setApplications] = useState<SelectOpt[]>([]);
  const [modules, setModules] = useState<SelectOpt[]>([]);
  const [functionalities, setFunctionalities] = useState<SelectOpt[]>([]);
  const [eventTypes, setEventTypes] = useState<SelectOpt[]>([]);
  const [selectedApplications, setSelectedApplications] = useState<MultiValue<SelectOpt>>([]);
  const [selectedModules, setSelectedModules] = useState<MultiValue<SelectOpt>>([]);
  const [selectedFunctionalities, setSelectedFunctionalities] = useState<MultiValue<SelectOpt>>([]);
  const [selectedEventTypes, setSelectedEventTypes] = useState<MultiValue<SelectOpt>>([]);
  const [isLoadingFilters, setIsLoadingFilters] = useState(false);

  const fetchApplications = async () => {
    setIsLoadingFilters(true);

    const fetchURL = new URL(
      window.config.API_URL + "/bff/Settings/GetApplications",
      window.location.origin
    );

    const response = await fetchAuth(fetchURL.href);

    if (response.ok) {
      const result: ApplicationSetting[] = await response.json();

      const applicationOptions: SelectOpt[] = result.map(a => ({
        value: a.id,
        label: a.name,

        color:
          a.id === "eit" ? "#0d6fbd" :
            a.id === "users" ? "#039e8f" :
              a.id === "nap" ? "#4d60bd" :
                "#a7a8a7",
      }));

      setApplications(applicationOptions);
    }

    setIsLoadingFilters(false);
  };

  useEffect(() => {
    const fetchModules = async () => {
      if (selectedApplications.length === 0) return;

      setIsLoadingFilters(true);

      const applicationIds = selectedApplications.map(a => a.value);

      const fetchURL = new URL(
        window.config.API_URL + `/bff/Settings/GetModules?applicationIds=${applicationIds.join(",")}`,
        window.location.origin
      );

      const response = await fetchAuth(fetchURL.href);

      if (response.ok) {
        const result: ModuleSetting[] = await response.json();

        const moduleOptions: SelectOpt[] = result.map(m => {
          const parentApp = selectedApplications.find(a => a.value === m.applicationId);

          return {
            value: m.id,
            label: m.name,
            color: parentApp?.color ?? "#a7a8a7",
            badge: parentApp?.label,
            badgeColor: parentApp?.color,
            applicationId: m.applicationId,
          };
        });

        setModules(moduleOptions);
      }

      setIsLoadingFilters(false);
    };

    fetchModules();
  }, [selectedApplications]);


  useEffect(() => {
    const fetchFunctionalities = async () => {
      if (selectedModules.length === 0) return;

      setIsLoadingFilters(true);

      const moduleIds = selectedModules.map(m => m.value);

      const fetchURL = new URL(
        window.config.API_URL + `/bff/Settings/GetFunctionalities?moduleIds=${moduleIds.join(",")}`,
        window.location.origin
      );

      const response = await fetchAuth(fetchURL.href);

      if (response.ok) {
        const result: FunctionalitySetting[] = await response.json();

        const functionalityOptions: SelectOpt[] = result.map(f => {
          const parentModule = selectedModules.find(m => m.value === f.moduleId);

          return {
            value: f.id,
            label: f.name,
            color: parentModule?.color ?? "#a7a8a7",
            badge: parentModule?.label,
            badgeColor: parentModule?.color,
            applicationId: parentModule?.applicationId,
            moduleId: f.moduleId,
          };
        });

        setFunctionalities(functionalityOptions);
      }

      setIsLoadingFilters(false);
    };

    fetchFunctionalities();
  }, [selectedModules]);

  useEffect(() => {
    const fetchEventTypes = async () => {
      if (selectedFunctionalities.length === 0) return;

      setIsLoadingFilters(true);

      const applicationIds = selectedApplications.map(a => a.value);
      const moduleIds = selectedModules.map(m => m.value);
      const functionalityIds = selectedFunctionalities.map(f => f.value);

      const fetchURL = new URL(
        window.config.API_URL +
        `/bff/Settings/GetEventTypes` +
        `?applicationIds=${applicationIds.join(",")}` +
        `&moduleIds=${moduleIds.join(",")}` +
        `&functionalityIds=${functionalityIds.join(",")}`,
        window.location.origin
      );

      const response = await fetchAuth(fetchURL.href);

      if (response.ok) {
        const result: EventType[] = await response.json();

        const eventTypeOptions: SelectOpt[] = result.map(e => {

          const parentFunc = selectedFunctionalities.find(
            f => f.value === e.functionalityId
          );

          const parentModule = selectedModules.find(
            m => m.value === parentFunc?.moduleId
          );

          return {
            value: e.id,
            label: e.name,
            color: parentModule?.color ?? "#a7a8a7",
            badge: parentFunc?.label,
            badgeColor: parentModule?.color,
            applicationId: parentModule?.applicationId,
            moduleId: parentModule?.value,
            functionalityId: parentFunc?.value,
          };
        });

        setEventTypes(eventTypeOptions);
      }

      setIsLoadingFilters(false);
    };

    fetchEventTypes();
  }, [selectedFunctionalities]);


  const handleApplicationsChange = (selected: MultiValue<SelectOpt>) => {
    setSelectedApplications(selected);
    setSelectedModules([]);
    setSelectedFunctionalities([]);
  };

  const handleModulesChange = (selected: MultiValue<SelectOpt>) => {
    setSelectedModules(selected);

    if (selected?.length) {
      setGravityAppId(selected[selected.length - 1].applicationId);
    } else {
      setGravityAppId(null);
    }
    setSelectedFunctionalities([]);
  };

  const handleFunctionalitiesChange = (selected: MultiValue<SelectOpt>) => {
    setSelectedFunctionalities(selected);
    setSelectedEventTypes([]);
  };

  const handleEventTypesChange = (selected: MultiValue<SelectOpt>) => {
    setSelectedEventTypes(selected);
  };

  const [gravityAppId, setGravityAppId] = useState<string | null | undefined>(null);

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

    option: (base: any, state: any) => {
      const sameOrigin = gravityAppId && state.data.applicationId === gravityAppId;

      return {
        ...base,
        position: "relative",
        paddingLeft: 16,

        backgroundColor: state.isSelected
          ? state.data.color
          : state.isFocused
            ? `${state.data.color}22`
            : "transparent",
        color: state.isSelected ? "#fff" : base.color,
        opacity: gravityAppId && !sameOrigin && !state.isSelected ? 0.45 : 1,

        "&::before": {
          content: '""',
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 4,
          borderRadius: 0,
          backgroundColor: state.data.color,
          opacity: state.isFocused || state.isSelected ? 1 : 0.7,
        },
        "&:hover": {
          backgroundColor: `${state.data.color}22`,
        },
      };
    },

    multiValue: (base: any, { data }: any) => ({
      ...base,
      backgroundColor: data.color,
      borderRadius: 4,
    }),

    multiValueLabel: (base: any) => ({
      ...base,
      color: "#fff",
      fontWeight: 500,

    }),

    multiValueRemove: (base: any, { data }: any) => ({
      ...base,
      color: "#fff",
      ":hover": {
        backgroundColor: data.color,
        opacity: 0.8,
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
  const customStyles2 = {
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
    option: (base: any, state: any) => {
      const sameOrigin = gravityAppId && state.data.applicationId === gravityAppId;

      return {
        ...base,
        position: "relative",
        paddingLeft: 16,

        backgroundColor: state.isSelected
          ? state.data.color
          : state.isFocused
            ? `${state.data.color}22`
            : "transparent",
        color: state.isSelected ? "#fff" : base.color,
        opacity: gravityAppId && !sameOrigin && !state.isSelected ? 0.60 : 1,

        "&::before": {
          content: '""',
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 4,
          borderRadius: 0,
          backgroundColor: state.data.color,
          opacity: state.isFocused || state.isSelected ? 1 : 0.7,
        },
        "&:hover": {
          backgroundColor: `${state.data.color}22`,
        },
      };
    },

    multiValue: (base: any, { data }: any) => ({
      ...base,
      backgroundColor: `${data.color}10`,
      borderLeft: `4px solid ${data.color}`,
      borderTop: `1px solid ${data.color}`,
      borderRight: `1px solid ${data.color}`,
      borderBottom: `1px solid ${data.color}`,
      color: data.color,
      borderRadius: 4,
    }),

    multiValueLabel: (base: any, { data }: any) => ({
      ...base,
      color: new TinyColor(data.color).darken(9).toString(),
      fontWeight: 500,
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
  const customCommonStyles = {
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

  const customModuleStyles = {
    control: (base: any, state: any) => ({
      ...base,
      backgroundColor: "#fff",
      borderColor: state.isFocused ? "#1976d2" : "#ccc",
      boxShadow: state.isFocused ? "0 0 0 2px #1976d233" : "none",
      "&:hover": { borderColor: "#1976d2" },
      color: "#000",
    }),

    menu: (base: any) => ({
      ...base,
      backgroundColor: "#fff",
      zIndex: 9999,
    }),

    menuPortal: (base: any) => ({
      ...base,
      zIndex: 9999,
    }),

    option: (base: any, state: any) => ({
      ...base,
      position: "relative",
      paddingLeft: 12,
      borderLeft: `4px solid ${state.data.color}`,
      backgroundColor: state.isSelected
        ? new TinyColor(state.data.color).setAlpha(0.15).toRgbString()
        : state.isFocused
          ? new TinyColor(state.data.color).setAlpha(0.08).toRgbString()
          : "#fff",
      color: state.data.color,
      fontWeight: state.isSelected ? 600 : 400,
      "&:hover": {
        backgroundColor: new TinyColor(state.data.color).setAlpha(0.1).toRgbString(),
      },
    }),

    multiValue: (base: any, { data }: any) => ({
      ...base,
      backgroundColor: "white",
      borderLeft: `4px solid ${data.color}`,
      borderTop: `1px solid ${data.color}`,
      borderRight: `1px solid ${data.color}`,
      borderBottom: `1px solid ${data.color}`,
      color: data.color,
      borderRadius: 4,
    }),

    multiValueLabel: (base: any, { data }: any) => ({
      ...base,
      color: data.color,
      fontWeight: 500,
      fontSize: 11,
    }),

    multiValueRemove: (base: any, { data }: any) => ({
      ...base,
      color: "#fff",
      ":hover": {
        backgroundColor: new TinyColor(data.color).darken(15).toString(),
        opacity: 0.8,
      },
    }),

    placeholder: (base: any) => ({
      ...base,
      color: "#999",
    }),

    input: (base: any) => ({
      ...base,
      color: "#000",
    }),
  };

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const [isLoadingExcel, setIsLoadingExcel] = useState(false);
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);
  const animatedComponents = makeAnimated();

  const [fromDate, setFromDate] = React.useState<Dayjs | null>(
    dayjs(addMinutes(new Date(), -15))
  );
  const [toDate, setToDate] = React.useState<Dayjs | null>(null);

  const [searchValueField, setSearchField] = useState<SingleValue<SelectOpt>>();
  const [clientIP, setClientIP] = useState<string>("");
  const [searchValue, setSearchValue] = useState<string>("");
  const [levels, setLevels] = useState<SelectOpt[]>([
    {
      value: "debug",
      label: "Debug",
    },
    {
      value: "info",
      label: "Information",
    },
    {
      value: "warning",
      label: "Warning",
    },
    {
      value: "error",
      label: "Error",
    },
  ]);
  const [selectedLevels, setSelectedLevels] = useState<MultiValue<SelectOpt>>();

  interface ExcelFilters {
    from: Dayjs | null;
    to: Dayjs | null;
    clientIP: string;
    applications: string;
    modules: string;
    functionalities: string;
    levels: string;
    searchValueField: string;
    searchValue: string;
  }

  const downloadExcel = async () => {
    setIsLoadingExcel(true);
    let filters: ExcelFilters = {
      from: null,
      to: null,
      clientIP: "",
      applications: "",
      modules: "",
      functionalities: "",
      levels: "",
      searchValueField: "",
      searchValue: "",
    };
    filters.from = dayjs(`${fromDate}`) ?? null;
    filters.to = dayjs(`${toDate}`) ?? null;
    filters.clientIP = clientIP;
    if (selectedApplications && selectedApplications?.length > 0) {
      filters.applications = selectedApplications?.map((f) => f.value).join(",") ?? "";
    }
    if (selectedModules && selectedModules?.length > 0) {
      filters.modules = selectedModules?.map((f) => f.value).join(",") ?? "";
    }
    if (selectedFunctionalities && selectedFunctionalities?.length > 0) {
      filters.functionalities =
        selectedFunctionalities?.map((f) => f.value).join(",") ?? "";
    }

    if (selectedLevels && selectedLevels?.length > 0) {
      filters.levels = selectedLevels?.map((f) => f.value).join(",") ?? "";
    }

    if (
      searchValueField &&
      searchValueField.value !== "" &&
      searchValue.trim() !== ""
    ) {
      filters.searchValueField = searchValueField.value;
      filters.searchValue = searchValue;
    }
    console.log(filters)
    await excel.downloadExcel(
      fetchAuth,
      "/bff/Log/ExportToExcel",
      filters,
      "Логове"
    );
    setIsLoadingExcel(false);
  };

  const handlePeriodSet = (periodType: string) => {
    switch (periodType) {
      case "today": {
        let today = new Date();
        today.setHours(0, 0, 0, 0);
        setFromDate(dayjs(today));
        setToDate(null);
        break;
      }
      case "thisWeek": {
        let today = new Date();
        today.setHours(0, 0, 0, 0);
        let startOfWeekDate = startOfWeek(today);
        setFromDate(dayjs(startOfWeekDate));
        setToDate(null);
        break;
      }
      case "last15min": {
        setFromDate(dayjs(addMinutes(new Date(), -15)));
        setToDate(null);
        break;
      }
      case "last30min": {
        setFromDate(dayjs(addMinutes(new Date(), -30)));
        setToDate(null);
        break;
      }
      case "last1hour": {
        setFromDate(dayjs(addHours(new Date(), -1)));
        setToDate(null);
        break;
      }
      case "last24hours": {
        setFromDate(dayjs(addDays(new Date(), -1)));
        setToDate(null);
        break;
      }
      case "last7days": {
        setFromDate(dayjs(addDays(new Date(), -7).setHours(0, 0, 0, 0)));
        setToDate(null);
        break;
      }
      case "last30days": {
        setFromDate(dayjs(addDays(new Date(), -30).setHours(0, 0, 0, 0)));
        setToDate(null);
        break;
      }
      case "last90days": {
        setFromDate(dayjs(addDays(new Date(), -90).setHours(0, 0, 0, 0)));
        setToDate(null);
        break;
      }
      case "last1year": {
        setFromDate(dayjs(addYear(new Date(), -1).setHours(0, 0, 0, 0)));
        setToDate(null);
        break;
      }
    }
    handleClose();
  };

  const handleExportRows = async (rows: MRT_Row<Log>[]) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Логове");

    let tableRows = new Array();
    rows.forEach((row) => {
      tableRows.push([
        row.original.id,
        new Date(row.original.timestamp),
        row.original.app,
        row.original.module,
        row.original.func,
        row.original.event_type,
        row.original.parametersStr,
        row.original.level,
        row.original.ip_address,
        row.original.user_agent,
        row.original.user_name,
        row.original.durationStr
      ]);
    });

    worksheet.addTable({
      name: "LogsTable",
      ref: "A1",
      headerRow: true,
      style: {
        theme: "TableStyleMedium2",
        showRowStripes: true,
      },
      columns: [
        { name: "Уникален номер", filterButton: true },
        { name: "Дата", filterButton: true },
        { name: "Приложение", filterButton: true },
        { name: "Модул", filterButton: true },
        { name: "Функционалност", filterButton: true },
        { name: "Тип събитие", filterButton: true },
        { name: "Параметри", filterButton: true },
        { name: "Ниво", filterButton: true },
        { name: "IP адрес", filterButton: true },
        { name: "Браузър", filterButton: true },
        { name: "Потребител", filterButton: true },
        { name: "Продължителност", filterButton: true }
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
    saveAs(blob, `Логове_${getFormattedDateNow()}.xlsx`);
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleLevelsChange = (selectedOptions: MultiValue<SelectOpt>) => {
    setSelectedLevels(selectedOptions);
  };

  const hadleClientIPChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setClientIP(event.target.value);
  };

  const handleApplyFilters = async () => {
    setIsLoadingSearch(true);
    await refetch();
    setIsLoadingSearch(false);
  };

  const handleClearFilters = () => {
    setClientIP("");
    setSelectedApplications([]);
    setSelectedFunctionalities([]);
    setSelectedLevels([]);
    setSelectedModules([]);
    setSelectedEventTypes([]);
    handlePeriodSet("last15min");
    setSearchValue("");
    setSearchField(null);
  };

  const {
    data: { data = [], meta } = {},
    isError,
    isRefetching,
    isLoading,
    refetch,
  } = useQuery<LogsApiResponse>({
    queryKey: ["logs-list"],
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const fetchURL = new URL(
        window.config.API_URL + "/bff/Log/GetLogs",
        window.location.origin
      );
      fetchURL.searchParams.set(
        "from",
        fromDate != null ? `${fromDate}` : `${dayjs(new Date(2000))}`
      );
      fetchURL.searchParams.set(
        "to",
        toDate != null ? `${toDate}` : `${dayjs(new Date())}`
      );
      fetchURL.searchParams.set("clientIP", `${clientIP ?? ""}`);
      if (selectedApplications && selectedApplications.length > 0) {
        fetchURL.searchParams.set(
          "applications",
          selectedApplications.map(f => f.value).join(",")
        );
      }

      if (selectedModules && selectedModules.length > 0) {
        fetchURL.searchParams.set(
          "modules",
          selectedModules.map(f => f.value).join(",")
        );
      }

      if (selectedFunctionalities && selectedFunctionalities.length > 0) {
        fetchURL.searchParams.set(
          "functionalities",
          selectedFunctionalities.map(f => f.value).join(",")
        );
      }

      if (selectedLevels && selectedLevels.length > 0) {
        fetchURL.searchParams.set(
          "levels",
          selectedLevels.map(f => f.value).join(",")
        );
      }

      if (selectedEventTypes && selectedEventTypes.length > 0) {
        fetchURL.searchParams.set(
          "eventTypes",
          selectedEventTypes.map(f => f.value).join(",")
        );
      }

      if (
        searchValueField &&
        searchValueField.value !== "" &&
        searchValue.trim() !== ""
      ) {
        fetchURL.searchParams.set(
          "searchValueField",
          `${searchValueField.value}`
        );
        fetchURL.searchParams.set("searchValue", `${searchValue}`);
      }

      const response = await fetchAuth(fetchURL.href);
      const json = await response.json();

      return json;
    },
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<MRT_ColumnDef<Log>[]>(
    () => [
      { accessorKey: "id", header: "Уникален номер" },
      {
        accessorFn: (row) => new Date(row.timestamp),
        id: "timestamp",
        header: "Дата",
        filterVariant: "datetime",
        sortingFn: "datetime",
        muiFilterDateTimePickerProps: {
          format: "DD.MM.YYYY HH:mm:ss",
          ampm: false,
        },
        Cell: ({ cell }) =>
          dayjs(cell.getValue<Date>()).format("DD.MM.YYYY HH:mm:ss"),
      },
      { accessorKey: "app", header: "Приложение" },
      { accessorKey: "module", header: "Модул" },
      { accessorKey: "func", header: "Функционалност" },
      { accessorKey: "event_type", header: "Тип събитие" },
      { accessorKey: "parametersStr", header: "Параметри" },
      { accessorKey: "level", header: "Ниво" },
      { accessorKey: "ip_address", header: "IP адрес" },
      { accessorKey: "user_agent", header: "Браузър" },
      { accessorKey: "user_name", header: "Потребител" },
      { accessorKey: "durationStr", header: "Продължителност" },
    ],
    []
  );

  const table = useMaterialReactTable({
    columns,
    data,
    renderEmptyRowsFallback: ({ table }) => (
      <> <Alert icon={false} color="warning">Няма данни по зададените критерии за търсене.</Alert></>
    ),
    enableColumnResizing: true,
    enableColumnFilterModes: true,
    enableRowSelection: true,
    enableColumnOrdering: true,
    enableGrouping: true,
    enableColumnPinning: true,
    enableFacetedValues: true,
    enableRowActions: false,
    initialState: {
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
    renderTopToolbarCustomActions: ({ table }) => (
      <Box
        sx={{
          display: "flex",
          gap: "16px",
          padding: "8px",
          flexWrap: "wrap",
        }}
      >
        <Button
          sx={{ textTransform: "none", color: "#01579b" }}
          onClick={handleApplyFilters}
          disabled={isLoadingSearch}
        >
          {isLoadingSearch ? (
            <CircularProgress
              style={{ color: "#01579b", marginLeft: "6px" }}
              size={18}
            />
          ) : (
            <RefreshIcon />
          )}
          &nbsp;<strong>Презареди</strong>
        </Button>
        <Button
          sx={{ textTransform: "none" }}
          disabled={table.getPrePaginationRowModel().rows.length === 0}
          onClick={() =>
            handleExportRows(table.getPrePaginationRowModel().rows)
          }
          startIcon={<FileDownloadIcon />}
        >
          Експорт (всички редове)
        </Button>
        <Button
          sx={{ textTransform: "none" }}
          disabled={table.getRowModel().rows.length === 0}
          onClick={() => handleExportRows(table.getRowModel().rows)}
          startIcon={<FileDownloadIcon />}
        >
          Експорт (редове на страница)
        </Button>
        <Button
          sx={{ textTransform: "none" }}
          disabled={
            !table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()
          }
          onClick={() => handleExportRows(table.getSelectedRowModel().rows)}
          startIcon={<FileDownloadIcon />}
        >
          Експорт (маркирани редове)
        </Button>
      </Box>
    ),
  });

  return (
    <div>
      <Typography
        variant="h6"
        component="h1"
        gutterBottom
        sx={{
          display: "flex",
          alignItems: "center",
          textAlign: "left",
          fontWeight: "bold",
          mt: 1,
        }}
      >
        <ListAltIcon />
        &nbsp;Търсене
      </Typography>
      <Divider />
      <Box
        sx={{
          marginTop: "16px",
        }}
      >
        <>
          <Accordion sx={{
            border: `1px solid ${theme.palette.primary.main}`,
          }} defaultExpanded>
            <AccordionSummary
              sx={{
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
              }}
              expandIcon={<ExpandMoreIcon sx={{ color: "white" }} />}
              aria-controls="panel1-content"
              id="panel1-header"
            >
              <Typography
                gutterBottom
                component="span"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  textAlign: "left",
                  fontWeight: "bold",
                }}
              >
                Филтри
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid2 container spacing={2} sx={{ mt: 2, ml: 1, mr: 1 }}>
                <Grid2 size={2.6}>
                  <Grid2 container spacing={2}>
                    <Grid2 size={12}>
                      <Typography>
                        <strong>От дата</strong>
                      </Typography>
                      <DemoContainer
                        sx={{ width: 300 }}
                        components={["DateTimePicker", "DateTimePicker"]}
                      >
                        <DateTimePicker
                          slotProps={{

                            field: { clearable: true },
                            textField: { size: "small" },
                          }}
                          viewRenderers={{
                            hours: renderTimeViewClock,
                            minutes: renderTimeViewClock,
                            seconds: renderTimeViewClock,
                          }}
                          value={fromDate}
                          onChange={(newValue) => setFromDate(newValue)}
                        />
                      </DemoContainer>
                    </Grid2>
                  </Grid2>
                </Grid2>
                <Grid2 size={2.6}>
                  <Grid2 container spacing={2}>
                    <Grid2 size={12}>
                      <Typography>
                        <strong>До дата</strong>
                      </Typography>
                      <DemoContainer
                        sx={{ width: 300 }}
                        components={["DateTimePicker", "DateTimePicker"]}
                      >
                        <DateTimePicker
                          slotProps={{
                            field: { clearable: true },
                            textField: { size: "small" },
                          }}
                          viewRenderers={{
                            hours: renderTimeViewClock,
                            minutes: renderTimeViewClock,
                            seconds: renderTimeViewClock,
                          }}
                          value={toDate}
                          onChange={(newValue) => setToDate(newValue)}
                        />
                      </DemoContainer>
                    </Grid2>
                  </Grid2>
                </Grid2>
                <Grid2 size={2.5}>
                  <Grid2 container spacing={2}>
                    <Grid2 size={12}>
                      <div>
                        <Button
                          sx={{ textTransform: "none", mt: 4 }}
                          id="demo-customized-button"
                          aria-controls={
                            open ? "demo-customized-menu" : undefined
                          }
                          aria-haspopup="true"
                          aria-expanded={open ? "true" : undefined}
                          variant="contained"
                          disableElevation
                          onClick={handleClick}
                          endIcon={<KeyboardArrowDownIcon />}
                        >
                          Избери
                        </Button>
                        <StyledMenu
                          elevation={8}
                          id="demo-customized-menu"
                          MenuListProps={{
                            "aria-labelledby": "demo-customized-button",
                          }}
                          anchorEl={anchorEl}
                          open={open}
                          onClose={handleClose}
                        >
                          <Box sx={{ minWidth: 500 }}>
                            <Grid2
                              container
                              spacing={2}
                              sx={{ ml: 1.3, mr: 1.3, mb: 1.4 }}
                            >
                              <Grid2 size={12}>
                                <Grid2 container>
                                  <Typography sx={{ fontSize: 16 }}>
                                    <strong>Период</strong>
                                  </Typography>
                                </Grid2>
                                <Divider sx={{ backgroundColor: "#bdbdbd" }} />
                              </Grid2>
                              <Grid2 size={6}>
                                <Grid2 container spacing={2}>
                                  <Grid2 size={12}>
                                    <Stack direction="column" spacing={1}>
                                      <CustomChip
                                        label="Днес"
                                        textColor="white"
                                        bgColor="#4CAF50"
                                        borderColor="#46a049"
                                        hoverBgColor="#46a049"
                                        sx={{
                                          height: 28,
                                        }}
                                        borderRadius={1}
                                        onClick={() => handlePeriodSet("today")}
                                      />
                                      <CustomChip
                                        label="Тази седмица"
                                        textColor="white"
                                        bgColor="#2E7D32"
                                        borderColor="#29702d"
                                        hoverBgColor="#29702d"
                                        sx={{
                                          height: 28,
                                        }}
                                        borderRadius={1}
                                        onClick={() =>
                                          handlePeriodSet("thisWeek")
                                        }
                                      />
                                      <CustomChip
                                        label="Последните 15 минути"
                                        textColor="white"
                                        bgColor="#98BEF9"
                                        borderColor="#6ea5f7"
                                        hoverBgColor="#6ea5f7"
                                        sx={{
                                          height: 28,
                                        }}
                                        borderRadius={1}
                                        onClick={() =>
                                          handlePeriodSet("last15min")
                                        }
                                      />
                                      <CustomChip
                                        label="Последните 30 минути"
                                        textColor="white"
                                        bgColor="#77A3E2"
                                        borderColor="#578edb"
                                        hoverBgColor="#578edb"
                                        sx={{
                                          height: 28,
                                        }}
                                        borderRadius={1}
                                        onClick={() =>
                                          handlePeriodSet("last30min")
                                        }
                                      />
                                      <CustomChip
                                        label="Последния 1 час"
                                        textColor="white"
                                        bgColor="#6190D2"
                                        borderColor="#3874c7"
                                        hoverBgColor="#3874c7"
                                        sx={{
                                          height: 28,
                                        }}
                                        borderRadius={1}
                                        onClick={() =>
                                          handlePeriodSet("last1hour")
                                        }
                                      />
                                    </Stack>
                                  </Grid2>
                                </Grid2>
                              </Grid2>
                              <Grid2 size={6}>
                                <Grid2 container spacing={2}>
                                  <Grid2 size={12}>
                                    <Stack direction="column" spacing={1}>
                                      <CustomChip
                                        label="Последните 24 часа"
                                        textColor="white"
                                        bgColor="#457CBF"
                                        borderColor="#3b6dab"
                                        hoverBgColor="#3b6dab"
                                        sx={{
                                          height: 28,
                                        }}
                                        borderRadius={1}
                                        onClick={() =>
                                          handlePeriodSet("last24hours")
                                        }
                                      />
                                      <CustomChip
                                        label="Последните 7 дни"
                                        textColor="white"
                                        bgColor="#316DAD"
                                        borderColor="#27588b"
                                        hoverBgColor="#27588b"
                                        sx={{
                                          height: 28,
                                        }}
                                        borderRadius={1}
                                        onClick={() =>
                                          handlePeriodSet("last7days")
                                        }
                                      />
                                      <CustomChip
                                        label="Последните 30 дни"
                                        textColor="white"
                                        bgColor="#015B94"
                                        borderColor="#013f65"
                                        hoverBgColor="#013f65"
                                        sx={{
                                          height: 28,
                                        }}
                                        borderRadius={1}
                                        onClick={() =>
                                          handlePeriodSet("last30days")
                                        }
                                      />
                                      <CustomChip
                                        label="Последните 90 дни"
                                        textColor="white"
                                        bgColor="#06467C"
                                        borderColor="#032a49"
                                        hoverBgColor="#032a49"
                                        sx={{
                                          height: 28,
                                        }}
                                        borderRadius={1}
                                        onClick={() =>
                                          handlePeriodSet("last90days")
                                        }
                                      />
                                      <CustomChip
                                        label="Последната 1 година"
                                        textColor="white"
                                        bgColor="#003262"
                                        borderColor="#001a33"
                                        hoverBgColor="#001a33"
                                        sx={{
                                          height: 28,
                                        }}
                                        borderRadius={1}
                                        onClick={() =>
                                          handlePeriodSet("last1year")
                                        }
                                      />
                                    </Stack>
                                  </Grid2>
                                </Grid2>
                              </Grid2>
                            </Grid2>
                          </Box>
                        </StyledMenu>
                      </div>
                    </Grid2>
                  </Grid2>
                </Grid2>
              </Grid2>
              <Divider sx={{ mt: 1 }} />
              <Grid2 container spacing={2} sx={{ mt: 2, ml: 1, mr: 1 }}>
                <Grid2 size={4}>
                  <Grid2 container spacing={2}>
                    <Grid2 size={12}>
                      <Typography>
                        <strong>Приложения</strong>
                      </Typography>
                      <Select
                        isMulti
                        components={animatedComponents}
                        closeMenuOnSelect={false}
                        options={applications}
                        value={selectedApplications}
                        onChange={handleApplicationsChange}
                        placeholder="Приложения"
                        menuPortalTarget={document.body}
                        menuPosition={"fixed"}
                        styles={customStyles}
                      />
                    </Grid2>
                  </Grid2>
                </Grid2>
                <Grid2 size={4}>
                  <Grid2 container spacing={2}>
                    <Grid2 size={12}>
                      <Typography>
                        <strong>Модули</strong>
                      </Typography>
                      <Select
                        isMulti
                        components={{
                          ...animatedComponents,
                          Option: OptionWithBadge,
                          MultiValueLabel: MultiValueLabelWithBadge
                        }}
                        closeMenuOnSelect={false}
                        options={modules}
                        isDisabled={!selectedApplications?.length}
                        placeholder={
                          selectedApplications?.length
                            ? "Модули"
                            : "Първо изберете приложение"
                        }
                        value={selectedModules}
                        onChange={handleModulesChange}
                        menuPortalTarget={document.body}
                        menuPosition={"fixed"}
                        styles={customStyles2}
                      />
                    </Grid2>
                  </Grid2>
                </Grid2>
                <Grid2 size={4}>
                  <Grid2 container spacing={2}>
                    <Grid2 size={12}>
                      <Typography>
                        <strong>Функционалности</strong>
                      </Typography>
                      <Select
                        isMulti
                        components={{
                          ...animatedComponents,
                          Option: OptionWithBadge,
                          MultiValueLabel: MultiValueLabelWithBadge
                        }}
                        closeMenuOnSelect={false}
                        options={functionalities}
                        isDisabled={!selectedModules?.length}
                        placeholder={
                          selectedModules?.length
                            ? "Функционалности"
                            : "Първо изберете модул"
                        }
                        value={selectedFunctionalities}
                        onChange={handleFunctionalitiesChange}
                        menuPortalTarget={document.body}
                        menuPosition={"fixed"}
                        styles={customStyles2}
                      />
                    </Grid2>
                  </Grid2>
                </Grid2>
              </Grid2>
              <Grid2 container spacing={2} sx={{ mt: 2, ml: 1, mr: 1 }}>
                <Grid2 size={4}>
                  <Grid2 container spacing={2}>
                    <Grid2 size={12}>
                      <Typography>
                        <strong>Тип събитие</strong>
                      </Typography>
                      <Select
                        isMulti
                        components={{
                          ...animatedComponents,
                          Option: OptionWithBadge,
                          MultiValueLabel: MultiValueLabelWithBadge
                        }}
                        closeMenuOnSelect={false}
                        options={eventTypes}
                        isDisabled={!selectedFunctionalities?.length}
                        placeholder={
                          selectedFunctionalities?.length
                            ? "Тип събитие"
                            : "Първо изберете Функционалност"
                        }
                        value={selectedEventTypes}
                        onChange={handleEventTypesChange}
                        menuPortalTarget={document.body}
                        menuPosition={"fixed"}
                        styles={customStyles2}
                      />
                    </Grid2>
                  </Grid2>
                </Grid2>
                <Grid2 size={4}>
                  <Grid2 container spacing={2}>
                    <Grid2 size={12}>
                      <Typography>
                        <strong>Нива</strong>
                      </Typography>
                      <Select
                        isMulti
                        closeMenuOnSelect={false}
                        options={levels}
                        components={animatedComponents}
                        value={selectedLevels}
                        onChange={handleLevelsChange}
                        placeholder="Нива"
                        menuPortalTarget={document.body}
                        menuPosition={"fixed"}
                        styles={customCommonStyles}
                      />
                    </Grid2>
                  </Grid2>
                </Grid2>
                <Grid2 size={4}>
                  <Grid2 container spacing={2}>
                    <Grid2 size={12}>
                      <Typography>
                        <strong>IP адрес</strong>
                      </Typography>
                      <TextField
                        size="small"
                        fullWidth
                        value={clientIP}
                        onChange={hadleClientIPChange}
                      />
                    </Grid2>
                  </Grid2>
                </Grid2>
              </Grid2>
              <Divider sx={{ mt: 1, backgroundColor: "#328ce7" }} />
              <Box display="flex" justifyContent="flex-end">
                <Button
                  sx={{
                    mr: 1,
                    mt: 2,
                    mb: 2,
                    textTransform: "none",
                  }}
                  size="small"
                  variant="contained"
                  onClick={async () => {
                    await handleClearFilters();
                    refetch();
                  }}
                >
                  <ClearIcon />
                  &nbsp;Изчисти
                </Button>
                <Button
                  sx={{
                    mr: 1,
                    mt: 2,
                    mb: 2,
                    textTransform: "none",
                    color: "#107C41",
                    borderColor: "#107C41",
                  }}
                  size="small"
                  variant="outlined"
                  onClick={downloadExcel}
                  disabled={isLoadingExcel}
                >
                  {isLoadingExcel ? (
                    <CircularProgress color="success" size={24} />
                  ) : (
                    <FileDownloadIcon />
                  )}
                  &nbsp;Excel
                </Button>
                <Button
                  sx={{
                    mr: 1,
                    mt: 2,
                    mb: 2,
                    textTransform: "none",
                    backgroundColor: "#00b359",
                  }}
                  size="small"
                  variant="contained"
                  onClick={handleApplyFilters}
                  disabled={isLoadingSearch}
                >
                  {isLoadingSearch ? (
                    <CircularProgress color="success" size={24} />
                  ) : (
                    <SearchIcon />
                  )}
                  &nbsp;Търсене
                </Button>
              </Box>
            </AccordionDetails>
          </Accordion>
        </>
      </Box>
      <Box
        sx={{
          marginTop: "16px",
          pb: 6,
        }}
      >
        <MaterialReactTable table={table} />
      </Box>
    </div>
  );
};

export default ElasticsearchLogsPage;
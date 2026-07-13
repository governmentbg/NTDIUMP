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
import { User } from "../../types/users";
import { IndexPattern } from "../../types/indexPatternSettings";
import { ModuleSetting } from "../../types/moduleSettings";
import { FunctionalitySetting } from "../../types/functionalitySettings";
import { ApplicationSetting } from "../../types/applicationSettings";
import SearchIcon from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Log, IdPLogsApiResponse } from "../../types/idPlogs";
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

type UserFilter = {
  username: string;
  color: string;
};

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

const IdPElasticsearchLogsPage = () => {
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

  const detailPanelMsgMaxLength = 1000;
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
  const [usersByGroups, setUsersByGroups] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<UserFilter[]>([]);
  const [users, setUsers] = useState<SelectOpt[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<MultiValue<SelectOpt>>();

  const [groups, setGroups] = useState<SelectOpt[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<MultiValue<SelectOpt>>();

  const [searchValueFields, setSearchValueFields] = useState<SelectOpt[]>([
    {
      value: "",
      label: "",
    }
  ]);

  const [searchValueField, setSearchField] = useState<SingleValue<SelectOpt>>();

  const [orgGroups, setOrgGroups] = useState<SelectOpt[]>([]);
  const [selectedOrgGroups, setSelectedOrgGroups] =
    useState<MultiValue<SelectOpt>>();

  const [modules, setModules] = useState<SelectOpt[]>([]);
  const [selectedModules, setSelectedModules] =
    useState<MultiValue<SelectOpt>>();

  const [functionalities, setFunctionalities] = useState<SelectOpt[]>([]);
  const [selectedFunctionalities, setSelectedFunctionalities] =
    useState<MultiValue<SelectOpt>>();

  const [applications, setApplications] = useState<SelectOpt[]>([]);
  const [selectedApplications, setSelectedApplications] =
    useState<MultiValue<SelectOpt>>();

  const [selectedIndexPatterns, setSelectedIndexPatterns] =
    useState<MultiValue<SelectOpt>>();

  const [indexes, setIndexes] = useState<SelectOpt[]>([]);

  const [clientIP, setClientIP] = useState<string>("");
  const [searchValue, setSearchValue] = useState<string>("");

  const [levels, setLevels] = useState<SelectOpt[]>([
    {
      value: "debug",
      label: "Debug",
    },
    {
      value: "information",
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

    await excel.downloadExcel(
      fetchAuth,
      "/bff/Log/ExportIDPLogsToExcel",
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

  /*  const handleExportRows = (rows: MRT_Row<Log>[]) => {
    const doc = new jsPDF({ orientation: "landscape" });

    doc.setFont("Roboto_Condensed-Regular");

    const tableHeaders = columns.map((c) => c.header);
    const tableData = rows.map((row) => Object.values(row.original));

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
      },
      bodyStyles: { font: "Roboto_Condensed-Regular" },
    });

    doc.save("Логове.pdf");
  };
*/
  const handleExportRows = async (rows: MRT_Row<Log>[]) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Логове");

    let tableRows = new Array();
    rows.forEach((row) => {
      tableRows.push([
        new Date(row.original.timestamp),
        row.original.event_type,
        row.original.user_name,
        row.original.ip_address,
        row.original.user_agent,
        row.original.error,
        row.original.error_description,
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
        { name: "Дата", filterButton: true },
        { name: "Тип събитие", filterButton: true },
        { name: "Потребител", filterButton: true },
        { name: "IP Адрес", filterButton: true },
        { name: "Браузър", filterButton: true },
        { name: "Грешка", filterButton: true },
        { name: "Описание на грешка", filterButton: true }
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

  const fetchIndexPatterns = async () => {
    try {
      const response = await fetchAuth(
        `${window.config.API_URL}/bff/IndexPatternSetting/GetIndexPatterns`
      );
      if (response.ok) {
        const result = await response.json();
        const fetchedIndexPatterns: IndexPattern[] = result as IndexPattern[];
        const indexesOptions: SelectOpt[] = fetchedIndexPatterns.map((ip) => ({
          value: ip.pattern,
          label: ip.pattern,
        }));
        setIndexes(indexesOptions);
      } else {
        console.error("Failed to fetch indexes");
      }
    } catch (error) {
      console.error("Error fetching indexes:", error);
    }
  };

  const fetchApplications = async () => {
    try {
      const response = await fetchAuth(
        `${window.config.API_URL}/bff/ApplicationSetting/GetApplications`
      );
      if (response.ok) {
        const result = await response.json();
        const fetchedApplications: ApplicationSetting[] =
          result as ApplicationSetting[];

        const applicationOptions: SelectOpt[] = fetchedApplications.map(
          (a) => ({
            value: a.name,
            label: a.description,
          })
        );
        console.log(applicationOptions);
        setApplications(applicationOptions);
      } else {
        console.error("Failed to fetch applications");
      }
    } catch (error) {
      console.error("Error fetching applications:", error);
    }
  };

  const fetchModules = async () => {
    try {
      const response = await fetchAuth(
        `${window.config.API_URL}/bff/ModuleSetting/GetModules`
      );
      if (response.ok) {
        const result = await response.json();
        const fetchedModules: ModuleSetting[] = result as ModuleSetting[];
        const moduleOptions: SelectOpt[] = fetchedModules.map((m) => ({
          value: m.name,
          label: m.name,
        }));
        setModules(moduleOptions);
      } else {
        console.error("Failed to fetch modules");
      }
    } catch (error) {
      console.error("Error fetching modules:", error);
    }
  };

  const fetchFunctionalities = async () => {
    try {
      const response = await fetchAuth(
        `${window.config.API_URL}/bff/FunctionalitySetting/GetFunctionalities`
      );
      if (response.ok) {
        const result = await response.json();
        const fetchedFunctionalities: FunctionalitySetting[] =
          result as FunctionalitySetting[];
        const functionalityOptions: SelectOpt[] = fetchedFunctionalities.map(
          (f) => ({
            value: f.name,
            label: f.name,
          })
        );
        setFunctionalities(functionalityOptions);
      } else {
        console.error("Failed to fetch functionalities");
      }
    } catch (error) {
      console.error("Error fetching functionalities:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetchAuth(
        `${window.config.API_URL}/bff/User/GetUsers`
      );
      if (response.ok) {
        const result = await response.json();
        const users: User[] = result as User[];
        const usersOptions: SelectOpt[] = users.map((u) => ({
          value: u.userName,
          label: u.userName,
        }));
        setUsers(usersOptions);
      } else {
        console.error("Failed to fetch users");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  useEffect(() => {
    fetchApplications();
    fetchFunctionalities();
    fetchModules();
    fetchIndexPatterns();
    fetchUsers();
  }, []);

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

  const getRandomColor = (colors: string[]): string => {
    if (colors.length === 0) {
      throw new Error("Color array cannot be empty");
    }
    const randomIndex = Math.floor(Math.random() * colors.length);
    return colors[randomIndex];
  };

  const handleIndexPatternsChange = (
    selectedOptions: MultiValue<SelectOpt>
  ) => {
    setSelectedIndexPatterns(selectedOptions);
  };

  const handleUsersChange = (selectedOptions: MultiValue<SelectOpt>) => {
    setSelectedUsers(selectedOptions);
    setFilterAllUsers(selectedOptions?.map((f) => f.value));
  };

  const handleGroupsChange = (selectedOptions: MultiValue<SelectOpt>) => {
    setSelectedGroups(selectedOptions);
    fetchUsersByGroups(selectedOptions);
  };

  const handleSearchFieldChange = (selectedOptions: SingleValue<SelectOpt>) => {
    setSearchField(selectedOptions);
  };

  const handleOrgGroupsChange = (selectedOptions: MultiValue<SelectOpt>) => {
    setSelectedOrgGroups(selectedOptions);
    fetchUsersByGroups(selectedOptions);
  };

  const fetchUsersByGroups = async (selectedGroups: MultiValue<SelectOpt>) => {
    if (selectedGroups.length > 0) {
      const values = selectedGroups?.map((v) => v.value);
      const response = await fetchAuth(
        window.config.API_URL + "/bff/Group/GetGroupMembership?groupIds=" + values
      );

      const result = await response.json();
      const users: User[] = result as User[];
      setUsersByGroups(users);

      setFilterAllUsers(users?.map((f) => f.userName));
    }
  };

  const setFilterAllUsers = (values: string[]) => {
    let allFilteredUsers: UserFilter[] = [...allUsers];
    if (values && values?.length > 0) {
      for (var i = 0; i < values.length; i++) {
        if (!allFilteredUsers?.map((f) => f.username).includes(values[i])) {
          allFilteredUsers.push({
            username: values[i],
            color: getRandomColor(colorsArray),
          });
        }
      }
    }
    setAllUsers(allFilteredUsers);
  };

  const handleLevelsChange = (selectedOptions: MultiValue<SelectOpt>) => {
    setSelectedLevels(selectedOptions);
  };

  const handleModulesChange = (selectedOptions: MultiValue<SelectOpt>) => {
    setSelectedModules(selectedOptions);
  };

  const handleFunctionalitiesChange = (
    selectedOptions: MultiValue<SelectOpt>
  ) => {
    setSelectedFunctionalities(selectedOptions);
  };

  const handleApplicationsChange = (selectedOptions: MultiValue<SelectOpt>) => {
    setSelectedApplications(selectedOptions);
  };

  const hadleClientIPChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setClientIP(event.target.value);
  };

  const handleSearchValueChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchValue(event.target.value);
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
    setSelectedIndexPatterns([]);
    setSelectedLevels([]);
    setSelectedModules([]);
    setSelectedUsers([]);
    setAllUsers([]);
    setSelectedGroups([]);
    setSelectedOrgGroups([]);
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
  } = useQuery<IdPLogsApiResponse>({
    queryKey: ["logs-list"],
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const fetchURL = new URL(
        window.config.API_URL + "/bff/Log/GetIdPLogs",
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
      if (selectedApplications && selectedApplications?.length > 0) {
        fetchURL.searchParams.set(
          "applications",
          `${selectedApplications?.map((f) => f.value) ?? []}`
        );
      }
      if (selectedModules && selectedModules?.length > 0) {
        fetchURL.searchParams.set(
          "modules",
          `${selectedModules?.map((f) => f.value) ?? []}`
        );
      }
      if (selectedFunctionalities && selectedFunctionalities?.length > 0) {
        fetchURL.searchParams.set(
          "functionalities",
          `${selectedFunctionalities?.map((f) => f.value) ?? []}`
        );
      }
      if (allUsers && allUsers?.length > 0) {
        fetchURL.searchParams.set(
          "userNames",
          `${allUsers?.map((f) => f.username) ?? []}`
        );
      }
      if (selectedIndexPatterns && selectedIndexPatterns?.length > 0) {
        fetchURL.searchParams.set(
          "indexpatterns",
          `${selectedIndexPatterns?.map((f) => f.value) ?? []}`
        );
      }

      if (selectedLevels && selectedLevels?.length > 0) {
        fetchURL.searchParams.set(
          "levels",
          `${selectedLevels?.map((f) => f.value) ?? []}`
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
      { accessorKey: "event_type", header: "Тип събитие" },
      { accessorKey: "user_name", header: "Потребител" },
      { accessorKey: "ip_address", header: "IP Адрес" },
      { accessorKey: "user_agent", header: "Браузър" },
      { accessorKey: "error", header: "Грешка" },
      { accessorKey: "error_description", header: "Описание на грешка" },
    ],
    []
  );

  const handleRemoveUser = (userName: string) => {
    setAllUsers((prevItems) =>
      prevItems.filter((item) => item.username !== userName)
    );
    setSelectedUsers((prevItems) =>
      prevItems?.filter((item) => item.value !== userName)
    );
  };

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
        &nbsp;Журнал за достъп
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
                <Grid2 size={3}>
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
                <Grid2 size={3}>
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

export default IdPElasticsearchLogsPage;

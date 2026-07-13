import { useState, useMemo } from "react";
import {
  MaterialReactTable,
  useMaterialReactTable,
  type MRT_ColumnDef,
} from "material-react-table";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import { Typography, Divider, Box } from "@mui/material";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  ModuleSetting,
  ModuleSettingsApiResponse,
} from "../../types/moduleSettings";
import { useAuth } from "../../context/AuthContext";
import { MRT_Localization_BG } from "material-react-table/locales/bg";
import { fetchAuth } from "../../utils/fetchAuthGlobal";

const ModuleSettingsPage = () => {
  const {
    data: { data = [], meta } = {},
    isError,
    isRefetching,
    isLoading,
  } = useQuery<ModuleSettingsApiResponse>({
    queryKey: ["modules-list"],
    queryFn: async () => {
      const fetchURL = new URL(
        window.config.API_URL + "/bff/ModuleSetting/GetAllModules",
        window.location.origin
      );
      const response = await fetchAuth(fetchURL.href);
      const json = await response.json();
      return json;
    },
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<MRT_ColumnDef<ModuleSetting>[]>(
    () => [
      { accessorKey: "name", header: "Име" },
      { accessorKey: "description", header: "Описание" },
    ],
    []
  );

  const table = useMaterialReactTable({
    columns,
    data,
    enableColumnFilterModes: true,
    enableColumnOrdering: true,
    enableGrouping: true,
    enableColumnPinning: true,
    enableFacetedValues: true,
    enableRowActions: false,
    enableRowSelection: false,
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
      rowsPerPageOptions: [10, 20, 30, 50, 100, 1000],
      shape: "rounded",
      variant: "outlined",
    },
    localization: MRT_Localization_BG,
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
        <ViewModuleIcon />
        &nbsp;Модули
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
    </div>
  );
};

export default ModuleSettingsPage;

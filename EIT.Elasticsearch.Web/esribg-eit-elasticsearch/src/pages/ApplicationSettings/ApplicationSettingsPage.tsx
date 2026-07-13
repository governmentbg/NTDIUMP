import { useState, useMemo } from "react";
import {
  MaterialReactTable,
  useMaterialReactTable,
  type MRT_ColumnDef,
} from "material-react-table";
import AppsIcon from "@mui/icons-material/Apps";
import { Typography, Divider, Box } from "@mui/material";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  ApplicationSetting,
  ApplicationSettingsApiResponse,
} from "../../types/applicationSettings";
import { useAuth } from "../../context/AuthContext";
import { MRT_Localization_BG } from "material-react-table/locales/bg";
import { fetchAuth } from "../../utils/fetchAuthGlobal";

const ApplicationSettingsPage = () => {
  const {
    data: { data = [], meta } = {},
    isError,
    isRefetching,
    isLoading,
  } = useQuery<ApplicationSettingsApiResponse>({
    queryKey: ["applications-list"],
    queryFn: async () => {
      const fetchURL = new URL(
        window.config.API_URL + "/bff/ApplicationSetting/GetAllApplications",
        window.location.origin
      );

      const response = await fetchAuth(fetchURL.href);
      const json = await response.json();
      return json;
    },
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<MRT_ColumnDef<ApplicationSetting>[]>(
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
        <AppsIcon />
        &nbsp;Приложения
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

export default ApplicationSettingsPage;

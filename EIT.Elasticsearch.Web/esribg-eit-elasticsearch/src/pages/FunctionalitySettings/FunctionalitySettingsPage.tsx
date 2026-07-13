import { useMemo } from "react";
import {
  MaterialReactTable,
  useMaterialReactTable,
  type MRT_ColumnDef,
} from "material-react-table";
import { Typography, Divider, Box } from "@mui/material";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import ArtTrackIcon from "@mui/icons-material/ArtTrack";
import {
  FunctionalitySetting,
  FunctionalitiesApiResponse,
} from "../../types/functionalitySettings";
import { useAuth } from "../../context/AuthContext";
import { MRT_Localization_BG } from "material-react-table/locales/bg";
import { fetchAuth } from "../../utils/fetchAuthGlobal";

const FunctionalitySettingsPage = () => {
  const {
    data: { data = [], meta } = {},
    isError,
    isRefetching,
    isLoading,
  } = useQuery<FunctionalitiesApiResponse>({
    queryKey: ["functionalities-list"],
    queryFn: async () => {
      const fetchURL = new URL(
        window.config.API_URL + "/bff/FunctionalitySetting/GetAllFunctionalities",
        window.location.origin
      );

      const response = await fetchAuth(fetchURL.href);
      const json = await response.json();
      return json;
    },
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<MRT_ColumnDef<FunctionalitySetting>[]>(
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
          mt: 1,
          display: "flex",
          alignItems: "center",
          textAlign: "left",
          fontWeight: "bold",
        }}
      >
        <ArtTrackIcon />
        &nbsp;Функционалности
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

export default FunctionalitySettingsPage;
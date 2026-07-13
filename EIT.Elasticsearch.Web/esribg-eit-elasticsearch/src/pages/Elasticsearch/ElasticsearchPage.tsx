import { useState, useMemo } from "react";
import {
  MaterialReactTable,
  useMaterialReactTable,
  type MRT_ColumnDef,
  type MRT_ColumnFiltersState,
  type MRT_PaginationState,
  type MRT_SortingState,
} from "material-react-table";

import { Typography, Divider, Box } from "@mui/material";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  Elasticsearch,
  ElasticsearchApiResponse,
} from "../../types/elasticsearch";

const ElasticsearchPage = () => {
  const [columnFilters, setColumnFilters] = useState<MRT_ColumnFiltersState>(
    []
  );
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<MRT_SortingState>([]);
  const [pagination, setPagination] = useState<MRT_PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const {
    data: { data = [], meta } = {},
    isError,
    isRefetching,
    isLoading,
  } = useQuery<ElasticsearchApiResponse>({
    queryKey: [
      "elasticsearch",
      { columnFilters, globalFilter, pagination, sorting },
    ],
    queryFn: async () => {
      const fetchURL = new URL(
        window.config.API_URL + "/bff/Elasticsearch",
        window.location.origin
      );

      fetchURL.searchParams.set(
        "start",
        `${pagination.pageIndex * pagination.pageSize}`
      );
      fetchURL.searchParams.set("size", `${pagination.pageSize}`);

      fetchURL.searchParams.set("filters", JSON.stringify(columnFilters ?? []));
      fetchURL.searchParams.set("globalFilter", globalFilter ?? "");

      fetchURL.searchParams.set("sorting", JSON.stringify(sorting ?? []));

      const response = await fetch(fetchURL.href, { credentials: "include" });
      const json = await response.json();
      return json;
    },
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<MRT_ColumnDef<Elasticsearch>[]>(
    () => [{ accessorKey: "name", header: "Name" }],
    []
  );

  const table = useMaterialReactTable({
    columns,
    data,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    muiToolbarAlertBannerProps: isError
      ? { color: "error", children: "Error loading data" }
      : undefined,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    rowCount: meta?.totalRowCount ?? 0,
    initialState: { density: "compact" },
    state: {
      columnFilters,
      globalFilter,
      isLoading,
      pagination,
      showAlertBanner: isError,
      showProgressBars: isRefetching,
      sorting,
    },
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
        }}
      >
        Elasticsearch
      </Typography>
      <Divider />
      <Box
        sx={{
          marginTop: "16px",
        }}
      >
        <MaterialReactTable table={table} />
      </Box>
    </div>
  );
};

export default ElasticsearchPage;

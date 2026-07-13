"use client";

import { useCatalogContext } from "@/features/catalog";
import { DatasetFilters } from "@/features/catalog/components/DatasetFilters";
import { SidebarGroup, SidebarGroupContent } from "@/shared/components";

export function CatalogSidebarContent() {
  const { data, setFilters } = useCatalogContext();

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <DatasetFilters data={data} onFilterChange={setFilters} />
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

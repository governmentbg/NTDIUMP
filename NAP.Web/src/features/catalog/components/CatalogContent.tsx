"use client";

import { useState, useMemo, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Search, X, MapPin, Building2, ArrowDownAZ, ArrowUpZA, CalendarArrowDown, CalendarArrowUp } from "lucide-react";
import { useSearchParams } from "next/navigation";
import {
  Input,
  Badge,
  Button,
  Checkbox,
  ScrollArea,
  Spinner,
  Separator,
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/shared/components";
import { cn } from "@/shared/lib/utils";
import { useCatalogContext } from "../contexts/CatalogContext";
import { CatalogGrid } from "./CatalogGrid";

type SortOption = "name-asc" | "name-desc" | "date-newest" | "date-oldest";

export function CatalogContent() {
  const t = useTranslations("catalog");
  const searchParams = useSearchParams();
  const { data, loading, error, filters, setFilters, subsetsByDataset } = useCatalogContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("name-asc");
  const [selectedRegions, setSelectedRegions] = useState<Set<string>>(new Set());
  const [selectedOperators, setSelectedOperators] = useState<Set<string>>(new Set());
  useEffect(() => {
    const urlSearch = searchParams.get("search");
    if (urlSearch) {
      setSearchQuery(urlSearch);
    }
  }, [searchParams]);

  // Sync local state with context filters
  useEffect(() => {
    setFilters({ regions: selectedRegions, operators: selectedOperators });
  }, [selectedRegions, selectedOperators, setFilters]);

  // Calculate available options from data
  const allRegions = useMemo(() =>
    Array.from(new Set(data.flatMap((d) => d.regions))).sort(),
    [data]
  );

  const allOperators = useMemo(() =>
    Array.from(new Set(data.map((d) => d.operator.name))).sort(),
    [data]
  );

  const filteredAndSortedData = useMemo(() => {
    let result = [...data];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (dataset) =>
          dataset.name?.toLowerCase().includes(query) ||
          dataset.operator?.name?.toLowerCase().includes(query) ||
          dataset.description?.toLowerCase().includes(query)
      );
    }

    // Apply region filter
    if (filters.regions.size > 0) {
      result = result.filter((dataset) =>
        dataset.regions.some((region) => filters.regions.has(region))
      );
    }

    // Apply operator filter
    if (filters.operators.size > 0) {
      result = result.filter((dataset) =>
        filters.operators.has(dataset.operator.name)
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "date-newest":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "date-oldest":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        default:
          return 0;
      }
    });

    return result;
  }, [data, searchQuery, sortBy, filters]);

  const handleRegionToggle = (region: string) => {
    const newRegions = new Set(selectedRegions);
    if (newRegions.has(region)) {
      newRegions.delete(region);
    } else {
      newRegions.add(region);
    }
    setSelectedRegions(newRegions);
  };

  const handleOperatorToggle = (operator: string) => {
    const newOperators = new Set(selectedOperators);
    if (newOperators.has(operator)) {
      newOperators.delete(operator);
    } else {
      newOperators.add(operator);
    }
    setSelectedOperators(newOperators);
  };

  const handleClearAll = () => {
    setSelectedRegions(new Set());
    setSelectedOperators(new Set());
  };

  const totalActiveFilters = selectedRegions.size + selectedOperators.size;
  const hasActiveFilters = totalActiveFilters > 0;

  if (loading) {
    return <Spinner />;
  }

  const toggleNameSort = () => {
    if (sortBy === "name-asc") setSortBy("name-desc");
    else if (sortBy === "name-desc") setSortBy("name-asc");
    else setSortBy("name-asc");
  };

  const toggleDateSort = () => {
    if (sortBy === "date-newest") setSortBy("date-oldest");
    else if (sortBy === "date-oldest") setSortBy("date-newest");
    else setSortBy("date-newest");
  };

  const isNameSort = sortBy === "name-asc" || sortBy === "name-desc";
  const isDateSort = sortBy === "date-newest" || sortBy === "date-oldest";

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Left Sidebar */}
      <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-20 self-start lg:max-h-[calc(100vh-6rem)] overflow-y-auto sidebar-scroll bg-card rounded-lg border">
          <div className="space-y-4 p-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("search")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Results Count */}
            {!error && (
              <div className="text-sm text-muted-foreground">
                {filteredAndSortedData.length} {filteredAndSortedData.length === 1 ? t("datasetFound") : t("datasetsFound")}
              </div>
            )}

            {/* Sort Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleNameSort}
                className={cn(
                  "h-9 w-9 flex items-center justify-center rounded bg-amber-400 hover:bg-amber-500 text-primary-dark transition-colors cursor-pointer",
                  isNameSort && "ring-2 ring-primary ring-offset-1"
                )}
              >
                {sortBy === "name-desc" ? <ArrowUpZA className="h-5 w-5" /> : <ArrowDownAZ className="h-5 w-5" />}
              </button>
              <button
                onClick={toggleDateSort}
                className={cn(
                  "h-9 w-9 flex items-center justify-center rounded bg-amber-400 hover:bg-amber-500 text-primary-dark transition-colors cursor-pointer",
                  isDateSort && "ring-2 ring-primary ring-offset-1"
                )}
              >
                {sortBy === "date-oldest" ? <CalendarArrowUp className="h-5 w-5" /> : <CalendarArrowDown className="h-5 w-5" />}
              </button>
            </div>

            <Separator />

            {/* Filter Sections */}
            <Accordion type="multiple" defaultValue={["regions", "operators"]}>
              {/* Region Filter */}
              {allRegions.length > 0 && (
                <AccordionItem value="regions" className="border-b-0">
                  <AccordionTrigger className="py-2 text-sm hover:no-underline">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {t("regions")}
                      {selectedRegions.size > 0 && (
                        <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                          {selectedRegions.size}
                        </Badge>
                      )}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-2 pt-0">
                    <ScrollArea className={cn(allRegions.length > 8 && "h-[220px]")}>
                      <div className="space-y-1">
                        {allRegions.map((region) => {
                          const isSelected = selectedRegions.has(region);
                          return (
                            <label
                              key={region}
                              className={cn(
                                "flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors",
                                "hover:bg-accent/50",
                                isSelected && "bg-accent/30"
                              )}
                            >
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={() => handleRegionToggle(region)}
                              />
                              <span className="text-sm truncate">{region}</span>
                            </label>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </AccordionContent>
                </AccordionItem>
              )}

              {/* Operator Filter */}
              <AccordionItem value="operators" className="border-b-0">
                <AccordionTrigger className="py-2 text-sm hover:no-underline">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    {t("operators")}
                    {selectedOperators.size > 0 && (
                      <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                        {selectedOperators.size}
                      </Badge>
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-2 pt-0">
                  <ScrollArea className={cn(allOperators.length > 8 && "h-[220px]")}>
                    <div className="space-y-1">
                      {allOperators.map((operator) => {
                        const isSelected = selectedOperators.has(operator);
                        return (
                          <label
                            key={operator}
                            className={cn(
                              "flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors",
                              "hover:bg-accent/50",
                              isSelected && "bg-accent/30"
                            )}
                          >
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => handleOperatorToggle(operator)}
                            />
                            <span className="text-sm truncate">{operator}</span>
                          </label>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            <Separator />

            {/* Active Filter Chips */}
            {hasActiveFilters && (
              <>
                <Separator />
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {Array.from(selectedRegions).map((region) => (
                      <Badge
                        key={region}
                        variant="default"
                        className="gap-1.5 pr-1.5 text-xs py-0.5"
                      >
                        <MapPin className="h-3 w-3" />
                        <span className="truncate max-w-[150px]">{region}</span>
                        <button
                          onClick={() => handleRegionToggle(region)}
                          className="ml-0.5 rounded-sm hover:bg-primary-foreground/20 transition-colors p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                    {Array.from(selectedOperators).map((operator) => (
                      <Badge
                        key={operator}
                        variant="default"
                        className="gap-1.5 pr-1.5 text-xs py-0.5"
                      >
                        <Building2 className="h-3 w-3" />
                        <span className="truncate max-w-[150px]">{operator}</span>
                        <button
                          onClick={() => handleOperatorToggle(operator)}
                          className="ml-0.5 rounded-sm hover:bg-primary-foreground/20 transition-colors p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                  <Button variant="ghost" size="sm" onClick={handleClearAll} className="gap-1.5 w-full">
                    <X className="h-4 w-4" />
                    {t("clearAll")}
                  </Button>
                </div>
              </>
            )}
          </div>
      </aside>

      {/* Right Content */}
      <div className="flex-1 min-w-0 space-y-4">
        {/* Error Message */}
        {error && (
          <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive w-full">
            {error}
          </div>
        )}

        {/* Grid */}
        {!error && <CatalogGrid data={filteredAndSortedData} subsetsByDataset={subsetsByDataset} />}
      </div>
    </div>
  );
}

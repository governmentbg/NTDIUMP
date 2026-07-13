"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { MapPin, Building2, X, Search } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Checkbox,
  Badge,
  Separator,
  Button,
  Input,
  ScrollArea,
} from "@/shared/components";
import { cn } from "@/shared/lib/utils";
import type { Dataset } from "../types";

interface DatasetFiltersProps {
  data: Dataset[];
  onFilterChange: (filters: DatasetFilterState) => void;
}

export interface DatasetFilterState {
  regions: Set<string>;
  operators: Set<string>;
}

export function DatasetFilters({ data, onFilterChange }: DatasetFiltersProps) {
  const t = useTranslations("catalog");
  const [selectedRegions, setSelectedRegions] = useState<Set<string>>(new Set());
  const [selectedOperators, setSelectedOperators] = useState<Set<string>>(new Set());
  const [regionSearchQuery, setRegionSearchQuery] = useState("");
  const [operatorSearchQuery, setOperatorSearchQuery] = useState("");

  // Calculate counts from data
  const regionCounts = data.reduce(
    (acc, dataset) => {
      dataset.regions.forEach((region) => {
        acc[region] = (acc[region] || 0) + 1;
      });
      return acc;
    },
    {} as Record<string, number>
  );

  const operatorCounts = data.reduce(
    (acc, dataset) => {
      const operator = dataset.operator.name;
      acc[operator] = (acc[operator] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const handleRegionToggle = (region: string) => {
    const newRegions = new Set(selectedRegions);
    if (newRegions.has(region)) {
      newRegions.delete(region);
    } else {
      newRegions.add(region);
    }
    setSelectedRegions(newRegions);
    onFilterChange({ regions: newRegions, operators: selectedOperators });
  };

  const handleOperatorToggle = (operator: string) => {
    const newOperators = new Set(selectedOperators);
    if (newOperators.has(operator)) {
      newOperators.delete(operator);
    } else {
      newOperators.add(operator);
    }
    setSelectedOperators(newOperators);
    onFilterChange({ regions: selectedRegions, operators: newOperators });
  };

  const handleClearAll = () => {
    setSelectedRegions(new Set());
    setSelectedOperators(new Set());
    setRegionSearchQuery("");
    setOperatorSearchQuery("");
    onFilterChange({ regions: new Set(), operators: new Set() });
  };

  const handleRemoveRegion = (region: string) => {
    const newRegions = new Set(selectedRegions);
    newRegions.delete(region);
    setSelectedRegions(newRegions);
    onFilterChange({ regions: newRegions, operators: selectedOperators });
  };

  const handleRemoveOperator = (operator: string) => {
    const newOperators = new Set(selectedOperators);
    newOperators.delete(operator);
    setSelectedOperators(newOperators);
    onFilterChange({ regions: selectedRegions, operators: newOperators });
  };

  const allRegions = Array.from(new Set(data.flatMap((d) => d.regions))).sort();
  const allOperators = Array.from(new Set(data.map((d) => d.operator.name))).sort();
  const hasValidRegions = allRegions.length > 0;

  // Filter regions based on search query
  const filteredRegions = useMemo(() => {
    if (!regionSearchQuery) return allRegions;
    const query = regionSearchQuery.toLowerCase();
    return allRegions.filter((region) =>
      region.toLowerCase().includes(query)
    );
  }, [allRegions, regionSearchQuery]);

  // Filter operators based on search query
  const filteredOperators = useMemo(() => {
    if (!operatorSearchQuery) return allOperators;
    const query = operatorSearchQuery.toLowerCase();
    return allOperators.filter((operator) =>
      operator.toLowerCase().includes(query)
    );
  }, [allOperators, operatorSearchQuery]);

  const totalActiveFilters = selectedRegions.size + selectedOperators.size;
  const hasActiveFilters = totalActiveFilters > 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">
          {t("filters")}
          {hasActiveFilters && (
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({totalActiveFilters})
            </span>
          )}
        </h3>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            className="h-8 text-sm"
          >
            {t("clearAll")}
          </Button>
        )}
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {Array.from(selectedRegions).map((region) => (
            <Badge
              key={region}
              variant="default"
              className="gap-1.5 pr-1.5 text-sm py-1 transition-all duration-200"
            >
              <span>{region}</span>
              <button
                onClick={() => handleRemoveRegion(region)}
                className="ml-0.5 rounded-sm hover:bg-primary-foreground/20 transition-colors p-0.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </Badge>
          ))}
          {Array.from(selectedOperators).map((operator) => (
            <Badge
              key={operator}
              variant="default"
              className="gap-1.5 pr-1.5 text-sm py-1 transition-all duration-200"
            >
              <span>{operator}</span>
              <button
                onClick={() => handleRemoveOperator(operator)}
                className="ml-0.5 rounded-sm hover:bg-primary-foreground/20 transition-colors p-0.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {hasActiveFilters && <Separator />}

      {/* Filter Accordion */}
      <Accordion type="multiple" defaultValue={[]} className="w-full space-y-1">
        {hasValidRegions && (
          <>
            <AccordionItem value="regions" className="border-none">
              <AccordionTrigger className="text-sm font-semibold py-3 px-0 hover:no-underline transition-all duration-200 text-left">
                {t("regions")}
              </AccordionTrigger>
              <AccordionContent className="pb-3">
                <div className="space-y-3">
                  {/* Search box for regions */}
                  {allRegions.length > 5 && (
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                      <Input
                        placeholder={t("searchRegions") || "Search regions..."}
                        value={regionSearchQuery}
                        onChange={(e) => setRegionSearchQuery(e.target.value)}
                        className="h-9 pl-9 text-sm bg-white "
                      />
                    </div>
                  )}

                  {/* Regions list */}
                  <ScrollArea className={cn(allRegions.length > 8 && "h-[280px]")}>
                    <div className="space-y-1">
                      {filteredRegions.length > 0 ? (
                        filteredRegions.map((region) => {
                          const isSelected = selectedRegions.has(region);
                          const count = regionCounts[region] || 0;
                          return (
                            <label
                              key={region}
                              htmlFor={`region-${region}`}
                              className={cn(
                                "flex items-center justify-between px-3 py-2.5 rounded-md cursor-pointer transition-all duration-200 group",
                                "hover:bg-accent/50",
                                isSelected && "bg-accent/30"
                              )}
                            >
                              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                <Checkbox
                                  id={`region-${region}`}
                                  checked={isSelected}
                                  onCheckedChange={() => handleRegionToggle(region)}
                                />
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className={cn(
                                    "transition-colors duration-200",
                                    isSelected ? "text-primary" : "text-muted-foreground"
                                  )}>
                                    <MapPin className="h-4 w-4" />
                                  </span>
                                  <span className={cn(
                                    "text-sm truncate transition-colors duration-200",
                                    isSelected && "font-medium"
                                  )}>
                                    {region}
                                  </span>
                                </div>
                              </div>
                              <Badge
                                variant={isSelected ? "default" : "secondary"}
                                className={cn(
                                  "ml-2 h-6 px-2 text-xs transition-all duration-200",
                                  count === 0 && "opacity-50"
                                )}
                              >
                                {count}
                              </Badge>
                            </label>
                          );
                        })
                      ) : (
                        <div className="px-3 py-4 text-center text-sm text-muted-foreground">
                          {t("noRegionsMatch") || "No regions match your search"}
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </AccordionContent>
            </AccordionItem>

            <Separator className="my-4" />
          </>
        )}

        <AccordionItem value="operators" className="border-none">
          <AccordionTrigger className="text-sm font-semibold py-3 px-0 hover:no-underline transition-all duration-200 text-left">
            {t("operators")}
          </AccordionTrigger>
          <AccordionContent className="pb-3">
            <div className="space-y-3">
              {/* Search box for operators */}
              {allOperators.length > 5 && (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    placeholder={t("searchOperators") || "Search operators..."}
                    value={operatorSearchQuery}
                    onChange={(e) => setOperatorSearchQuery(e.target.value)}
                    className="h-9 pl-9 text-sm bg-white "
                  />
                </div>
              )}

              {/* Operators list */}
              <ScrollArea className={cn(allOperators.length > 8 && "h-[280px]")}>
                <div className="space-y-1">
                  {filteredOperators.length > 0 ? (
                    filteredOperators.map((operator) => {
                      const isSelected = selectedOperators.has(operator);
                      const count = operatorCounts[operator] || 0;
                      return (
                        <label
                          key={operator}
                          htmlFor={`operator-${operator}`}
                          className={cn(
                            "flex items-center justify-between px-3 py-2.5 rounded-md cursor-pointer transition-all duration-200 group",
                            "hover:bg-accent/50",
                            isSelected && "bg-accent/30"
                          )}
                        >
                          <div className="flex items-center gap-2.5 flex-1 min-w-0">
                            <Checkbox
                              id={`operator-${operator}`}
                              checked={isSelected}
                              onCheckedChange={() => handleOperatorToggle(operator)}
                            />
                            <div className="flex items-center gap-2 min-w-0">
                              <span className={cn(
                                "transition-colors duration-200",
                                isSelected ? "text-primary" : "text-muted-foreground"
                              )}>
                                <Building2 className="h-4 w-4" />
                              </span>
                              <span className={cn(
                                "text-sm truncate transition-colors duration-200",
                                isSelected && "font-medium"
                              )}>
                                {operator}
                              </span>
                            </div>
                          </div>
                          <Badge
                            variant={isSelected ? "default" : "secondary"}
                            className={cn(
                              "ml-2 h-6 px-2 text-xs transition-all duration-200",
                              count === 0 && "opacity-50"
                            )}
                          >
                            {count}
                          </Badge>
                        </label>
                      );
                    })
                  ) : (
                    <div className="px-3 py-4 text-center text-sm text-muted-foreground">
                      {t("noOperatorsMatch") || "No operators match your search"}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

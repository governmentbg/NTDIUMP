"use client";

import { useState, useEffect, useMemo } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Search, Building2, X, ArrowDownAZ, ArrowUpZA } from "lucide-react";
import {
  Input,
  Spinner,
  Button,
  Checkbox,
  ScrollArea,
  Badge,
  Separator,
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/shared/components";
import { cn } from "@/shared/lib/utils";
import { withBasePath } from "@/shared/utils";
import { OperatorsGrid } from "./components";
import type { Operator } from "./types";

type SortOption = "name-asc" | "name-desc";

export function OperatorsPage() {
  const t = useTranslations("operators");
  const locale = useLocale();
  const [operators, setOperators] = useState<Operator[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("name-asc");
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set());
  useEffect(() => {
    async function fetchOperators() {
      try {
        const response = await fetch(withBasePath(`/api/operators?locale=${locale}`));
        if (!response.ok) {
          throw new Error("Failed to fetch operators");
        }
        const data: Operator[] = await response.json();
        setOperators(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchOperators();
  }, [locale]);

  // Get all unique organization types
  const allTypes = useMemo(
    () => Array.from(new Set(operators.map((o) => o.organization_type))).sort(),
    [operators]
  );

  const filteredAndSortedOperators = useMemo(() => {
    let result = [...operators];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (operator) =>
          operator.name?.toLowerCase().includes(query) ||
          operator.organization_type?.toLowerCase().includes(query) ||
          operator.region?.toLowerCase().includes(query) ||
          operator.code?.toLowerCase().includes(query)
      );
    }

    // Apply organization type filter
    if (selectedTypes.size > 0) {
      result = result.filter((operator) =>
        selectedTypes.has(operator.organization_type)
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "name-desc":
          return b.name.localeCompare(a.name);
        default:
          return 0;
      }
    });

    return result;
  }, [operators, searchQuery, sortBy, selectedTypes]);

  const handleTypeToggle = (type: string) => {
    const newTypes = new Set(selectedTypes);
    if (newTypes.has(type)) {
      newTypes.delete(type);
    } else {
      newTypes.add(type);
    }
    setSelectedTypes(newTypes);
  };

  const handleClearAll = () => {
    setSelectedTypes(new Set());
  };

  const hasActiveFilters = selectedTypes.size > 0;

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6 md:px-8 md:py-8">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-6 md:px-8 md:py-8">
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 md:px-8 md:py-8">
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
              <div className="text-sm text-muted-foreground">
                {filteredAndSortedOperators.length}{" "}
                {filteredAndSortedOperators.length === 1
                  ? t("operatorFound")
                  : t("operatorsFound")}
              </div>

              {/* Sort Button */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSortBy(sortBy === "name-asc" ? "name-desc" : "name-asc")}
                  className="h-9 w-9 flex items-center justify-center rounded bg-amber-400 hover:bg-amber-500 text-primary-dark transition-colors cursor-pointer ring-2 ring-primary ring-offset-1"
                >
                  {sortBy === "name-desc" ? <ArrowUpZA className="h-5 w-5" /> : <ArrowDownAZ className="h-5 w-5" />}
                </button>
              </div>

              <Separator />

              {/* Filter Sections */}
              {allTypes.length > 0 && (
                <Accordion type="multiple" defaultValue={[]}>
                  <AccordionItem value="organizationType" className="border-b-0">
                    <AccordionTrigger className="py-2 text-sm hover:no-underline">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        {t("organizationType")}
                        {selectedTypes.size > 0 && (
                          <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                            {selectedTypes.size}
                          </Badge>
                        )}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-2 pt-0">
                      <ScrollArea className={cn(allTypes.length > 8 && "h-[220px]")}>
                        <div className="space-y-1">
                          {allTypes.map((type) => {
                            const isSelected = selectedTypes.has(type);
                            return (
                              <label
                                key={type}
                                className={cn(
                                  "flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors",
                                  "hover:bg-accent/50",
                                  isSelected && "bg-accent/30"
                                )}
                              >
                                <Checkbox
                                  checked={isSelected}
                                  onCheckedChange={() => handleTypeToggle(type)}
                                />
                                <span className="text-sm truncate">{type}</span>
                              </label>
                            );
                          })}
                        </div>
                      </ScrollArea>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              )}

              {/* Active Filter Chips */}
              {hasActiveFilters && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {Array.from(selectedTypes).map((type) => (
                        <Badge
                          key={type}
                          variant="default"
                          className="gap-1.5 pr-1.5 text-xs py-0.5"
                        >
                          <Building2 className="h-3 w-3" />
                          <span className="truncate max-w-[150px]">{type}</span>
                          <button
                            onClick={() => handleTypeToggle(type)}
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
          {/* Grid */}
          <OperatorsGrid operators={filteredAndSortedOperators} />
        </div>
      </div>
    </div>
  );
}

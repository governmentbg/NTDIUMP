"use client";

import { useState, useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { MapPin, Loader2 } from "lucide-react";
import { searchAddress, type PeliasSearchResult } from "@/features/map";
import {
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/shared/components";
import { cn } from "@/shared/lib/utils";

interface AddressSearchInputProps {
  placeholder?: string;
  onSelect: (result: PeliasSearchResult) => void;
  focusPoint?: { latitude: number; longitude: number };
  className?: string;
}

export function AddressSearchInput({
  placeholder = "Search address...",
  onSelect,
  focusPoint,
  className = "",
}: AddressSearchInputProps) {
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PeliasSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced search
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (query.trim().length === 0) {
      setResults([]);
      setIsOpen(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    debounceTimerRef.current = setTimeout(async () => {
      try {
        const searchResults = await searchAddress(query, {
          size: 8,
          focusLat: focusPoint?.latitude,
          focusLon: focusPoint?.longitude,
          lang: locale,
        });
        setResults(searchResults);
        setIsOpen(searchResults.length > 0);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Search failed");
        setResults([]);
        setIsOpen(false);
      } finally {
        setLoading(false);
      }
    }, 300); // 300ms debounce

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [query, focusPoint, locale]);

  const handleSelect = (result: PeliasSearchResult) => {
    setQuery(result.label);
    setIsOpen(false);
    setResults([]);
    onSelect(result);
  };

  return (
    <div className={cn("relative", className)}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <div className="relative">
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => {
                if (results.length > 0) {
                  setIsOpen(true);
                }
              }}
              placeholder={placeholder}
              className="pr-8"
            />
            {loading && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>
        </PopoverTrigger>
        <PopoverContent
          className="p-0 z-[1100] w-[var(--radix-popover-trigger-width)] min-w-[var(--radix-popover-trigger-width)]"
          align="start"
          side="bottom"
          sideOffset={4}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <Command shouldFilter={false}>
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup>
                {results.map((result) => (
                  <CommandItem
                    key={result.id}
                    value={result.id}
                    onSelect={() => handleSelect(result)}
                    className="cursor-pointer"
                  >
                    <MapPin className="mr-2 h-4 w-4 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">
                        {result.name}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {result.label}
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {error && (
        <div className="absolute z-50 w-full mt-2 px-4 py-2.5 rounded-xl text-xs bg-destructive/10 border-2 border-destructive text-destructive">
          {error}
        </div>
      )}
    </div>
  );
}

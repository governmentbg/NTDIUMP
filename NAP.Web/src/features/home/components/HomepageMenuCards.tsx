"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Map, Search, LogIn } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Input } from "@/shared/components";
import { useAppConfig } from "@/shared/hooks";
import { cn } from "@/shared/utils";

export function HomepageMenuCards() {
  const t = useTranslations("home");
  const locale = useLocale();
  const [searchQuery, setSearchQuery] = useState("");
  const { config } = useAppConfig();

  const adminLoginUrl = `${config.adminPortalUrl}/${locale}/login`;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/${locale}/catalog?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <section className="w-full bg-amber-400 pt-12 pb-6">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-20 xl:max-w-none 2xl:max-w-[1540px]">
        <div className="flex flex-wrap lg:flex-nowrap justify-center items-start gap-6">
        {/* Card 1: Search Card */}
        <div
          className="relative flex flex-col items-start justify-start p-8 rounded-lg transition-colors bg-primary-content text-white border border-transparent overflow-hidden before:absolute before:inset-0 before:bg-white/5 before:opacity-0 hover:before:opacity-100 before:transition-opacity before:rounded-lg w-full lg:w-auto lg:max-w-none lg:flex-1 min-h-[200px] shadow-[0_4px_12px_rgba(0,0,0,0.3)]"
        >
          <h2 className="relative z-10 text-xl font-semibold mb-6 text-white text-left line-clamp-2">
            {t("searchDatasets")}
          </h2>
          <form onSubmit={handleSearch} className="relative z-10 w-full">
            <div className="relative">
              <Input
                type="text"
                placeholder={t("searchPlaceholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white text-foreground pr-14 h-14 w-full focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
              />
              <button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-12 h-12 bg-amber-400 rounded flex items-center justify-center focus:outline-none"
              >
                <Search className="h-5 w-5 text-blue-600" />
              </button>
            </div>
          </form>
        </div>

        {/* Card 2: Map Link Card */}
        <Link
          href="/imap"
          className={cn(
            "relative flex flex-col items-center justify-start p-8 rounded-lg transition-colors focus-visible:outline-none",
            "bg-primary-content text-white",
            "border border-transparent overflow-hidden",
            "before:absolute before:inset-0 before:bg-white/5 before:opacity-0 hover:before:opacity-100 active:before:opacity-100 before:transition-opacity before:rounded-lg",
            "w-[200px] h-[200px] shrink-0 shadow-[0_4px_12px_rgba(0,0,0,0.3)]"
          )}
        >
          <h2 className="relative z-10 text-xl font-semibold text-white text-center mb-8 line-clamp-2">
            {t("exploreMap")}
          </h2>
          <Map className="relative z-10 text-amber-400 w-9 h-9" />
        </Link>

        {/* Card 3: Placeholder Card */}
        <a
          href={adminLoginUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "relative flex flex-col items-start justify-start p-8 rounded-lg transition-colors focus-visible:outline-none",
            "bg-primary-content text-white",
            "border border-transparent overflow-hidden",
            "before:absolute before:inset-0 before:bg-white/5 before:opacity-0 hover:before:opacity-100 active:before:opacity-100 before:transition-opacity before:rounded-lg",
            "w-full lg:w-auto lg:max-w-none lg:flex-1 min-h-[200px] shadow-[0_4px_12px_rgba(0,0,0,0.3)]"
          )}
        >
          <div className="relative z-10 w-full flex items-center justify-between gap-2">
            <h2 className="text-xl font-semibold text-white text-left line-clamp-2 flex-1">
              {t("addDataService")}
            </h2>
            <LogIn className="w-9 h-9 text-amber-400 flex-shrink-0" />
          </div>
          <p className="relative z-10 text-sm text-white/70 mt-2 text-left line-clamp-3">
            {t("addDataServiceDescription")}
          </p>
        </a>
        </div>
      </div>
    </section>
  );
}

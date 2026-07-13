"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Home, MapPin, Map, Package, Building2, Menu, BookOpen, Globe } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import {
  Button,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Separator,
  NavigationLink,
  LanguageSwitcher,
} from "@/shared/components";
import { cn } from "@/shared/utils";

interface NavItem {
  titleKey: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LOCALES = [
  { code: "en", label: "English" },
  { code: "bg", label: "Български" },
] as const;

export function AppHeader() {
  const t = useTranslations("navigation");
  const tCommon = useTranslations("common");
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleLocaleChange = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale });
    setMobileMenuOpen(false);
  };

  const navItems: NavItem[] = [
    {
      titleKey: "home",
      url: "/home",
      icon: Home,
    },
    {
      titleKey: "imap",
      url: "/imap",
      icon: Map,
    },
    {
      titleKey: "map",
      url: "/map",
      icon: MapPin,
    },
    {
      titleKey: "catalog",
      url: "/catalog",
      icon: Package,
    },
    {
      titleKey: "operators",
      url: "/operators",
      icon: Building2,
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-header text-header-foreground font-body shadow-md">
      <div className="relative flex h-12 w-full items-center gap-4 px-2 lg:px-4">
        {/* Desktop Navigation - Absolutely Centered */}
        <nav className="hidden h-12 xl:flex items-center absolute left-1/2 -translate-x-1/2">
          {navItems.map((item) => {
            const isActive = pathname === item.url;
            const Icon = item.icon;
            return (
              <NavigationLink
                key={item.titleKey}
                href={item.url}
                className={cn(
                  "inline-flex items-center justify-center px-3 lg:px-4 xl:px-6 2xl:px-8 h-full text-sm transition-colors focus-visible:outline-none whitespace-nowrap",
                  isActive
                    ? "bg-amber-400 text-header font-bold"
                    : "text-white hover:bg-white/10 hover:text-header-foreground font-normal"
                )}
              >
                {/* <Icon className="mr-1.5 h-4 w-4" /> */}
                {t(item.titleKey)}
              </NavigationLink>
            );
          })}
        </nav>

        {/* Right Side Actions */}
        <div className="flex items-center gap-1 ml-auto">
          {/* Language Switcher - Desktop only */}
          <div className="hidden xl:block">
            <LanguageSwitcher />
          </div>

          {/* Instructions - Desktop */}
          <NavigationLink
            href="/instructions"
            className={cn(
              "hidden xl:inline-flex items-center justify-center px-3 lg:px-4 xl:px-6 2xl:px-8 h-12 text-sm transition-colors focus-visible:outline-none whitespace-nowrap",
              pathname === "/instructions"
                ? "bg-amber-400 text-header font-bold"
                : "text-white hover:bg-white/10 hover:text-header-foreground font-normal"
            )}
          >
            {t("instructions")}
          </NavigationLink>

          {/* Mobile Menu Trigger */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="xl:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px] bg-header text-white border-l-header p-0">
              <SheetHeader className="p-4 pb-2">
                <SheetTitle className="text-white">{t("menu")}</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col">
                {/* Mobile Navigation Links */}
                <nav className="flex flex-col">
                  {navItems.map((item) => {
                    const isActive = pathname === item.url;
                    const Icon = item.icon;
                    return (
                      <NavigationLink
                        key={item.titleKey}
                        href={item.url}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center gap-3 w-full px-4 py-3 text-sm transition-colors",
                          isActive
                            ? "bg-amber-400 text-header font-bold"
                            : "text-white hover:bg-white/10 font-normal"
                        )}
                      >
                        <Icon className="h-5 w-5" />
                        {t(item.titleKey)}
                      </NavigationLink>
                    );
                  })}
                </nav>

                <Separator className="bg-white/20" />

                {/* Instructions - Mobile */}
                <NavigationLink
                  href="/instructions"
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 w-full px-4 py-3 text-sm transition-colors",
                    pathname === "/instructions"
                      ? "bg-amber-400 text-header font-bold"
                      : "text-white hover:bg-white/10 font-normal"
                  )}
                >
                  <BookOpen className="h-5 w-5" />
                  {t("instructions")}
                </NavigationLink>

                <Separator className="bg-white/20" />

                {/* Language Switcher - Mobile */}
                <div className="flex flex-col">
                  <div className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-white/70">
                    <Globe className="h-5 w-5" />
                    {t("language")}
                  </div>
                  {LOCALES.map((loc) => (
                    <button
                      key={loc.code}
                      onClick={() => handleLocaleChange(loc.code)}
                      className={cn(
                        "flex items-center gap-3 w-full px-4 py-3 text-sm transition-colors pl-12",
                        locale === loc.code
                          ? "bg-amber-400 text-header font-bold"
                          : "text-white hover:bg-white/10 font-normal"
                      )}
                    >
                      {loc.label}
                    </button>
                  ))}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

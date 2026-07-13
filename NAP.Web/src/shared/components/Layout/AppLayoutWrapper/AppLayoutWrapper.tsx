"use client";

import dynamic from "next/dynamic";
import { usePathname } from "@/i18n/navigation";
import { AppHeader } from "@/shared/components/Layout/AppHeader";
import { Banner } from "@/features/home/components";
import { Toaster } from "@/shared/components";
import { BreadcrumbProvider } from "./BreadcrumbProvider";

const RoutingProvider = dynamic(
  () => import("@/features/map").then((mod) => ({ default: mod.RoutingProvider })),
  { ssr: false }
);

const CatalogProvider = dynamic(
  () => import("@/features/catalog").then((mod) => ({ default: mod.CatalogProvider })),
  { ssr: false }
);

const EsriProvider = dynamic(
  () => import("@/features/imap/contexts/EsriContext").then((mod) => ({ default: mod.EsriProvider })),
  { ssr: false }
);

interface AppLayoutWrapperProps {
  children: React.ReactNode;
  locale: string;
}

/**
 * Main layout wrapper for BGNAP Portal (public application).
 * All pages render with header navigation.
 */
export function AppLayoutWrapper({ children, locale }: AppLayoutWrapperProps) {
  const pathname = usePathname();
  const isMapRoute = pathname === "/map";
  const isCatalogRoute = pathname === "/catalog";
  const isHomeRoute = pathname === "/home";
  const isEsriMapRoute = pathname === "/imap";

  const content = (
    <BreadcrumbProvider>
      <div className="flex min-h-screen flex-col">
        {isHomeRoute && <Banner />}
        <AppHeader />
        <main className={isMapRoute || isEsriMapRoute ? "flex flex-1 flex-col overflow-hidden" : "flex flex-1 flex-col"}>
          {isMapRoute || isEsriMapRoute ? (
            <div className="flex flex-1 flex-col">
              {children}
            </div>
          ) : (
            children
          )}
        </main>
        <Toaster />
      </div>
    </BreadcrumbProvider>
  );

  if (isMapRoute) {
    return <RoutingProvider locale={locale}>{content}</RoutingProvider>;
  }

  if (isCatalogRoute) {
    return <CatalogProvider>{content}</CatalogProvider>;
  }

  if (isEsriMapRoute) {
    return <EsriProvider locale={locale}>{content}</EsriProvider>;
  }

  return content;
}

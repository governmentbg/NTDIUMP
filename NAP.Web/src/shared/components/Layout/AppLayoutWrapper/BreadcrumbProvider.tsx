"use client";

import { createContext, useState, useContext, ReactNode } from "react";

type BreadcrumbContextType = {
  breadcrumbs: { label: string; href: string }[] | null;
  setBreadcrumbs: (crumbs: { label: string; href: string }[] | null) => void;
};

const BreadcrumbContext = createContext<BreadcrumbContextType | null>(null);

export function useBreadcrumbs() {
  return useContext(BreadcrumbContext);
}

interface BreadcrumbProviderProps {
  children: ReactNode;
}

export function BreadcrumbProvider({ children }: BreadcrumbProviderProps) {
  const [breadcrumbs, setBreadcrumbs] = useState<{ label: string; href: string }[] | null>(null);

  return (
    <BreadcrumbContext.Provider value={{ breadcrumbs, setBreadcrumbs }}>
      {children}
    </BreadcrumbContext.Provider>
  );
}

"use client";


import { createContext, useContext, ReactNode } from "react";

type EsriContextValue = {
  locale: string;
}

type Props = {
  children: ReactNode;
  locale: string;
}

const EsriContext = createContext<EsriContextValue | undefined>(undefined);

export function EsriProvider({ children, locale }: Props) {
  return (
    <EsriContext.Provider value={{ locale }}>
      {children}
    </EsriContext.Provider>
  );
};

export function useEsriContext() {
  const context = useContext(EsriContext);
  if (context === undefined) {
    throw new Error("useEsriContext must be used within an EsriProvider");
  }
  return context;
};

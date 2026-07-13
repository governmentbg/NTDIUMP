"use client";

import dynamic from "next/dynamic";
import "./page.css";

const MapProvider = dynamic(
  () =>
    import("@/features/imap/contexts/MapContext").then(
      (mod) => mod.MapProvider
    ),
  {
    ssr: false,
  }
);

const ActionBar = dynamic(
  () =>
    import("@/features/imap/components/ActionBar").then(
      (mod) => mod.ActionBar
    ),
  {
    ssr: false,
  }
);

const HomeButton = dynamic(
  () =>
    import("@/features/imap/components/HomeButton").then(
      (mod) => mod.HomeButton
    ),
  {
    ssr: false,
  }
);

const LocateButton = dynamic(
  () =>
    import("@/features/imap/components/LocateButton").then(
      (mod) => mod.LocateButton
    ),
  {
    ssr: false,
  }
);

const IdentifyButton = dynamic(
  () =>
    import("@/features/imap/components/IdentifyButton").then(
      (mod) => mod.IdentifyButton
    ),
  {
    ssr: false,
  }
);

const BasemapButton = dynamic(
  () =>
    import("@/features/imap/components/BasemapButton").then(
      (mod) => mod.BasemapButton
    ),
  {
    ssr: false,
  }
);

const Search = dynamic(
  () =>
    import("@/features/imap/components/Search").then(
      (mod) => mod.Search
    ),
  {
    ssr: false,
  }
);

const LayerList = dynamic(
  () =>
    import("@/features/imap/components/LayerList").then(
      (mod) => mod.LayerList
    ),
  {
    ssr: false,
  }
);

function EsriMapPageContent() {
   return (
    <MapProvider>
      <ActionBar/>
      <HomeButton/>
      <LocateButton/>
      <IdentifyButton/>
      <BasemapButton/>
      <Search/>
      <LayerList/>
    </MapProvider>
  );
}

export function EsriMapPage() {
   return (
    <EsriMapPageContent/>
  );
}

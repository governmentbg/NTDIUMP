"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import useMediaQuery from "@mui/material/useMediaQuery";


import { theme } from "@/features/imap";

type Props = {
  view: __esri.MapView | null | undefined;
  position?: __esri.UIAddPosition;
  children: React.ReactNode;
  id: string;
};

export function ViewUiPortal({ view, position = "bottom-right" as __esri.UIAddPosition, children, id }: Props) {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  useEffect(() => {
    if (!view) return;
    const el = document.createElement("div");
    el.className = "esri-component";
    el.id = id;
    view.ui.add(el, position as any);
    setContainer(el);
    const zoom = view.ui.find("zoom");
    if (!zoom && !isMobile) {
      view.ui.add("zoom", "top-right");
    };
    if (zoom && isMobile) {
      view.ui.remove("zoom");
    };

    return () => {
      try {
        view.ui.remove(el);
      } catch { }
      el.remove();
      setContainer(null);
    };
  }, [view, position, id, isMobile]);

  return container ? createPortal(children, container, id) : null;
}

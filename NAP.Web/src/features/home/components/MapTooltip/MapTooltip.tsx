"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";

interface TooltipData {
  content: string;
  x: number;
  y: number;
  visible: boolean;
}

interface MapTooltipProps {
  data: TooltipData;
}

export function MapTooltip({ data }: MapTooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ left: 0, top: 0 });
  const [mounted, setMounted] = useState(false);

  // Only render on client (createPortal requires document.body)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Viewport boundary detection
  useEffect(() => {
    if (!data.visible || !tooltipRef.current) return;

    const rect = tooltipRef.current.getBoundingClientRect();
    const offset = 15; // px from cursor

    let x = data.x + offset;
    let y = data.y + offset;

    // Flip if exceeds viewport
    if (x + rect.width > window.innerWidth) {
      x = data.x - rect.width - offset;
    }
    if (y + rect.height > window.innerHeight) {
      y = data.y - rect.height - offset;
    }

    setPosition({ left: x, top: y });
  }, [data.x, data.y, data.visible]);

  if (!mounted || !data.visible) return null;

  return createPortal(
    <div
      ref={tooltipRef}
      role="tooltip"
      className="fixed z-[9999] pointer-events-none rounded-md bg-popover px-3 py-2 text-sm text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95 max-w-xs"
      style={{
        left: `${position.left}px`,
        top: `${position.top}px`,
      }}
    >
      {data.content}
    </div>,
    document.body
  );
}

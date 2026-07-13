"use client";

import { ReactNode, useEffect, useState } from "react";
import { Drawer } from "vaul";
import { X } from "lucide-react";
import { Button } from "@/shared/components";

interface EntitySheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function EntitySheet({ open, onClose, title, children }: EntitySheetProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  if (isMobile) {
    return (
      <Drawer.Root
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) onClose();
        }}
        direction="bottom"
        modal={false}
        dismissible={true}
      >
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-transparent z-[999] pointer-events-none" />
          <Drawer.Content
            className="fixed bottom-0 left-0 right-0 z-[1000] bg-white  border border-border/50 rounded-t-xl shadow-2xl outline-none h-[50vh] flex flex-col overflow-hidden pointer-events-auto"
            style={{
              willChange: "transform",
            }}
          >
            <div className="flex justify-center py-3 border-b border-border/30 flex-shrink-0">
              <div className="w-12 h-1.5 bg-muted-foreground/30 rounded-full" />
            </div>
            <div className="bg-white  px-4 py-3 flex items-center justify-between border-b border-border/30 flex-shrink-0 pointer-events-auto">
              <Drawer.Title className="text-lg font-semibold truncate flex-1">
                {title}
              </Drawer.Title>
              <Button
                size="sm"
                variant="ghost"
                onClick={onClose}
                className="h-8 w-8 p-0 hover:bg-muted/20 flex-shrink-0 ml-2"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 min-h-0 scrollbar-hide">
              {children}
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Drawer.Root
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      direction="right"
      modal={false}
      dismissible={true}
    >
      <Drawer.Content
        className="fixed top-1/2 -translate-y-1/2 right-0 z-[1000] w-96 max-h-[85vh] bg-white  border border-border/50 shadow-2xl outline-none pointer-events-auto transition-transform duration-300 ease-out data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right rounded-l-lg flex flex-col overflow-hidden"
        style={{
          willChange: "transform",
        }}
      >
        <div className="bg-white  px-4 py-3 flex items-center justify-between border-b border-border/30 flex-shrink-0 rounded-tl-lg pointer-events-auto">
          <Drawer.Title className="text-base font-semibold truncate flex-1">
            {title}
          </Drawer.Title>
          <Button
            size="sm"
            variant="ghost"
            onClick={onClose}
            className="h-7 w-7 p-0 hover:bg-muted/20 flex-shrink-0 ml-2"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 min-h-0 scrollbar-hide">
          {children}
        </div>
      </Drawer.Content>
    </Drawer.Root>
  );
}

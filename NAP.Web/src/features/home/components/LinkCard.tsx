"use client";

import { Link } from "@/i18n/navigation";
import { cn } from "@/shared/utils";
import { LucideIcon } from "lucide-react";

interface LinkCardProps {
  href?: string;
  title: string;
  description?: string;
  rightIcon?: LucideIcon;
  onClick?: () => void;
}

export function LinkCard({
  href,
  title,
  description,
  rightIcon: RightIcon,
  onClick,
}: LinkCardProps) {
  const cardClasses = cn(
    "relative flex flex-col items-start justify-start px-8 py-4 rounded-lg transition-colors focus-visible:outline-none",
    "bg-primary-content text-white",
    "border border-transparent overflow-hidden",
    "before:absolute before:inset-0 before:bg-white/5 before:opacity-0 hover:before:opacity-100 active:before:opacity-100 before:transition-opacity before:rounded-lg",
    "w-full min-h-[120px] shadow-[0_4px_12px_rgba(0,0,0,0.3)]",
    onClick && "cursor-pointer"
  );

  const content = (
    <>
      <div className="relative z-10 flex items-center justify-between w-full gap-2">
        <h2 className="text-xl font-semibold text-white text-left line-clamp-2 flex-1">
          {title}
        </h2>
        {RightIcon && (
          <RightIcon className="w-[30px] h-[30px] text-amber-400 flex-shrink-0" />
        )}
      </div>
      {description && (
        <p className="relative z-10 text-sm text-white/70 mt-2 text-left line-clamp-1">
          {description}
        </p>
      )}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cardClasses}>
        {content}
      </button>
    );
  }

  const isExternal = href?.startsWith("http");

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cardClasses}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href || "#"} className={cardClasses}>
      {content}
    </Link>
  );
}

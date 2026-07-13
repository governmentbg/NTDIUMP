"use client";

import { LucideIcon } from "lucide-react";

interface TagCardProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  rightIcon?: LucideIcon;
}

export function TagCard({
  icon: Icon,
  title,
  description,
  rightIcon: RightIcon,
}: TagCardProps) {
  return (
    <div className="w-full h-[188px] flex flex-col items-center justify-start gap-4 px-[42px] pt-10 pb-6 bg-white hover:bg-amber-400 rounded transition-colors group shadow-[0_2px_6px_rgba(0,0,0,0.5)]">
      <div className="w-16 h-16 rounded-full bg-amber-400 group-hover:bg-white flex items-center justify-center transition-colors">
        <Icon className="h-[26px] w-auto text-primary-dark" />
      </div>
      <div className="flex flex-col items-center gap-1 w-full">
        <div className="flex items-center gap-1 justify-center w-full">
          <h3 className="text-center text-sm font-semibold text-primary-dark leading-tight">
            {title}
          </h3>
          {RightIcon && (
            <RightIcon className="w-[30px] h-[30px] text-amber-400 flex-shrink-0" />
          )}
        </div>
        {description && (
          <p className="text-center text-xs text-primary-dark leading-tight">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

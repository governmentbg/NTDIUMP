"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { basePath } from "@/shared/utils";

export function Banner() {
  const t = useTranslations("home");
  const locale = useLocale();
  const localeSuffix = locale === "bg" ? "BG" : "EN";
  const ministryLogo = `${basePath}/images/ministry-of-transport-logo-${localeSuffix}.png`;

  return (
    <div className="w-full bg-white border-b">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-20 xl:max-w-none 2xl:max-w-[1540px]">
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 py-3">
          <div className="flex-shrink-0">
            <div className="relative w-[334px] h-[77px]">
              <Image
                src={ministryLogo}
                alt="Bulgarian Transport Ministry"
                fill
                className="object-contain object-left"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

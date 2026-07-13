"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { basePath } from "@/shared/utils";

export function Footer() {
  const t = useTranslations("home");
  const locale = useLocale();
  const localeSuffix = locale === "bg" ? "BG" : "EN";
  const euLogo = `${basePath}/images/EU-${localeSuffix}-Logo 1.png`;
  const opttiLogo = `${basePath}/images/OPTTI_${localeSuffix} 1.png`;

  return (
    <footer className="w-full bg-white">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-20 xl:max-w-none 2xl:max-w-[1540px]">
        <div className="flex flex-col md:flex-row items-center md:justify-between gap-6 md:gap-8 py-6">
          {/* Desktop: EU Logo on left */}
          <div className="hidden md:block flex-shrink-0">
            <div className="relative w-[150px] h-[100px]">
              <Image
                src={euLogo}
                alt="EU Logo"
                fill
                className="object-contain"
              />
            </div>
          </div>

          {/* Text - appears first on mobile, centered on desktop */}
          <div className="flex-1 flex flex-col items-center gap-2">
            <p className="text-xs text-center text-foreground font-['Raleway']">
              {t("footerText")}
            </p>
            <p className="text-xs text-center text-foreground font-['Raleway']">
              {t("footerTechnicalSupport")}{" "}
              <a
                href="mailto:eit@esribulgaria.com"
                className="text-primary hover:underline"
              >
                eit@esribulgaria.com
              </a>
            </p>
          </div>

          {/* Desktop: Transport logo on right */}
          <div className="hidden md:block flex-shrink-0">
            <div className="relative w-[150px] h-[100px]">
              <Image
                src={opttiLogo}
                alt="Transport Connectivity Programme"
                fill
                className="object-contain"
              />
            </div>
          </div>

          {/* Mobile/Tablet: Both logos centered below text */}
          <div className="flex md:hidden items-center justify-center gap-6">
            <div className="flex-shrink-0">
              <div className="relative w-[120px] h-[80px]">
                <Image
                  src={euLogo}
                  alt="EU Logo"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
            <div className="flex-shrink-0">
              <div className="relative w-[120px] h-[80px]">
                <Image
                  src={opttiLogo}
                  alt="Transport Connectivity Programme"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

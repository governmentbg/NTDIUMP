"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import {
  Bus,
  TramFront,
  Train,
  TrainTrack,
  Ship,
  Zap,
  Bike,
  ParkingCircle,
  Ticket,
  Calendar,
  Radio,
  Accessibility,
  Layers,
  Landmark,
  Info,
} from "lucide-react";
import { useStatistics } from "./hooks/useStatistics";
import {
  HomepageMenuCards,
  TagCard,
  LinkCard,
  Footer,
  Wallpaper,
  ValidationModal,
} from "./components";
import { useAppConfig } from "@/shared/hooks";

export function HomePage() {
  const t = useTranslations("home");
  const { data } = useStatistics();
  const { config } = useAppConfig();
  const [animatedStats, setAnimatedStats] = useState({
    providers: 0,
    datasets: 0,
    apiCalls: 0,
    regionsCovered: 0,
  });
  const [validationModalOpen, setValidationModalOpen] = useState(false);

  // Animate counters on mount
  useEffect(() => {
    if (!data) return;

    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;

      setAnimatedStats({
        providers: Math.floor((data.active_providers || 0) * progress),
        datasets: Math.floor((data.available_datasets || 0) * progress),
        apiCalls: Math.floor((data.api_calls_monthly || 0) * progress),
        regionsCovered: Math.floor((data.regions_covered || 0) * progress),
      });

      if (currentStep >= steps) {
        clearInterval(timer);
        setAnimatedStats({
          providers: data.active_providers || 0,
          datasets: data.available_datasets || 0,
          apiCalls: data.api_calls_monthly || 0,
          regionsCovered: data.regions_covered || 0,
        });
      }
    }, interval);

    return () => clearInterval(timer);
  }, [data]);

  return (
    <>
      {/* Main Content */}
      <div className="min-h-screen bg-primary-dark">
        <Wallpaper />

        {/* Container 1: Homepage Menu Cards - bg-amber-400 */}
        <HomepageMenuCards />

        {/* Container 2: Statistics Section - bg-white */}
        <section className="w-full bg-white py-6">
          <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-20 xl:max-w-none 2xl:max-w-[1540px]">
            <div className="flex flex-wrap justify-center gap-8 md:gap-12">
              <div className="text-center group">
                <div className="text-[2.125rem] font-semibold mb-0 text-primary-dark ">
                  {animatedStats.providers}+
                </div>
                <div className="text-xs font-bold text-primary-dark tracking-wide">
                  {t("providers")}
                </div>
              </div>
              <div className="text-center group">
                <div className="text-[2.125rem] font-semibold mb-0 text-primary-dark ">
                  {animatedStats.datasets}+
                </div>
                <div className="text-xs font-bold text-primary-dark tracking-wide">
                  {t("datasets")}
                </div>
              </div>
              <div className="text-center group">
                <div className="text-[2.125rem] font-semibold mb-0 text-primary-dark ">
                  {animatedStats.apiCalls > 0
                    ? (animatedStats.apiCalls / 1000000).toFixed(1)
                    : 0}
                  M+
                </div>
                <div className="text-xs font-bold text-primary-dark tracking-wide">
                  {t("apiCallsMonthly")}
                </div>
              </div>
              <div className="text-center group">
                <div className="text-[2.125rem] font-semibold mb-0 text-primary-dark ">
                  {animatedStats.regionsCovered}+
                </div>
                <div className="text-xs font-bold text-primary-dark tracking-wide">
                  {t("regions")}
                </div>
              </div>
              {data?.last_updated && (
                <div className="text-center group">
                  <div className="text-[2.125rem] font-semibold mb-0 text-primary-dark">
                    {new Date(data.last_updated).toLocaleDateString()}
                  </div>
                  <div className="text-xs font-bold text-primary-dark tracking-wide">
                    {t("lastUpdated")}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Container 3: Tag Cards - bg-primary-content, responsive grid with divisors of 12 */}
        <section className="w-full bg-primary-content py-6">
          <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-20 xl:max-w-none 2xl:max-w-[1540px]">
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 justify-items-center">
              <TagCard icon={Bus} title={t("tagBus")} />
              <TagCard icon={TramFront} title={t("tagTram")} />
              <TagCard icon={Train} title={t("tagTrain")} />
              <TagCard icon={TrainTrack} title={t("tagMetro")} />
              <TagCard icon={Ship} title={t("tagFerry")} />
              <TagCard icon={Zap} title={t("tagTrolleybus")} />
              <TagCard icon={Bike} title={t("tagBicycle")} />
              <TagCard icon={ParkingCircle} title={t("tagParking")} />
              <TagCard icon={Ticket} title={t("tagTicketing")} />
              <TagCard icon={Calendar} title={t("tagSchedules")} />
              <TagCard icon={Radio} title={t("tagRealtime")} />
              <TagCard icon={Accessibility} title={t("tagAccessibility")} />
            </div>
          </div>
        </section>

        {/* Container 4: Link Cards - bg-amber-500, collapse to single column when card < 250px */}
        <section className="w-full bg-amber-400 py-6">
          <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-20 xl:max-w-none 2xl:max-w-[1540px]">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <LinkCard
                title={t("linkCard1Title")}
                description={t("linkCard1Description")}
                rightIcon={Layers}
                onClick={() => setValidationModalOpen(true)}
              />
              <LinkCard
                href="#"
                title={t("linkCard2Title")}
                description={t("linkCard2Description")}
                rightIcon={Landmark}
              />
              <LinkCard
                href={config.feedbackSurveyUrl}
                title={t("linkCard3Title")}
                description={t("linkCard3Description")}
                rightIcon={Info}
              />
            </div>
          </div>
        </section>

        {/* Footer */}
        <Footer />
      </div>

      {/* Validation Modal */}
      <ValidationModal
        open={validationModalOpen}
        onOpenChange={setValidationModalOpen}
      />
    </>
  );
}

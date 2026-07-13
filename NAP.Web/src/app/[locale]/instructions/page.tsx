import { getTranslations } from "next-intl/server";

export default async function InstructionsPage() {
  const t = await getTranslations("instructions");

  return (
    <div className="container mx-auto px-4 py-6 md:px-8 md:py-8 max-w-4xl">
      <h1 className="text-base font-semibold mb-6">{t("title")}</h1>

      <div className="space-y-8">
        <p className="text-sm text-muted-foreground">{t("description")}</p>

        {/* Section 1: About the Platform */}
        <section className="space-y-4">
          <h2 className="text-base font-semibold">{t("section1Title")}</h2>
          <p className="text-sm text-foreground/80">{t("section1Text1")}</p>
          <p className="text-sm text-foreground/80">{t("section1Text2")}</p>

          <div className="mt-4">
            <h3 className="text-sm font-semibold mb-2">{t("whyImportant")}</h3>
            <ul className="list-disc pl-6 space-y-1 text-sm text-foreground/80">
              <li>{t("whyImportantItems.european")}</li>
              <li>{t("whyImportantItems.sustainable")}</li>
              <li>{t("whyImportantItems.innovation")}</li>
              <li>{t("whyImportantItems.informed")}</li>
            </ul>
          </div>
        </section>

        {/* Section 2: Who is NAP for? */}
        <section className="space-y-4">
          <h2 className="text-base font-semibold">{t("section2Title")}</h2>

          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold mb-2">
                {t("forTravelers")}
              </h3>
              <ul className="list-disc pl-6 space-y-1 text-sm text-foreground/80">
                <li>{t("forTravelersItems.multimodal")}</li>
                <li>{t("forTravelersItems.realtime")}</li>
                <li>{t("forTravelersItems.map")}</li>
                <li>{t("forTravelersItems.tickets")}</li>
                <li>{t("forTravelersItems.accessibility")}</li>
                <li>{t("forTravelersItems.events")}</li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">
                {t("forDevelopers")}
              </h3>
              <ul className="list-disc pl-6 space-y-1 text-sm text-foreground/80">
                <li>{t("forDevelopersItems.api")}</li>
                <li>{t("forDevelopersItems.opendata")}</li>
                <li>{t("forDevelopersItems.docs")}</li>
                <li>{t("forDevelopersItems.sandbox")}</li>
                <li>{t("forDevelopersItems.standards")}</li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">
                {t("forOperators")}
              </h3>
              <ul className="list-disc pl-6 space-y-1 text-sm text-foreground/80">
                <li>{t("forOperatorsItems.publishing")}</li>
                <li>{t("forOperatorsItems.integration")}</li>
                <li>{t("forOperatorsItems.quality")}</li>
                <li>{t("forOperatorsItems.users")}</li>
                <li>{t("forOperatorsItems.stats")}</li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">
                {t("forMunicipalities")}
              </h3>
              <ul className="list-disc pl-6 space-y-1 text-sm text-foreground/80">
                <li>{t("forMunicipalitiesItems.local")}</li>
                <li>{t("forMunicipalitiesItems.monitoring")}</li>
                <li>{t("forMunicipalitiesItems.national")}</li>
                <li>{t("forMunicipalitiesItems.compliance")}</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 3: Available Data */}
        <section className="space-y-4">
          <h2 className="text-base font-semibold">{t("section3Title")}</h2>

          <div>
            <h3 className="text-sm font-semibold mb-2">{t("staticData")}</h3>
            <p className="text-sm text-foreground/80">{t("staticDataText")}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2">{t("dynamicData")}</h3>
            <p className="text-sm text-foreground/80">{t("dynamicDataText")}</p>
          </div>
        </section>

        {/* Section 4: How it works */}
        <section className="space-y-4">
          <h2 className="text-base font-semibold">{t("howItWorks")}</h2>

          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold">1. {t("step1Title")}</h3>
              <p className="text-sm text-foreground/80">{t("step1Text")}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold">2. {t("step2Title")}</h3>
              <p className="text-sm text-foreground/80">{t("step2Text")}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold">3. {t("step3Title")}</h3>
              <p className="text-sm text-foreground/80">{t("step3Text")}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold">4. {t("step4Title")}</h3>
              <p className="text-sm text-foreground/80">{t("step4Text")}</p>
            </div>
          </div>
        </section>

        {/* Section 5: Get Started */}
        <section className="space-y-4">
          <h2 className="text-base font-semibold">{t("getStarted")}</h2>

          <div className="space-y-2 text-sm text-foreground/80">
            <p>{t("forUsersSteps")}</p>
            <p>{t("forDevelopersSteps")}</p>
            <p>{t("forOperatorsSteps")}</p>
          </div>
        </section>
      </div>
    </div>
  );
}

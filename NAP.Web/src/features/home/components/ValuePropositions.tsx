"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card } from "@/shared/components";
import { Map, Database, Globe, ArrowRight } from "lucide-react";

interface ValuePropCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
  linkText: string;
  delay: string;
}

function ValuePropCard({ icon, title, description, href, linkText, delay }: ValuePropCardProps) {
  return (
    <Card className="p-8 relative overflow-hidden group transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-2 hover:border-primary/50 animate-slide-in-up" style={{ animationDelay: delay }}>
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Shine effect */}
      <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 ease-out" />

      <div className="relative z-10">
        {/* Icon */}
        <div className="rounded-2xl bg-gradient-to-br from-primary/10 to-primary/20 p-4 w-fit mb-6 shadow-lg">
          {icon}
        </div>

        {/* Content */}
        <h3 className="text-2xl font-bold mb-3 transition-colors duration-200 group-hover:text-primary">
          {title}
        </h3>
        <p className="text-muted-foreground mb-6 leading-relaxed">
          {description}
        </p>

        {/* Link */}
        <Link
          href={href}
          className="inline-flex items-center gap-2 text-primary font-medium group/link transition-all duration-200 hover:gap-3"
        >
          <span className="underline-offset-4 group-hover/link:underline">{linkText}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-1" />
        </Link>
      </div>
    </Card>
  );
}

export function ValuePropositions() {
  const t = useTranslations("home");

  const propositions = [
    {
      icon: <Map className="h-8 w-8 text-primary" />,
      title: t("valueMapTitle"),
      description: t("valueMapDescription"),
      href: "/imap",
      linkText: t("exploreMap"),
      delay: "0ms",
    },
    {
      icon: <Database className="h-8 w-8 text-primary" />,
      title: t("valueCatalogTitle"),
      description: t("valueCatalogDescription"),
      href: "/catalog",
      linkText: t("browseCatalog"),
      delay: "100ms",
    },
    {
      icon: <Globe className="h-8 w-8 text-primary" />,
      title: t("valueOpenDataTitle"),
      description: t("valueOpenDataDescription"),
      href: "/operators",
      linkText: t("viewOperators"),
      delay: "200ms",
    },
  ];

  return (
    <section className="container mx-auto py-16">
      <div className="text-center mb-12 max-w-3xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
          {t("valuePropositionsTitle")}
        </h2>
        <p className="text-lg text-muted-foreground">
          {t("valuePropositionsSubtitle")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {propositions.map((prop, index) => (
          <ValuePropCard key={index} {...prop} />
        ))}
      </div>
    </section>
  );
}

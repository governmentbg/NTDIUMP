"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card, Button } from "@/shared/components";
import { Sparkles, ArrowRight } from "lucide-react";

export function CTASection() {
  const t = useTranslations("home");

  return (
    <Card className="relative overflow-hidden border-2 border-primary/20">
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(0,91,148,0.1),rgba(255,255,255,0))]" />

      {/* Floating elements */}
      <div className="absolute top-10 right-10 w-20 h-20 bg-primary/20 rounded-full blur-2xl animate-pulse" />
      <div className="absolute bottom-10 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />

      <div className="relative z-10 p-12 md:p-16 text-center">
        {/* Icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6 animate-bounce">
          <Sparkles className="h-8 w-8 text-primary" />
        </div>

        {/* Content */}
        <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
          {t("ctaTitle")}
        </h2>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
          {t("ctaDescription")}
        </p>

        {/* CTA Button */}
        <Link href="/catalog">
          <Button size="lg" className="gap-2 shadow-xl hover:shadow-2xl transition-shadow duration-300 h-14 px-8 text-base">
            {t("getStarted")}
            <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
          </Button>
        </Link>

        {/* Supporting text */}
        <p className="text-sm text-muted-foreground mt-6">
          {t("ctaSupportingText")}
        </p>
      </div>
    </Card>
  );
}

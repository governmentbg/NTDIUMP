"use client";

import { useTranslations } from "next-intl";
import { Building2, MapPin, Mail, Phone, Globe, Database } from "lucide-react";
import { Card } from "@/shared/components";
import type { Operator } from "../../types";

interface OperatorCardProps {
  operator: Operator;
  index?: number;
}

export function OperatorCard({ operator, index = 0 }: OperatorCardProps) {
  const t = useTranslations("operators");

  const datasetCount = operator.datasets?.length || 0;
  const hasContactInfo = operator.contact_email || operator.contact_phone || operator.website;

  return (
    <Card
      className="p-6 h-full relative overflow-hidden transition-all duration-200 ease-out hover:shadow-lg animate-card-in group hover:border-primary/50 bg-white "
      style={{
        animationDelay: `${index * 50}ms`,
      }}
    >
      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Shine effect on hover */}
      <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 ease-out" />

      <div className="flex items-start gap-4 relative z-10">
        <div className="rounded bg-primary/10 p-2.5 transition-colors duration-200 group-hover:bg-primary/15">
          <Building2 className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0 space-y-3">
          <div>
            <h3 className="font-semibold text-base leading-none mb-1 group-hover:text-primary transition-colors duration-200">
              {operator.name}
            </h3>
            <p className="text-sm text-muted-foreground transition-colors duration-200 group-hover:text-foreground/80">
              {operator.organization_type}
            </p>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
            <div className="flex items-center gap-1 transition-all duration-200 group-hover:text-foreground/80">
              <MapPin className="h-4 w-4" />
              <span>{operator.region}</span>
            </div>
            <div className="flex items-center gap-1 transition-all duration-200 group-hover:text-foreground/80">
              <Database className="h-4 w-4" />
              <span>
                {datasetCount} {datasetCount === 1 ? t("dataset") : t("datasets")}
              </span>
            </div>
          </div>

          {hasContactInfo && (
            <div className="space-y-2 pt-2 border-t animate-slide-in-up opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              {operator.contact_email && (
                <div className="flex items-center gap-2 text-sm min-w-0">
                  <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <a
                    href={`mailto:${operator.contact_email}`}
                    className="text-primary hover:underline truncate block transition-all duration-200 hover:translate-x-1"
                  >
                    {operator.contact_email}
                  </a>
                </div>
              )}
              {operator.contact_phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <a
                    href={`tel:${operator.contact_phone}`}
                    className="text-primary hover:underline transition-all duration-200 hover:translate-x-1"
                  >
                    {operator.contact_phone}
                  </a>
                </div>
              )}
              {operator.website && (
                <div className="flex items-center gap-2 text-sm min-w-0">
                  <Globe className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <a
                    href={operator.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline truncate block transition-all duration-200 hover:translate-x-1"
                  >
                    {operator.website.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

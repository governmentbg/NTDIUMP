"use client";

import { useTranslations } from "next-intl";
import { OperatorCard } from "../OperatorCard";
import type { Operator } from "../../types";

interface OperatorsGridProps {
  operators: Operator[];
}

export function OperatorsGrid({ operators }: OperatorsGridProps) {
  const t = useTranslations("operators");

  if (operators.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-center">
        <div>
          <p className="text-lg font-semibold text-muted-foreground">
            {t("noOperators")}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {t("noOperatorsSub")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      {operators.map((operator, index) => (
        <OperatorCard key={operator.id} operator={operator} index={index} />
      ))}
    </div>
  );
}

"use client";

import { Link } from "@/i18n/navigation";
import { ComponentProps } from "react";

type NavigationLinkProps = ComponentProps<typeof Link>;

export function NavigationLink(props: NavigationLinkProps) {
  return <Link {...props} />;
}

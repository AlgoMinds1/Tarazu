"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { PortalShell } from "@/components/layout/PortalShell";

export default function TraderLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/trader/login" || pathname === "/trader/signup") {
    return <>{children}</>;
  }
  return <PortalShell role="trader">{children}</PortalShell>;
}

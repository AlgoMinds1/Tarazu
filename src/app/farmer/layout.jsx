"use client";
import React from "react";
import { usePathname } from "next/navigation";
import { PortalShell } from "@/components/layout/PortalShell";
export default function FarmerLayout({ children }) {
    const pathname = usePathname();
    if (pathname === "/farmer/login" || pathname === "/farmer/signup") {
        return <>{children}</>;
    }
    return <PortalShell role="farmer">{children}</PortalShell>;
}

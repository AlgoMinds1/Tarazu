"use client";
import React from "react";
import { usePathname } from "next/navigation";
import { PortalShell } from "@/components/layout/PortalShell";
export default function AdminLayout({ children }) {
    const pathname = usePathname();
    if (pathname === "/admin/login") {
        return <>{children}</>;
    }
    return <PortalShell role="admin">{children}</PortalShell>;
}

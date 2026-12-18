"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Jobs", href: "/jobs" },
    { label: "CV", href: "/cv" },
    { label: "Profile", href: "/profile" },
    { label: "Settings", href: "/settings" },
];

export default function MobileNavigation() {
    const pathname = usePathname();

    return (
        <nav className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-3 md:hidden">
            {navigationItems.map((item) => {
                const isActive = pathname === item.href;

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition ${
                            isActive
                                ? "bg-indigo-50 text-indigo-700"
                                : "text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                        {item.label}
                    </Link>
                );
            })}
        </nav>
    );
}
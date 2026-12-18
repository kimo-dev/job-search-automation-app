"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
    {
        label: "Dashboard",
        href: "/dashboard",
        icon: "▦",
    },
    {
        label: "Find Jobs",
        href: "/jobs",
        icon: "⌕",
    },
    {
        label: "My CV",
        href: "/cv",
        icon: "▤",
    },
    {
        label: "My Profile",
        href: "/profile",
        icon: "♙",
    },
    {
        label: "Settings",
        href: "/settings",
        icon: "⚙",
    },
];

export default function DashboardSidebar() {
    const pathname = usePathname();

    return (
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white md:flex md:flex-col">
            <div className="flex h-20 items-center border-b border-slate-200 px-6">
                <Link href="/dashboard" className="text-xl font-bold tracking-tight text-indigo-600">
                    JobFinder
                </Link>
            </div>

            <nav className="flex-1 space-y-1 px-4 py-6">
                <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Workspace
                </p>

                {navigationItems.map((item) => {
                    const isActive =
                        pathname === item.href ||
                        (item.href !== "/dashboard" &&
                            pathname.startsWith(`${item.href}/`));

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                                isActive
                                    ? "bg-indigo-50 text-indigo-700"
                                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                        >
                            <span className="text-lg">{item.icon}</span>
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-slate-200 p-5">
                <p className="text-xs text-slate-400">
                    JobFinder
                </p>
                <p className="mt-1 text-xs text-slate-500">
                    Find opportunities that match your skills.
                </p>
            </div>
        </aside>
    );
}
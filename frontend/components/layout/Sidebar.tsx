"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Router as RouterIcon,
    Ticket,
    Users,
    Settings,
    LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";

const sidebarItems = [
    {
        title: "Overview",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        title: "Routers",
        href: "/dashboard/routers",
        icon: RouterIcon,
    },
    {
        title: "Vouchers",
        href: "/dashboard/vouchers",
        icon: Ticket,
    },
    {
        title: "Users",
        href: "/dashboard/users",
        icon: Users,
        disabled: true
    },
    {
        title: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
        disabled: true
    },
];

export function SidebarContent({ className, onItemClick }: { className?: string, onItemClick?: () => void }) {
    const pathname = usePathname();

    return (
        <div className={cn("flex h-full flex-col bg-card text-card-foreground", className)}>
            <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
                <Link href="/" className="flex items-center gap-2 font-black italic">
                    <img src="/logo-transparent.png" alt="VayaLink" className="h-8" />
                </Link>
            </div>
            <div className="flex-1 overflow-auto py-2">
                <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
                    {sidebarItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.disabled ? "#" : item.href}
                            onClick={onItemClick}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
                                pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
                                    ? "bg-muted text-primary"
                                    : "text-muted-foreground",
                                item.disabled && "opacity-50 cursor-not-allowed"
                            )}
                        >
                            <item.icon className="h-4 w-4" />
                            {item.title}
                        </Link>
                    ))}
                </nav>
            </div>
            <div className="mt-auto p-4">
                <Button
                    variant="outline"
                    className="w-full justify-start gap-2"
                    onClick={() => {
                        localStorage.removeItem("token");
                        window.location.href = "/login";
                    }}
                >
                    <LogOut className="h-4 w-4" />
                    Logout
                </Button>
            </div>
        </div>
    );
}

export function Sidebar() {
    return (
        <SidebarContent className="border-r" />
    );
}

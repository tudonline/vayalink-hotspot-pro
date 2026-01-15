"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
        } else {
            setLoading(false);
        }
    }, [router]);

    if (loading) {
        return <div className="p-8">Loading...</div>;
    }

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="mt-4 text-gray-600">Welcome to your MzansiLink Hotspot Pro Dashboard.</p>
            <Button
                className="mt-4"
                variant="destructive"
                onClick={() => {
                    localStorage.removeItem("token");
                    router.push("/login");
                }}
            >
                Logout
            </Button>
        </div>
    );
}

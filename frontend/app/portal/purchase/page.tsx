"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Wifi, Zap, Users, Clock } from "lucide-react";
import Link from "next/link";

interface Plan {
    id: string;
    name: string;
    price: number;
    duration_days: number;
    device_limit: number;
    description: string;
}

export default function PurchasePage() {
    const [plans, setPlans] = useState<Plan[]>([]);
    const [loading, setLoading] = useState(true);
    const [purchasing, setPurchasing] = useState<string | null>(null);

    useEffect(() => {
        const loadPlans = async () => {
            try {
                const data = await fetchAPI("/plans/");
                setPlans(data);
            } catch (error) {
                console.error("Failed to load plans", error);
            } finally {
                setLoading(false);
            }
        };
        loadPlans();
    }, []);

    const handlePurchase = async (planId: string) => {
        setPurchasing(planId);
        try {
            const result = await fetchAPI(`/billing/purchase?plan_id=${planId}`, { method: "POST" });
            alert(`SUCCESS!\nYour Voucher Code is: ${result.voucher.code}\nPlan: ${result.voucher.device_limit} Devices, Uncapped.`);
            window.location.href = "/portal/login";
        } catch (error: any) {
            alert(`Error: ${error.message}`);
        } finally {
            setPurchasing(null);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex flex-col items-center text-center space-y-4">
                    <img src="/logo-transparent.png" alt="VayaLink Logo" className="w-32 h-auto drop-shadow-lg" />
                    <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">
                        Choose Your Plan
                    </h1>
                    <p className="text-slate-500 max-w-md font-medium">Fast, uncapped, and reliable. Powered by VayaLink.</p>
                </div>

                {loading ? (
                    <div className="flex h-64 items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2">
                        {plans.map((plan) => (
                            <Card key={plan.id} className="relative flex flex-col border-none shadow-xl shadow-slate-200">
                                <CardHeader>
                                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                                    <CardDescription>{plan.description}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow space-y-6">
                                    <div className="flex items-baseline text-4xl font-extrabold text-slate-900">
                                        R {plan.price}
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center text-slate-600">
                                            <Zap className="h-5 w-5 mr-3 text-blue-500" />
                                            <span>Uncapped Internet</span>
                                        </div>
                                        <div className="flex items-center text-slate-600">
                                            <Clock className="h-5 w-5 mr-3 text-blue-500" />
                                            <span>{plan.duration_days} Days validity</span>
                                        </div>
                                        <div className="flex items-center text-slate-600">
                                            <Users className="h-5 w-5 mr-3 text-blue-500" />
                                            <span>Up to {plan.device_limit} Device{plan.device_limit > 1 ? 's' : ''}</span>
                                        </div>
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button
                                        variant="default"
                                        className="w-full h-12 text-lg font-bold bg-blue-600 hover:bg-blue-700"
                                        onClick={() => handlePurchase(plan.id)}
                                        disabled={purchasing !== null}
                                    >
                                        {purchasing === plan.id ? (
                                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        ) : (
                                            "Purchase Voucher"
                                        )}
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}

                <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="space-y-1">
                        <h3 className="font-bold text-blue-900 text-lg">Need more devices?</h3>
                        <p className="text-blue-700">Add extra devices to your existing voucher for only R20 each!</p>
                    </div>
                    <Link href="/portal/upgrade">
                        <Button variant="outline" className="border-blue-200 text-blue-700 hover:bg-white shrink-0">
                            Upgrade Voucher
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}

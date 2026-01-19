"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Sparkles } from "lucide-react";

interface Plan {
    id: string;
    name: string;
    price: number;
    duration_days: number;
    device_limit: number;
    is_uncapped: boolean;
    description: string;
}

export default function PlansPage() {
    const [plans, setPlans] = useState<Plan[]>([]);
    const [loading, setLoading] = useState(true);
    const [seeding, setSeeding] = useState(false);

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

    useEffect(() => {
        loadPlans();
    }, []);

    const handleSeed = async () => {
        setSeeding(true);
        try {
            await fetchAPI("/plans/seed", { method: "POST" });
            await loadPlans();
        } catch (error) {
            console.error("Failed to seed plans", error);
        } finally {
            setSeeding(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-lg font-semibold md:text-2xl">Pricing Plans</h1>
                <div className="space-x-2">
                    <Button variant="outline" onClick={handleSeed} disabled={seeding}>
                        {seeding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Seed Default Plans
                    </Button>
                    <Button disabled>
                        <Plus className="mr-2 h-4 w-4" /> Add Custom Plan
                    </Button>
                </div>
            </div>

            {loading ? (
                <div className="flex h-32 items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            ) : plans.length === 0 ? (
                <Card className="flex flex-col items-center justify-center p-8 text-center">
                    <CardHeader>
                        <CardTitle>No Plans Found</CardTitle>
                        <CardDescription>You haven't set up any pricing tiers yet.</CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <Button onClick={handleSeed}>Seed Standard Tiers Now</Button>
                    </CardFooter>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {plans.map((plan) => (
                        <Card key={plan.id} className="relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-2">
                                <Badge variant="secondary">Uncapped</Badge>
                            </div>
                            <CardHeader>
                                <CardTitle>{plan.name}</CardTitle>
                                <CardDescription>{plan.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold">R {plan.price}</div>
                                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                                    <p>• {plan.duration_days} Days validity</p>
                                    <p>• {plan.device_limit} Device{plan.device_limit > 1 ? 's' : ''}</p>
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button variant="outline" className="w-full" disabled>Edit</Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}

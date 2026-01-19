"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Ticket, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Plan {
    id: string;
    name: string;
}

interface Voucher {
    id: string;
    code: string;
    data_limit_mb: number;
    time_limit_minutes: number;
    is_active: number;
    plan_id?: string;
    device_limit: number;
}

export default function VouchersPage() {
    const [vouchers, setVouchers] = useState<Voucher[]>([]);
    const [plans, setPlans] = useState<Plan[]>([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);

    // Form State
    const [count, setCount] = useState("1");
    const [planId, setPlanId] = useState("custom");
    const [dataLimit, setDataLimit] = useState("1024");
    const [timeLimit, setTimeLimit] = useState("60");
    const [submitting, setSubmitting] = useState(false);

    const loadData = async () => {
        try {
            const [vouchersData, plansData] = await Promise.all([
                fetchAPI("/vouchers/"),
                fetchAPI("/plans/")
            ]);
            setVouchers(vouchersData);
            setPlans(plansData);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const body: any = {
                count: parseInt(count),
                speed_limit_down: 4096, // Default 4M
                speed_limit_up: 2048,
            };

            if (planId !== "custom") {
                body.plan_id = planId;
            } else {
                body.data_limit_mb = parseInt(dataLimit);
                body.time_limit_minutes = parseInt(timeLimit);
            }

            await fetchAPI("/vouchers/", {
                method: "POST",
                body: JSON.stringify(body),
            });
            setOpen(false);
            loadData();
        } catch (error) {
            console.error(error);
            alert("Failed to generate vouchers");
        } finally {
            setSubmitting(false);
        }
    };

    const getPlanName = (id?: string) => {
        if (!id) return "Custom";
        return plans.find(p => p.id === id)?.name || "Unknown Plan";
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-lg font-semibold md:text-2xl">Voucher Management</h1>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Generate Vouchers
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Generate Vouchers</DialogTitle>
                            <DialogDescription>
                                Create batch internet access codes for your users.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleGenerate}>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label className="text-right">Voucher Type</Label>
                                    <Select value={planId} onValueChange={setPlanId}>
                                        <SelectTrigger className="col-span-3">
                                            <SelectValue placeholder="Select a plan or custom" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="custom">Custom (Legacy)</SelectItem>
                                            {plans.map(p => (
                                                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="count" className="text-right">
                                        Quantity
                                    </Label>
                                    <Input
                                        id="count"
                                        type="number"
                                        min="1"
                                        max="100"
                                        value={count}
                                        onChange={(e) => setCount(e.target.value)}
                                        className="col-span-3"
                                        required
                                    />
                                </div>
                                {planId === "custom" && (
                                    <>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="data" className="text-right">
                                                Data (MB)
                                            </Label>
                                            <Input
                                                id="data"
                                                type="number"
                                                value={dataLimit}
                                                onChange={(e) => setDataLimit(e.target.value)}
                                                className="col-span-3"
                                            />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="time" className="text-right">
                                                Time (Min)
                                            </Label>
                                            <Input
                                                id="time"
                                                type="number"
                                                value={timeLimit}
                                                onChange={(e) => setTimeLimit(e.target.value)}
                                                className="col-span-3"
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={submitting}>
                                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Generate
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Active Vouchers</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Code</TableHead>
                                <TableHead>Plan / Type</TableHead>
                                <TableHead>Devices</TableHead>
                                <TableHead>Validity</TableHead>
                                <TableHead className="text-right">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">
                                        Loading...
                                    </TableCell>
                                </TableRow>
                            ) : vouchers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                                        No vouchers found. Generate some!
                                    </TableCell>
                                </TableRow>
                            ) : (
                                vouchers.map((voucher) => (
                                    <TableRow key={voucher.id}>
                                        <TableCell className="font-mono text-base font-bold text-primary">
                                            {voucher.code}
                                        </TableCell>
                                        <TableCell>
                                            {getPlanName(voucher.plan_id)}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{voucher.device_limit || 1}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            {voucher.data_limit_mb > 0 ? `${voucher.data_limit_mb} MB` : "Uncapped"} / {voucher.time_limit_minutes > 0 ? `${Math.round(voucher.time_limit_minutes / 60)}h` : "Unlimited"}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Badge variant={voucher.is_active ? "default" : "secondary"}>
                                                {voucher.is_active ? "Active" : "Used"}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

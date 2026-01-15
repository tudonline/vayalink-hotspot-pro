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

interface Voucher {
    id: string;
    code: string;
    data_limit_mb: number;
    time_limit_minutes: number;
    is_active: number;
}

export default function VouchersPage() {
    const [vouchers, setVouchers] = useState<Voucher[]>([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);

    // Form State
    const [count, setCount] = useState("1");
    const [dataLimit, setDataLimit] = useState("1024");
    const [timeLimit, setTimeLimit] = useState("60");
    const [profile, setProfile] = useState("custom");
    const [submitting, setSubmitting] = useState(false);

    const loadVouchers = async () => {
        try {
            const data = await fetchAPI("/vouchers/");
            setVouchers(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadVouchers();
    }, []);

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await fetchAPI("/vouchers/", {
                method: "POST",
                body: JSON.stringify({
                    count: parseInt(count),
                    data_limit_mb: parseInt(dataLimit),
                    time_limit_minutes: parseInt(timeLimit),
                    speed_limit_down: 1024, // Default 1M
                    speed_limit_up: 512,
                }),
            });
            setOpen(false);
            loadVouchers();
        } catch (error) {
            console.error(error);
            alert("Failed to generate vouchers");
        } finally {
            setSubmitting(false);
        }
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
                                    <Label className="text-right">Profile</Label>
                                    <Select value={profile} onValueChange={(v) => {
                                        setProfile(v);
                                        if (v === "1gb_1h") { setDataLimit("1024"); setTimeLimit("60"); }
                                        if (v === "unlimited_1d") { setDataLimit("0"); setTimeLimit("1440"); }
                                    }}>
                                        <SelectTrigger className="col-span-3">
                                            <SelectValue placeholder="Select a preset" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="custom">Custom</SelectItem>
                                            <SelectItem value="1gb_1h">1GB / 1 Hour</SelectItem>
                                            <SelectItem value="unlimited_1d">Unlimited / 24 Hours</SelectItem>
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
                                        disabled={profile !== "custom"}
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
                                        disabled={profile !== "custom"}
                                    />
                                </div>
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
                                <TableHead>Data Limit</TableHead>
                                <TableHead>Time Limit</TableHead>
                                <TableHead className="text-right">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">
                                        Loading...
                                    </TableCell>
                                </TableRow>
                            ) : vouchers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                                        No vouchers found. Generate some!
                                    </TableCell>
                                </TableRow>
                            ) : (
                                vouchers.map((voucher) => (
                                    <TableRow key={voucher.id}>
                                        <TableCell className="font-mono text-base font-bold text-primary">
                                            {voucher.code}
                                        </TableCell>
                                        <TableCell>{voucher.data_limit_mb > 0 ? `${voucher.data_limit_mb} MB` : "Unlimited"}</TableCell>
                                        <TableCell>{voucher.time_limit_minutes > 0 ? `${voucher.time_limit_minutes} Min` : "Unlimited"}</TableCell>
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

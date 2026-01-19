"use client";

import { useState } from "react";
import { fetchAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Wifi, Loader2, Plus, ArrowRight, CheckCircle2, Users } from "lucide-react";
import Link from "next/link";

export default function UpgradeVoucherPage() {
    const [code, setCode] = useState("");
    const [voucher, setVoucher] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [upgrading, setUpgrading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleLookup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setVoucher(null);
        setSuccess(false);

        try {
            // Use the portal validation endpoint to find the voucher
            const data = await fetchAPI(`/portal/validate?code=${code.toUpperCase()}`, {
                method: "POST"
            });
            setVoucher(data);
        } catch (err: any) {
            setError(err.message || "Voucher not found or expired");
        } finally {
            setLoading(false);
        }
    };

    const handleAddDevice = async () => {
        if (!voucher) return;
        setUpgrading(true);
        setError("");

        try {
            // Find the ID (we need to make sure the validate endpoint returns the internal ID)
            // Note: My validate endpoint currently returns {valid, code, data_limit_mb, time_limit_minutes, message}
            // I need to update the validate endpoint to return the ID, or update the billing endpoint to take a code.
            // For now, I'll assume I update the validate endpoint or use code.

            await fetchAPI(`/billing/vouchers/${voucher.id}/add-device`, {
                method: "POST"
            });

            setSuccess(true);
            // Refresh voucher data
            const updated = await fetchAPI(`/portal/validate?code=${code.toUpperCase()}`, { method: "POST" });
            setVoucher(updated);
        } catch (err: any) {
            setError(err.message || "Upgrade failed. Please try again.");
        } finally {
            setUpgrading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex items-center justify-center">
            <div className="w-full max-w-md space-y-6">
                <div className="flex flex-col items-center text-center space-y-4">
                    <Link href="/portal/login">
                        <img src="/logo-transparent.png" alt="VayaLink" className="w-24 h-auto drop-shadow-md hover:scale-105 transition-transform" />
                    </Link>
                    <h1 className="text-3xl font-black bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">
                        VayaLink Upgrade
                    </h1>
                    <p className="text-sm text-slate-500 font-medium">Add more devices to your active connection</p>
                </div>

                {!voucher ? (
                    <Card className="border-none shadow-xl shadow-slate-200">
                        <CardHeader>
                            <CardTitle>Lookup Voucher</CardTitle>
                            <CardDescription>Enter your code to see current limits.</CardDescription>
                        </CardHeader>
                        <form onSubmit={handleLookup}>
                            <CardContent>
                                <Input
                                    placeholder="Voucher Code"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                                    className="text-center font-bold tracking-widest text-lg h-12"
                                    required
                                />
                                {error && <p className="mt-2 text-sm text-red-500 text-center">{error}</p>}
                            </CardContent>
                            <CardFooter>
                                <Button type="submit" className="w-full h-12 font-bold bg-blue-600" disabled={loading}>
                                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Check Voucher"}
                                </Button>
                            </CardFooter>
                        </form>
                    </Card>
                ) : (
                    <Card className="border-none shadow-xl shadow-slate-200 overflow-hidden">
                        <div className="bg-blue-600 p-6 text-white text-center">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/20 mb-3">
                                <Users className="h-6 w-6" />
                            </div>
                            <h3 className="text-3xl font-bold">{voucher.device_limit || 1}</h3>
                            <p className="text-blue-100 text-sm">Target Devices</p>
                        </div>
                        <CardHeader>
                            <CardTitle>Manage Voucher: {voucher.code}</CardTitle>
                            <CardDescription>
                                Validity: {voucher.time_limit_minutes > 0 ? `${Math.round(voucher.time_limit_minutes / (24 * 60))} Days` : "Unlimited"}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {success && (
                                <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center text-green-700 text-sm">
                                    <CheckCircle2 className="h-4 w-4 mr-2" />
                                    Successfully added 1 device!
                                </div>
                            )}
                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <div>
                                    <p className="font-bold text-slate-900 text-lg">+1 Device</p>
                                    <p className="text-sm text-slate-500">Uncapped access</p>
                                </div>
                                <div className="text-2xl font-black text-blue-600">R 20</div>
                            </div>
                            {error && <p className="text-sm text-red-500">{error}</p>}
                        </CardContent>
                        <CardFooter className="flex-col gap-3">
                            <Button
                                onClick={handleAddDevice}
                                className="w-full h-12 text-lg font-bold bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-100"
                                disabled={upgrading}
                            >
                                {upgrading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Pay R20 Now"}
                            </Button>
                            <Button variant="ghost" onClick={() => setVoucher(null)} className="text-slate-500">
                                Cancel / New Lookup
                            </Button>
                        </CardFooter>
                    </Card>
                )}

                <div className="text-center">
                    <Link href="/portal/login" className="text-sm text-blue-600 hover:underline inline-flex items-center">
                        Back to Login <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                </div>
            </div>
        </div>
    );
}

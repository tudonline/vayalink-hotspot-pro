"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Wifi, Loader2 } from "lucide-react";
import Link from "next/link";

export default function PortalLoginPage() {
    const [code, setCode] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            // For now, we simulate the login. 
            // In a real hotspot, this would POST to our backend 
            // which then tells the Router (MikroTik/Ubiquiti) to allow the MAC.
            console.log("Connecting with code:", code);

            // Simulate delay
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Redirect or show success
            alert("Authenticated! You are now connected.");
        } catch (err: any) {
            setError(err.message || "Invalid voucher code");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-sm space-y-8">
                <div className="flex flex-col items-center text-center space-y-4">
                    <img src="/logo-transparent.png" alt="VayaLink Logo" className="w-48 h-auto mb-2 drop-shadow-lg" />
                    <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">
                        VayaLink Hotspot
                    </h1>
                    <p className="text-sm text-slate-500 font-medium whitespace-nowrap">
                        Fast Uncapped Internet Access
                    </p>
                </div>

                <Card className="border-none shadow-2xl shadow-blue-100/50 rounded-3xl overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-600 to-blue-500 h-2 w-full" />
                    <CardHeader className="pt-8">
                        <CardTitle className="text-xl font-bold">Welcome Back</CardTitle>
                        <CardDescription>
                            Enter your voucher code to start surfing.
                        </CardDescription>
                    </CardHeader>
                    <form onSubmit={handleLogin}>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Input
                                    id="code"
                                    placeholder="e.g. AB12-CD34"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                                    className="text-center text-xl font-black tracking-[0.2em] uppercase h-14 border-2 focus-visible:ring-blue-500 rounded-2xl"
                                    maxLength={10}
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                            {error && (
                                <p className="text-sm font-semibold text-destructive text-center bg-red-50 p-2 rounded-lg">
                                    {error}
                                </p>
                            )}
                        </CardContent>
                        <CardFooter className="pb-8">
                            <Button
                                type="submit"
                                className="w-full h-14 text-lg font-black bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 rounded-2xl transition-all active:scale-95"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                                        Connecting...
                                    </>
                                ) : (
                                    "Connect Now"
                                )}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>

                <div className="text-center text-xs text-slate-400 space-y-6">
                    <Link href="/portal/upgrade" className="text-blue-600 hover:underline font-bold text-sm block">
                        Need more devices? Upgrade here
                    </Link>
                    <div className="border-t border-slate-200 pt-6">
                        <p className="font-medium">© 2026 VayaLink Solutions. All rights reserved.</p>
                        <div className="mt-2 flex justify-center space-x-4">
                            <a href="#" className="hover:text-slate-600 underline">Terms</a>
                            <a href="#" className="hover:text-slate-600 underline">Privacy</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

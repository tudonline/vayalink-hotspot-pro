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
                <div className="flex flex-col items-center text-center space-y-2">
                    <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200">
                        <Wifi className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        MzansiLink Hotspot
                    </h1>
                    <p className="text-sm text-slate-500">
                        Enter your voucher code to access the internet
                    </p>
                </div>

                <Card className="border-none shadow-xl shadow-slate-200/50">
                    <CardHeader>
                        <CardTitle>Welcome</CardTitle>
                        <CardDescription>
                            Please enter the code printed on your voucher.
                        </CardDescription>
                    </CardHeader>
                    <form onSubmit={handleLogin}>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Input
                                    id="code"
                                    placeholder="e.g. AB12-CD34"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                                    className="text-center text-lg font-bold tracking-widest uppercase h-12"
                                    maxLength={10}
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                            {error && (
                                <p className="text-sm font-medium text-destructive text-center">
                                    {error}
                                </p>
                            )}
                        </CardContent>
                        <CardFooter>
                            <Button
                                type="submit"
                                className="w-full h-12 text-lg font-semibold bg-blue-600 hover:bg-blue-700 transition-all"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Connecting...
                                    </>
                                ) : (
                                    "Connect Now"
                                )}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>

                <div className="text-center text-xs text-slate-400 space-y-4">
                    <Link href="/portal/upgrade" className="text-blue-600 hover:underline font-medium block">
                        Already have a voucher? Add more devices
                    </Link>
                    <div className="border-t pt-4">
                        <p>© 2026 MzansiLink Solutions. All rights reserved.</p>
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

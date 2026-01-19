"use client";

import { CheckCircle2, Wifi, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function PaymentSuccessPage() {
    const searchParams = useSearchParams();
    const reference = searchParams.get("reference");

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200 overflow-hidden text-center pb-8">
                <div className="bg-green-600 h-32 flex items-center justify-center">
                    <CheckCircle2 className="h-16 w-16 text-white animate-bounce" />
                </div>

                <div className="px-8 mt-6 space-y-4">
                    <h1 className="text-2xl font-bold text-slate-900">Payment Successful!</h1>
                    <p className="text-slate-500">
                        Thank you for your purchase. Your voucher has been provisioned and is ready for use.
                    </p>

                    {reference && (
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 font-mono text-xs text-slate-400">
                            Ref: {reference}
                        </div>
                    )}

                    <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 text-blue-900 mt-6">
                        <p className="text-sm font-medium mb-2">How to connect:</p>
                        <div className="text-left space-y-2 text-sm">
                            <p>1. Go to the <strong>Login Page</strong></p>
                            <p>2. Use the code sent to your SMS/Email</p>
                            <p>3. Enjoy uncapped internet!</p>
                        </div>
                    </div>

                    <Link href="/portal/login" className="block w-full">
                        <Button className="w-full h-12 bg-blue-600 hover:bg-blue-700 font-bold text-lg">
                            Go to Login <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}

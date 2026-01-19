"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Download, TrendingUp, Users, Activity, HardDrive } from "lucide-react";

interface RevenueRow {
    date: string;
    revenue: number;
    count: number;
}

interface Session {
    radacctid: number;
    username: string;
    callingstationid: string; // MAC Address
    acctstarttime: string;
    acctstoptime: string | null;
    acctsessiontime: number;
    acctinputoctets: number;
    acctoutputoctets: number;
}

interface UsageStats {
    upload_bytes: number;
    download_bytes: number;
    total_sessions: number;
}

export default function ReportsPage() {
    const [revenue, setRevenue] = useState<RevenueRow[]>([]);
    const [activeSessions, setActiveSessions] = useState<Session[]>([]);
    const [usage, setUsage] = useState<UsageStats | null>(null);
    const [loading, setLoading] = useState(true);

    const formatBytes = (bytes: number) => {
        if (bytes === 0) return "0 B";
        const k = 1024;
        const sizes = ["B", "KB", "MB", "GB", "TB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                const [revData, sessionsData, usageData] = await Promise.all([
                    fetchAPI("/reports/revenue"),
                    fetchAPI("/reports/sessions/active"),
                    fetchAPI("/reports/usage")
                ]);
                setRevenue(revData);
                setActiveSessions(sessionsData);
                setUsage(usageData);
            } catch (error) {
                console.error("Failed to load reports", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    return (
        <div className="space-y-6 pb-12">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Analytics & Reports</h1>
                <Button variant="outline">
                    <Download className="mr-2 h-4 w-4" /> Export CSV
                </Button>
            </div>

            {loading ? (
                <div className="flex h-64 items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            ) : (
                <>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">R {revenue.reduce((acc, curr) => acc + curr.revenue, 0).toFixed(2)}</div>
                                <p className="text-xs text-muted-foreground">Total from last 30 days</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Active Devices</CardTitle>
                                <Activity className="h-4 w-4 text-green-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{activeSessions.length}</div>
                                <p className="text-xs text-muted-foreground">Currently connected</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Download</CardTitle>
                                <HardDrive className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{formatBytes(usage?.download_bytes || 0)}</div>
                                <p className="text-xs text-muted-foreground">Total consumption</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total sessions</CardTitle>
                                <Users className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{usage?.total_sessions || 0}</div>
                                <p className="text-xs text-muted-foreground">All connections tracked</p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
                        <Card className="col-span-1">
                            <CardHeader>
                                <CardTitle>Daily Revenue</CardTitle>
                                <CardDescription>Earnings trend for the last week</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {revenue.slice(0, 7).map((row) => (
                                        <div key={row.date} className="flex items-center">
                                            <div className="w-24 text-sm text-muted-foreground">{new Date(row.date).toLocaleDateString()}</div>
                                            <div className="flex-1 px-4">
                                                <div className="h-2 bg-blue-100 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-blue-600 rounded-full"
                                                        style={{ width: `${Math.min((row.revenue / 1000) * 100, 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                            <div className="w-20 text-right font-medium">R {row.revenue}</div>
                                        </div>
                                    ))}
                                    {revenue.length === 0 && <p className="text-center text-muted-foreground py-8">No revenue recorded yet.</p>}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="col-span-1">
                            <CardHeader>
                                <CardTitle>Active Sessions</CardTitle>
                                <CardDescription>Live connection monitoring</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Voucher</TableHead>
                                            <TableHead>Device MAC</TableHead>
                                            <TableHead>Start Time</TableHead>
                                            <TableHead className="text-right">Usage</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {activeSessions.map((session) => (
                                            <TableRow key={session.radacctid}>
                                                <TableCell className="font-mono text-blue-600">{session.username}</TableCell>
                                                <TableCell className="text-xs text-muted-foreground">{session.callingstationid}</TableCell>
                                                <TableCell className="text-xs">{new Date(session.acctstarttime).toLocaleTimeString()}</TableCell>
                                                <TableCell className="text-right text-xs">
                                                    {formatBytes(session.acctinputoctets + session.acctoutputoctets)}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {activeSessions.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={4} className="text-center h-24 text-muted-foreground italic">
                                                    No devices currently connected.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>
                </>
            )}
        </div>
    );
}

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
import { Plus, Router as RouterIcon, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Router {
    id: string;
    name: string;
    location: string;
    ip_address: string;
    vpn_public_key: string;
}

export default function RoutersPage() {
    const [routers, setRouters] = useState<Router[]>([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);

    // Form State
    const [name, setName] = useState("");
    const [location, setLocation] = useState("");
    const [ip, setIp] = useState("");
    const [vpn, setVpn] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const loadRouters = async () => {
        try {
            const data = await fetchAPI("/routers/");
            setRouters(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRouters();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await fetchAPI("/routers/", {
                method: "POST",
                body: JSON.stringify({
                    name,
                    location,
                    ip_address: ip,
                    vpn_public_key: vpn,
                }),
            });
            setOpen(false);
            setName(""); setLocation(""); setIp(""); setVpn("");
            loadRouters();
        } catch (error) {
            console.error(error);
            alert("Failed to create router");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-lg font-semibold md:text-2xl">Router Management</h1>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Add Router
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Add New Router</DialogTitle>
                            <DialogDescription>
                                Connect a new MikroTik router to your cloud controller.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreate}>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="name" className="text-right">
                                        Name
                                    </Label>
                                    <Input
                                        id="name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="col-span-3"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="location" className="text-right">
                                        Location
                                    </Label>
                                    <Input
                                        id="location"
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        className="col-span-3"
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="ip" className="text-right">
                                        IP Address
                                    </Label>
                                    <Input
                                        id="ip"
                                        value={ip}
                                        onChange={(e) => setIp(e.target.value)}
                                        className="col-span-3"
                                        required
                                        placeholder="10.x.x.x"
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="vpn" className="text-right">
                                        VPN Key
                                    </Label>
                                    <Input
                                        id="vpn"
                                        value={vpn}
                                        onChange={(e) => setVpn(e.target.value)}
                                        className="col-span-3"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={submitting}>
                                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save changes
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Connected Devices</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>IP Address</TableHead>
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
                            ) : routers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                                        No routers found. Add one to get started.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                routers.map((router) => (
                                    <TableRow key={router.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-2">
                                                <RouterIcon className="h-4 w-4 text-muted-foreground" />
                                                {router.name}
                                            </div>
                                        </TableCell>
                                        <TableCell>{router.location || "N/A"}</TableCell>
                                        <TableCell>{router.ip_address}</TableCell>
                                        <TableCell className="text-right">
                                            <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-green-500 text-white shadow hover:bg-green-500/80">
                                                Online
                                            </span>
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

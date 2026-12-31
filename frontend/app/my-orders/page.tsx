"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
type Order = { id: string; product_name: string; product_category: string; supplier_name: string; expected_delivery_date: string; riskLevel?: "low" | "medium" | "high"; overall_score?: number };
export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]); const [error, setError] = useState("");
  const load = useCallback(async () => { try { const res = await fetch(`${API}/orders`); if (!res.ok) throw new Error("Order list is unavailable"); const data = await res.json(); setOrders(data.orders); } catch (e) { setError(e instanceof Error ? e.message : "Order list is unavailable"); } }, []);
  useEffect(() => { load(); }, [load]);
  const colors = { high: "bg-red-500/15 text-red-500 border-red-500/40", medium: "bg-amber-500/15 text-amber-500 border-amber-500/40", low: "bg-green-500/15 text-green-500 border-green-500/40" };
  return <main className="min-h-screen bg-neutral-950 text-neutral-100 p-5 md:p-8"><div className="max-w-5xl mx-auto space-y-5"><nav className="flex gap-4 text-sm text-neutral-400"><Link href="/">Dashboard</Link><Link href="/new-order">Add new order</Link></nav><div className="flex items-center justify-between"><div><h1 className="text-2xl font-bold">My Orders</h1><p className="text-sm text-neutral-400 mt-1">User registered MSME orders and their latest analysis.</p></div><Link href="/new-order" className="inline-flex h-8 items-center rounded-lg bg-neutral-100 px-3 text-sm font-medium text-neutral-900">Add order</Link></div>
    {error && <p role="alert" className="text-sm text-red-500">{error}</p>}{orders.length === 0 && !error && <Card className="bg-neutral-900 border-neutral-800"><CardContent className="p-6 text-sm text-neutral-400">No custom orders yet. Add an order to begin.</CardContent></Card>}
    <div className="space-y-3">{orders.map(order => <Link key={order.id} href={`/custom-orders/${order.id}`}><Card className="bg-neutral-900 border-neutral-800 text-neutral-100 hover:border-neutral-600"><CardHeader className="flex flex-row items-center justify-between gap-3 p-4"><div><CardTitle className="text-sm">{order.id} · {order.product_name}</CardTitle><p className="text-xs text-neutral-400 mt-1">{order.product_category} · {order.supplier_name} · Delivery {order.expected_delivery_date}</p></div>{order.riskLevel ? <Badge className={colors[order.riskLevel]}>{order.riskLevel.toUpperCase()} {order.overall_score !== undefined ? `· ${order.overall_score}/100` : ""}</Badge> : <Badge variant="outline" className="text-neutral-400 border-neutral-700">Not analyzed</Badge>}</CardHeader></Card></Link>)}</div>
  </div></main>;
}

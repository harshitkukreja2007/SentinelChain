"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
type Risk = "low" | "medium" | "high";
type Order = {
  id: string;
  orderType: "Demo Order" | "MSME Order";
  href: string;
  product: string;
  category: string;
  supplier: string;
  delivery: string;
  riskLevel?: Risk;
  score?: number;
};
type DemoOrder = {
  id: string; item: string; category: string; supplier_name: string;
  expected_delivery_date: string; riskLevel?: Risk; overall_score?: number;
};
type CustomOrder = {
  id: string; product_name: string; product_category: string; supplier_name: string;
  expected_delivery_date: string; riskLevel?: Risk; overall_score?: number;
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [demoResponse, customResponse] = await Promise.all([
        fetch(`${API}/api/orders?include_live_risk=true`),
        fetch(`${API}/orders`),
      ]);
      if (!demoResponse.ok || !customResponse.ok) throw new Error("Order list is unavailable");
      const [demoData, customData] = await Promise.all([demoResponse.json(), customResponse.json()]);
      const demoOrders: Order[] = (demoData.orders as DemoOrder[]).map(order => ({
        id: order.id, orderType: "Demo Order", href: `/orders/${order.id}`,
        product: order.item, category: order.category, supplier: order.supplier_name,
        delivery: order.expected_delivery_date, riskLevel: order.riskLevel, score: order.overall_score,
      }));
      const customOrders: Order[] = (customData.orders as CustomOrder[]).map(order => ({
        id: order.id, orderType: "MSME Order", href: `/custom-orders/${order.id}`,
        product: order.product_name, category: order.product_category, supplier: order.supplier_name,
        delivery: order.expected_delivery_date, riskLevel: order.riskLevel, score: order.overall_score,
      }));
      setOrders([...demoOrders, ...customOrders]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order list is unavailable");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadOrders(); }, [loadOrders]);

  const riskClasses: Record<Risk, string> = {
    high: "bg-red-500/15 text-red-500 border-red-500/40",
    medium: "bg-amber-500/15 text-amber-500 border-amber-500/40",
    low: "bg-green-500/15 text-green-500 border-green-500/40",
  };

  return <main className="min-h-screen bg-neutral-950 text-neutral-100 p-5 md:p-8"><div className="max-w-5xl mx-auto space-y-5">
    <nav className="flex gap-4 text-sm text-neutral-400"><Link href="/">Dashboard</Link><Link href="/orders" className="text-neutral-100">Orders</Link></nav>
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold">Orders</h1><p className="text-sm text-neutral-400 mt-1">Demo and user registered MSME orders with SentinelChain risk status.</p></div><Link href="/new-order" className="inline-flex h-8 items-center rounded-lg bg-neutral-100 px-3 text-sm font-medium text-neutral-900">+ Add New Order</Link></div>
    {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
    {loading && <Card className="bg-neutral-900 border-neutral-800"><CardContent className="p-5 text-sm text-neutral-400">Loading orders…</CardContent></Card>}
    {!loading && !error && orders.length === 0 && <Card className="bg-neutral-900 border-neutral-800"><CardContent className="p-5 text-sm text-neutral-400">No orders are available.</CardContent></Card>}
    <div className="space-y-3">{orders.map(order => <Link key={`${order.orderType}-${order.id}`} href={order.href} className="block"><Card className="bg-neutral-900 border-neutral-800 text-neutral-100 hover:border-neutral-600"><CardHeader className="flex flex-row items-center justify-between gap-3 p-4"><div className="min-w-0"><CardTitle className="text-sm truncate">{order.id} · {order.product}</CardTitle><p className="text-xs text-neutral-400 mt-1">{order.category} · {order.supplier} · Delivery {order.delivery}</p></div><div className="flex shrink-0 items-center gap-2"><Badge variant="outline" className="border-neutral-700 text-neutral-300">{order.orderType}</Badge>{order.riskLevel ? <Badge className={riskClasses[order.riskLevel]}>{order.riskLevel.toUpperCase()}{order.score !== undefined ? ` · ${order.score}/100` : ""}</Badge> : <Badge variant="outline" className="border-neutral-700 text-neutral-400">Pending</Badge>}</div></CardHeader></Card></Link>)}</div>
  </div></main>;
}


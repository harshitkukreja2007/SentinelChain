"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const fields = [
  ["product_name", "Product name", "text"], ["product_category", "Product category", "text"],
  ["supplier_name", "Supplier name", "text"], ["supplier_location", "Supplier location", "text"],
  ["origin_location", "Origin location", "text"], ["origin_port", "Origin port", "text"],
  ["destination_location", "Destination location", "text"], ["destination_port", "Destination port", "text"],
  ["transport_mode", "Transport mode", "text"], ["expected_delivery_date", "Expected delivery date", "date"],
  ["order_value", "Order value (INR)", "number"], ["inventory_buffer_days", "Inventory buffer (days)", "number"],
] as const;

export default function NewOrderPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setSaving(true);
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const payload = { ...data, order_value: Number(data.order_value), inventory_buffer_days: Number(data.inventory_buffer_days) };
    try {
      const response = await fetch(`${API}/orders`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.detail || "Could not create order");
      router.push(`/custom-orders/${body.id}`);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not create order"); }
    finally { setSaving(false); }
  }
  return <main className="min-h-screen bg-neutral-950 text-neutral-100 p-5 md:p-8"><div className="max-w-5xl mx-auto space-y-5">
    <nav className="flex gap-4 text-sm text-neutral-400"><Link href="/">Dashboard</Link><Link href="/my-orders">My Orders</Link></nav>
    <div><h1 className="text-2xl font-bold">Register supply order</h1><p className="text-sm text-neutral-400 mt-1">Add an order to your workspace and run it through SentinelChain risk analysis.</p></div>
    <Card className="bg-neutral-900 border-neutral-800 text-neutral-100"><CardHeader><CardTitle className="text-base">Order and shipment details</CardTitle></CardHeader><CardContent>
      <form onSubmit={submit} className="space-y-5"><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{fields.map(([name, label, type]) => <label key={name} className="text-xs text-neutral-300 space-y-1.5">{label}<input name={name} type={type} required min={type === "number" ? 0 : name === "expected_delivery_date" ? new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10) : undefined} step={name === "order_value" ? "0.01" : "1"} className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-neutral-100" /></label>)}
        <label className="text-xs text-neutral-300 space-y-1.5">Priority level<select name="priority_level" required defaultValue="medium" className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label></div>
        {error && <p role="alert" className="text-sm text-red-500">{error}</p>}<div className="flex gap-2"><Button type="submit" disabled={saving}>{saving ? "Saving…" : "Create order"}</Button><Link href="/my-orders" className="inline-flex h-8 items-center rounded-lg border border-neutral-700 px-3 text-sm text-neutral-200">Cancel</Link></div>
      </form>
    </CardContent></Card>
  </div></main>;
}

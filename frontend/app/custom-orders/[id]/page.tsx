"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
type Risk = "low" | "medium" | "high";
type Finding = { agent?: string; type?: string; risk_level?: Risk; score?: number; summary?: string; recommendation?: string; factors?: string[] };
type Source = { source_id?: string; title?: string; type?: string; category?: string; similarity?: number; confidence?: number };
type Analysis = { risk_level: Risk; explanation: string; sources: Source[] };
type Order = { id: string; product_name: string; product_category: string; supplier_name: string; supplier_location: string; origin_location: string; origin_port: string; destination_location: string; destination_port: string; transport_mode: string; expected_delivery_date: string; order_value: number; inventory_buffer_days: number; priority_level: string; findings?: Finding[]; analysis?: Analysis; riskLevel?: Risk; overall_score?: number; executive_summary?: string; primary_recommendation?: string };

const riskClass: Record<Risk, string> = {
  high: "text-red-500 border-red-500/40 bg-red-500/10",
  medium: "text-amber-500 border-amber-500/40 bg-amber-500/10",
  low: "text-green-500 border-green-500/40 bg-green-500/10",
};

export default function CustomOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch(`${API}/orders/${id}`);
      const body = await response.json();
      if (!response.ok) throw new Error(body.detail || "Order unavailable");
      setOrder(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order unavailable");
    }
  }, [id]);

  useEffect(() => { void load(); }, [load]);

  async function analyze() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`${API}/orders/${id}/analyze`, { method: "POST" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.detail || "Analysis failed");
      setOrder(current => current ? { ...current, ...body } : body);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setBusy(false);
    }
  }

  return <main className="min-h-screen bg-neutral-950 text-neutral-100 p-5 md:p-8"><div className="max-w-5xl mx-auto space-y-5">
    <nav className="flex gap-4 text-sm text-neutral-400"><Link href="/">Dashboard</Link><Link href="/orders">Orders</Link><Link href="/new-order">Add order</Link></nav>
    {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
    {order && <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div><p className="text-xs text-neutral-500 font-mono">{order.id}</p><h1 className="text-2xl font-bold">{order.product_name}</h1><p className="text-sm text-neutral-400">{order.product_category} · {order.supplier_name}</p></div><Button onClick={analyze} disabled={busy}>{busy ? "Analyzing…" : "Analyze Risk"}</Button></div>
      <Card className="bg-neutral-900 border-neutral-800 text-neutral-100"><CardHeader><CardTitle className="text-sm">Order details</CardTitle></CardHeader><CardContent className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">{[["Supplier location", order.supplier_location], ["Origin", `${order.origin_location} · ${order.origin_port}`], ["Destination", `${order.destination_location} · ${order.destination_port}`], ["Transport", order.transport_mode], ["Expected delivery", order.expected_delivery_date], ["Order value", `INR ${Number(order.order_value).toLocaleString()}`], ["Inventory buffer", `${order.inventory_buffer_days} days`], ["Priority", order.priority_level]].map(([label, value]) => <div key={String(label)}><p className="text-xs text-neutral-500">{label}</p><p className="mt-1">{String(value)}</p></div>)}</CardContent></Card>
      {order.riskLevel && <Card className={`border ${riskClass[order.riskLevel]} text-neutral-100`}><CardContent className="p-4"><p className="text-xs text-neutral-400 uppercase tracking-wide">Overall Risk Score</p><div className="flex flex-wrap items-center gap-3 mt-1"><span className={`font-bold uppercase ${riskClass[order.riskLevel].split(" ")[0]}`}>{order.riskLevel} risk</span><span className="font-mono text-xl">{order.overall_score}/100</span></div><p className="text-sm text-neutral-300 mt-2">{order.executive_summary}</p></CardContent></Card>}
      {order.findings && order.findings.length > 0 && <section className="space-y-3"><h2 className="text-sm font-bold uppercase tracking-wide text-neutral-300">Domain Agent Findings</h2><div className="grid md:grid-cols-2 gap-3">{order.findings.map((finding, index) => <Card key={`${finding.agent || finding.type}-${index}`} className="bg-neutral-900 border-neutral-800 text-neutral-100"><CardHeader className="p-4 pb-2 flex flex-row justify-between gap-2"><CardTitle className="text-sm capitalize">{(finding.agent || finding.type || "Agent").replaceAll("_", " ")}</CardTitle>{finding.risk_level && <Badge className={riskClass[finding.risk_level]}>{finding.risk_level.toUpperCase()} · {finding.score}/100</Badge>}</CardHeader><CardContent className="p-4 pt-1 text-xs text-neutral-300 space-y-2"><p>{finding.summary}</p>{finding.factors?.map(factor => <p key={factor}>• {factor}</p>)}{finding.recommendation && <p className="text-neutral-200"><strong>Agent recommendation:</strong> {finding.recommendation}</p>}</CardContent></Card>)}</div></section>}
      {order.analysis && <Card className="bg-neutral-900 border-neutral-800 text-neutral-100"><CardHeader className="pb-3 border-b border-neutral-800"><CardTitle className="text-sm flex items-center gap-2"><Sparkles className="w-4 h-4 text-amber-500" />Gemini Risk Explanation</CardTitle></CardHeader><CardContent className="p-4 space-y-4"><p className="text-sm leading-relaxed whitespace-pre-line text-neutral-200">{order.analysis.explanation}</p>{order.primary_recommendation && <div className="rounded-md border border-neutral-800 bg-neutral-950 p-3"><p className="text-xs uppercase tracking-wide text-neutral-500">AI Recommendation</p><p className="mt-1 text-sm">{order.primary_recommendation}</p></div>}{order.analysis.sources?.length > 0 && <div className="space-y-2"><h3 className="text-xs font-semibold text-neutral-300">Cited intelligence sources</h3>{order.analysis.sources.map((source, index) => <div key={`${source.source_id}-${index}`} className="flex flex-wrap items-center gap-2 rounded-md border border-neutral-800 bg-neutral-950 p-2 text-xs"><Badge variant="outline" className="border-neutral-700 text-neutral-300">{source.source_id || "Source"}</Badge><span>{source.title}</span>{source.category && <span className="text-neutral-500">{source.category}</span>}</div>)}</div>}</CardContent></Card>}
      {!order.riskLevel && <p className="text-sm text-neutral-400">Run risk analysis to see the score, agent findings, Gemini explanation, and recommendation.</p>}
    </>}
  </div></main>;
}

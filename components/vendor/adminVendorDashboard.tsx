"use client"

import { ArrowRight, CheckCircle, Clock, Package, Storefront } from "@phosphor-icons/react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { LinkButton } from "@/components/ui/button"
import { useAdminVendorOrders } from "@/hooks/useOrders"
import { useVendors } from "@/hooks/useVendors"

function MetricCard({ icon: Icon, label, note, value }: { icon: typeof Storefront; label: string; note: string; value: number }) {
  return <Card className="rounded-[22px] border-[#e4e9df] bg-white shadow-none"><CardContent className="p-5"><div className="flex items-center justify-between"><span className="flex size-10 items-center justify-center rounded-full bg-brand-yellow-bg text-brand-3"><Icon size={19} weight="fill" /></span><strong className="text-2xl tracking-[-.04em] text-brand">{value}</strong></div><p className="mt-5 text-sm font-semibold text-brand-5">{label}</p><p className="mt-1 text-xs text-brand-gray-3">{note}</p></CardContent></Card>
}

export function AdminVendorDashboard() {
  const { vendors, isLoading: vendorsLoading } = useVendors()
  const { orders, isLoading: ordersLoading } = useAdminVendorOrders()
  const pending = vendors.filter((vendor) => vendor.status === "pending")
  const approved = vendors.filter((vendor) => vendor.status === "active")
  const suspended = vendors.filter((vendor) => vendor.status === "suspended")
  const openOrders = orders.filter((order) => !["delivered", "cancelled", "refunded"].includes(order.status))
  const max = Math.max(vendors.length, 1)

  if (vendorsLoading || ordersLoading) return <p className="text-sm text-brand-gray-3">Loading vendor dashboard…</p>

  return <div className="mx-auto max-w-[1280px] space-y-7">
    <section className="relative overflow-hidden rounded-[28px] bg-[#edf5e9] px-6 py-8 sm:px-8"><div className="absolute -right-10 -bottom-20 size-56 rounded-full bg-white/60" /><div className="relative"><Badge className="border-0 bg-white/70 text-brand-4" variant="outline">Marketplace partners</Badge><h1 className="mt-4 font-serif text-4xl tracking-[-.05em] text-brand sm:text-5xl">Vendor dashboard.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-brand-light">Review vendor health, applications, and the orders moving through each shop.</p></div></section>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><MetricCard icon={Storefront} label="All vendors" note="Marketplace shops" value={vendors.length} /><MetricCard icon={Clock} label="Pending review" note="Need document review" value={pending.length} /><MetricCard icon={CheckCircle} label="Approved shops" note="Currently active" value={approved.length} /><MetricCard icon={Package} label="Open vendor orders" note="Awaiting fulfilment" value={openOrders.length} /></section>
    <section className="grid gap-6 xl:grid-cols-[1.05fr_.95fr]"><Card className="rounded-[24px] border-[#e4e9df] bg-white shadow-none"><CardContent className="p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Vendor status</p><h2 className="mt-1 text-lg font-bold text-brand">Marketplace health</h2></div><LinkButton href="/admin/vendors" size="sm" variant="outline">Vendor list <ArrowRight size={14} /></LinkButton></div><div className="mt-6 space-y-5">{[["Approved", approved.length, "bg-brand-2"], ["Pending", pending.length, "bg-brand-orange"], ["Suspended", suspended.length, "bg-brand-gray-3"]].map(([label, count, color]) => <div key={String(label)}><div className="mb-2 flex justify-between text-sm"><span className="font-medium text-brand">{label}</span><span className="text-brand-gray-3">{count}</span></div><div className="h-2 overflow-hidden rounded-full bg-[#edf0ea]"><div className={`h-full rounded-full ${color}`} style={{ width: `${(Number(count) / max) * 100}%` }} /></div></div>)}</div></CardContent></Card><Card className="rounded-[24px] border-[#e4e9df] bg-white shadow-none"><div className="flex items-center justify-between border-b border-[#edf0ea] px-6 py-5"><div><p className="text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Needs review</p><h2 className="mt-1 text-lg font-bold text-brand">Pending vendors</h2></div><Badge variant="outline">{pending.length}</Badge></div><CardContent className="p-0">{pending.slice(0, 5).map((vendor) => <div className="flex items-center justify-between gap-3 border-b border-[#edf0ea] px-6 py-4 last:border-0" key={vendor.id}><div className="min-w-0"><p className="truncate text-sm font-semibold text-brand">{vendor.user?.name ?? vendor.display_name}</p><p className="mt-1 truncate text-xs text-brand-gray-3">{vendor.user?.email ?? "No email address"}</p></div><LinkButton href={`/admin/vendors/${vendor.id}`} size="sm" variant="outline">Review</LinkButton></div>)}{pending.length === 0 ? <p className="p-6 text-sm text-brand-gray-3">No vendor applications need review.</p> : null}</CardContent></Card></section>
  </div>
}

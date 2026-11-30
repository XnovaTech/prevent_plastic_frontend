"use client"

import { ArrowRight, ChartLineUp, Package, Storefront, UsersThree } from "@phosphor-icons/react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { LinkButton } from "@/components/ui/button"
import { useAdminOrders } from "@/hooks/useOrders"
import { useVendors } from "@/hooks/useVendors"
import { DashboardBars, DashboardDonut } from "@/components/dashboard/dashboardCharts"

export function AdminDashboardOverview() {
  const { vendors, isLoading: vendorsLoading } = useVendors()
  const { orders, isLoading: ordersLoading } = useAdminOrders()
  const pending = vendors.filter((vendor) => vendor.status === "pending")
  const active = vendors.filter((vendor) => vendor.status === "active")
  const delivered = orders.filter((order) => order.status === "delivered")
  const confirmed = orders.filter((order) => order.status === "confirmed").length
  const cancelled = orders.filter((order) => order.status === "cancelled").length
  const totalValue = orders.reduce((total, order) => total + Number(order.grand_total), 0)
  const cards = [
    { label: "Active vendors", value: active.length, note: `${pending.length} awaiting review`, icon: Storefront },
    { label: "Marketplace orders", value: orders.length, note: `${orders.filter((order) => order.status === "pending").length} awaiting action`, icon: Package },
    { label: "Delivered orders", value: delivered.length, note: "Completed deliveries", icon: ChartLineUp },
    { label: "Order value", value: `Ks ${totalValue.toLocaleString()}`, note: "Across current orders", icon: UsersThree },
  ]
  if (vendorsLoading || ordersLoading) return <p className="text-sm text-brand-gray-3">Loading workspace data…</p>
  return <div className="mx-auto max-w-[1280px] space-y-7"><section className="relative overflow-hidden rounded-[28px] bg-[#f0eef8] px-6 py-7 sm:px-8 sm:py-9"><div className="absolute -right-12 -bottom-20 size-56 rounded-full bg-white/50" /><div className="relative z-10 max-w-xl"><Badge className="border-0 bg-white/70 text-brand-4" variant="outline">Marketplace overview</Badge><h1 className="mt-4 font-serif text-4xl leading-[1.02] tracking-[-.05em] text-brand sm:text-5xl">A little order goes a long way.</h1><p className="mt-4 text-sm leading-6 text-brand-light">A live view of vendors, customer orders, and the actions that need your attention.</p></div></section><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ icon: Icon, label, note, value }) => <Card className="rounded-[22px] border-[#e4e9df] bg-white shadow-none" key={label}><CardContent className="p-5"><div className="flex items-center justify-between"><span className="flex size-10 items-center justify-center rounded-full bg-brand-yellow-bg text-brand-3"><Icon size={19} weight="fill" /></span><strong className="text-2xl tracking-[-.04em] text-brand">{value}</strong></div><p className="mt-5 text-sm font-semibold text-brand-5">{label}</p><p className="mt-1 text-xs text-brand-gray-3">{note}</p></CardContent></Card>)}</section><section className="grid gap-6 xl:grid-cols-[1.2fr_.8fr]"><Card className="rounded-[24px] border-[#e4e9df] bg-white shadow-none"><div className="flex items-center justify-between border-b border-[#edf0ea] px-6 py-5"><div><p className="text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Needs a look</p><h2 className="mt-1 text-lg font-bold text-brand">Recent vendor applications</h2></div><LinkButton href="/admin/vendors" size="sm" variant="outline">View all <ArrowRight size={14} /></LinkButton></div><CardContent className="p-0">{pending.slice(0, 4).map((vendor) => <div className="flex items-center justify-between gap-4 border-b border-[#edf0ea] px-6 py-4 last:border-0" key={vendor.id}><div><p className="text-sm font-semibold text-brand">{vendor.display_name}</p><p className="mt-1 text-xs text-brand-gray-3">{vendor.vendor_type} · {vendor.user?.email ?? "No email"}</p></div><Badge variant="outline">Pending</Badge></div>)}{pending.length === 0 ? <p className="p-6 text-sm text-brand-gray-3">No vendor applications need review.</p> : null}</CardContent></Card><Card className="rounded-[24px] border-[#e4e9df] bg-white shadow-none"><CardContent className="p-6"><p className="text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Vendor analytics</p><h2 className="mt-1 text-lg font-bold text-brand">See the full shop picture.</h2><p className="mt-3 text-sm leading-6 text-brand-light">Review applications, approved shops, and vendor-order progress in one place.</p><LinkButton className="mt-5" href="/admin/vendors/dashboard" variant="outline">Open vendor dashboard <ArrowRight size={15} /></LinkButton></CardContent></Card></section></div>
}

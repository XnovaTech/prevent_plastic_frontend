"use client"

import { ChartLineUp, Package, Storefront, UsersThree } from "@phosphor-icons/react/dist/ssr"

import { DashboardBars, DashboardDonut } from "@/components/dashboard/dashboardCharts"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { useAdminOrders } from "@/hooks/useOrders"
import { useVendors } from "@/hooks/useVendors"

export function AdminDashboardExperience() {
  const { vendors, isLoading: vendorsLoading } = useVendors()
  const { orders, isLoading: ordersLoading } = useAdminOrders()
  const pending = vendors.filter((vendor) => vendor.status === "pending").length
  const active = vendors.filter((vendor) => vendor.status === "active").length
  const delivered = orders.filter((order) => order.status === "delivered").length
  const confirmed = orders.filter((order) => order.status === "confirmed").length
  const orderValue = orders.reduce((sum, order) => sum + Number(order.grand_total), 0)
  const metrics = [
    { label: "Active vendors", value: active, note: `${pending} need review`, icon: Storefront },
    { label: "Marketplace orders", value: orders.length, note: `${confirmed} confirmed`, icon: Package },
    { label: "Delivered", value: delivered, note: "Completed orders", icon: ChartLineUp },
    { label: "Order value", value: `Ks ${orderValue.toLocaleString()}`, note: "Live order total", icon: UsersThree },
  ]

  if (vendorsLoading || ordersLoading) return <p className="text-sm text-brand-gray-3">Loading workspace data…</p>

  return <div className="mx-auto max-w-[1280px] space-y-7"><section className="relative overflow-hidden rounded-[30px] bg-[#f0eef8] px-7 py-8 sm:px-9 sm:py-10"><div className="absolute -right-10 -bottom-24 size-64 rounded-full border-[22px] border-white/40" /><div className="relative max-w-2xl"><Badge className="border-0 bg-white/70 text-brand-4" variant="outline">Command centre</Badge><h1 className="mt-4 font-serif text-4xl tracking-[-.05em] text-brand sm:text-5xl">Marketplace, at a glance.</h1><p className="mt-4 text-sm leading-6 text-brand-light">A live view of vendor capacity and customer orders—made for quick decisions.</p></div></section><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({ icon: Icon, label, note, value }) => <Card className="overflow-hidden rounded-[22px] border-[#e4e9df] bg-white shadow-none" key={label}><CardContent className="relative p-5"><span className="absolute right-0 top-0 size-16 rounded-bl-[32px] bg-[#f7faf4]" /><div className="relative flex items-center justify-between"><span className="flex size-10 items-center justify-center rounded-full bg-brand-yellow-bg text-brand-3"><Icon size={19} weight="fill" /></span><strong className="text-2xl tracking-[-.05em] text-brand">{value}</strong></div><p className="mt-5 text-sm font-semibold text-brand">{label}</p><p className="mt-1 text-xs text-brand-gray-3">{note}</p></CardContent></Card>)}</section><section className="grid gap-6 xl:grid-cols-[1.18fr_.82fr]"><Card className="rounded-[26px] border-[#e4e9df] bg-white shadow-none"><CardContent className="p-6"><p className="text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Order pulse</p><h2 className="mt-1 text-xl font-bold text-brand">Where orders are now</h2><DashboardBars data={[{ key: "pending", label: "Pending", value: orders.filter((order) => order.status === "pending").length, color: "var(--brand-orange)" }, { key: "confirmed", label: "Confirmed", value: confirmed, color: "var(--brand-3)" }, { key: "delivered", label: "Delivered", value: delivered, color: "var(--brand-2)" }]} /></CardContent></Card><Card className="rounded-[26px] border-[#e4e9df] bg-white shadow-none"><CardContent className="p-6"><p className="text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Vendor mix</p><h2 className="mt-1 text-xl font-bold text-brand">Shop approvals</h2><DashboardDonut valueLabel="vendors" data={[{ key: "active", label: "Active", value: active, color: "var(--brand-2)" }, { key: "pending", label: "Pending", value: pending, color: "var(--brand-orange)" }, { key: "other", label: "Other", value: Math.max(vendors.length - active - pending, 0), color: "var(--brand-gray-3)" }]} /></CardContent></Card></section></div>
}

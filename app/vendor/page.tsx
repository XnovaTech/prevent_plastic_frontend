"use client"

import {
  ArrowRight,
  Package,
  Plus,
  ShoppingBagOpen,
  TrendUp,
} from "@phosphor-icons/react/dist/ssr"

import { Badge } from "@/components/ui/badge"
import { LinkButton } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useVendorOrders } from "@/hooks/useOrders"
import { useProducts } from "@/hooks/useProducts"
import { DashboardBars, DashboardDonut } from "@/components/dashboard/dashboardCharts"

export default function VendorPage() {
  const { orders } = useVendorOrders()
  const { products } = useProducts()
  const activeProducts = products.filter((product) => product.status === "active")
  const pendingOrders = orders.filter((order) => order.status === "pending").length
  const confirmedOrders = orders.filter((order) => order.status === "confirmed").length
  const deliveredOrders = orders.filter((order) => order.status === "delivered").length
  const orderValue = orders.reduce((total, order) => total + Number(order.grand_total), 0)
  const largestStatusCount = Math.max(orders.length, 1)
  const stats = [
    { label: "Products", value: String(products.length), note: `${activeProducts.length} active`, icon: TrendUp },
    { label: "Active products", value: String(activeProducts.length), note: `${products.length - activeProducts.length} need attention`, icon: Package },
    { label: "Orders", value: String(orders.length), note: `${pendingOrders} to confirm`, icon: ShoppingBagOpen },
  ]
  return (
    <div className="mx-auto max-w-[1280px]">
      <section className="relative overflow-hidden rounded-[28px] bg-[#edf5e9] px-6 py-7 sm:px-8 sm:py-9">
        <div className="absolute -top-16 right-10 size-40 rounded-full bg-white/50" />
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <Badge
              className="border-0 bg-white/70 text-brand-4"
              variant="outline"
            >
              Your shop is active
            </Badge>
            <h2 className="mt-4 font-serif text-4xl leading-[1.02] tracking-[-0.05em] text-brand sm:text-5xl">
              Make your good finds easy to love.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-6 text-brand-light">
              Add a new piece, keep your shop fresh, and see how your community
              is finding you.
            </p>
          </div>
          <LinkButton
            href="/vendor/products/new"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-2 px-5 text-xs font-bold text-white transition-transform hover:-translate-y-0.5"
            size="lg"
          >
            <Plus size={17} weight="bold" /> Add product
          </LinkButton>
        </div>
      </section>
      <section
        className="mt-7 grid gap-4 sm:grid-cols-3"
        aria-label="Vendor statistics"
      >
        {stats.map(({ icon: Icon, label, note, value }) => (
          <Card
            className="gap-0 rounded-[22px] border border-[#e4e9df] bg-white shadow-none"
            key={label}
            size="sm"
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="flex size-9 items-center justify-center rounded-full bg-brand-yellow-bg text-brand-3">
                  <Icon size={18} weight="fill" />
                </span>
                <span className="text-2xl font-bold tracking-[-0.04em] text-brand">
                  {value}
                </span>
              </div>
              <p className="mt-5 text-sm font-semibold text-brand-5">{label}</p>
              <p className="mt-1 text-xs text-brand-gray-3">{note}</p>
            </CardContent>
          </Card>
        ))}
      </section>
      <section className="mt-8 grid gap-6 xl:grid-cols-[1.18fr_.82fr]">
        <Card className="rounded-[26px] border border-[#e4e9df] bg-white shadow-none"><CardContent className="p-6"><p className="text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Order pulse</p><h2 className="mt-1 text-xl font-bold text-brand">Your fulfilment flow</h2><DashboardBars data={[{ key: "pending", label: "Pending", value: pendingOrders, color: "var(--brand-orange)" }, { key: "confirmed", label: "Confirmed", value: confirmedOrders, color: "var(--brand-3)" }, { key: "delivered", label: "Delivered", value: deliveredOrders, color: "var(--brand-2)" }]} /></CardContent></Card>
        <Card className="rounded-[26px] border border-[#e4e9df] bg-white shadow-none"><CardContent className="p-6"><p className="text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Catalogue health</p><h2 className="mt-1 text-xl font-bold text-brand">Your listings</h2><DashboardDonut valueLabel="products" data={[{ key: "active", label: "Active", value: activeProducts.length, color: "var(--brand-2)" }, { key: "attention", label: "Need attention", value: products.length - activeProducts.length, color: "var(--brand-orange)" }]} /></CardContent></Card>
      </section>
      <section className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="rounded-[24px] border border-[#e4e9df] bg-white shadow-none">
          <div className="flex items-center justify-between border-b border-[#edf0ea] px-6 py-5">
            <div>
              <p className="text-[10px] font-bold tracking-[0.14em] text-brand-gray-3 uppercase">
                Live fulfilment
              </p>
              <h2 className="mt-1 text-lg font-bold text-brand">
                Order progress
              </h2>
            </div>
            <Badge variant="outline">{orders.length} total</Badge>
          </div>
          <CardContent className="p-6">
            <div className="space-y-5">
              {[{ label: "Pending", value: pendingOrders, color: "bg-brand-orange" }, { label: "Confirmed", value: confirmedOrders, color: "bg-brand-3" }, { label: "Delivered", value: deliveredOrders, color: "bg-brand-2" }].map(({ label, value, color }) => <div key={label}><div className="mb-2 flex items-center justify-between text-sm"><span className="font-medium text-brand">{label}</span><span className="text-brand-gray-3">{value}</span></div><div className="h-2 overflow-hidden rounded-full bg-[#edf0ea]"><div className={`h-full rounded-full ${color}`} style={{ width: `${(value / largestStatusCount) * 100}%` }} /></div></div>)}
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-[24px] border border-[#e4e9df] bg-white shadow-none">
          <CardContent className="p-6">
            <p className="text-[10px] font-bold tracking-[0.14em] text-brand-gray-3 uppercase">
              Shop performance
            </p>
            <h2 className="mt-1 text-lg font-bold text-brand">
              {`Ks ${orderValue.toLocaleString()}`} in order value.
            </h2>
            <p className="mt-3 text-sm leading-6 text-brand-light">
              Your latest orders and product count are updated directly from
              your marketplace data.
            </p>
            <LinkButton
              className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-brand-3 hover:text-brand-orange"
              href="/vendor/products"
              variant="ghost"
            >
              Manage products <ArrowRight size={15} />
            </LinkButton>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

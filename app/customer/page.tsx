"use client"

import { Heart, Package, ShoppingBagOpen, Truck } from "@phosphor-icons/react/dist/ssr"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { useCart } from "@/hooks/useCart"
import { useCustomerOrders } from "@/hooks/useOrders"
import { useCustomerSales } from "@/hooks/useOrders"
import { useProducts } from "@/hooks/useProducts"
import { useWishlist } from "@/hooks/useWishlist"
import { DashboardBars, DashboardDonut } from "@/components/dashboard/dashboardCharts"

export default function CustomerPage() {
  const { cart } = useCart()
  const { orders } = useCustomerOrders()
  const { sales } = useCustomerSales()
  const { products } = useProducts()
  const { items: wishlist } = useWishlist()
  const vendorOrders = orders.flatMap((order) => order.vendor_orders)
  const delivered = vendorOrders.filter((order) => order.shipment?.status === "delivered").length
  const pickedUp = vendorOrders.filter((order) => order.shipment?.status === "picked_up").length
  const awaitingDelivery = vendorOrders.length - delivered - pickedUp
  const totalSpent = orders.reduce((total, order) => total + Number(order.grand_total), 0)
  const largestDeliveryCount = Math.max(vendorOrders.length, 1)
  const cards = [
    { label: "Orders", value: orders.length, note: `${orders.filter((order) => order.status !== "delivered").length} in progress`, icon: Package },
    { label: "Wishlist", value: wishlist.length, note: "Saved for later", icon: Heart },
    { label: "Your bag", value: cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0, note: "Item(s) ready", icon: ShoppingBagOpen },
    { label: "Your listings", value: products.length, note: `${products.filter((product) => product.status === "active").length} live`, icon: Package },
    { label: "Your sales", value: sales.length, note: `${sales.filter((sale) => sale.status === "pending").length} need review`, icon: Truck },
  ]

  return (
    <div className="mx-auto max-w-[1280px]">
      <section className="rounded-[28px] bg-[#f0eef8] px-6 py-8 sm:px-8">
        <Badge className="border-0 bg-white/70 text-brand-4" variant="outline">
          Your saved corner
        </Badge>
        <h2 className="mt-4 max-w-xl font-serif text-4xl leading-[1.02] tracking-[-0.05em] text-brand sm:text-5xl">
          Keep the good finds close.
        </h2>
        <p className="mt-4 max-w-lg text-sm leading-6 text-brand-light">
          Follow your orders, revisit saved pieces, and keep discovering useful
          things.
        </p>
      </section>
      <section
        className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
        aria-label="Customer shortcuts"
      >
        {cards.map(({ icon: Icon, label, note, value }) => (
          <Card
            className="rounded-[22px] border border-[#e4e9df] bg-white shadow-none"
            key={label}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between"><span className="flex size-10 items-center justify-center rounded-full bg-brand-yellow-bg text-brand-3"><Icon size={19} weight="fill" /></span><strong className="text-2xl tracking-[-.04em] text-brand">{value}</strong></div>
              <p className="mt-5 text-sm font-semibold text-brand">{label}</p>
              <p className="mt-1 text-xs text-brand-gray-3">{note}</p>
            </CardContent>
          </Card>
        ))}
      </section>
      <section className="mt-8 grid gap-6 xl:grid-cols-[1.18fr_.82fr]">
        <Card className="rounded-[26px] border border-[#e4e9df] bg-white shadow-none"><CardContent className="p-6"><p className="text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Delivery pulse</p><h2 className="mt-1 text-xl font-bold text-brand">Your orders in motion</h2><DashboardBars data={[{ key: "awaiting", label: "Awaiting", value: awaitingDelivery, color: "var(--brand-orange)" }, { key: "picked", label: "Picked up", value: pickedUp, color: "var(--brand-3)" }, { key: "delivered", label: "Delivered", value: delivered, color: "var(--brand-2)" }]} /></CardContent></Card>
        <Card className="rounded-[26px] border border-[#e4e9df] bg-white shadow-none"><CardContent className="p-6"><p className="text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Your marketplace</p><h2 className="mt-1 text-xl font-bold text-brand">Good things kept</h2><DashboardDonut valueLabel="saved items" data={[{ key: "orders", label: "Orders", value: orders.length, color: "var(--brand-2)" }, { key: "wishlist", label: "Wishlist", value: wishlist.length, color: "var(--brand-orange)" }, { key: "bag", label: "Bag", value: cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0, color: "var(--brand-3)" }]} /></CardContent></Card>
      </section>
      <section className="mt-8 grid gap-6 xl:grid-cols-[1.15fr_.85fr]">
        <Card className="rounded-[24px] border border-[#e4e9df] bg-white shadow-none"><CardContent className="p-6"><p className="text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Delivery progress</p><h2 className="mt-1 text-lg font-bold text-brand">Your orders in motion</h2><div className="mt-6 space-y-5">{[{ label: "Awaiting delivery", value: awaitingDelivery, color: "bg-brand-orange" }, { label: "Picked up", value: pickedUp, color: "bg-brand-3" }, { label: "Delivered", value: delivered, color: "bg-brand-2" }].map(({ label, value, color }) => <div key={label}><div className="mb-2 flex justify-between text-sm"><span className="font-medium text-brand">{label}</span><span className="text-brand-gray-3">{value}</span></div><div className="h-2 overflow-hidden rounded-full bg-[#edf0ea]"><div className={`h-full rounded-full ${color}`} style={{ width: `${(value / largestDeliveryCount) * 100}%` }} /></div></div>)}</div></CardContent></Card>
        <Card className="rounded-[24px] border border-[#e4e9df] bg-white shadow-none"><CardContent className="p-6"><span className="flex size-10 items-center justify-center rounded-full bg-brand-yellow-bg text-brand-3"><Truck size={19} weight="fill" /></span><p className="mt-5 text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Marketplace activity</p><h2 className="mt-1 text-lg font-bold text-brand">Ks {totalSpent.toLocaleString()} spent</h2><p className="mt-3 text-sm leading-6 text-brand-light">This total and your delivery progress are calculated from your real order history.</p></CardContent></Card>
      </section>
    </div>
  )
}

"use client"

import { useEffect, useMemo, useState } from "react"
import { CheckCircle, Package } from "@phosphor-icons/react"
import { Button, LinkButton } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { useCustomerSales } from "@/hooks/useOrders"
import { notifyError, notifySuccess } from "@/lib/notifications"

const money = (value: string) => `Ks ${Number(value).toLocaleString()}`
const field = "h-11 rounded-[14px] border-[#dfe6dc] bg-white text-brand"

export default function CustomerSalesPage() {
  const [search, setSearch] = useState("")
  const [buyerId, setBuyerId] = useState("")
  const [status, setStatusFilter] = useState("")
  const filters = useMemo(() => ({
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(buyerId ? { buyer_id: buyerId } : {}),
    ...(status ? { status } : {}),
  }), [buyerId, search, status])
  const { sales, isLoading, error, update, isUpdating } = useCustomerSales(filters)
  const buyers = useMemo(() => Array.from(new Map(
    sales.flatMap((sale) => sale.order?.customer ? [[String(sale.order.customer.id), sale.order.customer.name] as const] : [])
  ).entries()), [sales])
  useEffect(() => { if (error) notifyError(error) }, [error])
  if (isLoading) return <Skeleton className="h-[420px] w-full rounded-[26px]" />

  async function setStatus(id: number, status: "confirmed" | "delivered") {
    try {
      await update({ id, status })
      notifySuccess(status === "confirmed" ? "Sale confirmed." : "Sale marked delivered.")
    } catch (requestError) {
      notifyError(requestError)
    }
  }

  return <div className="mx-auto max-w-6xl">
    <p className="text-[10px] font-bold tracking-[.16em] text-brand-gray-3 uppercase">Your sales</p>
    <div className="mt-2 flex flex-wrap items-end justify-between gap-4"><div><h2 className="font-serif text-4xl tracking-[-.05em] text-brand">Sales to prepare.</h2><p className="mt-2 text-sm text-brand-light">Only orders for products you own appear here.</p></div><LinkButton href="/customer/products/new"><Package size={17} /> Create product</LinkButton></div>
    <Card className="mt-7 rounded-[22px] border-[#e3e9df] bg-white p-4 shadow-none">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <Input aria-label="Search sales" className={field} onChange={(event) => setSearch(event.target.value)} placeholder="Search order, buyer, or product" type="search" value={search} />
        <Select aria-label="Filter sales by buyer" className="w-full" onSelectionChange={(key) => setBuyerId(key === "all" ? "" : String(key))} selectedKey={buyerId || "all"}>
          <SelectTrigger className={`${field} w-full px-3.5`}><SelectValue /></SelectTrigger>
          <SelectContent className="rounded-[18px] border border-[#dfe6dc] bg-white text-brand shadow-[0_18px_45px_-28px_rgba(27,65,56,0.45)]"><SelectItem id="all">All buyers</SelectItem>{buyers.map(([id, name]) => <SelectItem id={id} key={id}>{name}</SelectItem>)}</SelectContent>
        </Select>
        <Select aria-label="Filter sales by status" className="w-full" onSelectionChange={(key) => setStatusFilter(key === "all" ? "" : String(key))} selectedKey={status || "all"}>
          <SelectTrigger className={`${field} w-full px-3.5`}><SelectValue /></SelectTrigger>
          <SelectContent className="rounded-[18px] border border-[#dfe6dc] bg-white text-brand shadow-[0_18px_45px_-28px_rgba(27,65,56,0.45)]"><SelectItem id="all">All statuses</SelectItem><SelectItem id="pending">Pending</SelectItem><SelectItem id="confirmed">Confirmed</SelectItem><SelectItem id="delivered">Delivered</SelectItem></SelectContent>
        </Select>
      </div>
    </Card>
    <div className="mt-4 space-y-4">{sales.length ? sales.map((sale) => <Card className="rounded-[24px] border-[#e4e9df] bg-white shadow-none" key={sale.id}><CardContent className="p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-bold tracking-[.14em] text-brand-gray-3 uppercase">Customer order</p><p className="mt-1 font-semibold text-brand">{sale.order?.order_number ?? sale.vendor_order_number}</p><p className="mt-2 text-sm text-brand-light">Buyer: {sale.order?.customer?.name ?? "Customer"}</p></div><div className="text-right"><p className="font-semibold capitalize text-brand">{sale.status.replaceAll("_", " ")}</p><p className="mt-1 text-sm text-brand-light">{money(sale.grand_total)}</p></div></div><div className="mt-5 divide-y divide-[#edf0ea] border-y border-[#edf0ea]">{sale.items.map((item) => <div className="flex justify-between gap-4 py-3 text-sm" key={item.id}><span className="font-medium text-brand">{item.product_name} <span className="text-brand-gray-3">× {item.quantity}</span></span><span className="font-semibold text-brand">{money(item.line_total)}</span></div>)}</div><div className="mt-5 flex flex-wrap justify-end gap-2">{sale.status === "pending" ? <Button isDisabled={isUpdating} onPress={() => void setStatus(sale.id, "confirmed")} size="sm"><CheckCircle size={16} /> Confirm order</Button> : null}{sale.status === "confirmed" ? <Button isDisabled={isUpdating} onPress={() => void setStatus(sale.id, "delivered")} size="sm"><CheckCircle size={16} /> Mark delivered</Button> : null}</div></CardContent></Card>) : <Card className="rounded-[24px] border-[#e4e9df] bg-white shadow-none"><CardContent className="p-10 text-center text-sm text-brand-gray-3">No sales match your filters.</CardContent></Card>}</div>
  </div>
}

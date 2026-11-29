"use client"

import { CaretDown } from "@phosphor-icons/react"
import Link from "next/link"
import { useState } from "react"

import { Card } from "@/components/ui/card"
import { useCustomerOrders } from "@/hooks/useOrders"

export function CustomerDeliveryManagement() {
  const { isLoading, orders } = useCustomerOrders()
  const [expandedShipmentId, setExpandedShipmentId] = useState<number | null>(null)
  const deliveries = orders.flatMap((order) => order.vendor_orders.map((vendorOrder) => ({ order, vendorOrder })))

  if (isLoading) return <p className="text-sm text-brand-gray-3">Loading deliveries…</p>

  return <div className="mx-auto max-w-5xl space-y-6">
    <div><p className="text-[10px] font-bold tracking-[.16em] text-brand-gray-3 uppercase">Your deliveries</p><h1 className="mt-2 font-serif text-4xl tracking-[-.05em] text-brand">Delivery management.</h1><p className="mt-2 text-sm text-brand-light">Follow each vendor’s delivery from assignment to arrival.</p></div>
    {deliveries.length === 0 ? <Card className="rounded-[26px] border-[#e3e9df] bg-white p-6 text-sm text-brand-gray-3 shadow-none">No deliveries yet.</Card> : <div className="space-y-4">{deliveries.map(({ order, vendorOrder }) => {
      const shipment = vendorOrder.shipment
      const status = shipment?.status === "picked_up" ? "Picked up" : shipment?.status === "delivered" ? "Delivered" : shipment ? "Delivery assigned" : "Awaiting delivery"
      const isExpanded = expandedShipmentId === vendorOrder.id
      return <Card className="rounded-[26px] border-[#e3e9df] bg-white p-6 shadow-none" key={vendorOrder.id}><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-bold tracking-[.16em] text-brand-gray-3 uppercase">Order</p><Link className="mt-1 block font-semibold text-brand hover:text-brand-3" href={`/customer/orders/${order.id}`}>{order.order_number}</Link><p className="mt-2 text-sm text-brand-light">{vendorOrder.vendor?.display_name ?? "Local seller"}</p></div><div className="flex flex-wrap items-center justify-end gap-3 text-right"><p className="text-sm font-semibold text-brand">{status}</p><button aria-expanded={isExpanded} className="inline-flex h-9 items-center gap-1 rounded-full bg-brand-2 px-3 text-[11px] font-semibold text-white transition-colors hover:bg-brand-3" onClick={() => setExpandedShipmentId((current) => current === vendorOrder.id ? null : vendorOrder.id)} type="button">{isExpanded ? "Hide progress" : "View progress"}<CaretDown aria-hidden="true" className={isExpanded ? "rotate-180 transition-transform" : "transition-transform"} size={14} /></button></div></div>{isExpanded ? shipment ? <div className="mt-5 rounded-2xl bg-[#f7f9f4] p-4 text-sm text-brand-light"><p className="font-semibold text-brand">{shipment.carrier_name || "Carrier pending"}{shipment.tracking_number ? ` · ${shipment.tracking_number}` : ""}</p>{shipment.estimated_delivery_at ? <p className="mt-1">Expected: {new Date(shipment.estimated_delivery_at).toLocaleString()}</p> : null}<ol className="mt-4 space-y-3 border-l border-[#cfe0cf] pl-4">{shipment.history.map((entry) => <li className="relative" key={entry.id}><span className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-brand-2" /><p className="font-semibold capitalize text-brand">{entry.status.replaceAll("_", " ")}</p><p className="text-xs text-brand-gray-3">{new Date(entry.created_at).toLocaleString()}</p>{entry.note ? <p className="mt-1">{entry.note}</p> : null}</li>)}</ol></div> : <p className="mt-5 text-sm text-brand-gray-3">The vendor will assign delivery after confirming this order.</p> : null}</Card>
    })}</div>}
  </div>
}

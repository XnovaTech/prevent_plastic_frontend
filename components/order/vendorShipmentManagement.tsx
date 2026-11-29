"use client"

import { CaretDown } from "@phosphor-icons/react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectEmpty, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ThemedDateTimePicker } from "@/components/ui/themedDatePicker"
import { useShipments, useVendorOrders } from "@/hooks/useOrders"
import { notifyError, notifySuccess } from "@/lib/notifications"
import type { ShipmentStatus } from "@/types/order"

const field = "h-11 rounded-[14px] border-[#dfe6dc] bg-white text-brand"

export function VendorShipmentManagement({ mode }: { mode: "create" | "list" }) {
  const { orders } = useVendorOrders()
  const [search, setSearch] = useState("")
  const [customerId, setCustomerId] = useState("")
  const [status, setStatus] = useState("")
  const [expandedShipmentId, setExpandedShipmentId] = useState<number | null>(null)
  const shipmentFilters = {
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(customerId ? { customer_id: customerId } : {}),
    ...(status ? { status } : {}),
  }
  const { shipments, isLoading, create, isCreating, update, isUpdating } = useShipments(shipmentFilters)
  const [form, setForm] = useState({ vendor_order_id: "", carrier_name: "", tracking_number: "", delivery_contact_name: "", delivery_contact_phone: "", estimated_delivery_at: "", delivery_note: "" })
  const availableOrders = orders.filter((order) => !order.shipment?.id && order.status === "confirmed")
  const customers = Array.from(new Map(orders.flatMap((order) => order.order?.customer ? [[String(order.order.customer.id), order.order.customer.name] as const] : [])).entries())
  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }))
  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!form.vendor_order_id) return notifyError("Choose a vendor order for this shipment.")
    try {
      await create({ ...form, vendor_order_id: Number(form.vendor_order_id), estimated_delivery_at: form.estimated_delivery_at || undefined })
      setForm({ vendor_order_id: "", carrier_name: "", tracking_number: "", delivery_contact_name: "", delivery_contact_phone: "", estimated_delivery_at: "", delivery_note: "" })
      notifySuccess("Shipment created.")
    } catch (error) { notifyError(error) }
  }

  return <div className="mx-auto max-w-5xl space-y-6">
    <div><p className="text-[10px] font-bold tracking-[.16em] text-brand-gray-3 uppercase">Fulfilment</p><h1 className="mt-2 font-serif text-4xl tracking-[-.05em] text-brand">Shipment management.</h1></div>
    {mode === "create" ? <Card className="rounded-[26px] border-[#e3e9df] bg-white p-6 shadow-none"><h2 className="font-semibold text-brand">Create shipment</h2><p className="mt-1 text-sm text-brand-light">Select a vendor order and assign its delivery.</p><form className="mt-5 grid gap-4 md:grid-cols-2" noValidate onSubmit={submit}>
      <div className="md:col-span-2"><Label htmlFor="vendor-order">Order number</Label><Select aria-label="Order number" onSelectionChange={(key) => set("vendor_order_id", String(key))} selectedKey={form.vendor_order_id || null}><SelectTrigger className={field + " mt-2 w-full px-3.5"} id="vendor-order"><SelectValue>{({ selectedText }) => selectedText || "Select a confirmed order"}</SelectValue></SelectTrigger><SelectContent className="rounded-[18px] border border-[#dfe6dc] bg-white text-brand shadow-[0_18px_45px_-28px_rgba(27,65,56,0.45)]">{availableOrders.map((order) => <SelectItem id={String(order.id)} key={order.id}>{order.order?.order_number ?? order.vendor_order_number}</SelectItem>)}<SelectEmpty>No confirmed orders are available to assign.</SelectEmpty></SelectContent></Select></div>
      <div><Label htmlFor="carrier">Carrier</Label><Input className={field + " mt-2"} id="carrier" onChange={(event) => set("carrier_name", event.target.value)} value={form.carrier_name} /></div>
      <div><Label htmlFor="tracking">Tracking number</Label><Input className={field + " mt-2"} id="tracking" onChange={(event) => set("tracking_number", event.target.value)} value={form.tracking_number} /></div>
      <div><Label htmlFor="contact-name">Delivery contact</Label><Input className={field + " mt-2"} id="contact-name" onChange={(event) => set("delivery_contact_name", event.target.value)} value={form.delivery_contact_name} /></div>
      <div><Label htmlFor="contact-phone">Delivery phone</Label><Input className={field + " mt-2"} id="contact-phone" onChange={(event) => set("delivery_contact_phone", event.target.value)} value={form.delivery_contact_phone} /></div>
      <div><Label htmlFor="eta">Estimated delivery</Label><ThemedDateTimePicker ariaLabel="Estimated delivery" className="mt-2" id="eta" onChange={(value) => set("estimated_delivery_at", value)} placeholder="Choose delivery date and time" value={form.estimated_delivery_at} /></div>
      <div className="md:col-span-2"><Label htmlFor="note">Delivery note</Label><Textarea className="mt-2 border-[#dfe6dc] bg-white text-brand" id="note" onChange={(event) => set("delivery_note", event.target.value)} value={form.delivery_note} /></div>
      <Button isDisabled={isCreating} type="submit">{isCreating ? "Creating…" : "Create shipment"}</Button>
    </form></Card> : null}
    {mode === "list" ? <section aria-labelledby="shipment-list-heading" className="space-y-4">
      <div><p className="text-[10px] font-bold tracking-[.16em] text-brand-gray-3 uppercase">Assigned deliveries</p><h2 className="mt-1 font-semibold text-brand" id="shipment-list-heading">Shipment list</h2></div>
      <Card className="rounded-[22px] border-[#e3e9df] bg-white p-4 shadow-none"><div className="grid gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]"><Input aria-label="Search shipments" className={field} onChange={(event) => setSearch(event.target.value)} placeholder="Search order, customer, carrier, or tracking" type="search" value={search} /><Select aria-label="Filter shipments by customer" className="w-full" onSelectionChange={(key) => setCustomerId(key === "all" ? "" : String(key))} selectedKey={customerId || "all"}><SelectTrigger className={`${field} w-full px-3.5`}><SelectValue /></SelectTrigger><SelectContent className="rounded-[18px] border border-[#dfe6dc] bg-white text-brand shadow-[0_18px_45px_-28px_rgba(27,65,56,0.45)]"><SelectItem id="all">All customers</SelectItem>{customers.map(([id, name]) => <SelectItem id={id} key={id}>{name}</SelectItem>)}</SelectContent></Select><Select aria-label="Filter shipments by status" className="w-full" onSelectionChange={(key) => setStatus(key === "all" ? "" : String(key))} selectedKey={status || "all"}><SelectTrigger className={`${field} w-full px-3.5`}><SelectValue /></SelectTrigger><SelectContent className="rounded-[18px] border border-[#dfe6dc] bg-white text-brand shadow-[0_18px_45px_-28px_rgba(27,65,56,0.45)]"><SelectItem id="all">All statuses</SelectItem><SelectItem id="confirmed">Confirmed orders</SelectItem><SelectItem id="pending">Pending</SelectItem><SelectItem id="picked_up">Picked up</SelectItem><SelectItem id="delivered">Delivered</SelectItem></SelectContent></Select></div></Card>
      {isLoading ? <p className="text-sm text-brand-gray-3">Loading shipments…</p> : shipments.length === 0 ? <Card className="rounded-[26px] border-[#e3e9df] bg-white p-6 text-sm text-brand-gray-3 shadow-none">No shipment has been assigned yet.</Card> : <div className="space-y-4">{shipments.map((shipment) => {
        const matchedVendorOrder = orders.find((order) => order.id === shipment.vendor_order_id)
        const vendorOrder = matchedVendorOrder
          ? { ...matchedVendorOrder, vendor_order_number: matchedVendorOrder.order?.order_number ?? matchedVendorOrder.vendor_order_number }
          : undefined
        const statuses: ShipmentStatus[] = shipment.status === "pending" ? ["picked_up"] : shipment.status === "picked_up" ? ["delivered"] : []
        const statusLabel = shipment.status === "pending" ? "Delivery assigned" : shipment.status === "picked_up" ? "Picked up" : "Delivered"
        const isExpanded = expandedShipmentId === shipment.id
        if (Number.isFinite(shipment.id)) return <Card className="rounded-[26px] border-[#e3e9df] bg-white p-6 shadow-none" key={shipment.id}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold tracking-[.16em] text-brand-gray-3 uppercase">Vendor order</p>
              <h3 className="mt-1 font-semibold text-brand">{vendorOrder?.vendor_order_number ?? "Order unavailable"}</h3>
              <p className="mt-2 text-sm text-brand-light">{shipment.carrier_name || "Carrier pending"}{shipment.tracking_number ? ` - ${shipment.tracking_number}` : ""}</p>
              <p className="mt-1 text-sm text-brand-light">{shipment.delivery_contact_name || "No delivery contact"}{shipment.delivery_contact_phone ? ` - ${shipment.delivery_contact_phone}` : ""}</p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <div className="flex flex-wrap items-center justify-end gap-3">
                <p className="text-sm font-semibold text-brand">{statusLabel}</p>
                <Button aria-expanded={isExpanded} className="h-9 rounded-full bg-brand-2 px-3 text-[11px] font-semibold text-white hover:bg-brand-3" onPress={() => setExpandedShipmentId((current) => current === shipment.id ? null : shipment.id)} size="sm">
                  {isExpanded ? "Hide progress" : "View progress"}
                  <CaretDown aria-hidden="true" className={isExpanded ? "rotate-180 transition-transform" : "transition-transform"} size={14} />
                </Button>
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                {statuses.map((nextStatus) => <Button isDisabled={isUpdating} key={nextStatus} onPress={() => void update({ id: shipment.id, status: nextStatus, status_note: "Shipment status updated by vendor." }).then(() => notifySuccess("Shipment status updated.")).catch(notifyError)} size="sm" variant="outline">{nextStatus === "picked_up" ? "Mark picked up" : "Mark delivered"}</Button>)}
              </div>
            </div>
          </div>
          {isExpanded ? <div className="mt-5 border-t border-[#e3e9df] pt-4">
            <p className="text-sm font-semibold text-brand">Tracking history</p>
            <ol className="mt-3 space-y-3">
              {shipment.history.map((entry) => <li className="text-sm text-brand-light" key={entry.id}>
                <span className="font-semibold capitalize text-brand">{entry.status === "pending" ? "Delivery assigned" : entry.status === "picked_up" ? "Picked up" : entry.status.replaceAll("_", " ")}</span>
                <span> - {new Date(entry.created_at).toLocaleString()}</span>
                {entry.note ? <p className="mt-1">{entry.note}</p> : null}
              </li>)}
            </ol>
          </div> : null}
        </Card>
        return <Card className="rounded-[26px] border-[#e3e9df] bg-white p-6 shadow-none" key={shipment.id}><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-bold tracking-[.16em] text-brand-gray-3 uppercase">Vendor order</p><h3 className="mt-1 font-semibold text-brand">{vendorOrder?.vendor_order_number ?? "Order unavailable"}</h3><p className="mt-2 text-sm text-brand-light">{shipment.carrier_name || "Carrier pending"}{shipment.tracking_number ? ` · ${shipment.tracking_number}` : ""}</p><p className="mt-1 text-sm text-brand-light">{shipment.delivery_contact_name || "No delivery contact"}{shipment.delivery_contact_phone ? ` · ${shipment.delivery_contact_phone}` : ""}</p></div><div className="flex flex-wrap gap-2">{statuses.map((status) => <Button isDisabled={isUpdating || status === shipment.status} key={status} onPress={() => void update({ id: shipment.id, status, status_note: "Shipment status updated by vendor." }).then(() => notifySuccess("Shipment status updated.")).catch(notifyError)} size="sm" variant={status === shipment.status ? "default" : "outline"}>{status === "pending" ? "Delivery assigned" : status === "picked_up" ? "Picked up" : "Delivered"}</Button>)}</div></div><div className="mt-5 border-t border-[#e3e9df] pt-4"><p className="text-sm font-semibold text-brand">Tracking history</p><ol className="mt-3 space-y-3">{shipment.history.map((entry) => <li className="text-sm text-brand-light" key={entry.id}><span className="font-semibold capitalize text-brand">{entry.status === "pending" ? "Delivery assigned" : entry.status === "picked_up" ? "Picked up" : entry.status.replaceAll("_", " ")}</span><span> · {new Date(entry.created_at).toLocaleString()}</span>{entry.note ? <p className="mt-1">{entry.note}</p> : null}</li>)}</ol></div></Card>
      })}</div>}
    </section> : null}
  </div>
}

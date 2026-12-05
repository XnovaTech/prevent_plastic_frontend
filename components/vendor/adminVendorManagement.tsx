"use client"

import { useState } from "react"
import { CheckCircle, Eye, Prohibit, Star, XCircle } from "@phosphor-icons/react"

import { Button, LinkButton } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Dialog, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { useVendors } from "@/hooks/useVendors"
import { notifyError, notifySuccess } from "@/lib/notifications"
import { vendorService } from "@/services/vendorService"
import type { Vendor, VendorStatus } from "@/types/vendor"

const statuses: Array<"all" | VendorStatus> = ["all", "pending", "active", "rejected", "suspended"]
const statusLabel: Record<"all" | VendorStatus, string> = { all: "All", pending: "Pending", active: "Approved", rejected: "Rejected", suspended: "Suspended" }

export function AdminVendorManagement() {
  const [status, setStatus] = useState<"all" | VendorStatus>("all")
  const [rejectionReason, setRejectionReason] = useState("")
  const [rejecting, setRejecting] = useState<Vendor | null>(null)
  const [trustedUpdatingId, setTrustedUpdatingId] = useState<number | null>(null)
  const { isLoading, refresh, replaceVendor, vendors } = useVendors(status === "all" ? undefined : status)

  const act = async (action: () => Promise<unknown>, successMessage?: string) => {
    try {
      await action()
      await refresh()
      if (successMessage) notifySuccess(successMessage)
    } catch (error) {
      notifyError(error)
    }
  }

  const toggleTrusted = async (vendor: Vendor) => {
    const previousVendor = vendor
    const isTrusted = !vendor.is_trusted

    setTrustedUpdatingId(vendor.id)
    replaceVendor({ ...vendor, is_trusted: isTrusted })

    try {
      replaceVendor(await vendorService.setTrusted(vendor.id, isTrusted))
      notifySuccess(isTrusted ? "Vendor marked as a trusted shop." : "Trusted shop label removed.")
    } catch (error) {
      replaceVendor(previousVendor)
      notifyError(error)
    } finally {
      setTrustedUpdatingId(null)
    }
  }

  return <div className="mx-auto max-w-6xl">
    <div className="mb-7">
      <div><p className="text-[10px] font-bold tracking-[.16em] text-brand-gray-3 uppercase">Marketplace trust</p><h1 className="mt-2 font-serif text-4xl tracking-[-.05em] text-brand">Vendor applications.</h1></div>
      <div className="mt-6 flex flex-wrap gap-2">{statuses.map((item) => <Button key={item} onPress={() => setStatus(item)} size="sm" variant={status === item ? "default" : "outline"}>{statusLabel[item]}</Button>)}</div>
    </div>
    <Card className="overflow-hidden rounded-[26px] border-[#e3e9df] bg-white p-0 shadow-none">
      {isLoading ? <p className="p-8 text-sm text-brand-gray-3">Loading vendor applications…</p> : vendors.length === 0 ? <p className="p-10 text-center text-sm text-brand-gray-3">No vendors in this status.</p> : <div className="divide-y divide-[#edf0ea]">{vendors.map((vendor) => <div className="p-5" key={vendor.id}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-brand">{vendor.display_name}</p><p className="mt-1 text-xs text-brand-gray-3">{vendor.user?.name ?? "Vendor"} · {vendor.user?.email ?? ""} · {vendor.vendor_type}</p><div className="mt-3 flex flex-wrap gap-2"><Badge className={`border px-2.5 text-xs font-semibold ${vendor.status === "active" ? "border-[#dce8d8] bg-brand-yellow-bg text-brand-3" : vendor.status === "rejected" ? "border-[#f1d3ba] bg-brand-peach-bg text-brand-orange-3" : vendor.status === "suspended" ? "border-border bg-muted text-muted-foreground" : "border-[#dce8d8] bg-[#f7f9f4] text-brand-3"}`} variant="outline">{vendor.status === "pending" ? "Pending review" : vendor.status}</Badge>{vendor.status === "active" && vendor.is_trusted ? <Badge className="border-[#e6d4ab] bg-[#fbf4df] px-2.5 text-xs font-semibold text-[#9a6a23]" variant="outline"><Star size={13} weight="fill" /> Trusted shop</Badge> : null}</div></div><div className="flex flex-wrap gap-2"><LinkButton href={`/admin/vendors/${vendor.id}`} size="sm" variant="outline"><Eye size={15} /> View details</LinkButton>{vendor.status === "pending" ? <><Button onPress={() => void act(() => vendorService.approve(vendor.id), "Vendor approved.")} size="sm"><CheckCircle size={15} /> Approve</Button><Button onPress={() => { setRejecting(vendor); setRejectionReason("") }} size="sm" variant="outline"><XCircle size={15} /> Reject</Button></> : null}{vendor.status === "active" ? <><Button isDisabled={trustedUpdatingId === vendor.id} onPress={() => void toggleTrusted(vendor)} size="sm" variant={vendor.is_trusted ? "default" : "outline"}><Star size={15} weight={vendor.is_trusted ? "fill" : "regular"} /> Trusted {vendor.is_trusted ? "On" : "Off"}</Button><Button onPress={() => void act(() => vendorService.suspend(vendor.id), "Vendor suspended.")} size="sm" variant="outline"><Prohibit size={15} /> Suspend</Button></> : null}</div></div>
      </div>)}</div>}
    </Card>
    {rejecting ? <Dialog isOpen onOpenChange={(open) => !open && setRejecting(null)}><DialogHeader><DialogTitle>Reject {rejecting.display_name}?</DialogTitle><DialogDescription>Tell the vendor what they need to correct.</DialogDescription></DialogHeader><Textarea aria-label="Rejection reason" onChange={(event) => setRejectionReason(event.target.value)} placeholder="Reason for rejection" value={rejectionReason} /><DialogFooter><DialogClose variant="outline">Cancel</DialogClose><Button onPress={() => { if (!rejectionReason.trim()) return notifyError("A rejection reason is required."); void act(async () => { await vendorService.reject(rejecting.id, rejectionReason); setRejecting(null) }) }}>Reject application</Button></DialogFooter></Dialog> : null}
  </div>
}

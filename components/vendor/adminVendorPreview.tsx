"use client"

import Link from "next/link"
import { Eye } from "@phosphor-icons/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useVendor } from "@/hooks/useVendors"
import { notifyError, notifySuccess } from "@/lib/notifications"
import { resolveMediaUrl } from "@/lib/media"
import { vendorService } from "@/services/vendorService"

export function AdminVendorPreview({ vendorId }: { vendorId: number }) {
  const { isLoading, refresh, vendor } = useVendor(vendorId)

  const preview = async (documentId: number) => {
    const previewWindow = window.open("", "_blank")
    try {
      const url = URL.createObjectURL(await vendorService.previewDocument(vendorId, documentId))
      if (previewWindow) previewWindow.location.href = url
      else window.open(url, "_blank")
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (error) {
      previewWindow?.close()
      notifyError(error)
    }
  }

  const verify = async (documentId: number, status: "approved" | "rejected") => {
    try {
      await vendorService.verifyDocument(vendorId, documentId, status, status === "rejected" ? "Document needs correction." : undefined)
      await refresh()
      notifySuccess(status === "approved" ? "Document verified." : "Document declined.")
    } catch (error) {
      notifyError(error)
    }
  }

  if (isLoading || !vendor) return <p className="text-sm text-brand-gray-3">Loading vendor profile…</p>

  return <div className="mx-auto max-w-5xl space-y-6">
    <Link className="text-sm font-semibold text-brand-3 hover:text-brand-orange" href="/admin/vendors">← Back to vendor list</Link>
    <div><p className="text-[10px] font-bold tracking-[.16em] text-brand-gray-3 uppercase">Vendor profile preview</p><h1 className="mt-2 font-serif text-4xl tracking-[-.05em] text-brand">{vendor.display_name}</h1></div>
    <Card className="overflow-hidden rounded-[26px] border-[#e3e9df] bg-white shadow-none">{vendor.cover_image ? <img alt={`${vendor.display_name} cover`} className="h-52 w-full object-cover" src={resolveMediaUrl(vendor.cover_image)} /> : <div className="h-28 bg-[#f5f8f1]" />}<div className="p-6"><div className="flex flex-wrap items-center justify-between gap-5"><div className="flex items-center gap-5">{vendor.logo ? <img alt={`${vendor.display_name} logo`} className="size-20 rounded-2xl border border-[#e3e9df] object-cover" src={resolveMediaUrl(vendor.logo)} /> : <div className="flex size-20 items-center justify-center rounded-2xl bg-[#f5f8f1] text-xs text-brand-gray-3">No logo</div>}<div><h2 className="text-xl font-semibold text-brand">{vendor.display_name}</h2><p className="mt-1 text-sm capitalize text-brand-light">{vendor.vendor_type} seller · {vendor.user?.name}</p></div></div><Badge className="border-[#dce8d8] bg-[#f7f9f4] px-3 py-1 text-brand-3" variant="outline">{vendor.status}</Badge></div><p className="mt-6 whitespace-pre-wrap text-sm leading-6 text-brand-light">{vendor.description || "No shop description supplied."}</p><dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2"><div><dt className="text-brand-gray-3">Contact email</dt><dd className="mt-1 font-medium text-brand">{vendor.contact_email || vendor.user?.email || "—"}</dd></div><div><dt className="text-brand-gray-3">Contact phone</dt><dd className="mt-1 font-medium text-brand">{vendor.contact_phone || vendor.user?.phone || "—"}</dd></div><div><dt className="text-brand-gray-3">Address</dt><dd className="mt-1 font-medium text-brand">{vendor.address || "—"}</dd></div><div><dt className="text-brand-gray-3">Business profile</dt><dd className="mt-1 font-medium text-brand">{vendor.business_profile?.legal_business_name || vendor.business_profile?.contact_person || "—"}</dd></div></dl></div></Card>
    <Card className="rounded-[26px] border-[#e3e9df] bg-white p-6 shadow-none"><h2 className="font-semibold text-brand">Supporting documents</h2>{vendor.documents?.length ? <div className="mt-4 space-y-3">{vendor.documents.map((document) => <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f7f9f4] p-4" key={document.id}><div><p className="font-medium text-brand">{document.original_filename || document.document_type}</p><p className="mt-1 text-xs text-brand-gray-3">{document.document_type} · {document.verification_status}</p></div><div className="flex flex-wrap gap-2"><Button onPress={() => void preview(document.id)} size="sm" variant="outline"><Eye size={15} /> Preview</Button>{document.verification_status !== "approved" ? <Button onPress={() => void verify(document.id, "approved")} size="sm" variant="outline">Verify</Button> : null}{document.verification_status !== "rejected" ? <Button onPress={() => void verify(document.id, "rejected")} size="sm" variant="outline">Decline</Button> : null}</div></div>)}</div> : <p className="mt-2 text-sm text-brand-gray-3">No documents uploaded.</p>}</Card>
  </div>
}

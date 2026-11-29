import { AdminVendorPreview } from "@/components/vendor/adminVendorPreview"

export default async function AdminVendorPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <AdminVendorPreview vendorId={Number(id)} />
}

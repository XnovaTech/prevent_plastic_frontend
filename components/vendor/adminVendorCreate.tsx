"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import { ImageUploader } from "@/components/shared/imageUploader"
import { Button, LinkButton } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useGeolocation } from "@/hooks/useGeolocation"
import { notifyError, notifySuccess } from "@/lib/notifications"
import { vendorService } from "@/services/vendorService"

const field = "h-12 rounded-[14px] border-[#dfe6dc] bg-white px-3.5 text-sm text-brand placeholder:text-[#98a49a]"
const label = "text-xs font-semibold text-brand-5"

export function AdminVendorCreate() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [vendorType, setVendorType] = useState<"individual" | "business">("individual")
  const [logo, setLogo] = useState<File | null>(null)
  const [coverImage, setCoverImage] = useState<File | null>(null)
  const [document, setDocument] = useState<File | null>(null)
  const [certificate, setCertificate] = useState<File | null>(null)
  const [latitude, setLatitude] = useState("")
  const [longitude, setLongitude] = useState("")
  const geolocation = useGeolocation()

  useEffect(() => {
    if (!geolocation.location) return
    setLatitude(geolocation.location.latitude.toFixed(7))
    setLongitude(geolocation.location.longitude.toFixed(7))
  }, [geolocation.location])

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get("password") ?? "")
    const passwordConfirmation = String(form.get("password_confirmation") ?? "")
    if (!document || !String(form.get("display_name") ?? "").trim()) {
      notifyError("Shop name and supporting document are required.")
      return
    }
    if (password !== passwordConfirmation) {
      notifyError("Passwords do not match.")
      return
    }

    setSaving(true)
    try {
      const vendor = await vendorService.createForAdmin({
        name: String(form.get("name") ?? ""), email: String(form.get("email") ?? ""), phone: String(form.get("phone") ?? "") || undefined,
        password, password_confirmation: passwordConfirmation, account_type: "vendor", vendor_type: vendorType,
        display_name: String(form.get("display_name") ?? ""), description: String(form.get("description") ?? "") || undefined,
        contact_email: String(form.get("contact_email") ?? "") || undefined, contact_phone: String(form.get("contact_phone") ?? "") || undefined,
        address: String(form.get("address") ?? "") || undefined, latitude: latitude || undefined, longitude: longitude || undefined, logo, cover_image: coverImage,
        legal_business_name: String(form.get("legal_business_name") ?? "") || undefined, registration_number: String(form.get("registration_number") ?? "") || undefined,
        tax_number: String(form.get("tax_number") ?? "") || undefined, contact_person: String(form.get("contact_person") ?? "") || undefined,
        business_type: String(form.get("business_type") ?? "") || undefined, business_address: String(form.get("business_address") ?? "") || undefined,
        document_type: String(form.get("document_type") ?? "") || "identity_or_business_registration", supporting_document: document,
        certification_name: certificate ? String(form.get("certification_name") ?? "Supporting certification") : undefined, certificate_file: certificate,
      })
      notifySuccess("Vendor account created and sent for review.")
      router.push(`/admin/vendors/${vendor.id}`)
    } catch (error) {
      notifyError(error)
    } finally {
      setSaving(false)
    }
  }

  return <form className="mx-auto max-w-5xl space-y-6" noValidate onSubmit={submit}>
    <div><p className="text-[10px] font-bold tracking-[.16em] text-brand-gray-3 uppercase">Marketplace trust</p><h1 className="mt-2 font-serif text-4xl tracking-[-.05em] text-brand">Create vendor.</h1><p className="mt-2 text-sm text-brand-light">Create a vendor account, shop profile, and its verification record.</p></div>
    <Card className="rounded-[26px] border-[#e3e9df] bg-white p-6 shadow-none"><h2 className="font-semibold text-brand">Account details</h2><div className="mt-5 grid gap-5 md:grid-cols-2">{[["name", "Owner name", "text"], ["email", "Email address", "email"], ["phone", "Phone number", "tel"], ["password", "Temporary password", "password"], ["password_confirmation", "Confirm temporary password", "password"]].map(([name, text, type]) => <div className="flex flex-col gap-2" key={name}><Label className={label} htmlFor={name}>{text}{name !== "phone" ? " *" : ""}</Label><Input className={field} id={name} name={name} required={name !== "phone"} type={type} /></div>)}</div></Card>
    <Card className="rounded-[26px] border-[#e3e9df] bg-white p-6 shadow-none"><h2 className="font-semibold text-brand">Shop details</h2><div className="mt-5 grid gap-5 md:grid-cols-2"><div className="flex flex-col gap-2"><Label className={label} htmlFor="display_name">Shop name *</Label><Input className={field} id="display_name" name="display_name" required /></div><div className="flex flex-col gap-2"><Label className={label}>Vendor type</Label><div className="grid grid-cols-2 gap-2 rounded-[16px] bg-[#f5f8f3] p-1">{(["individual", "business"] as const).map((type) => <Button aria-pressed={vendorType === type} className={vendorType === type ? "bg-white text-brand-3 shadow-sm" : "bg-transparent text-brand-gray-4"} key={type} onPress={() => setVendorType(type)} type="button" variant="ghost">{type === "individual" ? "Individual" : "Business"}</Button>)}</div></div><div className="flex flex-col gap-2"><Label className={label}>Shop logo</Label><ImageUploader label="Add shop logo" onChange={setLogo} value={logo} /></div><div className="flex flex-col gap-2"><Label className={label}>Shop cover</Label><ImageUploader label="Add shop cover" onChange={setCoverImage} value={coverImage} /></div><div className="flex flex-col gap-2 md:col-span-2"><Label className={label} htmlFor="description">Description</Label><Textarea id="description" name="description" /></div>{[["contact_email", "Shop email", "email"], ["contact_phone", "Shop phone", "tel"]].map(([name, text, type]) => <div className="flex flex-col gap-2" key={name}><Label className={label} htmlFor={name}>{text}</Label><Input className={field} id={name} name={name} type={type} /></div>)}<div className="flex flex-col gap-2 md:col-span-2"><Label className={label} htmlFor="address">Shop address</Label><Textarea id="address" name="address" /></div><div className="flex flex-col gap-3 md:col-span-2"><div className="flex flex-wrap items-end justify-between gap-3"><div><Label className={label}>Shop location</Label><p className="mt-1 text-xs text-brand-gray-3">Save the shop coordinates for local discovery.</p></div><Button isDisabled={geolocation.status === "locating"} onPress={geolocation.locate} type="button" variant="outline">{geolocation.status === "locating" ? "Locating…" : "Use my current location"}</Button></div><div className="grid gap-5 sm:grid-cols-2"><div className="flex flex-col gap-2"><Label className={label} htmlFor="latitude">Latitude</Label><Input className={field} id="latitude" name="latitude" onChange={(event) => setLatitude(event.target.value)} placeholder="e.g. 16.8409" value={latitude} /></div><div className="flex flex-col gap-2"><Label className={label} htmlFor="longitude">Longitude</Label><Input className={field} id="longitude" name="longitude" onChange={(event) => setLongitude(event.target.value)} placeholder="e.g. 96.1735" value={longitude} /></div></div></div></div></Card>
    <Card className="rounded-[26px] border-[#e3e9df] bg-white p-6 shadow-none"><h2 className="font-semibold text-brand">Business profile</h2><div className="mt-5 grid gap-5 md:grid-cols-2">{[["legal_business_name", "Legal business name"], ["registration_number", "Registration number"], ["tax_number", "Tax number"], ["contact_person", "Contact person"], ["business_type", "Business type"]].map(([name, text]) => <div className="flex flex-col gap-2" key={name}><Label className={label} htmlFor={name}>{text}</Label><Input className={field} id={name} name={name} /></div>)}<div className="flex flex-col gap-2 md:col-span-2"><Label className={label} htmlFor="business_address">Business address</Label><Textarea id="business_address" name="business_address" /></div></div></Card>
    <Card className="rounded-[26px] border-[#e3e9df] bg-white p-6 shadow-none"><h2 className="font-semibold text-brand">Verification files</h2><div className="mt-5 grid gap-5 md:grid-cols-2"><div className="flex flex-col gap-2"><Label className={label} htmlFor="document_type">Supporting document type *</Label><Input className={field} defaultValue="identity_or_business_registration" id="document_type" name="document_type" required /></div><div className="flex flex-col gap-2"><Label className={label} htmlFor="supporting_document">Supporting document *</Label><Input accept=".pdf,image/jpeg,image/png,image/webp" className={field} id="supporting_document" onChange={(event) => setDocument(event.target.files?.[0] ?? null)} required type="file" /></div><div className="flex flex-col gap-2"><Label className={label} htmlFor="certification_name">Certification name</Label><Input className={field} id="certification_name" name="certification_name" /></div><div className="flex flex-col gap-2"><Label className={label} htmlFor="certificate_file">Certification file</Label><Input accept=".pdf,image/jpeg,image/png,image/webp" className={field} id="certificate_file" onChange={(event) => setCertificate(event.target.files?.[0] ?? null)} type="file" /></div></div></Card>
    <div className="flex justify-end gap-3"><LinkButton href="/admin/vendors" variant="outline">Cancel</LinkButton><Button isDisabled={saving} type="submit">{saving ? "Creating…" : "Create vendor"}</Button></div>
  </form>
}

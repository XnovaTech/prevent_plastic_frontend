"use client"

import { useState, type FormEvent } from "react"
import { EnvelopeSimple, MapPin, PencilSimple, Phone } from "@phosphor-icons/react/dist/ssr"

import { useAddresses } from "@/hooks/useAddresses"
import { useCustomerProfile } from "@/hooks/useCustomerProfile"
import { notifyError, notifySuccess } from "@/lib/notifications"
import { useAuthStore } from "@/stores/authStore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { UserAddress } from "@/types/address"

export function CustomerAddressManager() {
  const { addresses, create, update, isSaving } = useAddresses()
  const user = useAuthStore((state) => state.user)
  const { updateProfile, isSavingProfile } = useCustomerProfile()
  const [editing, setEditing] = useState<UserAddress | null>(null)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isAddressFormOpen, setIsAddressFormOpen] = useState(false)
  const primaryAddress = addresses.find((address) => address.is_default) ?? addresses[0]

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    try {
      const input = {
        label: String(form.get("label") ?? "Home"),
        recipient_name: String(form.get("recipient_name") ?? "") || null,
        recipient_phone: String(form.get("recipient_phone") ?? ""),
        address_line_1: String(form.get("address_line_1") ?? ""),
        address_line_2: String(form.get("address_line_2") ?? "") || null,
        township: String(form.get("township") ?? ""),
        city: String(form.get("city") ?? ""),
        state_region: String(form.get("state_region") ?? ""),
        postal_code: String(form.get("postal_code") ?? "") || null,
        country: String(form.get("country") ?? "Myanmar"),
      }
      if (editing) {
        await update({
          id: editing.id,
          input: { ...input, is_default: editing.is_default },
        })
      } else {
        await create({ ...input, is_default: addresses.length === 0 })
      }
      formElement.reset()
      setEditing(null)
      setIsAddressFormOpen(false)
      notifySuccess(
        editing
          ? "Your delivery address has been updated."
          : "Your delivery address has been saved."
      )
    } catch {
      notifyError("Unable to save this address. Please try again.")
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get("name") ?? "").trim()
    const email = String(form.get("email") ?? "").trim()

    if (!name || !email) {
      notifyError("Name and email address are required.")
      return
    }

    try {
      await updateProfile({
        name,
        email,
        phone: String(form.get("phone") ?? "").trim() || null,
      })
      setIsEditingProfile(false)
      notifySuccess("Customer profile saved.")
    } catch (error) {
      notifyError(error, "Unable to save your profile. Please try again.")
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold tracking-[.16em] text-brand-gray-3 uppercase">Your account</p>
          <h1 className="mt-2 font-serif text-4xl tracking-[-.05em] text-brand">Customer profile.</h1>
        </div>
        {!isEditingProfile ? (
          <Button className="bg-brand-2 text-white" onPress={() => setIsEditingProfile(true)} type="button">
            <PencilSimple size={17} /> Edit profile
          </Button>
        ) : null}
      </div>
      {isEditingProfile ? (
        <form className="rounded-[26px] border border-[#e3e9df] bg-white p-6 sm:p-8" onSubmit={saveProfile}>
          <div className="flex items-center justify-between gap-4"><div><h2 className="text-xl font-bold text-brand">Profile information</h2><p className="mt-1 text-sm text-brand-light">Update your account details.</p></div><Button onPress={() => setIsEditingProfile(false)} type="button" variant="outline">Cancel</Button></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label><Label>Name *</Label><Input className="mt-1" defaultValue={user?.name ?? ""} name="name" required /></label>
            <label><Label>Email address *</Label><Input className="mt-1" defaultValue={user?.email ?? ""} name="email" required type="email" /></label>
            <label><Label>Phone</Label><Input className="mt-1" defaultValue={user?.phone ?? ""} name="phone" type="tel" /></label>
          </div>
          <Button className="mt-6 bg-brand-2 text-white" isDisabled={isSavingProfile} type="submit">{isSavingProfile ? "Saving…" : "Save profile"}</Button>
        </form>
      ) : (
        <section className="overflow-hidden rounded-[28px] border border-[#e3e9df] bg-white">
          <div className="h-28 bg-[#edf5e9] sm:h-36" />
          <div className="p-6 sm:p-8"><div className="-mt-16 flex flex-col gap-5 sm:-mt-20 sm:flex-row sm:items-end sm:justify-between"><span className="flex size-24 items-center justify-center rounded-[28px] border-4 border-white bg-brand-yellow-bg text-3xl font-bold text-brand-3 shadow-sm">{user?.name?.trim().charAt(0).toUpperCase() || "C"}</span><span className="rounded-full bg-[#f0eef8] px-4 py-2 text-xs font-semibold text-brand-4">Customer account</span></div><h2 className="mt-6 text-2xl font-bold text-brand">{user?.name || "Customer"}</h2><dl className="mt-8 grid gap-6 border-t border-[#edf0ea] pt-6 sm:grid-cols-2"><div className="flex gap-3"><EnvelopeSimple className="mt-0.5 text-brand-3" size={20} /><div><dt className="text-sm text-brand-gray-3">Email</dt><dd className="mt-1 font-semibold text-brand">{user?.email || "—"}</dd></div></div><div className="flex gap-3"><Phone className="mt-0.5 text-brand-3" size={20} /><div><dt className="text-sm text-brand-gray-3">Phone</dt><dd className="mt-1 font-semibold text-brand">{user?.phone || "Not added yet"}</dd></div></div><div className="flex gap-3 sm:col-span-2"><MapPin className="mt-0.5 text-brand-3" size={20} /><div><dt className="text-sm text-brand-gray-3">Address</dt><dd className="mt-1 max-w-2xl font-semibold leading-6 text-brand">{primaryAddress ? [primaryAddress.address_line_1, primaryAddress.address_line_2, primaryAddress.township, primaryAddress.city, primaryAddress.state_region, primaryAddress.country].filter(Boolean).join(", ") : "No address saved yet."}</dd></div></div></dl></div>
        </section>
      )}
      <section className="rounded-[26px] border border-[#e3e9df] bg-white p-6">
        <h3 className="text-lg font-bold text-brand">Saved delivery addresses</h3>
        <div className="mt-5 space-y-3">
          {addresses.length ? (
            addresses.map((address) => (
              <article
                className="rounded-2xl border border-[#e3e9df] bg-[#f7faf4] p-4"
                key={address.id}
              >
                <p className="font-semibold text-brand">
                  {address.label || "Address"}
                  {address.is_default ? " · Default" : ""}
                </p>
                <p className="mt-1 text-sm text-brand-light">
                  {[
                    address.address_line_1,
                    address.address_line_2,
                    address.township,
                    address.city,
                    address.state_region,
                    address.country,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {address.recipient_phone ? (
                  <p className="mt-1 text-sm text-brand-light">
                    {address.recipient_name ?? "Delivery contact"} · {address.recipient_phone}
                  </p>
                ) : null}
                <Button
                  className="mt-3"
                  onPress={() => {
                    setEditing(address)
                    setIsAddressFormOpen(true)
                  }}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  Edit address
                </Button>
              </article>
            ))
          ) : (
            <div>
              <p className="text-sm text-brand-gray-3">Add a delivery address before placing your first order.</p>
              <Button className="mt-4" onPress={() => setIsAddressFormOpen(true)} size="sm" type="button" variant="outline">Add address</Button>
            </div>
          )}
          {addresses.length ? <Button className="mt-4" onPress={() => { setEditing(null); setIsAddressFormOpen(true) }} size="sm" type="button" variant="outline">Add another address</Button> : null}
        </div>
      </section>
      {isAddressFormOpen ? <form
        className="rounded-[26px] border border-[#e3e9df] bg-white p-6"
        key={editing?.id ?? "new"}
        onSubmit={save}
      >
        <h2 className="font-serif text-2xl text-brand">
          {editing ? "Edit address" : "Add address"}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label>
            <Label>Label</Label>
            <Input
              className="mt-1"
              defaultValue={editing?.label ?? "Home"}
              name="label"
            />
          </label>
          <label>
            <Label>Full name *</Label>
            <Input
              className="mt-1"
              defaultValue={editing?.recipient_name ?? ""}
              name="recipient_name"
              required
            />
          </label>
          <label>
            <Label>Delivery phone *</Label>
            <Input
              className="mt-1"
              defaultValue={editing?.recipient_phone ?? ""}
              name="recipient_phone"
              required
              type="tel"
            />
          </label>
          <label>
            <Label>Address line 1 *</Label>
            <Input
              className="mt-1"
              defaultValue={editing?.address_line_1 ?? ""}
              name="address_line_1"
              required
            />
          </label>
          <label>
            <Label>Address line 2</Label>
            <Input
              className="mt-1"
              defaultValue={editing?.address_line_2 ?? ""}
              name="address_line_2"
            />
          </label>
          <label>
            <Label>City / Township *</Label>
            <Input
              className="mt-1"
              defaultValue={editing?.township ?? ""}
              name="township"
              required
            />
          </label>
          <label>
            <Label>City *</Label>
            <Input
              className="mt-1"
              defaultValue={editing?.city ?? ""}
              name="city"
              required
            />
          </label>
          <label>
            <Label>State / Region *</Label>
            <Input
              className="mt-1"
              defaultValue={editing?.state_region ?? ""}
              name="state_region"
              required
            />
          </label>
          <label>
            <Label>Postal code</Label>
            <Input
              className="mt-1"
              defaultValue={editing?.postal_code ?? ""}
              name="postal_code"
            />
          </label>
          <label>
            <Label>Country</Label>
            <Input
              className="mt-1"
              defaultValue={editing?.country ?? "Myanmar"}
              name="country"
            />
          </label>
        </div>
        <Button
          className="mt-5 bg-brand-2 text-white"
          isDisabled={isSaving}
          type="submit"
        >
          {isSaving ? "Saving…" : "Save address"}
        </Button>
      </form> : null}
    </div>
  )
}

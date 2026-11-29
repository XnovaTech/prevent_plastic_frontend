"use client"

import Link from "next/link"
import { useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { ArrowRight, CheckCircle, ShoppingBagOpen } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { SeedlingIcon } from "@/components/ui/seedlingIcon"
import { useCart } from "@/hooks/useCart"
import { useWishlist } from "@/hooks/useWishlist"
import { notifyError, notifySuccess } from "@/lib/notifications"
import type { Product } from "@/services/productService"
import { useAuthStore } from "@/stores/authStore"

type ProductActionsProps = {
  product: Product
}

export function ProductActions({ product }: ProductActionsProps) {
  const [status, setStatus] = useState("")
  const [showSignInPrompt, setShowSignInPrompt] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const user = useAuthStore((state) => state.user)
  const { cart, isUpdating, setItem } = useCart()
  const selectedVariant = product.variants?.find(
    (variant) => variant.is_active !== false
  )
  const inBag =
    cart?.items.some((item) => item.product_id === product.id) ?? false
  const { add: addWishlist, isUpdating: isUpdatingWishlist, items: wishlistItems } = useWishlist()
  const saved = wishlistItems.some((item) => item.id === product.id)
  const addWishlistItem = (item: number | Record<string, unknown>) =>
    typeof item === "number" ? addWishlist(item) : Promise.resolve()

  async function handleAddToBag() {
    if (!user) {
      setShowSignInPrompt(true)
      return
    }

    if (!selectedVariant) {
      setStatus("This item is not currently available.")
      return
    }

    const added = await setItem({
      product_id: product.id,
      variant_id: selectedVariant.id,
      quantity: 1,
    })
      .then(() => true)
      .catch(() => {
        setStatus("We couldn't add this item to your bag. Please try again.")
        return false
      })
    if (!added) return
    setStatus(`“${product.name}” is now in your bag.`)
  }

  async function handleSave() {
    if (!user) {
      setShowSignInPrompt(true)
      return
    }
    if (saved) {
      return
    }
    try {
      await addWishlistItem(product.id)
      notifySuccess(`Saved ${product.name} to your wishlist.`)
    } catch (error) {
      notifyError(error)
    }
  }

  function handleSaveLegacy() {
    if (saved) {
      return
    }

    addWishlistItem({
      id: String(product.id),
      name: product.name,
      category: product.category?.name ?? "Everyday things",
      price: Number(selectedVariant?.price ?? 0),
      merchant: product.vendor?.display_name ?? "Local seller",
      condition: "Good",
      image:
        product.images?.find((image) => image.is_primary)?.url ??
        product.images?.[0]?.url ??
        "/products/ceramicPlates.jpg",
    })
    setStatus(`“${product.name}” was saved to your wishlist.`)
  }

  const condition = String(
    product.attributes?.find((attribute) => attribute.field_key === "condition")
      ?.value ?? "Good"
  )

  return (
    <div className="mt-5">
      <Dialog
        className="border border-[#d8e5d3] bg-[#fdfefa] text-brand"
        isOpen={showSignInPrompt}
        onOpenChange={setShowSignInPrompt}
      >
        <DialogHeader>
          <p className="text-[10px] font-bold tracking-[0.16em] text-brand-gray-3 uppercase">
            Before adding to your bag
          </p>
          <DialogTitle className="font-serif text-3xl text-brand">
            Sign in to save this find
          </DialogTitle>
          <DialogDescription className="leading-6 text-brand-light">
            Sign in first so your bag is safely saved to your account.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onPress={() => setShowSignInPrompt(false)} variant="outline">
            Continue browsing
          </Button>
          <Button onPress={() => router.push(`/login?returnTo=${encodeURIComponent(pathname)}`)}>
            Sign in
          </Button>
        </DialogFooter>
      </Dialog>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Button
          className="h-11 flex-1 rounded-full bg-brand-2 px-5 text-[11px] font-bold text-white hover:bg-[#1f6157]"
          isDisabled={isUpdating || !selectedVariant}
          onPress={() => void handleAddToBag()}
          type="button"
        >
          <ShoppingBagOpen aria-hidden="true" size={16} />
          {inBag ? "Add another to bag" : "Add to bag"}
        </Button>
        <Button
          className="h-11 flex-1 rounded-full border-[#cfdccb] bg-white/45 px-5 text-[11px] font-semibold text-brand-3 backdrop-blur-md hover:bg-white"
          isDisabled={saved || isUpdatingWishlist}
          onPress={() => void handleSave()}
          type="button"
          variant="outline"
        >
          {saved ? (
            <CheckCircle aria-hidden="true" size={16} weight="fill" />
          ) : (
            <SeedlingIcon size={16} />
          )}
          {saved ? "Saved to wishlist" : "Save for later"}
        </Button>
      </div>

      {inBag && (
        <Link
          className="mt-3 inline-flex items-center gap-2 text-[10px] font-semibold text-brand-3 transition-colors hover:text-brand-orange"
          href="/cart"
        >
          View your bag
          <ArrowRight aria-hidden="true" size={13} />
        </Link>
      )}

      <p
        aria-live="polite"
        className={
          status
            ? "mt-3 rounded-[14px] border border-[#d8e5d3] bg-brand-yellow-bg/80 px-4 py-3 text-[10px] text-brand-4 backdrop-blur-md"
            : "sr-only"
        }
        role="status"
      >
        {status}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {[
          ["Category", product.category?.name ?? "Everyday things"],
          ["Condition", condition.replace(/[_-]+/g, " ")],
          ["Sold by", "Independent seller"],
          ["Delivery", "Still being confirmed"],
        ].map(([label, value]) => (
          <div
            className="rounded-[16px] border border-white/65 bg-white/35 px-3.5 py-3 backdrop-blur-md"
            key={label}
          >
            <p className="text-[9px] font-bold tracking-[0.12em] text-brand-gray-3 uppercase">
              {label}
            </p>
            <p className="mt-1 text-[11px] font-medium text-brand-5">{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

"use client"

import Link from "next/link"
import { useState } from "react"
import {
  ArrowUpRight,
  MapPin,
  SealCheck,
  Star,
  Storefront,
} from "@phosphor-icons/react"

import { resolveMediaUrl } from "@/lib/media"
import type { Vendor } from "@/types/vendor"

type ShopListItem = {
  slug: string
  name: string
  type: "sme" | "individual"
  kind: string
  location: string
  description: string
  image?: string | null
  productCount: number
  rating: number
  reviewCount: number
  trusted: boolean
}

function getShopInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
}

const shopToneClasses = {
  sme: "bg-[#e8eee5] text-brand-2",
  individual: "bg-[#f8ebe5] text-brand-orange-2",
}

type ShopListCardProps = {
  shop: ShopListItem
}

export function ShopListCard({ shop }: ShopListCardProps) {
  const [imageSrc, setImageSrc] = useState(() => resolveMediaUrl(shop.image))

  return (
    <article className="h-full">
      <Link
        aria-label={`Visit ${shop.name}`}
        className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-[#e3e9df] bg-white shadow-[0_12px_35px_-28px_rgba(27,65,56,0.35)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#cbd9c8] hover:shadow-[0_22px_48px_-30px_rgba(27,65,56,0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-3 sm:rounded-[24px]"
        href={`/shop/${shop.slug}`}
      >
        <div
          className={`relative aspect-[1.15] overflow-hidden sm:aspect-[1.55] ${shopToneClasses[shop.type]}`}
        >
          {imageSrc ? (
            <img
              alt={`${shop.name} profile`}
              className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              loading="lazy"
              onError={() => setImageSrc("")}
              src={imageSrc}
            />
          ) : (
            <div className="flex size-full items-center justify-center">
              <span className="font-serif text-5xl font-semibold text-brand-2/35">
                {getShopInitials(shop.name)}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#172c24]/65 via-transparent to-[#172c24]/15" />
          <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-1.5 sm:inset-x-4 sm:top-4 sm:gap-2">
            <span className="max-w-full truncate rounded-full border border-white/50 bg-white/90 px-2 py-1 text-[9px] font-semibold text-brand-6 shadow-sm backdrop-blur sm:px-3 sm:py-1.5 sm:text-[10px]">
              {shop.kind}
            </span>
            {shop.trusted && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e6f0e2] px-1.5 py-1 text-[9px] font-semibold text-[#38684f] shadow-sm sm:px-2.5 sm:py-1.5 sm:text-[10px]">
                <SealCheck aria-hidden="true" size={12} weight="fill" />
                <span className="hidden sm:inline">Verified</span>
              </span>
            )}
          </div>
          <div className="absolute inset-x-2.5 bottom-2.5 flex items-end justify-end gap-2 text-white sm:inset-x-4 sm:bottom-4 sm:justify-between sm:gap-3">
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-[10px] font-medium text-white/80">
                Local small business
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-white/15 px-2 py-1 text-[9px] font-semibold backdrop-blur sm:px-3 sm:py-1.5 sm:text-[10px]">
              {shop.productCount} finds
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-3 sm:p-5 lg:p-6">
          <div className="flex items-start justify-between gap-2 sm:gap-3">
            <div className="min-w-0">
              <h2 className="font-serif text-[15px] leading-tight tracking-[-0.03em] text-brand sm:text-[21px] sm:tracking-[-0.035em] lg:text-[24px]">
                {shop.name}
              </h2>
              <div className="mt-1.5 flex items-center gap-1 text-[10px] text-brand-gray-4 sm:mt-2 sm:gap-1.5 sm:text-[11px]">
                <MapPin aria-hidden="true" size={11} weight="fill" />
                <span className="truncate">{shop.location}</span>
              </div>
            </div>
            <div className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#faf7ed] px-2 py-1 sm:gap-1.5 sm:px-2.5 sm:py-1.5">
              <Star
                aria-hidden="true"
                className="text-[#b7823e]"
                size={11}
                weight="fill"
              />
              <span className="text-[10px] font-bold text-brand-6 sm:text-xs">
                {shop.rating.toFixed(1)}
              </span>
            </div>
          </div>

          <p className="mt-4 line-clamp-2 hidden min-h-10 text-xs leading-5 text-brand-light sm:block">
            {shop.description}
          </p>

          <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#edf0e9] pt-2.5 sm:pt-4">
            <span className="truncate text-[10px] text-brand-gray-4">
              {shop.reviewCount}
              <span className="hidden sm:inline"> customer</span> reviews
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-brand-3 transition-colors group-hover:text-brand-orange sm:gap-1.5 sm:text-xs">
              Visit<span className="hidden sm:inline"> shop</span>
              <ArrowUpRight
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                size={12}
              />
            </span>
          </div>
        </div>
      </Link>
    </article>
  )
}

type ShopListSectionProps = {
  title: string
  eyebrow?: string
  description?: string
  vendors: readonly Vendor[]
}

function toShopListItem(vendor: Vendor): ShopListItem {
  return {
    slug: vendor.slug,
    name: vendor.display_name,
    type: vendor.vendor_type === "business" ? "sme" : "individual",
    kind: vendor.vendor_type === "business" ? "Local small business" : "Independent seller",
    location: vendor.address || "Local seller",
    description: vendor.description || "Thoughtful local finds, ready for their next home.",
    image: vendor.logo,
    productCount: vendor.active_products_count ?? 0,
    rating: vendor.average_rating ?? 0,
    reviewCount: vendor.review_count ?? 0,
    trusted: vendor.is_trusted,
  }
}

export function ShopListSection({
  title,
  eyebrow,
  description,
  vendors,
}: ShopListSectionProps) {
  const shops = vendors.map(toShopListItem)

  return (
    <section
      className="px-4 py-14 sm:px-8 sm:py-20 lg:px-12 lg:py-28"
      id="shops"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mx-auto max-w-[700px] text-center">
          {eyebrow && (
            <p className="text-[10px] font-bold tracking-[0.2em] text-brand-gray-5 uppercase sm:text-xs">
              {eyebrow}
            </p>
          )}
          <h2 className="mt-3 font-serif text-[34px] leading-[1.05] tracking-[-0.05em] text-brand sm:text-[46px] lg:text-[56px]">
            {title}
          </h2>
          {description && (
            <p className="mx-auto mt-4 max-w-[560px] text-[13px] leading-7 text-brand-light sm:text-sm sm:leading-8">
              {description}
            </p>
          )}
        </div>

        {shops.length === 0 ? (
          <div className="mt-14 flex flex-col items-center justify-center rounded-[26px] border-2 border-dashed border-[#d8e0d7] bg-white/60 px-8 py-16 text-center sm:mt-20">
            <Storefront
              aria-hidden="true"
              className="mx-auto mb-4 text-brand-3"
              size={40}
            />
            <h3 className="font-serif text-2xl text-brand">
              No shops listed yet
            </h3>
            <p className="mt-2 text-sm text-brand-light">
              Check back soon for local small businesses.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-16 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {shops.map((shop) => (
              <ShopListCard key={shop.slug} shop={shop} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

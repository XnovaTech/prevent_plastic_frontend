import type { HomeProduct } from "@/mock/homePageMock"
import type { Product } from "@/services/productService"

function label(value: unknown) {
  return String(value ?? "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

export function toProductCard(product: Product): HomeProduct {
  const variants = product.variants ?? []
  const prices = variants
    .map((variant) => Number(variant.price))
    .filter((price) => Number.isFinite(price))
  const comparePrices = variants
    .map((variant) => Number(variant.compare_at_price))
    .filter((price) => Number.isFinite(price))
  const condition = product.attributes?.find(
    (attribute) => attribute.field_key === "condition"
  )?.value
  const image =
    product.images?.find((item) => item.is_primary)?.url ?? product.images?.[0]?.url
  const price = prices.length > 0 ? Math.min(...prices) : 0
  const originalPrice = comparePrices.find((value) => value > price)

  return {
    id: String(product.id),
    slug: product.slug,
    name: product.name,
    category: product.category?.name ?? "Everyday things",
    price,
    ...(originalPrice ? { originalPrice } : {}),
    merchant:
      product.vendor?.display_name ??
      product.customer_seller?.name ??
      "Local seller",
    condition: label(condition || "Good"),
    image: image ?? "",
    badge: product.status === "active" ? "LIVE" : undefined,
    badgeTone: "green",
    distanceKm: product.distance_km,
  }
}

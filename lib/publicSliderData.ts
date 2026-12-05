import "server-only"

import type { ProductCatalogPage } from "@/services/productService"
import type { Vendor } from "@/types/vendor"

type PublicApiResponse<T> = { data?: T }

export async function getPublicSliderData<T>(path: string): Promise<T[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL
  if (!apiUrl) return []

  try {
    const response = await fetch(`${apiUrl}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
    if (!response.ok) return []
    const payload = (await response.json()) as PublicApiResponse<T[]>
    return payload.data ?? []
  } catch {
    return []
  }
}

export async function getTrustedVendors(): Promise<Vendor[]> {
  return getPublicSliderData<Vendor>("/trusted-vendors")
}

export async function getPublicShops(): Promise<Vendor[]> {
  return getPublicSliderData<Vendor>("/shops")
}

export async function getPublicCatalogProducts(
  perPage = 20
): Promise<ProductCatalogPage> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL
  const emptyPage: ProductCatalogPage = {
    items: [],
    meta: { current_page: 1, per_page: perPage, last_page: 1, total: 0 },
  }

  if (!apiUrl) return emptyPage

  try {
    const response = await fetch(
      `${apiUrl}/catalog/products?sort=latest&page=1&per_page=${perPage}`,
      { cache: "no-store", headers: { Accept: "application/json" } }
    )
    if (!response.ok) return emptyPage
    const payload = (await response.json()) as PublicApiResponse<ProductCatalogPage>
    return payload.data ?? emptyPage
  } catch {
    return emptyPage
  }
}

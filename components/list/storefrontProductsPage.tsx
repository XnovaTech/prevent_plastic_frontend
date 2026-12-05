"use client"

import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"

import { CatalogBrowser } from "@/components/list/catalogBrowser"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { catalogPageMock } from "@/mock/catalogPageMock"
import { useGeolocation } from "@/hooks/useGeolocation"
import { useCatalogProducts } from "@/hooks/useCatalogProducts"
import { toProductCard } from "@/lib/productPresentation"

export function StorefrontProductsPage() {
  const geolocation = useGeolocation()
  const vendorSlug = useSearchParams().get("vendor") ?? undefined
  const [page, setPage] = useState(1)
  const { error, isLoading, pagination, products } = useCatalogProducts(
    geolocation.location,
    vendorSlug,
    page,
    18
  )
  const config = catalogPageMock.individual
  const mappedProducts = useMemo(() => products.map(toProductCard), [products])
  const categories = useMemo(
    () => Array.from(new Set(mappedProducts.map((product) => product.category))),
    [mappedProducts]
  )
  const conditions = useMemo(
    () => Array.from(new Set(mappedProducts.map((product) => product.condition))),
    [mappedProducts]
  )

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 lg:px-12">
        <Skeleton className="h-12 max-w-md rounded-2xl" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton className="aspect-[4/4.35] rounded-[26px]" key={index} />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-8">
        <Alert className="border-red-200 bg-red-50 text-red-800" variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <>
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 pt-8 sm:px-8 lg:px-12">
        <div>
          <p className="text-sm font-semibold text-brand">Find something close by</p>
          <p className="mt-1 text-xs text-brand-light">
            {geolocation.location
              ? "Nearby listings are shown first."
              : "Allow location to see local finds first."}
          </p>
          {geolocation.errorMessage && (
            <p className="mt-1 text-xs text-brand-orange-3">{geolocation.errorMessage}</p>
          )}
        </div>
        <Button
          className="rounded-full border-[#cfdccb] px-4 text-xs text-brand-3"
          isDisabled={geolocation.status === "locating"}
          onPress={geolocation.locate}
          variant="outline"
        >
          {geolocation.status === "locating"
            ? "Finding nearby…"
            : geolocation.location
              ? "Refresh location"
              : "Use my location"}
        </Button>
      </div>
      <CatalogBrowser
        config={{
          ...config,
          categories,
          conditions,
          products: mappedProducts,
        }}
      />
      {pagination.last_page > 1 ? (
        <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-3 px-4 pb-14 sm:px-8 lg:px-12">
          <Button
            isDisabled={page <= 1}
            onPress={() => setPage((current) => Math.max(1, current - 1))}
            size="sm"
            variant="outline"
          >
            Previous
          </Button>
          <span className="text-xs text-brand-gray-3">
            Page {pagination.current_page} of {pagination.last_page}
          </span>
          <Button
            isDisabled={page >= pagination.last_page}
            onPress={() => setPage((current) => Math.min(pagination.last_page, current + 1))}
            size="sm"
            variant="outline"
          >
            Next
          </Button>
        </div>
      ) : null}
    </>
  )
}

"use client"

import { useEffect, useState } from "react"
import axios from "axios"

import type { UserLocation } from "@/hooks/useGeolocation"
import { productService, type Product } from "@/services/productService"

const defaultPagination = {
  current_page: 1,
  per_page: 18,
  last_page: 1,
  total: 0,
}

export function useCatalogProducts(
  location: UserLocation | null = null,
  vendorSlug?: string,
  page = 1,
  perPage = 18
) {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [pagination, setPagination] = useState(defaultPagination)
  const latitude = location?.latitude
  const longitude = location?.longitude

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setIsLoading(true)
      setError("")
      void productService
        .catalogList(
          latitude !== undefined && longitude !== undefined
            ? { latitude, longitude }
            : undefined,
          vendorSlug,
          { page, perPage }
        )
        .then(({ items, meta }) => {
          setProducts(items)
          setPagination(meta)
        })
        .catch((requestError: unknown) => {
          setError(
            axios.isAxiosError(requestError)
              ? (requestError.response?.data?.message ??
                  "Unable to load products.")
              : "Unable to load products."
          )
        })
        .finally(() => setIsLoading(false))
    })

    return () => window.cancelAnimationFrame(frame)
  }, [latitude, longitude, vendorSlug, page, perPage])

  return { error, isLoading, pagination, products }
}

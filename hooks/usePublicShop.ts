"use client"

import { useEffect, useState } from "react"
import axios from "axios"

import { vendorService } from "@/services/vendorService"
import type { Vendor } from "@/types/vendor"

export function usePublicShop(shopSlug: string) {
  const [shop, setShop] = useState<Vendor | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let isCurrent = true
    const frame = window.requestAnimationFrame(() => {
      setIsLoading(true)
      setError("")
      void vendorService
        .publicShowBySlug(shopSlug)
        .then((vendor) => isCurrent && setShop(vendor))
        .catch((requestError: unknown) => {
          if (!isCurrent) return
          setShop(null)
          setError(
            axios.isAxiosError(requestError)
              ? requestError.response?.data?.message ?? "Shop not found."
              : "Shop not found."
          )
        })
        .finally(() => isCurrent && setIsLoading(false))
    })

    return () => {
      isCurrent = false
      window.cancelAnimationFrame(frame)
    }
  }, [shopSlug])

  return { error, isLoading, shop }
}

"use client"

import { useEffect } from "react"
import { useParams } from "next/navigation"
import { ProductDetail } from "@/components/product/productDetail"
import { Skeleton } from "@/components/ui/skeleton"
import { useProduct } from "@/hooks/useProduct"
import { notifyError } from "@/lib/notifications"

export default function CustomerProductDetailPage() {
  const params = useParams<{ productId: string }>()
  const { error, isLoading, product } = useProduct(Number(params.productId))
  useEffect(() => { if (error) notifyError(error) }, [error])
  if (isLoading) return <Skeleton className="mx-auto h-[520px] max-w-5xl rounded-[26px]" />
  if (error || !product) return null
  return <ProductDetail basePath="/customer/products" mode="customer" product={product} />
}

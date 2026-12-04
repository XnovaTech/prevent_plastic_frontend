"use client"

import { useEffect } from "react"
import { useParams } from "next/navigation"
import { ProductEditForm } from "@/components/product/productEditForm"
import { Skeleton } from "@/components/ui/skeleton"
import { useProduct } from "@/hooks/useProduct"
import { notifyError } from "@/lib/notifications"

export default function CustomerProductEditPage() {
  const params = useParams<{ productId: string }>()
  const { error, isLoading, product } = useProduct(Number(params.productId))
  useEffect(() => { if (error) notifyError(error) }, [error])
  if (isLoading) return <Skeleton className="mx-auto h-[620px] max-w-4xl rounded-[26px]" />
  if (error || !product) return null
  return <ProductEditForm basePath="/customer/products" product={product} />
}

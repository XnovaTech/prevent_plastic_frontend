import { api } from "@/lib/api"
import type { CategoryApiResponse } from "@/types/category"
import type { Product } from "@/services/productService"

export const wishlistService = {
  async list(): Promise<Product[]> {
    const response = await api.get<CategoryApiResponse<Product[]>>("/wishlist")
    return response.data.data
  },
  async add(productId: number): Promise<Product> {
    const response = await api.post<CategoryApiResponse<Product>>("/wishlist", {
      product_id: productId,
    })
    return response.data.data
  },
  async remove(productId: number): Promise<void> {
    await api.delete(`/wishlist/${productId}`)
  },
}

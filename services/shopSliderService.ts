import { api } from "@/lib/api"
import type { ApiResponse } from "@/types/auth"
import type { ShopSlider, ShopSliderInput } from "@/types/shopSlider"

function formData(input: Partial<ShopSliderInput>) {
  const data = new FormData()
  Object.entries(input).forEach(([key, value]) => {
    if (value instanceof File) data.append(key, value)
    else if (typeof value === "boolean") data.append(key, value ? "1" : "0")
    else if (value !== undefined && value !== null) data.append(key, String(value))
  })
  return data
}

export const shopSliderService = {
  publicList: async () => (await api.get<ApiResponse<ShopSlider[]>>("/shop-sliders")).data.data,
  list: async () => (await api.get<ApiResponse<ShopSlider[]>>("/admin/shop-sliders")).data.data,
  create: async (input: ShopSliderInput) => (await api.post<ApiResponse<ShopSlider>>("/admin/shop-sliders", formData(input))).data.data,
  update: async (id: number, input: Partial<ShopSliderInput>) => {
    const data = formData(input)
    data.append("_method", "PATCH")
    return (await api.post<ApiResponse<ShopSlider>>(`/admin/shop-sliders/${id}`, data)).data.data
  },
  remove: async (id: number) => { await api.delete(`/admin/shop-sliders/${id}`) },
  reorder: async (items: { id: number; sort_order: number }[]) => { await api.post("/admin/shop-sliders/reorder", { items }) },
}

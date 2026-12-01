export type ShopSlider = {
  id: number
  title: string
  description?: string | null
  image?: string | null
  image_alt?: string | null
  image_label?: string | null
  location?: string | null
  size?: "Small" | "Medium" | "Large" | null
  category?: string | null
  address?: string | null
  phone?: string | null
  price_range?: string | null
  social_url?: string | null
  map_url?: string | null
  contact_details?: string | null
  is_active: boolean
  sort_order: number
}

export type ShopSliderInput = Omit<Partial<ShopSlider>, "id" | "image"> & {
  title: string
  image?: File | null
}

export const defaultShopSliderImage = "/products/wovenMarketBag.jpg"

export type HomeSliderType = "hero" | "shop"
export type HomeSlider = { id: number; slider_type: HomeSliderType; title: string; highlight?: string | null; description?: string | null; image?: string | null; image_alt?: string | null; image_label?: string | null; action_label?: string | null; action_url?: string | null; metadata?: Record<string, string> | null; is_active: boolean; sort_order: number }
export type HomeSliderInput = {
  slider_type: HomeSliderType
  title: string
  highlight?: string | null
  description?: string | null
  image?: File | null
  image_alt?: string | null
  image_label?: string | null
  action_label?: string | null
  action_url?: string | null
  metadata?: Record<string, string> | null
  is_active?: boolean
  sort_order?: number
}

export function defaultSliderImage(type: HomeSliderType): string {
  return type === "hero" ? "/products/ceramicPlates.jpg" : "/products/wovenMarketBag.jpg"
}

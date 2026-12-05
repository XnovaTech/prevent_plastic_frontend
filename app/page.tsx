import type { Metadata } from "next"

import { CategorySection } from "@/components/sections/categorySection"
import { CommunitySection } from "@/components/sections/communitySection"
import { HomeFaqSection } from "@/components/sections/homeFaqSection"
import { HomeHeroSlider } from "@/components/sections/homeHeroSlider"
import { HomeSearchFilter } from "@/components/sections/homeSearchFilter"
import { ProductFeedSection } from "@/components/product/productFeedSection"
import { ProductSection } from "@/components/product/productSection"
import { AosInitializer } from "@/components/shared/aosInitializer"
import { SiteFooter } from "@/components/shared/siteFooter"
import { SiteHeader } from "@/components/shared/siteHeader"
import { getPublicCatalogProducts, getPublicSliderData, getTrustedVendors } from "@/lib/publicSliderData"
import { toProductCard } from "@/lib/productPresentation"
import type { HomeSlider } from "@/types/homeSlider"

export const metadata: Metadata = {
  title: "Prevent Plastic — Pre-loved, well loved",
  description:
    "Find thoughtful secondhand goods, discover local makers, and give good things a second life.",
}

export default async function Page() {
  const [heroSlides, trustedVendors, catalog] = await Promise.all([
    getPublicSliderData<HomeSlider>("/sliders/hero"),
    getTrustedVendors(),
    getPublicCatalogProducts(20),
  ])
  const products = catalog.items.map(toProductCard)
  const latestProducts = products.slice(0, 4)
  const discountedProducts = products
    .filter((product) => product.originalPrice && product.price < product.originalPrice)
    .slice(0, 4)

  return (
    <div className="min-h-screen bg-transparent text-brand">
      <AosInitializer />
      
      <SiteHeader />
      <main id="main-content">
        <HomeHeroSlider initialSlides={heroSlides} />
        <HomeSearchFilter />
        <CategorySection />
        <ProductSection
          actionLabel="Browse all finds"
          description="Popular pre-loved items from local shops and sellers."
          eyebrow="POPULAR ITEMS"
          id="popular"
          products={latestProducts}
          title="Popular finds"
        />

         <ProductSection
          actionLabel="See all discounts"
          description="Save on pre-loved items with reduced prices."
          eyebrow="SPECIAL OFFERS"
          id="discounts"
          products={discountedProducts}
          title="Discounted finds"
          tone="sale"
        />

        <CommunitySection vendors={trustedVendors} />
   
        <ProductFeedSection products={products} />
       
        
        <HomeFaqSection />
       
      </main>
      <SiteFooter />
    </div>
  )
}

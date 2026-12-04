import { ProductList } from "@/components/product/productList"

export default function CustomerProductsPage() {
  return <ProductList basePath="/customer/products" heading="Your listings." description="Create and manage the useful things you want to pass on." />
}

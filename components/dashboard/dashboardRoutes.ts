import type { DashboardNavItem } from "@/components/dashboard/dashboardLayout"

export const adminRoutes: DashboardNavItem[] = [
  { href: "/admin", label: "Overview", icon: "chart" },
  {
    href: "/admin/orders",
    label: "Order Management",
    icon: "orders",
    children: [
      { href: "/admin/orders", label: "Customer Orders", icon: "orders" },
      { href: "/admin/vendor-orders", label: "Vendor Orders", icon: "orders" },
    ],
  },
  { href: "/admin/payments", label: "Payments", icon: "payment" },
  {
    href: "/admin/vendors",
    label: "Vendors",
    icon: "storefront",
    children: [
      { href: "/admin/vendors/dashboard", label: "Vendor Dashboard", icon: "chart" },
      { href: "/admin/vendors", label: "Vendor List", icon: "storefront" },
      { href: "/admin/vendors/create", label: "Create Vendor", icon: "storefront" },
    ],
  },
  { href: "/admin/about", label: "About Us", icon: "heart" },
  { href: "/admin/contact", label: "Contact", icon: "blog" },
  { href: "/admin/categories", label: "Categories", icon: "tag" },
  { href: "/admin/products", label: "Products", icon: "product" },
  {
    href: "/admin/sliders/hero",
    label: "Sliders",
    icon: "sliders",
    children: [
      { href: "/admin/sliders/hero", label: "Home page slider", icon: "sliders" },
      { href: "/admin/sliders/shop", label: "Shop slider", icon: "sliders" },
    ],
  },
  {
    href: "/admin/blog",
    label: "Blog Management",
    icon: "blog",
    children: [
      {
        href: "/admin/blog",
        label: "Blog page",
        icon: "blog",
      },
      {
        href: "/admin/blog/categories",
        label: "Blog categories",
        icon: "tag",
      },
    ],
  },
  {
    href: "/admin/settings",
    label: "Settings",
    icon: "gear",
    section: "account",
  },
]

export const vendorRoutes: DashboardNavItem[] = [
  { href: "/vendor", label: "Overview", icon: "chart" },
  { href: "/vendor/orders", label: "Orders", icon: "orders" },
  {
    href: "/vendor/shipments",
    label: "Shipment Management",
    icon: "shipment",
    children: [
      { href: "/vendor/shipments", label: "Shipment List", icon: "shipment" },
      { href: "/vendor/shipments/create", label: "Create Shipment", icon: "shipment" },
    ],
  },
  { href: "/vendor/payments", label: "Payments", icon: "payment" },
  { href: "/vendor/products", label: "Products", icon: "product" },
  { href: "/vendor/profile", label: "Shop profile", icon: "storefront" },
  {
    href: "/vendor/settings",
    label: "Settings",
    icon: "gear",
    section: "account",
  },
]

export const customerRoutes: DashboardNavItem[] = [
  { href: "/customer", label: "Overview", icon: "chart" },
  { href: "/customer/orders", label: "Orders", icon: "orders" },
  { href: "/customer/products", label: "My products", icon: "product" },
  { href: "/customer/sales", label: "My sales", icon: "payment" },
  { href: "/customer/deliveries", label: "Deliveries", icon: "shipment" },
  { href: "/customer/wishlist", label: "Wishlist", icon: "heart" },
  { href: "/customer/addresses", label: "Profile", icon: "users" },
]

"use client"

import { useMemo, useState } from "react"
import { ArrowLeft, ImageSquare, Plus } from "@phosphor-icons/react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button, LinkButton } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useCategories } from "@/hooks/useCategories"
import { useProductFormTemplate } from "@/hooks/useProductFormTemplate"
import { useProducts } from "@/hooks/useProducts"
import { useVendors } from "@/hooks/useVendors"
import { ProductImageUploader } from "@/components/product/productImageUploader"
import { ProductVariantBuilder } from "@/components/product/productVariantBuilder"
import { RichTextEditor } from "@/components/shared/richTextEditor"
import { notifyError, notifySuccess } from "@/lib/notifications"

type ProductCreateFormProps = { adminMode?: boolean; basePath?: string }

export function ProductCreateForm({
  adminMode = false,
  basePath,
}: ProductCreateFormProps) {
  const productsPath = basePath ?? (adminMode ? "/admin/products" : "/vendor/products")
  const { categories, isLoading } = useCategories()
  const [categoryId, setCategoryId] = useState(0)
  const [attributeSelectValues, setAttributeSelectValues] = useState<Record<string, string>>({})
  const [formKey, setFormKey] = useState(0)
  const { create, isCreating } = useProducts()
  const {
    isLoading: vendorsLoading,
    vendors,
  } = useVendors(undefined, adminMode)
  const [vendorId, setVendorId] = useState(0)
  const {
    error: templateError,
    isReady: templateReady,
    template,
  } = useProductFormTemplate(categoryId, { fallbackToStarter: false })
  const category = useMemo(
    () => categories.find((item) => item.id === categoryId),
    [categories, categoryId]
  )

  return (
    <>
      <form
        key={formKey}
        className="mx-auto max-w-5xl"
        onSubmit={async (event) => {
        event.preventDefault()
        if (!categoryId) {
          notifyError("Choose a category before publishing your product.")
          return
        }
        if (adminMode && !vendorId) {
          notifyError("Choose an active vendor before publishing this product.")
          return
        }
        const formData = new FormData(event.currentTarget)
        formData.set("category_id", String(categoryId))
        if (adminMode) formData.set("vendor_id", String(vendorId))
        formData.set("status", "active")
          try {
            await create(formData)
            notifySuccess("Product published successfully.")
            setCategoryId(0)
            setVendorId(0)
            setAttributeSelectValues({})
            setFormKey((current) => current + 1)
          } catch (error) {
            notifyError(error)
          }
        }}
      >
      <div className="mb-7">
        <LinkButton
          className="mb-5 text-xs font-semibold text-brand-light"
          href={productsPath}
          variant="ghost"
        >
          <ArrowLeft size={14} /> Back to products
        </LinkButton>
        <p className="text-[10px] font-bold tracking-[0.16em] text-brand-gray-3 uppercase">
          New listing
        </p>
        <h2 className="mt-2 font-serif text-4xl tracking-[-0.05em] text-brand">
          Give a good thing a new home.
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-brand-light">
          Choose a category first. We’ll bring in the questions that help
          shoppers understand your item.
        </p>
      </div>
      <Card className="mb-6 rounded-[26px] border-[#e3e9df] bg-white shadow-none">
        <CardHeader>
          <CardTitle className="text-base text-brand">
            Start with the basics
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          {adminMode && (
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="product-vendor">Vendor</Label>
              <Select
                aria-label="Vendor"
                className="w-full"
                isDisabled={vendorsLoading}
                onSelectionChange={(key) => setVendorId(Number(key))}
                selectedKey={vendorId ? String(vendorId) : null}
              >
                <SelectTrigger className="h-12 rounded-[14px] border-[#dfe6dc] bg-white px-3.5 text-[13px] text-brand-6 shadow-sm shadow-[#274b3e]/[0.02] hover:bg-[#fbfcf8] focus-visible:border-[#7fa88c] focus-visible:ring-[#7fa88c]/20" id="product-vendor">
                  <SelectValue>Choose an active vendor</SelectValue>
                </SelectTrigger>
                <SelectContent className="rounded-[18px] border border-[#dfe6dc] bg-white text-brand shadow-[0_18px_45px_-28px_rgba(27,65,56,0.45)]">
                {vendors
                  .filter((vendor) => vendor.status === "active")
                  .map((vendor) => (
                    <SelectItem id={String(vendor.id)} key={vendor.id}>
                      {vendor.display_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-brand-gray-3">
                Admin is creating this listing on behalf of the selected vendor.
              </p>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="product-category">Category</Label>
            <Select
              aria-label="Category"
              className="w-full"
              isDisabled={isLoading}
              onSelectionChange={(key) => setCategoryId(Number(key))}
              selectedKey={categoryId ? String(categoryId) : null}
            >
              <SelectTrigger className="h-12 rounded-[14px] border-[#dfe6dc] bg-white px-3.5 text-[13px] text-brand-6 shadow-sm shadow-[#274b3e]/[0.02] hover:bg-[#fbfcf8] focus-visible:border-[#7fa88c] focus-visible:ring-[#7fa88c]/20" id="product-category">
                <SelectValue>Choose a category</SelectValue>
              </SelectTrigger>
              <SelectContent className="rounded-[18px] border border-[#dfe6dc] bg-white text-brand shadow-[0_18px_45px_-28px_rgba(27,65,56,0.45)]">
              {categories.map((item) => (
                <SelectItem id={String(item.id)} key={item.id}>
                  {item.name}
                </SelectItem>
              ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-brand-gray-3">
              Category-specific fields appear below.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="product-name">Product name</Label>
            <Input
              id="product-name"
              name="name"
              placeholder="e.g. Woven market bag"
              required
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="product-description">Description</Label>
            <RichTextEditor
              id="product-description"
              name="description"
              nullable
              placeholder="Tell the story honestly and clearly. Add details, care notes, and what makes this item useful."
            />
          </div>
        </CardContent>
      </Card>
      {!categoryId ? (
        <Card className="rounded-[26px] border-dashed border-[#cfdccf] bg-[#f8faf5] shadow-none">
          <CardContent className="flex min-h-40 flex-col items-center justify-center gap-2 text-center">
            <ImageSquare className="text-brand-2" size={28} />
            <p className="font-semibold text-brand">
              Choose a category to continue
            </p>
            <p className="text-sm text-brand-gray-3">
              The right template will appear here.
            </p>
          </CardContent>
        </Card>
      ) : templateError ? (
        <Card className="rounded-[26px] border-red-200 bg-red-50 shadow-none">
          <CardContent className="p-5">
            <Alert className="border-0 bg-transparent p-0 text-red-800" variant="destructive">
              <AlertDescription>{templateError}</AlertDescription>
            </Alert>
            <p className="mt-2 text-sm text-red-700">
              Ask an admin to activate a category template before creating this
              product.
            </p>
          </CardContent>
        </Card>
      ) : !templateReady ? (
        <Card className="rounded-[26px] border-[#e3e9df] bg-white shadow-none">
          <CardContent className="min-h-40 p-6 text-sm text-brand-gray-3">
            Loading the category form…
          </CardContent>
        </Card>
      ) : (
        template && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-[0.14em] text-brand-gray-3 uppercase">
                  {category?.name}
                </p>
                <h3 className="mt-1 text-xl font-bold text-brand">
                  {template.name}
                </h3>
              </div>
              <Badge
                className="border-0 bg-brand-yellow-bg text-brand-3"
                variant="outline"
              >
                {template.status}
              </Badge>
            </div>
            {template.sections.map((section) => (
              <Card
                className="rounded-[26px] border-[#e3e9df] bg-white shadow-none"
                key={section.id}
              >
                <CardHeader>
                  <CardTitle className="text-base text-brand">
                    {section.title}
                  </CardTitle>
                  {section.description && (
                    <p className="text-sm text-brand-light">
                      {section.description}
                    </p>
                  )}
                </CardHeader>
                <CardContent className="grid gap-5 sm:grid-cols-2">
                  {section.fields.map((field) => (
                    <div className="space-y-2" key={field.id}>
                      <input
                        name={`attributes[${field.id}][field_id]`}
                        type="hidden"
                        value={field.id}
                      />
                      <Label htmlFor={String(field.id)}>
                        {field.label}
                        {field.is_required && (
                          <span className="ml-1 text-brand-orange">*</span>
                        )}
                      </Label>
                      {field.field_type === "textarea" ? (
                        <Textarea
                          id={String(field.id)}
                          name={`attributes[${field.id}][value]`}
                          placeholder={field.placeholder}
                          required={field.is_required}
                        />
                      ) : field.field_type === "select" ? (
                        <>
                          <input
                            name={`attributes[${field.id}][value]`}
                            type="hidden"
                            value={attributeSelectValues[String(field.id)] ?? ""}
                          />
                          <Select
                            aria-label={field.label}
                            className="w-full"
                            isRequired={field.is_required}
                            onSelectionChange={(key) =>
                              setAttributeSelectValues((current) => ({
                                ...current,
                                [String(field.id)]: String(key),
                              }))
                            }
                            selectedKey={attributeSelectValues[String(field.id)] || null}
                          >
                            <SelectTrigger className="h-12 rounded-[14px] border-[#dfe6dc] bg-white px-3.5 text-[13px] text-brand-6 shadow-sm shadow-[#274b3e]/[0.02] hover:bg-[#fbfcf8] focus-visible:border-[#7fa88c] focus-visible:ring-[#7fa88c]/20" id={String(field.id)}>
                              <SelectValue>
                                {field.placeholder || `Choose ${field.label.toLowerCase()}`}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="rounded-[18px] border border-[#dfe6dc] bg-white text-brand shadow-[0_18px_45px_-28px_rgba(27,65,56,0.45)]">
                          {field.options.map((option) => (
                            <SelectItem id={option.value} key={option.id}>
                              {option.label}
                            </SelectItem>
                          ))}
                            </SelectContent>
                          </Select>
                        </>
                      ) : field.field_type === "checkbox" ? (
                        <label className="flex h-10 items-center gap-2 text-sm text-brand-light">
                          <input
                            id={String(field.id)}
                            name={`attributes[${field.id}][value]`}
                            required={field.is_required}
                            type="checkbox"
                            value="1"
                          />{" "}
                          Yes
                        </label>
                      ) : (
                        <Input
                          id={String(field.id)}
                          name={`attributes[${field.id}][value]`}
                          placeholder={field.placeholder}
                          required={field.is_required}
                          type={
                            field.field_type === "number" ||
                            field.field_type === "date"
                              ? field.field_type
                              : "text"
                          }
                        />
                      )}
                      {field.help_text && (
                        <p className="text-xs text-brand-gray-3">
                          {field.help_text}
                        </p>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
            <Card className="rounded-[26px] border-[#e3e9df] bg-white shadow-none">
              <CardHeader>
                <CardTitle className="text-base text-brand">
                  Variants and pricing
                </CardTitle>
                <p className="text-sm text-brand-light">
                  Size, type, color, or another option creates the combination.
                  Set the price and stock for each combination.
                </p>
              </CardHeader>
              <CardContent>
                <ProductVariantBuilder />
              </CardContent>
            </Card>
            <Card className="rounded-[26px] border-[#e3e9df] bg-white shadow-none">
              <CardHeader>
                <CardTitle className="text-base text-brand">
                  Product images
                </CardTitle>
                <p className="text-sm text-brand-light">
                  The first photo becomes the primary image.
                </p>
              </CardHeader>
              <CardContent>
                <ProductImageUploader />
              </CardContent>
            </Card>
            <div className="flex justify-end">
              <Button isDisabled={isCreating || !categoryId} type="submit">
                <Plus size={16} />{" "}
                {isCreating ? "Publishing…" : "Publish product"}
              </Button>
            </div>
          </div>
        )
      )}
      </form>
    </>
  )
}

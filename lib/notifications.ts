"use client"

import axios from "axios"
import { create } from "zustand"

export type Notification = {
  id: number
  message: string
  variant: "error" | "success"
}

let lastError = ""
let lastErrorAt = 0
let lastSuccess = ""
let lastSuccessAt = 0

type NotificationState = {
  notification: Notification | null
  show: (notification: Notification) => void
  dismiss: () => void
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notification: null,
  show: (notification) => set({ notification }),
  dismiss: () => set({ notification: null }),
}))

const fieldLabels: Record<string, string> = {
  name: "name", email: "email address", password: "password", password_confirmation: "password confirmation",
  phone: "phone number", address: "address", title: "title", description: "description", message: "message",
  topic: "topic", subject: "subject", file: "file", image: "image", logo: "shop logo", cover_image: "shop cover image",
  category_id: "category", product_id: "product", quantity: "quantity", price: "price", stock_quantity: "stock quantity",
  vendor_order_id: "order", carrier_name: "carrier", tracking_number: "tracking number", delivery_contact_name: "delivery contact",
  delivery_contact_phone: "delivery phone number", estimated_delivery_at: "estimated delivery date and time", social_links: "social media link",
}

function validationMessage(errors?: Record<string, string[]>): string | null {
  const [field, messages] = Object.entries(errors ?? {})[0] ?? []
  if (!field) return null
  const raw = messages?.[0]?.toLowerCase() ?? ""
  const key = field.replace(/\.\d+\./g, ".").split(".").at(-1) ?? field
  const label = fieldLabels[field] ?? fieldLabels[key] ?? key.replace(/_/g, " ")
  if (raw.includes("required")) return `Please enter ${label}.`
  if (raw.includes("valid email")) return "Please enter a valid email address."
  if (raw.includes("valid url")) return `Please enter a complete ${label}, for example https://example.com.`
  if (raw.includes("confirmed")) return "Password confirmation does not match."
  if (raw.includes("unique") || raw.includes("already been taken")) return `This ${label} is already in use.`
  if (raw.includes("file") || raw.includes("image") || raw.includes("mimes")) return `Please choose a supported ${label}.`
  return `Please check ${label} and try again.`
}

function safeServerMessage(message: unknown): string | null {
  if (typeof message !== "string" || !message.trim()) return null
  const text = message.trim()
  return /sqlstate|base table|query results|exception|stack trace|undefined (property|variable)|not configured/i.test(text) || text.length > 180 ? null : text
}

function fallbackMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "We couldn’t reach the server. Check your connection and try again."
    const errors = error.response.data?.errors as Record<string, string[]> | undefined
    const validation = validationMessage(errors)
    if (validation) return validation
    if (error.response.status === 401) return "Please sign in to continue."
    if (error.response.status === 403) return "You don't have permission to do that."
    if (error.response.status === 404) return "We couldn't find what you requested."
    if (error.response.status === 419) return "Your session has expired. Please refresh the page and try again."
    if (error.response.status === 429) return "You're doing that too quickly. Please wait a moment and try again."
    if (error.response.status >= 500) return "Something went wrong on our side. Please try again shortly."
    return safeServerMessage(error.response.data?.message) ?? "We couldn't complete that request. Please try again."
  }
  if (error instanceof Error) return safeServerMessage(error.message) ?? "Something unexpected went wrong. Please try again."
  if (typeof error === "string") return safeServerMessage(error) ?? "Something unexpected went wrong. Please try again."
  return "Something unexpected went wrong. Please try again."
}

export function notifyError(error: unknown, fallback?: string) {
  const validation = axios.isAxiosError(error)
    ? validationMessage(error.response?.data?.errors as Record<string, string[]> | undefined)
    : null
  const message = validation ?? fallback ?? fallbackMessage(error)
  const now = Date.now()
  if (message === lastError && now - lastErrorAt < 1_000) return
  lastError = message
  lastErrorAt = now
  useNotificationStore.getState().show({ id: now, message, variant: "error" })
}

export function notifySuccess(message: string) {
  const now = Date.now()
  if (message === lastSuccess && now - lastSuccessAt < 1_000) return
  lastSuccess = message
  lastSuccessAt = now
  useNotificationStore.getState().show({ id: now, message, variant: "success" })
}

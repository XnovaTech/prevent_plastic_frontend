"use client"

import { Receipt } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import type { Order } from "@/types/order"

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character] ?? character)
}

export function CustomerInvoiceButton({ order }: { order: Order }) {
  const printInvoice = () => {
    const invoice = window.open("", "_blank")
    if (!invoice) return
    invoice.opener = null
    const rows = order.vendor_orders.flatMap((vendorOrder) => vendorOrder.items.map((item) => `<tr><td>${escapeHtml(item.product_name)}<br><small>${escapeHtml(vendorOrder.vendor?.display_name ?? "Local seller")}</small></td><td>${item.quantity}</td><td>Ks ${Number(item.unit_price).toLocaleString()}</td><td>Ks ${Number(item.line_total).toLocaleString()}</td></tr>`)).join("")
    invoice.document.write(`<!doctype html><html><head><title>Invoice ${escapeHtml(order.order_number)}</title><style>body{font-family:Arial,sans-serif;color:#173e34;background:#f7f9f4;padding:36px}main{max-width:760px;margin:auto;background:#fff;border:1px solid #e3e9df;border-radius:24px;padding:34px}header{display:flex;justify-content:space-between;border-bottom:1px solid #e3e9df;padding-bottom:22px}.brand{font-weight:800;font-size:22px}.eyebrow{font-size:10px;letter-spacing:2px;color:#718178;text-transform:uppercase}h1{font-family:Georgia,serif;font-size:36px;margin:8px 0}table{width:100%;border-collapse:collapse;margin-top:25px}th,td{text-align:left;padding:12px 6px;border-bottom:1px solid #e3e9df}th{font-size:11px;text-transform:uppercase;color:#718178}td:nth-child(n+2),th:nth-child(n+2){text-align:right}small{color:#718178}.total{margin-left:auto;margin-top:22px;width:280px}.total p{display:flex;justify-content:space-between}.grand{font-weight:800;font-size:18px;border-top:1px solid #173e34;padding-top:12px}.address{margin-top:24px;padding:16px;background:#f7f9f4;border-radius:14px}@media print{body{padding:0;background:#fff}main{border:0}}</style></head><body><main><header><div><div class="brand">preventplastic</div><div class="eyebrow">Good things, again</div></div><div><div class="eyebrow">Customer invoice</div><strong>${escapeHtml(order.order_number)}</strong></div></header><h1>Thank you for choosing better.</h1><p>Placed ${order.placed_at ? new Date(order.placed_at).toLocaleDateString() : "today"}</p><table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table><div class="total"><p><span>Subtotal</span><span>Ks ${Number(order.subtotal).toLocaleString()}</span></p><p><span>Delivery</span><span>Ks ${Number(order.delivery_fee).toLocaleString()}</span></p><p class="grand"><span>Total</span><span>Ks ${Number(order.grand_total).toLocaleString()}</span></p></div><div class="address"><div class="eyebrow">Delivery address</div><strong>${escapeHtml(order.shipping_address?.name ?? "")}</strong><br>${escapeHtml(order.shipping_address?.address ?? "")}<br>${escapeHtml(order.shipping_address?.phone ?? "")}</div></main><script>window.onload=()=>window.print()</script></body></html>`)
    invoice.document.close()
  }

  return <Button aria-label="Download invoice PDF" className="h-9 rounded-full border-[#dfe6dc] bg-white px-3 text-brand-3 hover:bg-brand-yellow-bg" onPress={printInvoice} size="sm" variant="outline"><Receipt size={16} />Invoice</Button>
}

"use client"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { orderService } from "@/services/orderService"
import type { PaymentStatus, ShipmentStatus } from "@/types/order"

function rows<T>(page: { data: T[] } | T[] | undefined): T[] {
  return Array.isArray(page) ? page : (page?.data ?? [])
}

export function useCustomerOrders(enabled = true) {
  const query = useQuery({
    queryKey: ["customer-orders"],
    queryFn: () => orderService.customerOrders(),
    enabled,
    refetchInterval: enabled ? 15_000 : false,
  })

  return {
    orders: rows(query.data),
    isLoading: query.isLoading,
    error: query.error,
  }
}

export function useCustomerOrder(id: number) {
  return useQuery({
    queryKey: ["customer-orders", id],
    queryFn: () => orderService.customerOrder(id),
    enabled: Number.isInteger(id) && id > 0,
    refetchInterval: 15_000,
  })
}

export function useCustomerSales(filters: Record<string, string | number> = {}, enabled = true) {
  const client = useQueryClient()
  const query = useQuery({
    queryKey: ["customer-sales", filters],
    queryFn: () => orderService.customerSales(filters),
    enabled,
  })
  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => orderService.updateCustomerSale(id, { status }),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["customer-sales"] }),
        client.invalidateQueries({ queryKey: ["customer-orders"] }),
      ])
    },
  })
  return { sales: rows(query.data), isLoading: query.isLoading, error: query.error, update: updateMutation.mutateAsync, isUpdating: updateMutation.isPending }
}

export function useVendorOrders(enabled = true) {
  const client = useQueryClient()
  const query = useQuery({
    queryKey: ["vendor-orders"],
    queryFn: () => orderService.vendorOrders(),
    enabled,
    refetchInterval: enabled ? 15_000 : false,
  })
  const update = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      orderService.updateVendorOrder(id, { status }),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["vendor-orders"] }),
        client.invalidateQueries({ queryKey: ["vendor-shipments"] }),
        client.invalidateQueries({ queryKey: ["customer-orders"] }),
      ])
    },
  })
  const updatePayment = useMutation({
    mutationFn: ({ vendorOrderId, status }: { vendorOrderId: number; status: PaymentStatus }) =>
      orderService.updateVendorPayment(vendorOrderId, { status }),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["vendor-orders"] }),
        client.invalidateQueries({ queryKey: ["customer-orders"] }),
        client.invalidateQueries({ queryKey: ["admin-orders"] }),
        client.invalidateQueries({ queryKey: ["admin-vendor-orders"] }),
        client.invalidateQueries({ queryKey: ["admin-payments"] }),
      ])
    },
  })
  return {
    orders: rows(query.data),
    isLoading: query.isLoading,
    error: query.error,
    update: update.mutateAsync,
    isUpdating: update.isPending,
    updatePayment: updatePayment.mutateAsync,
    isUpdatingPayment: updatePayment.isPending,
  }
}

export function useVendorOrder(id: number, enabled = true) {
  return useQuery({
    queryKey: ["vendor-orders", id],
    queryFn: () => orderService.vendorOrder(id),
    enabled: enabled && Number.isInteger(id) && id > 0,
    refetchInterval: enabled ? 15_000 : false,
  })
}

export function useShipments(filters: Record<string, string | number> = {}, enabled = true) {
  const client = useQueryClient()
  const query = useQuery({ queryKey: ["vendor-shipments", filters], queryFn: () => orderService.shipments(filters), enabled, refetchInterval: enabled ? 15_000 : false })
  const invalidate = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ["vendor-shipments"] }),
      client.invalidateQueries({ queryKey: ["vendor-orders"] }),
      client.invalidateQueries({ queryKey: ["customer-orders"] }),
    ])
  }
  const create = useMutation({ mutationFn: orderService.createShipment, onSuccess: invalidate })
  const updateShipment = useMutation({
    mutationFn: ({ id, ...input }: { id: number; status?: ShipmentStatus; status_note?: string }) => orderService.updateShipment(id, input),
    onSuccess: invalidate,
  })
  return { shipments: query.data ?? [], isLoading: query.isLoading, error: query.error, create: create.mutateAsync, isCreating: create.isPending, update: updateShipment.mutateAsync, isUpdating: updateShipment.isPending }
}

export function useAdminOrders(enabled = true) {
  const query = useQuery({
    queryKey: ["admin-orders"],
    queryFn: () => orderService.adminOrders(),
    enabled,
  })
  return {
    orders: rows(query.data),
    isLoading: query.isLoading,
    error: query.error,
  }
}

export function useAdminOrder(id: number, enabled = true) {
  return useQuery({
    queryKey: ["admin-orders", id],
    queryFn: () => orderService.adminOrder(id),
    enabled: enabled && Number.isInteger(id) && id > 0,
  })
}
export function useAdminVendorOrders(enabled = true) {
  const query = useQuery({
    queryKey: ["admin-vendor-orders"],
    queryFn: () => orderService.adminVendorOrders(),
    enabled,
  })
  return {
    orders: rows(query.data),
    isLoading: query.isLoading,
    error: query.error,
  }
}

export function useAdminVendorOrder(id: number, enabled = true) {
  return useQuery({
    queryKey: ["admin-vendor-orders", id],
    queryFn: () => orderService.adminVendorOrder(id),
    enabled: enabled && Number.isInteger(id) && id > 0,
  })
}

export function useAdminPayments(enabled = true) {
  const query = useQuery({
    queryKey: ["admin-payments"],
    queryFn: () => orderService.adminPayments(),
    enabled,
  })
  return {
    payments: rows(query.data),
    isLoading: query.isLoading,
    error: query.error,
  }
}

"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { shopSliderService } from "@/services/shopSliderService"
import type { ShopSlider, ShopSliderInput } from "@/types/shopSlider"

export function usePublicShopSliders(initialData?: ShopSlider[]) {
  return useQuery({ queryKey: ["public-shop-sliders"], queryFn: shopSliderService.publicList, initialData, staleTime: 10 * 60_000, refetchOnWindowFocus: false })
}

export function useShopSliders() {
  const client = useQueryClient()
  const key = ["admin-shop-sliders"] as const
  const invalidate = () => Promise.all([client.invalidateQueries({ queryKey: key }), client.invalidateQueries({ queryKey: ["public-shop-sliders"] })])
  const query = useQuery({ queryKey: key, queryFn: shopSliderService.list })
  const createMutation = useMutation({ mutationFn: shopSliderService.create, onSuccess: invalidate })
  const updateMutation = useMutation({ mutationFn: ({ id, input }: { id: number; input: Partial<ShopSliderInput> }) => shopSliderService.update(id, input), onSuccess: invalidate })
  const removeMutation = useMutation({ mutationFn: shopSliderService.remove, onSuccess: invalidate })
  const reorderMutation = useMutation({
    mutationFn: shopSliderService.reorder,
    onMutate: async (items) => {
      await client.cancelQueries({ queryKey: key })
      const previous = client.getQueryData<ShopSlider[]>(key)
      const positions = new Map(items.map((item) => [item.id, item.sort_order]))
      client.setQueryData<ShopSlider[]>(key, (current = []) => current.map((slider) => ({ ...slider, sort_order: positions.get(slider.id) ?? slider.sort_order })))
      return { previous }
    },
    onError: (_error, _items, context) => {
      if (context?.previous) client.setQueryData(key, context.previous)
    },
    onSettled: invalidate,
  })
  return { sliders: query.data ?? [], isLoading: query.isLoading, isSaving: createMutation.isPending || updateMutation.isPending, create: createMutation.mutateAsync, update: updateMutation.mutateAsync, remove: removeMutation.mutateAsync, reorder: reorderMutation.mutateAsync }
}

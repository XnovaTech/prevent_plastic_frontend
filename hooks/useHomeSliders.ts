"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { homeSliderService } from "@/services/homeSliderService"
import type { HomeSlider, HomeSliderInput, HomeSliderType } from "@/types/homeSlider"

export function usePublicHomeSliders(
  type: HomeSliderType,
  initialData?: HomeSlider[]
) {
  return useQuery({
    queryKey: ["public-sliders", type],
    queryFn: () => homeSliderService.publicList(type),
    initialData,
    staleTime: 10 * 60_000,
    refetchOnWindowFocus: false,
  })
}

export function useHomeSliders(type: HomeSliderType) {
  const client = useQueryClient()
  const key = ["admin-sliders", type] as const
  const query = useQuery({ queryKey: key, queryFn: () => homeSliderService.list(type) })
  const invalidate = () => Promise.all([client.invalidateQueries({ queryKey: key }), client.invalidateQueries({ queryKey: ["public-sliders"] })])
  const createMutation = useMutation({ mutationFn: homeSliderService.create, onSuccess: invalidate })
  const updateMutation = useMutation({ mutationFn: ({ id, input }: { id: number; input: Partial<HomeSliderInput> }) => homeSliderService.update(id, input), onSuccess: invalidate })
  const removeMutation = useMutation({ mutationFn: homeSliderService.remove, onSuccess: invalidate })
  const reorderMutation = useMutation({
    mutationFn: homeSliderService.reorder,
    onMutate: async (items) => {
      await client.cancelQueries({ queryKey: key })
      const previous = client.getQueryData<HomeSlider[]>(key)
      const positions = new Map(items.map((item) => [item.id, item.sort_order]))
      client.setQueryData<HomeSlider[]>(key, (current = []) => current.map((slider) => ({ ...slider, sort_order: positions.get(slider.id) ?? slider.sort_order })))
      return { previous }
    },
    onError: (_error, _items, context) => {
      if (context?.previous) client.setQueryData(key, context.previous)
    },
    onSettled: invalidate,
  })

  return { sliders: query.data ?? [], isLoading: query.isLoading, isSaving: createMutation.isPending || updateMutation.isPending, create: createMutation.mutateAsync, update: updateMutation.mutateAsync, remove: removeMutation.mutateAsync, reorder: reorderMutation.mutateAsync }
}

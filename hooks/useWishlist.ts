"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { useAuthStore } from "@/stores/authStore"
import { wishlistService } from "@/services/wishlistService"

const wishlistKey = ["wishlist"] as const

export function useWishlist() {
  const client = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const isReady = useAuthStore((state) => state.isReady)
  const query = useQuery({
    queryKey: wishlistKey,
    queryFn: wishlistService.list,
    enabled: isReady && Boolean(user),
    retry: false,
  })
  const add = useMutation({
    mutationFn: wishlistService.add,
    onSuccess: async () => client.invalidateQueries({ queryKey: wishlistKey }),
  })
  const remove = useMutation({
    mutationFn: wishlistService.remove,
    onSuccess: async () => client.invalidateQueries({ queryKey: wishlistKey }),
  })

  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    add: add.mutateAsync,
    remove: remove.mutateAsync,
    isUpdating: add.isPending || remove.isPending,
  }
}

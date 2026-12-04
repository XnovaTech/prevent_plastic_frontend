"use client"

import { useDeferredValue } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { contactMessageService } from "@/services/contactMessageService"
import { useAuthStore } from "@/stores/authStore"
import type { ContactMessageInput } from "@/types/contactMessage"

export function useSubmitContactMessage() {
  return useMutation({ mutationFn: (input: ContactMessageInput) => contactMessageService.create(input) })
}

export function useAdminContactMessages(search = "") {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const isReady = useAuthStore((state) => state.isReady)
  const deferredSearch = useDeferredValue(search)
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-contact-messages"] })

  const query = useQuery({
    queryKey: ["admin-contact-messages", deferredSearch],
    queryFn: () => contactMessageService.list(deferredSearch),
    enabled: isReady && Boolean(user?.roles?.includes("admin")),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    retry: false,
  })

  return {
    ...query,
    isLoading: !isReady || query.isLoading,
    remove: useMutation({ mutationFn: contactMessageService.remove, onSuccess: invalidate }),
    update: useMutation({ mutationFn: ({ id, input }: { id: number; input: ContactMessageInput }) => contactMessageService.update(id, input), onSuccess: invalidate }),
  }
}

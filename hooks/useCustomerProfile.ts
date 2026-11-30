"use client"

import { useMutation } from "@tanstack/react-query"

import { authService } from "@/services/authService"
import { useAuthStore } from "@/stores/authStore"
import type { UpdateProfileInput } from "@/types/auth"

export function useCustomerProfile() {
  const setUser = useAuthStore((state) => state.setUser)
  const updateProfile = useMutation({
    mutationFn: (input: UpdateProfileInput) => authService.updateProfile(input),
    onSuccess: setUser,
  })

  return {
    updateProfile: updateProfile.mutateAsync,
    isSavingProfile: updateProfile.isPending,
  }
}

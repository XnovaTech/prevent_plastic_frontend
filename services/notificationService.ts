import { api } from "@/lib/api"
import type { ApiResponse } from "@/types/auth"
import type { DashboardNotification, NotificationFeed } from "@/types/notification"

export const notificationService = {
  async list(): Promise<NotificationFeed> {
    const response = await api.get<ApiResponse<NotificationFeed>>("/notifications")
    return response.data.data
  },

  async markRead(id: number): Promise<DashboardNotification> {
    const response = await api.patch<ApiResponse<DashboardNotification>>(
      `/notifications/${id}/read`
    )
    return response.data.data
  },
}

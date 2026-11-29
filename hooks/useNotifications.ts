"use client"

import { useCallback, useEffect, useState } from "react"

import { notificationService } from "@/services/notificationService"
import type { DashboardNotification } from "@/types/notification"

export function useNotifications() {
  const [notifications, setNotifications] = useState<DashboardNotification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const feed = await notificationService.list()
      setNotifications(feed.notifications)
      setUnreadCount(feed.unread_count)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const markRead = async (notification: DashboardNotification) => {
    if (notification.read_at) return

    await notificationService.markRead(notification.id)
    setNotifications((current) =>
      current.map((item) =>
        item.id === notification.id
          ? { ...item, read_at: new Date().toISOString() }
          : item
      )
    )
    setUnreadCount((current) => Math.max(0, current - 1))
  }

  return { isLoading, markRead, notifications, refresh, unreadCount }
}

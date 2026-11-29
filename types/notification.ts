export type DashboardNotification = {
  id: number
  type: string
  title: string
  body?: string | null
  data?: { href?: string; [key: string]: unknown } | null
  read_at?: string | null
  created_at: string
}

export type NotificationFeed = {
  notifications: DashboardNotification[]
  unread_count: number
}

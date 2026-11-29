"use client"

import Link from "next/link"
import { Bell } from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/components/ui/button"
import { Popover, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { useNotifications } from "@/hooks/useNotifications"
import type { DashboardNotification } from "@/types/notification"

function relativeTime(value: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60_000))
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes}m ago`
  if (minutes < 1_440) return `${Math.floor(minutes / 60)}h ago`
  return `${Math.floor(minutes / 1_440)}d ago`
}

function NotificationItem({ notification, onRead }: { notification: DashboardNotification; onRead: () => void }) {
  const content = (
    <span className="block rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-brand-yellow-bg">
      <span className="flex items-start gap-2">
        {!notification.read_at && <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-orange" />}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-brand">{notification.title}</span>
          {notification.body && <span className="mt-0.5 block text-xs leading-5 text-brand-light">{notification.body}</span>}
          <span className="mt-1 block text-[10px] font-semibold tracking-wide text-brand-gray-3 uppercase">{relativeTime(notification.created_at)}</span>
        </span>
      </span>
    </span>
  )

  return notification.data?.href ? (
    <Link href={notification.data.href} onClick={onRead}>{content}</Link>
  ) : (
    <button className="w-full" onClick={onRead} type="button">{content}</button>
  )
}

export function DashboardNotifications() {
  const { isLoading, markRead, notifications, unreadCount } = useNotifications()

  return (
    <PopoverTrigger>
      <Button aria-label="Notifications" className="relative border-[#dce4da] bg-white text-brand-4 hover:bg-brand-yellow-bg" size="icon" variant="outline">
        <Bell size={18} />
        {unreadCount > 0 && <span className="absolute -top-1 -right-1 flex min-w-4 items-center justify-center rounded-full bg-brand-orange px-1 text-[9px] font-bold leading-4 text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>}
      </Button>
      <Popover className="w-[min(23rem,calc(100vw-2rem))] gap-0 rounded-[24px] border border-[#dce4da] bg-white p-2 text-brand shadow-[0_22px_55px_-30px_rgba(27,65,56,0.55)]" placement="bottom end">
        <PopoverHeader className="border-b border-[#edf1eb] px-3 py-2.5">
          <PopoverTitle className="font-serif text-xl text-brand">Notifications</PopoverTitle>
          <p className="text-xs text-brand-light">{unreadCount ? `${unreadCount} unread` : "You’re all caught up."}</p>
        </PopoverHeader>
        <div className="max-h-[22rem] overflow-y-auto py-1">
          {isLoading ? <p className="px-3 py-5 text-sm text-brand-light">Loading notifications…</p> : notifications.length ? notifications.map((notification) => <NotificationItem key={notification.id} notification={notification} onRead={() => void markRead(notification)} />) : <p className="px-3 py-5 text-sm text-brand-light">No notifications yet.</p>}
        </div>
      </Popover>
    </PopoverTrigger>
  )
}

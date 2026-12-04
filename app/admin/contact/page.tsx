"use client"

import { MagnifyingGlass, Trash } from "@phosphor-icons/react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAdminContactMessages } from "@/hooks/useContactMessages"
import { notifyError, notifySuccess } from "@/lib/notifications"

export default function AdminContactPage() {
  const [search, setSearch] = useState("")
  const [expandedMessageIds, setExpandedMessageIds] = useState<Set<number>>(new Set())
  const { data: messages = [], isLoading, remove } = useAdminContactMessages(search)

  function toggleMessage(id: number) {
    setExpandedMessageIds((current) => {
      const next = new Set(current)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  async function deleteMessage(id: number) {
    try {
      await remove.mutateAsync(id)
      notifySuccess("Contact message deleted.")
    } catch (error) { notifyError(error) }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10 lg:px-10">
      <p className="text-[11px] font-bold tracking-[0.16em] text-brand-gray-4 uppercase">Inbox</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="font-serif text-5xl tracking-[-0.04em] text-brand">Contact messages.</h1>
          <p className="mt-2 text-sm text-brand-light">Messages sent from the public Contact page.</p>
        </div>
        <div className="relative w-full max-w-sm">
          <MagnifyingGlass className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-brand-gray-3" />
          <Input
            className="h-11 rounded-full pl-10"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email, or message"
            value={search}
          />
        </div>
      </div>

      <section className="mt-8 overflow-hidden rounded-[28px] border border-[#e1e8df] bg-white">
        <div className="divide-y divide-[#e8ece5]">
          {isLoading ? <p className="p-7 text-sm text-brand-light">Loading messages…</p> : null}
          {!isLoading && messages.length === 0 ? (
            <p className="p-7 text-sm text-brand-light">No contact messages yet.</p>
          ) : null}
          {!isLoading
            ? messages.map((message) => {
                const isLongMessage = message.message.length > 180
                const isExpanded = expandedMessageIds.has(message.id)

                return (
                  <article className="flex gap-4 p-5 sm:p-6" key={message.id}>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="font-semibold text-brand">{message.name}</h2>
                        <a className="text-sm text-brand-3 hover:underline" href={`mailto:${message.email}`}>
                          {message.email}
                        </a>
                        <time className="text-xs text-brand-gray-3">{new Date(message.created_at).toLocaleString()}</time>
                      </div>
                      {message.topic ? (
                        <p className="mt-2 text-xs font-bold tracking-[0.08em] text-brand-orange uppercase">{message.topic}</p>
                      ) : null}
                      <p
                        className={`mt-2 whitespace-pre-wrap text-sm leading-6 text-brand-light${isLongMessage && !isExpanded ? " max-h-[4.5rem] overflow-hidden" : ""}`}
                      >
                        {message.message}
                      </p>
                      {isLongMessage ? (
                        <button
                          className="mt-2 text-xs font-semibold text-brand-3 transition-colors hover:text-brand-orange"
                          onClick={() => toggleMessage(message.id)}
                          type="button"
                        >
                          {isExpanded ? "Show less" : "See more"}
                        </button>
                      ) : null}
                    </div>
                    <Button
                      aria-label={`Delete message from ${message.name}`}
                      isDisabled={remove.isPending}
                      onPress={() => void deleteMessage(message.id)}
                      size="icon-sm"
                      variant="destructive"
                    >
                      <Trash size={15} />
                    </Button>
                  </article>
                )
              })
            : null}
        </div>
      </section>
    </main>
  )
}

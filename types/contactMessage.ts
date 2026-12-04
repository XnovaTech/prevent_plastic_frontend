export type ContactMessage = {
  id: number
  name: string
  email: string
  topic?: string | null
  message: string
  created_at: string
  updated_at: string
}

export type ContactMessageInput = Pick<ContactMessage, "name" | "email" | "topic" | "message">

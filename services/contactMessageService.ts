import { api } from "@/lib/api"
import type { ApiResponse } from "@/types/auth"
import type { ContactMessage, ContactMessageInput } from "@/types/contactMessage"

export const contactMessageService = {
  create: async (input: ContactMessageInput) =>
    (await api.post<ApiResponse<ContactMessage>>("/contact-messages", input)).data.data,
  list: async (search = "") =>
    (await api.get<ApiResponse<ContactMessage[]>>("/admin/contact-messages", { params: { search } })).data.data,
  update: async (id: number, input: ContactMessageInput) =>
    (await api.patch<ApiResponse<ContactMessage>>(`/admin/contact-messages/${id}`, input)).data.data,
  remove: async (id: number) => { await api.delete(`/admin/contact-messages/${id}`) },
}

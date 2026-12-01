import "server-only"

type PublicApiResponse<T> = { data?: T }

export async function getPublicSliderData<T>(path: string): Promise<T[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL
  if (!apiUrl) return []

  try {
    const response = await fetch(`${apiUrl}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
    if (!response.ok) return []
    const payload = (await response.json()) as PublicApiResponse<T[]>
    return payload.data ?? []
  } catch {
    return []
  }
}

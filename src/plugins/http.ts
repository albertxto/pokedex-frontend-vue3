import { useAuthStore } from '@/stores/auth'

type Method = 'DELETE' | 'GET' | 'PATCH' | 'POST'

export interface HttpResponse<T = unknown> {
  data: T
  headers: Headers
  ok: boolean
  status: number
}

export class HttpError extends Error {
  readonly response: HttpResponse

  constructor (response: HttpResponse) {
    super(`Request failed with status code ${response.status}`)
    this.name = 'HttpError'
    this.response = response
  }
}

// Get the message sent by the server, if there is any
export const getServerMessage = (error: unknown): string | undefined => {
  if (!(error instanceof HttpError)) return undefined
  return (error.response.data as { message?: string } | null)?.message
}

const baseURL = import.meta.env.VITE_API_BASE_URL

const joinUrl = (base: string, path: string) => base
  ? `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
  : path

// Parse the body as JSON when possible, otherwise return the raw text
const parseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

const send = async (method: Method, url: string, payload?: unknown): Promise<HttpResponse> => {
  const headers: Record<string, string> = { Accept: '*/*' }
  if (payload !== undefined) headers['Content-Type'] = 'application/json'

  // If access token is exist, set authorization header before request is sent
  const { accessToken } = useAuthStore()
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`

  const response = await fetch(joinUrl(baseURL, url), {
    method,
    headers,
    body: payload === undefined ? undefined : JSON.stringify(payload)
  })

  return {
    data: await parseBody(response),
    headers: response.headers,
    ok: response.ok,
    status: response.status
  }
}

const request = async <T>(
  method: Method, url: string, payload?: unknown
): Promise<HttpResponse<T>> => {
  const authStore = useAuthStore()
  let response = await send(method, url, payload)

  if (response.status === 401 && authStore.isRetryToken) {
    authStore.isRetryToken = false

    // Refresh access token, the retried request reads the new token from store
    let isRefreshed = false
    try {
      await authStore.refreshAccessToken()
      isRefreshed = true
    } catch {
      authStore.reset()
    }

    if (isRefreshed) response = await send(method, url, payload)
  }

  // Unlike a network failure, an HTTP error status does not reject fetch
  if (!response.ok) throw new HttpError(response)

  return response as HttpResponse<T>
}

export const httpClient = {
  delete: <T>(url: string) => request<T>('DELETE', url),
  get: <T>(url: string) => request<T>('GET', url),
  patch: <T>(url: string, payload?: unknown) => request<T>('PATCH', url, payload),
  post: <T>(url: string, payload?: unknown) => request<T>('POST', url, payload)
}

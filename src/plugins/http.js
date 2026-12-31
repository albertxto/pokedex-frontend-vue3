import store from '@/store'

const baseURL = import.meta.env.VITE_API_BASE_URL

const joinUrl = (base, path) => base
  ? `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
  : path

// Parse the body as JSON when possible, otherwise return the raw text
const parseBody = async (response) => {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

const send = async (method, url, payload) => {
  const headers = { Accept: '*/*' }
  if (payload !== undefined) headers['Content-Type'] = 'application/json'

  // If access token is exist, set authorization header before request is sent
  const accessToken = store.getters['auth/accessToken']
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

const request = async (method, url, payload) => {
  let response = await send(method, url, payload)

  if (response.status === 401 && store.getters['auth/isRetryToken']) {
    store.commit('auth/SET_IS_RETRY_TOKEN', false)

    // Refresh access token, the retried request reads the new token from store
    let isRefreshed = false
    try {
      await store.dispatch('auth/refreshToken')
      isRefreshed = true
    } catch {
      store.commit('auth/RESET')
    }

    if (isRefreshed) response = await send(method, url, payload)
  }

  // Unlike a network failure, an HTTP error status does not reject fetch
  if (!response.ok) {
    const error = new Error(`Request failed with status code ${response.status}`)
    error.response = response
    throw error
  }

  return response
}

export const httpClient = {
  delete: (url) => request('DELETE', url),
  get: (url) => request('GET', url),
  patch: (url, payload) => request('PATCH', url, payload),
  post: (url, payload) => request('POST', url, payload)
}

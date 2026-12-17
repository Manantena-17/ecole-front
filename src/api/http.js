const BASE = '/api/v1'

export class ApiError extends Error {
  constructor(status, message, errors = null) {
    super(message)
    this.status = status
    this.errors = errors // erreurs de validation (422)
  }
}

export async function http(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const token = localStorage.getItem('token')
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, "Impossible de joindre l'API. Le serveur Laravel est-il lancé ?")
  }

  if (res.status === 204) return null // DELETE réussi, corps vide

  const json = await res.json().catch(() => null)

  if (!res.ok) {
    if (res.status === 401 && auth) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.assign('/login') // token expiré ou invalide
    }
    throw new ApiError(res.status, json?.message || 'Erreur serveur', json?.errors)
  }

  return json
}
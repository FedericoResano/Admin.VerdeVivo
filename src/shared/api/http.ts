// Cliente HTTP del panel. Manda la cookie de sesión y el encabezado anti-CSRF que exige la API;
// traduce ProblemDetails a ApiError y avisa cuando la sesión venció (401).

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''
const CSRF_HEADER = { 'X-VerdeVivo-Admin': '1' }

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, message: string, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }

  /** Primer error de un campo, con la clave en camelCase como la manda la API. */
  field(name: string) {
    return this.fieldErrors[name]?.[0]
  }
}

interface ProblemDetails {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

type Query = Record<string, string | number | boolean | undefined | null>

let onUnauthorized: () => void = () => {}
/** El router registra acá qué hacer cuando la sesión vence (ir al login). */
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

function buildUrl(path: string, query?: Query) {
  const url = new URL(`${API_BASE}/api/admin${path}`, window.location.origin)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value))
  }
  return url
}

async function request<T>(method: string, path: string, options: { query?: Query; body?: unknown; form?: FormData; signal?: AbortSignal } = {}) {
  const headers: Record<string, string> = { Accept: 'application/json', ...CSRF_HEADER }
  let body: BodyInit | undefined
  if (options.form) body = options.form // el navegador arma el Content-Type multipart
  else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(options.body)
  }

  let response: Response
  try {
    response = await fetch(buildUrl(path, options.query), { method, headers, body, signal: options.signal, credentials: 'include' })
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error
    throw new ApiError(0, 'No pudimos conectarnos con la API. Revisá que esté corriendo.')
  }

  if (!response.ok) {
    const problem = (await response.json().catch(() => ({}))) as ProblemDetails
    const error = new ApiError(response.status, problem.detail ?? problem.title ?? 'Ocurrió un error inesperado.', problem.errors)
    if (response.status === 401 && path !== '/auth/login') onUnauthorized()
    throw error
  }

  return (response.status === 204 ? undefined : await response.json()) as T
}

export const http = {
  get: <T>(path: string, query?: Query, signal?: AbortSignal) => request<T>('GET', path, { query, signal }),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, { body }),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, { body }),
  delete: <T>(path: string) => request<T>('DELETE', path),
  upload: <T>(path: string, form: FormData) => request<T>('POST', path, { form }),
}

/** Las imágenes las sirve la API: en desarrollo pasan por el proxy de Vite. */
export function assetUrl(path: string | null | undefined) {
  if (!path) return ''
  return /^https?:\/\//.test(path) ? path : `${API_BASE}${path}`
}

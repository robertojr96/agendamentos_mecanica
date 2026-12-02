import { useAuthStore } from '../stores/auth.js'
import router from '../router/index.js'

export async function apiRequest(path, options = {}) {
  const auth = useAuthStore()
  const headers = new Headers(options.headers || {})
  if (options.body) headers.set('Content-Type', 'application/json')
  if (auth.token) headers.set('Authorization', `Bearer ${auth.token}`)

  let response
  try {
    response = await fetch(`/api${path}`, { ...options, headers })
  } catch {
    throw new Error(
      'API indisponível. Inicie o backend na porta 3000 com "npm --prefix backend run start:dev".',
    )
  }

  const result =
    response.status === 204
      ? null
      : response.headers.get('content-type')?.includes('application/json')
        ? await response.json()
        : null

  if (!response.ok) {
    if (response.status === 401 && auth.token) {
      auth.sair('Sua sessão expirou. Entre novamente.')
      if (router.currentRoute.value.name !== 'login') {
        void router.push({ name: 'login' })
      }
    }

    const message = Array.isArray(result?.message) ? result.message.join(' ') : result?.message
    throw new Error(
      message ||
        (response.status >= 500
          ? 'API indisponível. Confira se o backend está rodando na porta 3000.'
          : 'Não foi possível concluir a solicitação.'),
    )
  }

  return result
}

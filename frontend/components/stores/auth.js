import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

const TOKEN_KEY = 'mecanica.accessToken'
const USER_KEY = 'mecanica.user'

function readStoredUser() {
  try {
    return JSON.parse(sessionStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

async function parseJsonSafe(response) {
  if (response.status === 204) return null
  if (!response.headers.get('content-type')?.includes('application/json')) return null
  return response.json()
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(sessionStorage.getItem(TOKEN_KEY) || '')
  const user = ref(readStoredUser())
  const tokenChecked = ref(false)
  const busy = ref(false)
  const sessionNotice = ref('')

  const isAuthenticated = computed(() => Boolean(token.value))

  function persistSession(accessToken, userData) {
    token.value = accessToken
    user.value = userData
    tokenChecked.value = true
    sessionNotice.value = ''
    sessionStorage.setItem(TOKEN_KEY, accessToken)
    sessionStorage.setItem(USER_KEY, JSON.stringify(userData))
  }

  function sair(message = '') {
    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(USER_KEY)
    token.value = ''
    user.value = null
    tokenChecked.value = false
    sessionNotice.value = message
  }

  async function authenticate(endpoint, payload) {
    busy.value = true
    sessionNotice.value = ''
    try {
      let response
      try {
        response = await fetch(`/api/auth/${endpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } catch {
        throw new Error(
          'API indisponível. Inicie o backend na porta 3000 com "npm --prefix backend run start:dev".',
        )
      }

      const result = await parseJsonSafe(response)
      if (!response.ok) {
        const message = Array.isArray(result?.message) ? result.message.join(' ') : result?.message
        throw new Error(message || 'Não foi possível autenticar.')
      }

      persistSession(result.accessToken, result.user)
      return result
    } finally {
      busy.value = false
    }
  }

  async function entrar({ email, senha }) {
    return authenticate('login', { email, senha })
  }

  async function registrar({ nome, email, senha }) {
    return authenticate('register', { nome, email, senha })
  }

  async function conferirToken() {
    if (!token.value) {
      tokenChecked.value = false
      return false
    }

    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
      })

      if (!response.ok) {
        sair('Sua sessão expirou ou é inválida. Faça login novamente.')
        return false
      }

      const result = await parseJsonSafe(response)
      if (!result?.valid || !result?.user) {
        sair('Não foi possível validar sua sessão. Faça login novamente.')
        return false
      }

      user.value = result.user
      sessionStorage.setItem(USER_KEY, JSON.stringify(result.user))
      tokenChecked.value = true
      sessionNotice.value = ''
      return true
    } catch {
      sessionNotice.value =
        'Não foi possível conferir o token no servidor. Confira se o backend está rodando na porta 3000.'
      return false
    }
  }

  return {
    token,
    user,
    tokenChecked,
    busy,
    sessionNotice,
    isAuthenticated,
    entrar,
    registrar,
    conferirToken,
    sair,
  }
})

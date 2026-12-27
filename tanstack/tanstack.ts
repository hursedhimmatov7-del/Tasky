import { QueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { refreshTokens } from '@/tanstack/api'
import type { Session } from '@/types/auth'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      retry: (count, error) => count < 2 && !(isAxiosError(error) && error.response && error.response.status < 500),
    },
  },
})
export const sessionKey = ['session']
const storageKey = 'tasky-session'

export function saveStorage(session: Session) {
  localStorage.setItem(storageKey, JSON.stringify(session))
}

export function clearStorage() {
  localStorage.removeItem(storageKey)
}

export function getStorage(): Session | null {
  const savedSession = localStorage.getItem(storageKey)
  if (!savedSession) return null

  try {
    const session: Session | null = JSON.parse(savedSession)
    if (!session?.user?.id || !session.access_token || !session.refresh_token) return null
    return session
  } catch {
    return null
  }
}

export async function restoreStorage() {
  const session = getStorage()
  if (!session) return null

  try {
    const tokens = await refreshTokens(session.refresh_token)
    const currentSession = getStorage()
    if (currentSession?.refresh_token !== session.refresh_token) return currentSession
    const updatedSession = { ...currentSession, ...tokens }
    saveStorage(updatedSession)
    return updatedSession
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) {
      const currentSession = getStorage()
      if (currentSession?.refresh_token !== session.refresh_token) return currentSession
      clearStorage()
      return null
    }

    throw error
  }
}

export async function authorizedRequest<T>(request: (accessToken: string) => Promise<T>) {
  const session = queryClient.getQueryData<Session | null>(sessionKey)
  if (!session) throw new Error('Войди в аккаунт.')

  try {
    return await request(session.access_token)
  } catch (error) {
    if (!isAxiosError(error) || error.response?.status !== 401) throw error

    // Пока запрос шёл, токен мог обновить соседний запрос
    const currentSession = queryClient.getQueryData<Session | null>(sessionKey)
    const updatedSession = currentSession && currentSession.access_token !== session.access_token
      ? currentSession
      : await queryClient.fetchQuery({ queryKey: sessionKey, queryFn: restoreStorage, staleTime: 0 })
    if (!updatedSession) throw error

    return request(updatedSession.access_token)
  }
}

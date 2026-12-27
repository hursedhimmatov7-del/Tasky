import axios from 'axios'
import type { LoginInput, RegisterInput, Session, Tokens } from '@/types/auth'

export const apiUrl: string = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1'
const api = apiUrl + '/auth'

export async function loginUser(values: LoginInput) {
  const { data } = await axios.post<Session>(api + '/login', values)
  return data
}

export async function registerUser(values: RegisterInput) {
  const { data } = await axios.post<Session>(api + '/register', values)
  return data
}

export async function loginWithGoogle(credential: string) {
  const { data } = await axios.post<Session>(api + '/google', { credential })
  return data
}

export async function refreshTokens(refreshToken: string) {
  const { data } = await axios.post<Tokens>(api + '/refresh', { refresh_token: refreshToken })
  return data
}

export async function logoutUser(refreshToken: string) {
  await axios.post(api + '/logout', { refresh_token: refreshToken })
}

const messages: Record<string, string> = {
  'Invalid email or password': 'Неверная почта или пароль.',
  'Email already registered': 'Аккаунт с такой почтой уже есть.',
  'Invalid Google token': 'Google не подтвердил вход. Попробуй ещё раз.',
  'Google sign-in is not configured': 'Вход через Google не настроен на сервере.',
}

export function getErrorText(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) return fallback
  if (!error.response) return 'Сервер не отвечает. Проверь подключение и попробуй ещё раз.'

  const { status, data } = error.response
  const message = messages[data?.error?.message]
  if (message) return message
  if (status === 403) return 'У тебя нет прав на это действие.'
  if (status === 410) return 'Срок действия ссылки истёк.'
  if (status === 429) return 'Слишком много попыток. Подожди немного.'
  return fallback
}

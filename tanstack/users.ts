import axios from 'axios'
import { apiUrl } from '@/tanstack/api'
import type { PasswordInput, User, UserInput } from '@/types/users'

const api = apiUrl + '/auth'

export async function getProfile(accessToken: string) {
  const { data } = await axios.get<User>(api + '/me', {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function updateProfile(accessToken: string, user: UserInput) {
  const { data } = await axios.patch<User>(api + '/me', user, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function changePassword(accessToken: string, values: PasswordInput) {
  await axios.post(api + '/change-password', values, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

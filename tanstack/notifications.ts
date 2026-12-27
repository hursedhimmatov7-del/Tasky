import axios from 'axios'
import { apiUrl } from '@/tanstack/api'
import type { NotificationsPage } from '@/types/notifications'

const api = (slug: string) => apiUrl + '/workspaces/' + slug + '/notifications/'

export async function getNotifications(accessToken: string, slug: string, params: { limit: number; read?: 'false'; cursor?: string }) {
  const { data } = await axios.get<NotificationsPage>(api(slug), {
    headers: { Authorization: 'Bearer ' + accessToken },
    params: params,
  })
  return data
}

export async function readNotification(accessToken: string, slug: string, id: string) {
  await axios.post(api(slug) + id + '/read', undefined, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function readAllNotifications(accessToken: string, slug: string) {
  await axios.post(api(slug) + 'read-all', undefined, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

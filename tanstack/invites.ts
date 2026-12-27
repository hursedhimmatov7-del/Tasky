import axios from 'axios'
import { apiUrl } from '@/tanstack/api'
import type { Invite, InviteInput } from '@/types/workspaces'

const api = apiUrl + '/invites/'

export async function getInvite(token: string) {
  const { data } = await axios.get<Invite>(api + encodeURIComponent(token))
  return data
}

export async function createInvite(accessToken: string, slug: string, invite: InviteInput) {
  const { data } = await axios.post<{ token: string; email: string }>(apiUrl + '/workspaces/' + slug + '/members/invite', invite, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function acceptInvite(accessToken: string, token: string) {
  await axios.post(api + encodeURIComponent(token) + '/accept', undefined, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

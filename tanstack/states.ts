import axios from 'axios'
import { apiUrl } from '@/tanstack/api'
import type { State, StateInput } from '@/types/projects'

const api = (slug: string, projectId: string) => apiUrl + '/workspaces/' + slug + '/projects/' + projectId + '/states'

export async function getStates(accessToken: string, slug: string, projectId: string) {
  const { data } = await axios.get<State[]>(api(slug, projectId), {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function createState(accessToken: string, slug: string, projectId: string, state: StateInput) {
  const { data } = await axios.post<State>(api(slug, projectId) + '/', state, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function updateState(accessToken: string, slug: string, projectId: string, id: string, state: Partial<StateInput>) {
  const { data } = await axios.patch<State>(api(slug, projectId) + '/' + id, state, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function deleteState(accessToken: string, slug: string, projectId: string, id: string, transferId?: string) {
  await axios.delete(api(slug, projectId) + '/' + id, {
    headers: { Authorization: 'Bearer ' + accessToken },
    data: transferId ? { transfer_to_state_id: transferId } : {},
  })
}

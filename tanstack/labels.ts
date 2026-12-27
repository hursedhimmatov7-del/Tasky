import axios from 'axios'
import { apiUrl } from '@/tanstack/api'
import type { Label, LabelInput } from '@/types/projects'

const api = (slug: string, projectId: string) => apiUrl + '/workspaces/' + slug + '/projects/' + projectId + '/labels'

export async function getLabels(accessToken: string, slug: string, projectId: string) {
  const { data } = await axios.get<Label[]>(api(slug, projectId), {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function createLabel(accessToken: string, slug: string, projectId: string, label: LabelInput) {
  const { data } = await axios.post<Label>(api(slug, projectId) + '/', label, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function updateLabel(accessToken: string, slug: string, projectId: string, id: string, label: Partial<LabelInput>) {
  const { data } = await axios.patch<Label>(api(slug, projectId) + '/' + id, label, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function deleteLabel(accessToken: string, slug: string, projectId: string, id: string) {
  await axios.delete(api(slug, projectId) + '/' + id, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

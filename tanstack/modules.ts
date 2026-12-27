import axios from 'axios'
import { apiUrl } from '@/tanstack/api'
import type { Module, ModuleInput } from '@/types/planning'

const api = (slug: string, projectId: string) => apiUrl + '/workspaces/' + slug + '/projects/' + projectId + '/modules/'

export async function getModules(accessToken: string, slug: string, projectId: string) {
  const { data } = await axios.get<Module[]>(api(slug, projectId), {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function getModule(accessToken: string, slug: string, projectId: string, id: string) {
  const { data } = await axios.get<Module>(api(slug, projectId) + id, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function createModule(accessToken: string, slug: string, projectId: string, module: ModuleInput) {
  const { data } = await axios.post<Module>(api(slug, projectId), module, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function updateModule(accessToken: string, slug: string, projectId: string, id: string, module: ModuleInput) {
  const { data } = await axios.patch<Module>(api(slug, projectId) + id, module, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function deleteModule(accessToken: string, slug: string, projectId: string, id: string) {
  await axios.delete(api(slug, projectId) + id, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function addModuleIssues(accessToken: string, slug: string, projectId: string, id: string, issueIds: string[]) {
  await axios.post(api(slug, projectId) + id + '/issues', { issue_ids: issueIds }, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function removeModuleIssue(accessToken: string, slug: string, projectId: string, id: string, issueId: string) {
  await axios.delete(api(slug, projectId) + id + '/issues/' + issueId, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

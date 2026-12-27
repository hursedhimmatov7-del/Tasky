import axios from 'axios'
import { apiUrl } from '@/tanstack/api'
import type { Cycle, CycleInput } from '@/types/planning'

const api = (slug: string, projectId: string) => apiUrl + '/workspaces/' + slug + '/projects/' + projectId + '/cycles/'

export async function getCycles(accessToken: string, slug: string, projectId: string) {
  const { data } = await axios.get<Cycle[]>(api(slug, projectId), {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function getCycle(accessToken: string, slug: string, projectId: string, id: string) {
  const { data } = await axios.get<Cycle>(api(slug, projectId) + id, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function createCycle(accessToken: string, slug: string, projectId: string, cycle: CycleInput) {
  const { data } = await axios.post<Cycle>(api(slug, projectId), cycle, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function updateCycle(accessToken: string, slug: string, projectId: string, id: string, cycle: CycleInput) {
  const { data } = await axios.patch<Cycle>(api(slug, projectId) + id, cycle, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function deleteCycle(accessToken: string, slug: string, projectId: string, id: string) {
  await axios.delete(api(slug, projectId) + id, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function addCycleIssues(accessToken: string, slug: string, projectId: string, id: string, issueIds: string[]) {
  await axios.post(api(slug, projectId) + id + '/issues', { issue_ids: issueIds }, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function removeCycleIssue(accessToken: string, slug: string, projectId: string, id: string, issueId: string) {
  await axios.delete(api(slug, projectId) + id + '/issues/' + issueId, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

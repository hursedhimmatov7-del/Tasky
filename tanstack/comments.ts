import axios from 'axios'
import { apiUrl } from '@/tanstack/api'
import type { Activity, Comment } from '@/types/issues'

const api = (slug: string, projectId: string, issueId: string) =>
  apiUrl + '/workspaces/' + slug + '/projects/' + projectId + '/issues/' + issueId

export async function getComments(accessToken: string, slug: string, projectId: string, issueId: string) {
  const { data } = await axios.get<Comment[]>(api(slug, projectId, issueId) + '/comments', {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function createComment(accessToken: string, slug: string, projectId: string, issueId: string, body: string) {
  await axios.post(api(slug, projectId, issueId) + '/comments', { body }, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function updateComment(accessToken: string, slug: string, projectId: string, issueId: string, id: string, body: string) {
  await axios.patch(api(slug, projectId, issueId) + '/comments/' + id, { body }, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function deleteComment(accessToken: string, slug: string, projectId: string, issueId: string, id: string) {
  await axios.delete(api(slug, projectId, issueId) + '/comments/' + id, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function getActivity(accessToken: string, slug: string, projectId: string, issueId: string) {
  const { data } = await axios.get<{ data: Activity[] }>(api(slug, projectId, issueId) + '/activity', {
    headers: { Authorization: 'Bearer ' + accessToken },
    params: { limit: 100 },
  })
  return data.data
}

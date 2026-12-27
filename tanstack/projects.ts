import axios from 'axios'
import { apiUrl } from '@/tanstack/api'
import type { Project, ProjectInput, ProjectMember, ProjectMemberInput, ProjectUpdateInput } from '@/types/projects'

const api = (slug: string) => apiUrl + '/workspaces/' + slug + '/projects/'

export async function getProjects(accessToken: string, slug: string) {
  const { data } = await axios.get<Project[]>(api(slug), {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function getProject(accessToken: string, slug: string, projectId: string) {
  const { data } = await axios.get<Project>(api(slug) + projectId, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function createProject(accessToken: string, slug: string, project: ProjectInput) {
  const { data } = await axios.post<Project>(api(slug), project, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function updateProject(accessToken: string, slug: string, projectId: string, project: ProjectUpdateInput) {
  const { data } = await axios.patch<Project>(api(slug) + projectId, project, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function deleteProject(accessToken: string, slug: string, projectId: string) {
  await axios.delete(api(slug) + projectId, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function getProjectMembers(accessToken: string, slug: string, projectId: string) {
  const { data } = await axios.get<ProjectMember[]>(api(slug) + projectId + '/members', {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function addProjectMember(accessToken: string, slug: string, projectId: string, member: ProjectMemberInput) {
  const { data } = await axios.post<ProjectMember>(api(slug) + projectId + '/members', member, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function removeProjectMember(accessToken: string, slug: string, projectId: string, userId: string) {
  await axios.delete(api(slug) + projectId + '/members/' + userId, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

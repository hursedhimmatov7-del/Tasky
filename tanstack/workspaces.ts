import axios from 'axios'
import { apiUrl } from '@/tanstack/api'
import type { AssignableRole, MemberInput, Workspace, WorkspaceInput, WorkspaceMember } from '@/types/workspaces'

const api = apiUrl + '/workspaces/'

export async function getWorkspaces(accessToken: string) {
  const { data } = await axios.get<Workspace[]>(api, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function getWorkspace(accessToken: string, slug: string) {
  const { data } = await axios.get<Workspace>(api + slug, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function createWorkspace(accessToken: string, workspace: WorkspaceInput) {
  const { data } = await axios.post<Workspace>(api, workspace, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function updateWorkspace(accessToken: string, slug: string, workspace: Partial<WorkspaceInput>) {
  const { data } = await axios.patch<Workspace>(api + slug, workspace, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function deleteWorkspace(accessToken: string, slug: string) {
  await axios.delete(api + slug, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function getMembers(accessToken: string, slug: string) {
  const { data } = await axios.get<WorkspaceMember[]>(api + slug + '/members', {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function addMember(accessToken: string, slug: string, member: MemberInput) {
  const { data } = await axios.post<WorkspaceMember>(api + slug + '/members', member, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function updateMemberRole(accessToken: string, slug: string, userId: string, role: AssignableRole) {
  const { data } = await axios.patch<WorkspaceMember>(api + slug + '/members/' + userId, { role }, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function removeMember(accessToken: string, slug: string, userId: string) {
  await axios.delete(api + slug + '/members/' + userId, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

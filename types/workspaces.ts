import type { User } from '@/types/users'

export type WorkspaceRole = 'owner' | 'admin' | 'member' | 'guest'
export type AssignableRole = Exclude<WorkspaceRole, 'owner'>

export type WorkspaceInput = {
  name: string
  slug: string
}

export type Workspace = WorkspaceInput & {
  id: string
  owner_id: string
  created_at: string
}

export type WorkspaceMember = {
  workspace_id: string
  user_id: string
  role: WorkspaceRole
  user: User
}

export type MemberInput = {
  user_id: string
  role: AssignableRole
}

export type InviteInput = {
  email: string
  role: AssignableRole
}

export type Invite = InviteInput & {
  expires_at: string
  workspace: Pick<Workspace, 'id' | 'name' | 'slug'>
  invited_by: { display_name: string }
}

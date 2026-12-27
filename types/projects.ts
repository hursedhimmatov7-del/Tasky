import type { User } from '@/types/users'

export type ProjectRole = 'admin' | 'member' | 'viewer'
export type StateGroup = 'backlog' | 'unstarted' | 'started' | 'completed' | 'cancelled'

export type ProjectInput = {
  name: string
  identifier: string
  description?: string
  lead_id?: string
}

export type ProjectUpdateInput = {
  name?: string
  description?: string | null
  lead_id?: string | null
  is_archived?: boolean
}

export type Project = {
  id: string
  workspace_id: string
  name: string
  identifier: string
  description: string | null
  lead_id: string | null
  is_archived: boolean
}

export type ProjectMember = {
  project_id: string
  user_id: string
  role: ProjectRole
  user: User
}

export type ProjectMemberInput = Pick<ProjectMember, 'user_id' | 'role'>

export type StateInput = {
  name: string
  color: string
  group: StateGroup
  order: number
  is_default: boolean
}

export type State = StateInput & {
  id: string
  project_id: string
}

export type LabelInput = {
  name: string
  color: string
}

export type Label = LabelInput & {
  id: string
}

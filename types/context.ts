import type { Session } from '@/types/auth'
import type { Project } from '@/types/projects'
import type { WorkspaceMember } from '@/types/workspaces'

export type WorkspaceContext = Session & {
  slug: string
  members: WorkspaceMember[]
  canManage: boolean
  canWrite: boolean
}

export type ProjectContext = WorkspaceContext & {
  project: Project
}

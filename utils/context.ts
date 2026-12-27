import { createContext, useContext } from 'react'
import type { Session } from '@/types/auth'
import type { ProjectContext as Project, WorkspaceContext as Workspace } from '@/types/context'

export const SessionContext = createContext<Session | null>(null)
export const WorkspaceContext = createContext<Workspace | null>(null)
export const ProjectContext = createContext<Project | null>(null)

export function useSession() {
  const session = useContext(SessionContext)
  if (!session) throw new Error('Нет сессии')
  return session
}

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext)
  if (!workspace) throw new Error('Нет пространства')
  return workspace
}

export function useProject() {
  const project = useContext(ProjectContext)
  if (!project) throw new Error('Нет проекта')
  return project
}

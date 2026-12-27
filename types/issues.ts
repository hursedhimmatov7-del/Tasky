import type { Label } from '@/types/projects'
import type { User } from '@/types/users'

export type Priority = 'urgent' | 'high' | 'medium' | 'low' | 'none'
export type Author = Pick<User, 'id' | 'display_name' | 'avatar_url'>

export type IssueFilters = {
  cycle?: string
  module?: string
  search?: string
  state?: string[]
  priority?: string[]
  assignee?: string[]
  label?: string[]
}

export type IssueInput = {
  title: string
  description?: string
  state_id: string
  priority: Priority
  assignee_ids: string[]
  label_ids: string[]
  start_date: string | null
  due_date: string | null
  parent_id?: string
}

export type IssueUpdateInput = {
  title?: string
  description?: string | null
  state_id?: string
  priority?: Priority
  start_date?: string | null
  due_date?: string | null
}

export type Issue = {
  id: string
  project_id: string
  sequence_id: number
  title: string
  description: string | null
  state_id: string
  priority: Priority
  cycle_id: string | null
  parent_id: string | null
  start_date: string | null
  due_date: string | null
  sort_order: number
  created_at: string
  updated_at: string
  assignees: { user_id: string; user: User }[]
  labels: { label: Label }[]
}

export type IssuesPage = {
  data: Issue[]
  next_cursor: string | null
}

export type Comment = {
  id: string
  issue_id: string
  body: string
  created_at: string
  updated_at: string
  deleted_at: string | null
  author: Author
}

export type Activity = {
  id: string
  action: string
  field: string | null
  old_value: string | null
  new_value: string | null
  created_at: string
  actor: Author
}

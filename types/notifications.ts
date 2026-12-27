import type { Author } from '@/types/issues'

export type Notification = {
  id: string
  workspace_id: string
  type: 'issue_assigned' | 'comment_added' | 'mentioned'
  issue_id: string | null
  is_read: boolean
  created_at: string
  actor: Author
}

export type NotificationsPage = {
  data: Notification[]
  unread_count: number
  next_cursor: string | null
}

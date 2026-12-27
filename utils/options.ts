import type { Priority } from '@/types/issues'
import type { CycleStatus, ModuleStatus } from '@/types/planning'
import type { StateGroup } from '@/types/projects'

export const priorities: Record<Priority, string> = {
  urgent: 'Срочный',
  high: 'Высокий',
  medium: 'Средний',
  low: 'Низкий',
  none: 'Без приоритета',
}
export const priorityOrder: Priority[] = ['urgent', 'high', 'medium', 'low', 'none']

export const stateGroups: Record<StateGroup, string> = {
  backlog: 'Бэклог',
  unstarted: 'Не начато',
  started: 'В работе',
  completed: 'Готово',
  cancelled: 'Отменено',
}
export const groupOrder: StateGroup[] = ['backlog', 'unstarted', 'started', 'completed', 'cancelled']

// Порядок и цвета частей в полосе и кольце прогресса
export const progressOrder: StateGroup[] = ['completed', 'started', 'unstarted', 'backlog', 'cancelled']
export const progressColors: Record<StateGroup, string> = {
  completed: 'var(--color-done)',
  started: 'var(--color-warm)',
  unstarted: 'var(--color-sky)',
  backlog: 'var(--color-line)',
  cancelled: 'var(--color-danger)',
}

export const cycleStatuses: Record<CycleStatus, string> = {
  active: 'Идёт',
  upcoming: 'Впереди',
  completed: 'Завершён',
}

export const moduleStatuses: Record<ModuleStatus, string> = {
  backlog: 'Бэклог',
  in_progress: 'В работе',
  paused: 'На паузе',
  completed: 'Готово',
  cancelled: 'Отменено',
}
export const moduleOrder: ModuleStatus[] = ['backlog', 'in_progress', 'paused', 'completed', 'cancelled']

export const roles = {
  owner: 'Владелец',
  admin: 'Админ',
  member: 'Участник',
  guest: 'Гость',
  viewer: 'Наблюдатель',
}

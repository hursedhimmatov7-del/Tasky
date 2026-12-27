export type CycleStatus = 'upcoming' | 'active' | 'completed'
export type ModuleStatus = 'backlog' | 'in_progress' | 'paused' | 'completed' | 'cancelled'
export type PlanKind = 'cycles' | 'modules'

export type Progress = {
  total: number
  backlog: number
  unstarted: number
  started: number
  completed: number
  cancelled: number
  completion_percentage: number
}

export type CycleInput = {
  name: string
  description?: string | null
  start_date: string | null
  end_date: string | null
}

export type Cycle = {
  id: string
  project_id: string
  name: string
  description: string | null
  start_date: string | null
  end_date: string | null
  status: CycleStatus
  progress?: Progress
}

export type ModuleInput = {
  name: string
  description?: string | null
  status: ModuleStatus
  lead_id?: string | null
  start_date: string | null
  target_date: string | null
}

export type Module = {
  id: string
  project_id: string
  name: string
  description: string | null
  status: ModuleStatus
  lead_id: string | null
  start_date: string | null
  target_date: string | null
  progress?: Progress
}

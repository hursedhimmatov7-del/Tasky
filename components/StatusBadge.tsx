import type { CycleStatus, ModuleStatus } from '@/types/planning'

const colors: Record<CycleStatus | ModuleStatus, string> = {
  active: 'var(--color-warm)',
  upcoming: 'var(--color-sky)',
  completed: 'var(--color-done)',
  backlog: 'var(--color-muted)',
  in_progress: 'var(--color-warm)',
  paused: 'var(--color-muted)',
  cancelled: 'var(--color-danger)',
}

const StatusBadge = ({ status, name }: { status: CycleStatus | ModuleStatus; name: string }) => (
  <span className='flex shrink-0 items-center gap-2 text-sm text-ink'>
    <span aria-hidden='true' style={{ backgroundColor: colors[status] }} className='size-2 rounded-full' /> {name}
  </span>
)

export default StatusBadge

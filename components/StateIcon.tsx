'use client'

import type { StateGroup } from '@/types/projects'

const StateIcon = ({ group, color }: { group: StateGroup; color: string }) => (
  <svg aria-hidden='true' viewBox='0 0 16 16' className='size-4 shrink-0' fill='none' stroke={color} strokeWidth='1.8'>
    {(group === 'completed' || group === 'cancelled') && <circle cx='8' cy='8' r='7' fill={color} stroke='none' />}
    {group === 'completed' && <path d='m5 8.2 2 2 4-4.2' stroke='#fff' strokeLinecap='round' strokeLinejoin='round' />}
    {group === 'cancelled' && <path d='m5.7 5.7 4.6 4.6m0-4.6-4.6 4.6' stroke='#fff' strokeLinecap='round' />}
    {group === 'backlog' && <circle cx='8' cy='8' r='6' strokeDasharray='2.4 2.3' />}
    {(group === 'unstarted' || group === 'started') && <circle cx='8' cy='8' r='6' />}
    {group === 'started' && <path d='M8 4.5a3.5 3.5 0 0 1 0 7z' fill={color} stroke='none' />}
  </svg>
)

export default StateIcon

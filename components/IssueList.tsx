'use client'

import { CornerDownRight, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { groupOrder } from '@/utils/options'
import type { Issue } from '@/types/issues'
import type { State } from '@/types/projects'
import { formatDate } from '@/utils/dates'
import Avatar from '@/components/Avatar'
import LabelChip from '@/components/LabelChip'
import PriorityIcon from '@/components/PriorityIcon'
import StateIcon from '@/components/StateIcon'

type IssueListProps = {
  base: string
  identifier: string
  issues: Issue[]
  states: State[]
  grouped?: boolean
  busy?: boolean
  onRemove?: (id: string) => void
}

const IssueList = ({ base, identifier, issues, states, grouped = true, busy, onRemove }: IssueListProps) => {
  const { t, i18n } = useTranslation()
  const sorted = [...states].sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group) || a.order - b.order)
  const groups = grouped
    ? sorted.map((state) => ({ state, items: issues.filter((issue) => issue.state_id === state.id) })).filter(({ items }) => items.length)
    : [{ state: null, items: issues }]

  return (
    <div className='flex flex-col gap-10'>
      {groups.map(({ state, items }) => (
        <section key={state?.id ?? 'all'}>
          {state && (
            <h3 className='mb-2.5 flex items-center gap-2 px-1'>
              <StateIcon group={state.group} color={state.color} /> {state.name}
              <span className='text-muted tabular-nums'>{items.length}</span>
            </h3>
          )}
          <ul className='divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel'>
            {items.map((issue) => {
              const issueState = states.find((item) => item.id === issue.state_id)

              return (
                <li key={issue.id} className='flex items-center'>
                  <Link href={base + '/issues/' + issue.id}
                    className='flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 hover:bg-raised focus-visible:-outline-offset-2 focus-visible:outline-accent'>
                    <PriorityIcon priority={issue.priority} />
                    {!grouped && issueState && <StateIcon group={issueState.group} color={issueState.color} />}
                    <span className='min-w-18 shrink-0 whitespace-nowrap text-muted tabular-nums'>{identifier}-{issue.sequence_id}</span>
                    {issue.parent_id && <CornerDownRight size={14} aria-label={t('Подзадача')} className='-mr-1.5 shrink-0 text-muted' />}
                    <span className='min-w-0 flex-1 truncate'>{issue.title}</span>
                    <span className='hidden shrink-0 gap-1.5 lg:flex'>
                      {issue.labels.map(({ label }) => <LabelChip key={label.id} name={label.name} color={label.color} />)}
                    </span>
                    {issue.due_date && <time dateTime={issue.due_date.slice(0, 10)} className='hidden shrink-0 text-muted sm:block'>{formatDate(issue.due_date, i18n.language)}</time>}
                    <span className='flex shrink-0 -space-x-1'>
                      {issue.assignees.slice(0, 3).map(({ user }) => <Avatar key={user.id} name={user.display_name} src={user.avatar_url} />)}
                    </span>
                  </Link>
                  {onRemove && (
                    <button type='button' disabled={busy} onClick={() => onRemove(issue.id)} aria-label={t('Убрать задачу') + ' ' + issue.title} title={t('Убрать задачу')}
                      className='mr-2 rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger focus-visible:outline-accent disabled:opacity-60'><X size={16} aria-hidden='true' /></button>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

export default IssueList

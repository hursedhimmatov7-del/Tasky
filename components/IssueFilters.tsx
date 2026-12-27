'use client'

import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { ListFilter } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'next/navigation'
import IssueSearch from '@/components/IssueSearch'
import { useProject } from '@/utils/context'
import { filterKeys } from '@/utils/filters'
import { priorities, priorityOrder } from '@/utils/options'
import type { Label, State } from '@/types/projects'
import type { WorkspaceMember } from '@/types/workspaces'

type IssueFiltersProps = {
  states: State[]
  labels: Label[]
  members: WorkspaceMember[]
  children?: ReactNode
}

const IssueFilters = ({ states, labels, members, children }: IssueFiltersProps) => {
  const { t } = useTranslation()
  const params = useSearchParams()
  const { slug, project } = useProject()
  const menu = useRef<HTMLDetailsElement>(null)
  const count = filterKeys.reduce((sum, key) => sum + params.getAll(key).length, 0)

  const groups = [
    { key: 'state', title: t('Статус'), options: states.map(({ id, name }) => ({ id, name })) },
    { key: 'priority', title: t('Приоритет'), options: priorityOrder.map((id) => ({ id, name: t(priorities[id]) })) },
    { key: 'assignee', title: t('Исполнитель'), options: members.map(({ user }) => ({ id: user.id, name: user.display_name })) },
    { key: 'label', title: t('Метка'), options: labels.map(({ id, name }) => ({ id, name })) },
  ]

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])

  function changeParams(change: (params: URLSearchParams) => void) {
    const next = new URLSearchParams(window.location.search)
    change(next)
    window.history.replaceState(null, '', '?' + next)
  }

  function toggle(key: string, value: string) {
    changeParams((next) => {
      if (next.has(key, value)) next.delete(key, value)
      else next.append(key, value)
    })
  }

  function clear() {
    changeParams((next) => filterKeys.forEach((key) => next.delete(key)))
  }

  return (
    <div className='flex flex-wrap items-center gap-2'>
      <IssueSearch base={'/w/' + slug + '/p/' + project.id} className='w-full sm:w-64 lg:hidden' />

      <details ref={menu} className='relative' onKeyDown={(event) => {
        if (event.key === 'Escape') event.currentTarget.open = false
      }}>
        <summary className='flex h-10 list-none items-center gap-2 border border-line rounded-full px-4 text-sm hover:border-accent focus-visible:outline-accent'>
          <ListFilter size={16} aria-hidden='true' /> {t('Фильтры')}
          {count > 0 && <span className='rounded-full bg-accent px-2 text-xs text-canvas tabular-nums'>{count}</span>}
        </summary>
        <div className='absolute left-0 z-20 mt-2 grid max-h-[60dvh] w-[min(88vw,34rem)] origin-top-left grid-cols-2 gap-4 overflow-y-auto rounded-3xl border border-line bg-panel p-5 shadow-2xl shadow-black/10 transition duration-250 ease-out starting:scale-95 starting:opacity-0'>
          {groups.map((group) => (
            <fieldset key={group.key} className='min-w-0'>
              <legend className='mb-1 text-sm'>{group.title}</legend>
              {group.options.length === 0 && <p className='text-sm text-muted'>{t('Пока пусто')}</p>}
              {group.options.map((option) => (
                <label key={option.id} className='flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1.5 text-sm hover:bg-raised'>
                  <input type='checkbox' checked={params.has(group.key, option.id)} onChange={() => toggle(group.key, option.id)} className='size-4 shrink-0 accent-accent' />
                  <span className='truncate'>{option.name}</span>
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      </details>

      {count > 0 && <button type='button' onClick={clear} className='px-2 py-1.5 text-sm text-accent hover:underline focus-visible:outline-accent'>{t('Сбросить')}</button>}
      {children && <div className='flex w-full flex-wrap items-center gap-2 *:min-w-0 *:flex-1 *:basis-32 *:justify-center sm:ml-auto sm:w-auto sm:*:flex-none sm:*:basis-auto'>{children}</div>}
    </div>
  )
}

export default IssueFilters

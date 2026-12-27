'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useProject } from '@/utils/context'
import { priorities, priorityOrder } from '@/utils/options'
import { getErrorText } from '@/tanstack/api'
import { createIssue } from '@/tanstack/issues'
import { getLabels } from '@/tanstack/labels'
import { getStates } from '@/tanstack/states'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { IssueInput, Priority } from '@/types/issues'
import { toApiDate } from '@/utils/dates'
import Modal from '@/components/Modal'

const emptyForm = {
  title: '',
  description: '',
  stateId: '',
  priority: 'none',
  assigneeId: '',
  labelId: '',
  startDate: '',
  dueDate: '',
}

const IssueEditor = ({ stateId = '', parentId, onClose }: { stateId?: string; parentId?: string; onClose: () => void }) => {
  const { t } = useTranslation()
  const [form, setForm] = useState({ ...emptyForm, stateId })
  const queryClient = useQueryClient()
  const { slug, project, members } = useProject()

  const states = useQuery({
    queryKey: ['states', slug, project.id],
    queryFn: () => authorizedRequest((token) => getStates(token, slug, project.id)),
  })

  const labels = useQuery({
    queryKey: ['labels', slug, project.id],
    queryFn: () => authorizedRequest((token) => getLabels(token, slug, project.id)),
  })

  const save = useMutation({
    mutationFn: (issue: IssueInput) => authorizedRequest((token) => createIssue(token, slug, project.id, issue)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['issues', slug, project.id] })
      onClose()
    },
  })

  const defaultState = states.data?.find((state) => state.is_default) ?? states.data?.[0]
  const selectedState = form.stateId || defaultState?.id || ''

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form.title.trim() || !selectedState || save.isPending) return

    save.mutate({
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      state_id: selectedState,
      priority: form.priority as Priority,
      assignee_ids: form.assigneeId ? [form.assigneeId] : [],
      label_ids: form.labelId ? [form.labelId] : [],
      start_date: toApiDate(form.startDate),
      due_date: toApiDate(form.dueDate),
      parent_id: parentId,
    })
  }

  return (
    <Modal title={parentId ? t('Новая подзадача') : t('Новая задача')} busy={save.isPending} onClose={onClose}>
      <form onSubmit={submit}>
        <fieldset disabled={save.isPending} className='flex flex-col gap-4'>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='issue-title' className='text-sm'>{t('Название')}</label>
            <input id='issue-title' autoFocus required maxLength={500} placeholder={t('Что нужно сделать?')}
              value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </div>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='issue-description' className='text-sm'>{t('Описание')}</label>
            <textarea id='issue-description' rows={3} placeholder={t('Подробности, шаги, критерии готовности')}
              value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </div>
          <div className='grid gap-4 text-sm sm:grid-cols-2'>
            <label className='flex min-w-0 flex-col gap-1.5'>{t('Статус')}
              <select value={selectedState} onChange={(event) => setForm({ ...form, stateId: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
                {states.data?.map((state) => <option key={state.id} value={state.id}>{state.name}</option>)}
              </select>
            </label>
            <label className='flex min-w-0 flex-col gap-1.5'>{t('Приоритет')}
              <select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
                {priorityOrder.map((priority) => <option key={priority} value={priority}>{t(priorities[priority])}</option>)}
              </select>
            </label>
            <label className='flex min-w-0 flex-col gap-1.5'>{t('Исполнитель')}
              <select value={form.assigneeId} onChange={(event) => setForm({ ...form, assigneeId: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
                <option value=''>{t('Не назначен')}</option>
                {members.map(({ user }) => <option key={user.id} value={user.id}>{user.display_name}</option>)}
              </select>
            </label>
            <label className='flex min-w-0 flex-col gap-1.5'>{t('Метка')}
              <select value={form.labelId} onChange={(event) => setForm({ ...form, labelId: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
                <option value=''>{t('Без метки')}</option>
                {labels.data?.map((label) => <option key={label.id} value={label.id}>{label.name}</option>)}
              </select>
            </label>
            <label className='flex min-w-0 flex-col gap-1.5'>{t('Дата начала')}
              <input type='date' value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
            </label>
            <label className='flex min-w-0 flex-col gap-1.5'>{t('Срок')}
              <input type='date' min={form.startDate} value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
            </label>
          </div>
        </fieldset>

        {states.isError && <p role='alert' className='mt-4 text-sm text-danger'>{t('Не удалось загрузить статусы.')}</p>}
        {save.isError && <p role='alert' className='mt-4 text-sm text-danger'>{t(getErrorText(save.error, 'Не удалось создать задачу. Попробуй ещё раз.'))}</p>}

        <div className='mt-6 flex flex-wrap justify-end gap-2'>
          <button type='button' disabled={save.isPending} onClick={onClose}
            className='rounded-full px-4 py-2.5 text-sm text-accent hover:bg-raised focus-visible:outline-accent disabled:opacity-60'>{t('Отмена')}</button>
          <button type='submit' disabled={save.isPending || !form.title.trim() || !selectedState}
            className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>
            {save.isPending ? t('Создаём…') : t('Создать задачу')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default IssueEditor

'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useProject } from '@/utils/context'
import { moduleOrder, moduleStatuses } from '@/utils/options'
import { getErrorText } from '@/tanstack/api'
import { createModule, updateModule } from '@/tanstack/modules'
import { getProjectMembers } from '@/tanstack/projects'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { Module, ModuleInput, ModuleStatus } from '@/types/planning'
import { toApiDate } from '@/utils/dates'
import Modal from '@/components/Modal'

const ModuleEditor = ({ item, onClose }: { item?: Module; onClose: () => void }) => {
  const { t } = useTranslation()
  const [form, setForm] = useState({
    name: item?.name ?? '',
    description: item?.description ?? '',
    startDate: item?.start_date?.slice(0, 10) ?? '',
    targetDate: item?.target_date?.slice(0, 10) ?? '',
    leadId: item?.lead_id ?? '',
    status: item?.status ?? 'backlog',
  })
  const queryClient = useQueryClient()
  const { slug, project } = useProject()

  const members = useQuery({
    queryKey: ['project-members', slug, project.id],
    queryFn: () => authorizedRequest((token) => getProjectMembers(token, slug, project.id)),
  })

  const save = useMutation({
    mutationFn: (input: ModuleInput) => {
      if (item) return authorizedRequest((token) => updateModule(token, slug, project.id, item.id, input))
      return authorizedRequest((token) => createModule(token, slug, project.id, input))
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['modules', slug, project.id] })
      onClose()
    },
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form.name.trim() || save.isPending) return
    save.mutate({
      name: form.name.trim(),
      description: form.description.trim() || (item ? null : undefined),
      status: form.status,
      lead_id: form.leadId || null,
      start_date: toApiDate(form.startDate),
      target_date: toApiDate(form.targetDate, true),
    })
  }

  return (
    <Modal title={item ? t('Изменить модуль') : t('Новый модуль')} busy={save.isPending} onClose={onClose}>
      <form onSubmit={submit}>
        <fieldset disabled={save.isPending} className='flex flex-col gap-4'>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='module-name' className='text-sm'>{t('Название')}</label>
            <input id='module-name' autoFocus required maxLength={255} placeholder={t('Личный кабинет')} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 placeholder:text-muted hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </div>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='module-description' className='text-sm'>{t('Описание')}</label>
            <textarea id='module-description' rows={3} maxLength={10000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </div>
          <div className='grid gap-4 text-sm sm:grid-cols-2'>
            <label className='flex min-w-0 flex-col gap-1.5'>{t('Статус')}
              <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as ModuleStatus })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
                {moduleOrder.map((status) => <option key={status} value={status}>{t(moduleStatuses[status])}</option>)}
              </select>
            </label>
            <label className='flex min-w-0 flex-col gap-1.5'>{t('Руководитель')}
              <select value={form.leadId} onChange={(event) => setForm({ ...form, leadId: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
                <option value=''>{t('Без руководителя')}</option>
                {item?.lead_id && !members.data?.some((member) => member.user_id === item.lead_id) && <option value={item.lead_id}>{t('Текущий руководитель')}</option>}
                {members.data?.map(({ user }) => <option key={user.id} value={user.id}>{user.display_name}</option>)}
              </select>
            </label>
            <label className='flex min-w-0 flex-col gap-1.5'>{t('Дата начала')}
              <input type='date' value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
            </label>
            <label className='flex min-w-0 flex-col gap-1.5'>{t('Дата окончания')}
              <input type='date' min={form.startDate} value={form.targetDate} onChange={(event) => setForm({ ...form, targetDate: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
            </label>
          </div>
        </fieldset>

        {save.isError && <p role='alert' className='mt-4 text-sm text-danger'>{t(getErrorText(save.error, 'Не удалось сохранить модуль. Попробуй ещё раз.'))}</p>}

        <div className='mt-6 flex flex-wrap justify-end gap-2'>
          <button type='button' disabled={save.isPending} onClick={onClose}
            className='rounded-full px-4 py-2.5 text-sm text-accent hover:bg-raised focus-visible:outline-accent disabled:opacity-60'>{t('Отмена')}</button>
          <button type='submit' disabled={save.isPending || !form.name.trim()}
            className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>
            {save.isPending ? t('Сохраняем…') : item ? t('Сохранить') : t('Создать модуль')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default ModuleEditor

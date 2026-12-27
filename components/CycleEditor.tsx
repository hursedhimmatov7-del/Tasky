'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useProject } from '@/utils/context'
import { getErrorText } from '@/tanstack/api'
import { createCycle, updateCycle } from '@/tanstack/cycles'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { Cycle, CycleInput } from '@/types/planning'
import { toApiDate } from '@/utils/dates'
import Modal from '@/components/Modal'

const CycleEditor = ({ cycle, onClose, onSaved }: { cycle?: Cycle; onClose: () => void; onSaved?: (cycle: Cycle) => void }) => {
  const { t } = useTranslation()
  const [form, setForm] = useState({
    name: cycle?.name ?? '',
    description: cycle?.description ?? '',
    startDate: cycle?.start_date?.slice(0, 10) ?? '',
    endDate: cycle?.end_date?.slice(0, 10) ?? '',
  })
  const queryClient = useQueryClient()
  const { slug, project } = useProject()

  const save = useMutation({
    mutationFn: (input: CycleInput) => {
      if (cycle) return authorizedRequest((token) => updateCycle(token, slug, project.id, cycle.id, input))
      return authorizedRequest((token) => createCycle(token, slug, project.id, input))
    },
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: ['cycles', slug, project.id] })
      onSaved?.(saved)
      onClose()
    },
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form.name.trim() || save.isPending) return
    save.mutate({
      name: form.name.trim(),
      description: form.description.trim() || (cycle ? null : undefined),
      start_date: toApiDate(form.startDate),
      end_date: toApiDate(form.endDate, true),
    })
  }

  return (
    <Modal title={cycle ? t('Изменить цикл') : t('Новый цикл')} busy={save.isPending} onClose={onClose}>
      <form onSubmit={submit}>
        <fieldset disabled={save.isPending} className='flex flex-col gap-4'>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='cycle-name' className='text-sm'>{t('Название')}</label>
            <input id='cycle-name' autoFocus required maxLength={255} placeholder={t('Спринт 4')} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 placeholder:text-muted hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </div>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='cycle-description' className='text-sm'>{t('Цели')}</label>
            <textarea id='cycle-description' rows={3} maxLength={10000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </div>
          <div className='grid gap-4 text-sm sm:grid-cols-2'>
            <label className='flex min-w-0 flex-col gap-1.5'>{t('Дата начала')}
              <input type='date' value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
            </label>
            <label className='flex min-w-0 flex-col gap-1.5'>{t('Дата окончания')}
              <input type='date' min={form.startDate} value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
            </label>
          </div>
        </fieldset>

        {save.isError && <p role='alert' className='mt-4 text-sm text-danger'>{t(getErrorText(save.error, 'Не удалось сохранить цикл. Попробуй ещё раз.'))}</p>}

        <div className='mt-6 flex flex-wrap justify-end gap-2'>
          <button type='button' disabled={save.isPending} onClick={onClose}
            className='rounded-full px-4 py-2.5 text-sm text-accent hover:bg-raised focus-visible:outline-accent disabled:opacity-60'>{t('Отмена')}</button>
          <button type='submit' disabled={save.isPending || !form.name.trim()}
            className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>
            {save.isPending ? t('Сохраняем…') : cycle ? t('Сохранить') : t('Создать цикл')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default CycleEditor

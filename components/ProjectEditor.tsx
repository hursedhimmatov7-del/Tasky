'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useTranslation } from 'react-i18next'
import { useRouter } from 'next/navigation'
import { useWorkspace } from '@/utils/context'
import ProjectMark from '@/components/ProjectMark'
import { getErrorText } from '@/tanstack/api'
import { createProject } from '@/tanstack/projects'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { ProjectInput } from '@/types/projects'
import Modal from '@/components/Modal'

const ProjectEditor = ({ onClose }: { onClose: () => void }) => {
  const { t } = useTranslation()
  const [form, setForm] = useState({ name: '', identifier: '', description: '', leadId: '' })
  const router = useRouter()
  const queryClient = useQueryClient()
  const { slug, members } = useWorkspace()

  const save = useMutation({
    mutationFn: (project: ProjectInput) => authorizedRequest((token) => createProject(token, slug, project)),
    onSuccess: async (project) => {
      await queryClient.invalidateQueries({ queryKey: ['projects', slug] })
      router.push('/w/' + slug + '/p/' + project.id + '/board')
      onClose()
    },
  })
  const taken = isAxiosError(save.error) && save.error.response?.status === 409

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form.name.trim() || save.isPending) return
    save.mutate({
      name: form.name.trim(),
      identifier: form.identifier,
      description: form.description.trim() || undefined,
      lead_id: form.leadId || undefined,
    })
  }

  return (
    <Modal title={t('Новый проект')} busy={save.isPending} onClose={onClose}>
      <ProjectMark identifier={form.identifier || '?'} className='mb-5 size-14 text-xl' />
      <form onSubmit={submit}>
        <fieldset disabled={save.isPending} className='flex flex-col gap-4'>
          <div className='grid gap-4 sm:grid-cols-[1fr_9rem]'>
            <div className='flex min-w-0 flex-col gap-1.5'>
              <label htmlFor='project-name' className='text-sm'>{t('Название')}</label>
              <input id='project-name' autoFocus required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
            </div>
            <div className='flex min-w-0 flex-col gap-1.5'>
              <label htmlFor='project-identifier' className='text-sm'>{t('Код')}</label>
              <input id='project-identifier' required maxLength={10} placeholder='WEB' aria-describedby='project-identifier-hint' aria-invalid={taken}
                value={form.identifier} onChange={(event) => setForm({ ...form, identifier: event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 placeholder:text-muted hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none aria-invalid:border-danger' />
            </div>
          </div>
          <p id='project-identifier-hint' className='-mt-2 text-xs text-muted'>{t('Код из латинских букв и цифр станет частью номера задач, например WEB-1. Изменить его потом нельзя.')}</p>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='project-description' className='text-sm'>{t('Описание')}</label>
            <textarea id='project-description' rows={2} maxLength={500} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </div>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='project-lead' className='text-sm'>{t('Руководитель')}</label>
            <select id='project-lead' value={form.leadId} onChange={(event) => setForm({ ...form, leadId: event.target.value })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
              <option value=''>{t('Без руководителя')}</option>
              {members.map(({ user }) => <option key={user.id} value={user.id}>{user.display_name}</option>)}
            </select>
          </div>
        </fieldset>

        {save.isError && <p role='alert' className='mt-4 text-sm text-danger'>{t(taken ? 'Такой код уже занят другим проектом.' : getErrorText(save.error, 'Не удалось создать проект. Попробуй ещё раз.'))}</p>}

        <div className='mt-6 flex flex-wrap justify-end gap-2'>
          <button type='button' disabled={save.isPending} onClick={onClose}
            className='rounded-full px-4 py-2.5 text-sm text-accent hover:bg-raised focus-visible:outline-accent disabled:opacity-60'>{t('Отмена')}</button>
          <button type='submit' disabled={save.isPending || !form.name.trim() || !form.identifier}
            className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>
            {save.isPending ? t('Создаём…') : t('Создать проект')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default ProjectEditor

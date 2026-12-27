'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useRouter } from 'next/navigation'
import { useProject } from '@/utils/context'
import Avatar from '@/components/Avatar'
import DeleteModal from '@/components/DeleteModal'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import { roles } from '@/utils/options'
import { getErrorText } from '@/tanstack/api'
import { addProjectMember, deleteProject, getProjectMembers, removeProjectMember, updateProject } from '@/tanstack/projects'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { ProjectMember, ProjectMemberInput, ProjectRole, ProjectUpdateInput } from '@/types/projects'

const projectRoles: ProjectRole[] = ['admin', 'member', 'viewer']

const ProjectSettings = () => {
  const { t } = useTranslation()
  const { slug, project, members, canManage } = useProject()
  const [form, setForm] = useState({ name: project.name, description: project.description ?? '', leadId: project.lead_id ?? '' })
  const [newMember, setNewMember] = useState<ProjectMemberInput>({ user_id: '', role: 'member' })
  const [removing, setRemoving] = useState<ProjectMember | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const router = useRouter()
  const queryClient = useQueryClient()
  const membersKey = ['project-members', slug, project.id]

  const projectMembers = useQuery({
    queryKey: membersKey,
    queryFn: () => authorizedRequest((token) => getProjectMembers(token, slug, project.id)),
  })

  const save = useMutation({
    mutationFn: (input: ProjectUpdateInput) => authorizedRequest((token) => updateProject(token, slug, project.id, input)),
    onSuccess: (updated) => {
      queryClient.setQueryData(['project', slug, project.id], updated)
      void queryClient.invalidateQueries({ queryKey: ['projects', slug] })
    },
  })

  const remove = useMutation({
    mutationFn: () => authorizedRequest((token) => deleteProject(token, slug, project.id)),
    onSuccess: () => {
      router.replace('/w/' + slug + '/projects')
      queryClient.removeQueries({ queryKey: ['project', slug, project.id] })
      void queryClient.invalidateQueries({ queryKey: ['projects', slug] })
    },
  })

  const addMember = useMutation({
    mutationFn: (member: ProjectMemberInput) => authorizedRequest((token) => addProjectMember(token, slug, project.id, member)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: membersKey })
      setNewMember({ user_id: '', role: 'member' })
    },
  })

  const removeMember = useMutation({
    mutationFn: (userId: string) => authorizedRequest((token) => removeProjectMember(token, slug, project.id, userId)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: membersKey })
      setRemoving(null)
    },
  })

  const changes: ProjectUpdateInput = {}
  if (form.name.trim() !== project.name) changes.name = form.name.trim()
  if (form.description.trim() !== (project.description ?? '')) changes.description = form.description.trim() || null
  if (form.leadId !== (project.lead_id ?? '')) changes.lead_id = form.leadId || null
  const changed = Object.keys(changes).length > 0
  const freeMembers = members.filter((member) => !projectMembers.data?.some((item) => item.user_id === member.user_id))

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (form.name.trim() && changed && !save.isPending) save.mutate(changes)
  }

  return (
    <section className='flex max-w-200 flex-col gap-6'>
      <form onSubmit={submit}>
        <fieldset disabled={!canManage || save.isPending} className='flex flex-col gap-4'>
          <div className='grid gap-4 sm:grid-cols-[1fr_9rem]'>
            <div className='flex min-w-0 flex-col gap-1.5'>
              <label htmlFor='project-name' className='text-sm'>{t('Название')}</label>
              <input id='project-name' required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
            </div>
            <div className='flex min-w-0 flex-col gap-1.5'>
              <label htmlFor='project-identifier' className='text-sm'>{t('Код')}</label>
              <input id='project-identifier' readOnly value={project.identifier} className='w-full rounded-xl border border-line bg-raised px-4 py-2.5 text-muted focus-visible:outline-accent' />
            </div>
          </div>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='project-description' className='text-sm'>{t('Описание')}</label>
            <textarea id='project-description' rows={3} maxLength={500} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </div>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='project-lead' className='text-sm'>{t('Руководитель')}</label>
            <select id='project-lead' value={form.leadId} onChange={(event) => setForm({ ...form, leadId: event.target.value })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
              <option value=''>{t('Без руководителя')}</option>
              {project.lead_id && !members.some((member) => member.user_id === project.lead_id) && <option value={project.lead_id}>{t('Текущий руководитель')}</option>}
              {members.map(({ user }) => <option key={user.id} value={user.id}>{user.display_name}</option>)}
            </select>
          </div>
        </fieldset>
        {save.isError && <p role='alert' className='mt-4 text-sm text-danger'>{t(getErrorText(save.error, 'Не удалось сохранить проект. Попробуй ещё раз.'))}</p>}
        {canManage && (
          <div className='mt-4 flex items-center gap-4'>
            <button type='submit' disabled={!changed || !form.name.trim() || save.isPending}
              className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>{save.isPending ? t('Сохраняем…') : t('Сохранить')}</button>
            {save.isSuccess && !changed && <p role='status' className='text-sm text-accent'>{t('Сохранено')}</p>}
          </div>
        )}
      </form>

      <section>
        <h2 className='text-2xl tracking-tight'>{t('Участники проекта')}</h2>
        {canManage && projectMembers.data && freeMembers.length > 0 && (
          <form className='mt-4 flex flex-wrap gap-2' onSubmit={(event) => {
            event.preventDefault()
            if (newMember.user_id && !addMember.isPending) addMember.mutate(newMember)
          }}>
            <select aria-label={t('Участник пространства')} required disabled={addMember.isPending} value={newMember.user_id} onChange={(event) => setNewMember({ ...newMember, user_id: event.target.value })}
              className='min-w-0 flex-1 basis-60 rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
              <option value='' disabled>{t('Выбери участника пространства')}</option>
              {freeMembers.map(({ user }) => <option key={user.id} value={user.id}>{user.display_name} ({user.email})</option>)}
            </select>
            <select aria-label={t('Роль в проекте')} disabled={addMember.isPending} value={newMember.role} onChange={(event) => setNewMember({ ...newMember, role: event.target.value as ProjectRole })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
              {projectRoles.map((role) => <option key={role} value={role}>{t(roles[role])}</option>)}
            </select>
            <button type='submit' disabled={addMember.isPending || !newMember.user_id}
              className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>{addMember.isPending ? t('Добавляем…') : t('Добавить')}</button>
          </form>
        )}
        {addMember.isError && <p role='alert' className='mt-3 text-sm text-danger'>{t(getErrorText(addMember.error, 'Не удалось добавить участника. Попробуй ещё раз.'))}</p>}
        {projectMembers.isPending && <Loading text='Загружаем участников…' className='mt-4' />}
        {projectMembers.isError && <div className='mt-4'><LoadError query={projectMembers} text='Не удалось загрузить участников.' /></div>}
        {projectMembers.data?.length === 0 && <p className='mt-4 text-sm text-muted'>{t('В проекте пока нет участников.')}</p>}
        {!!projectMembers.data?.length && (
          <ul className='mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel'>
            {projectMembers.data.map((member) => (
              <li key={member.user_id} className='flex items-center gap-3 px-4 py-3'>
                <Avatar name={member.user.display_name} src={member.user.avatar_url} className='size-9 text-xs' />
                <span className='min-w-0 flex-1'>
                  <span className='block truncate'>{member.user.display_name}</span>
                  <span className='block truncate text-sm text-muted'>{member.user.email}</span>
                </span>
                <span className='text-sm'>{t(roles[member.role])}</span>
                {canManage && (
                  <button type='button' aria-label={t('Удалить {{name}}', { name: member.user.display_name })} onClick={() => {
                    removeMember.reset()
                    setRemoving(member)
                  }} className='rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger focus-visible:outline-accent'><X size={16} aria-hidden='true' /></button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {canManage && (
        <section className='rounded-3xl border border-line bg-panel p-5 sm:p-7'>
          <h2 className='text-2xl tracking-tight'>{t('Архив и удаление')}</h2>
          <div className='mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 last:mt-4'>
            <p className='max-w-110 text-sm leading-relaxed text-muted'>{project.is_archived ? t('Проект в архиве и скрыт из бокового меню.') : t('Архивный проект скрыт из бокового меню. Его можно вернуть в любой момент.')}</p>
            <button type='button' disabled={save.isPending} onClick={() => save.mutate({ is_archived: !project.is_archived })}
              className='border border-line rounded-full px-4 py-2.5 text-sm hover:bg-raised focus-visible:outline-accent disabled:opacity-60'>{project.is_archived ? t('Вернуть из архива') : t('В архив')}</button>
          </div>
          <div className='flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 last:mt-4'>
            <p className='max-w-110 text-sm leading-relaxed text-muted'>{t('Вместе с проектом исчезнут все его задачи, циклы и модули.')}</p>
            <button type='button' onClick={() => {
              remove.reset()
              setDeleteOpen(true)
            }} className='bg-danger-soft rounded-full px-4 py-2.5 text-sm text-danger hover:underline focus-visible:outline-accent'>{t('Удалить проект')}</button>
          </div>
        </section>
      )}

      {removing && (
        <DeleteModal title={t('Удалить участника?')} text={t('{{name}} больше не будет в этом проекте, но останется в пространстве.', { name: removing.user.display_name })}
          busy={removeMember.isPending} error={removeMember.isError ? t(getErrorText(removeMember.error, 'Не удалось удалить участника. Попробуй ещё раз.')) : undefined}
          onClose={() => setRemoving(null)} onDelete={() => removeMember.mutate(removing.user_id)} />
      )}
      {deleteOpen && (
        <DeleteModal title={t('Удалить проект?')} text={t('«{{name}}» исчезнет вместе с задачами, циклами и модулями. Вернуть его нельзя.', { name: project.name })} action={t('Удалить проект')}
          busy={remove.isPending} error={remove.isError ? t(getErrorText(remove.error, 'Не удалось удалить проект. Попробуй ещё раз.')) : undefined}
          onClose={() => setDeleteOpen(false)} onDelete={() => remove.mutate()} />
      )}
    </section>
  )
}

export default ProjectSettings

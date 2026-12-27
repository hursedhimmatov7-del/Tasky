'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useTranslation } from 'react-i18next'
import { useRouter, useSearchParams } from 'next/navigation'
import { useWorkspace } from '@/utils/context'
import DeleteModal from '@/components/DeleteModal'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import { getErrorText } from '@/tanstack/api'
import { authorizedRequest } from '@/tanstack/tanstack'
import { deleteWorkspace, getWorkspace, updateWorkspace } from '@/tanstack/workspaces'
import type { WorkspaceInput } from '@/types/workspaces'

const WorkspaceSettings = () => {
  const { t } = useTranslation()
  const [form, setForm] = useState<Partial<WorkspaceInput>>({})
  const [deleteOpen, setDeleteOpen] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const { slug, user, canManage } = useWorkspace()

  const workspace = useQuery({
    queryKey: ['workspace', slug],
    queryFn: () => authorizedRequest((token) => getWorkspace(token, slug)),
  })

  const save = useMutation({
    mutationFn: (input: Partial<WorkspaceInput>) => authorizedRequest((token) => updateWorkspace(token, slug, input)),
    onSuccess: (updated) => {
      queryClient.setQueryData(['workspace', updated.slug], updated)
      void queryClient.invalidateQueries({ queryKey: ['workspaces'] })
      setForm({})
      if (updated.slug !== slug) router.replace('/w/' + updated.slug + '/settings?saved=1')
    },
  })

  const remove = useMutation({
    mutationFn: () => authorizedRequest((token) => deleteWorkspace(token, slug)),
    onSuccess: () => {
      router.replace('/workspaces')
      queryClient.removeQueries({ queryKey: ['workspace', slug] })
      void queryClient.invalidateQueries({ queryKey: ['workspaces'] })
    },
  })

  if (workspace.isPending) return <Loading text='Загружаем пространство…' />
  if (!workspace.data) return <div><LoadError query={workspace} text='Не удалось загрузить пространство.' /></div>

  const saved = workspace.data
  const name = form.name ?? saved.name
  const address = form.slug ?? saved.slug
  const changed = name.trim() !== saved.name || address !== saved.slug
  const taken = isAxiosError(save.error) && save.error.response?.status === 409

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !changed || save.isPending) return
    save.mutate({
      name: name.trim() === saved.name ? undefined : name.trim(),
      slug: address === saved.slug ? undefined : address,
    })
  }

  return (
    <section className='flex max-w-180 flex-col gap-5'>
      <h1 className='text-4xl leading-[1.08] tracking-tight sm:text-5xl'>{t('Настройки пространства')}</h1>

      <form onSubmit={submit} className='rounded-3xl border border-line bg-panel p-5 sm:p-7'>
        <fieldset disabled={!canManage || save.isPending} className='flex flex-col gap-4'>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='workspace-name' className='text-sm'>{t('Название')}</label>
            <input id='workspace-name' required maxLength={100} value={name} onChange={(event) => setForm({ ...form, name: event.target.value })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </div>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='workspace-slug' className='text-sm'>{t('Адрес')}</label>
            <input id='workspace-slug' required minLength={2} maxLength={50} pattern='[a-z0-9\-]+' aria-describedby='workspace-slug-hint' aria-invalid={taken} title={t('Строчные латинские буквы, цифры и дефисы')}
              value={address} onChange={(event) => setForm({ ...form, slug: event.target.value.trim().toLowerCase() })}
              className='rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none aria-invalid:border-danger' />
            <p id='workspace-slug-hint' className='text-xs text-muted'>{t('Строчные латинские буквы, цифры и дефисы')}</p>
          </div>
        </fieldset>
        {save.isError && <p role='alert' className='mt-4 text-sm text-danger'>{t(taken ? 'Такой адрес уже занят.' : getErrorText(save.error, 'Не удалось сохранить пространство. Попробуй ещё раз.'))}</p>}
        {canManage && (
          <div className='mt-4 flex items-center gap-4'>
            <button type='submit' disabled={!changed || !name.trim() || save.isPending}
              className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>{save.isPending ? t('Сохраняем…') : t('Сохранить')}</button>
            {(save.isSuccess || searchParams.has('saved')) && !changed && <p role='status' className='text-sm text-accent'>{t('Сохранено')}</p>}
          </div>
        )}
      </form>

      {saved.owner_id === user.id && (
        <section className='flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-panel p-5 sm:p-7'>
          <p className='max-w-100 text-sm leading-relaxed text-muted'>{t('Вместе с пространством исчезнут все его проекты и задачи.')}</p>
          <button type='button' onClick={() => {
            remove.reset()
            setDeleteOpen(true)
          }} className='bg-danger-soft rounded-full px-4 py-2.5 text-sm text-danger hover:underline focus-visible:outline-accent'>{t('Удалить пространство')}</button>
        </section>
      )}

      {deleteOpen && (
        <DeleteModal title={t('Удалить пространство?')} text={t('«{{name}}» исчезнет вместе со всеми проектами. Вернуть его нельзя.', { name: saved.name })} action={t('Удалить пространство')}
          busy={remove.isPending} error={remove.isError ? t(getErrorText(remove.error, 'Не удалось удалить пространство. Попробуй ещё раз.')) : undefined}
          onClose={() => setDeleteOpen(false)} onDelete={() => remove.mutate()} />
      )}
    </section>
  )
}

export default WorkspaceSettings

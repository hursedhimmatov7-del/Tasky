'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from '@/utils/context'
import AccountMenu from '@/components/AccountMenu'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import Logo from '@/components/Logo'
import ProjectMark from '@/components/ProjectMark'
import { getErrorText } from '@/tanstack/api'
import { authorizedRequest } from '@/tanstack/tanstack'
import { createWorkspace, getWorkspaces } from '@/tanstack/workspaces'
import type { WorkspaceInput } from '@/types/workspaces'

const Workspaces = () => {
  const { t } = useTranslation()
  const [form, setForm] = useState({ name: '', slug: '' })
  const router = useRouter()
  const queryClient = useQueryClient()
  const session = useSession()

  const workspaces = useQuery({
    queryKey: ['workspaces'],
    queryFn: () => authorizedRequest(getWorkspaces),
  })

  const save = useMutation({
    mutationFn: (workspace: WorkspaceInput) => authorizedRequest((token) => createWorkspace(token, workspace)),
    onSuccess: (workspace) => {
      void queryClient.invalidateQueries({ queryKey: ['workspaces'] })
      router.push('/w/' + workspace.slug + '/projects')
    },
  })
  const taken = isAxiosError(save.error) && save.error.response?.status === 409

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form.name.trim() || save.isPending) return
    save.mutate({ name: form.name.trim(), slug: form.slug })
  }

  return (
    <div className='m-auto flex min-h-dvh w-[92%] max-w-260 flex-col py-5'>
      <header className='flex items-center justify-between gap-4'>
        <Logo to='/workspaces' />
        <div className='w-58 min-w-0'><AccountMenu session={session} /></div>
      </header>

      <main className='m-auto grid w-full animate-rise gap-x-10 gap-y-8 py-10 md:grid-cols-2'>
        <h1 className='mb-6 text-4xl leading-[1.08] tracking-tight sm:text-6xl md:col-span-2'>{t('Выбери пространство')}</h1>
        <section className='min-w-0'>
          {workspaces.isPending && <Loading text='Загружаем пространства…' />}
          {workspaces.isError && <LoadError query={workspaces} text='Не удалось загрузить пространства.' />}
          {workspaces.data?.length === 0 && <p className='max-w-100 leading-relaxed text-muted'>{t('Ты пока не состоишь ни в одном пространстве. Создай своё или попроси коллегу прислать приглашение.')}</p>}
          {!!workspaces.data?.length && (
            <ul className='flex flex-col gap-3'>
              {workspaces.data.map((workspace) => (
                <li key={workspace.id}>
                  <Link href={'/w/' + workspace.slug + '/projects'} className='shine flex items-center gap-4 rounded-3xl border border-line bg-panel p-5 hover:shadow-xl hover:shadow-black/5 focus-visible:outline-accent'>
                    <ProjectMark identifier={workspace.name} className='size-12 text-lg' />
                    <span className='min-w-0 flex-1'>
                      <span className='block truncate text-2xl tracking-tight'>{workspace.name}</span>
                      <span className='block truncate text-sm text-muted'>/{workspace.slug}</span>
                    </span>
                    <ChevronRight size={18} aria-hidden='true' className='shrink-0 text-muted' />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <form onSubmit={submit} className='h-fit rounded-3xl border border-line bg-panel p-5 sm:p-7'>
          <h2 className='text-2xl tracking-tight'>{t('Новое пространство')}</h2>
          <p className='mt-1 text-sm text-muted'>{t('Общее место для команды и её проектов.')}</p>
          <div className='mt-5 flex flex-col gap-1.5'>
            <label htmlFor='workspace-name' className='text-sm'>{t('Название')}</label>
            <input id='workspace-name' required maxLength={100} disabled={save.isPending} placeholder={t('Моя команда')}
              value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })}
              className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 placeholder:text-muted hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </div>
          <div className='mt-4 flex flex-col gap-1.5'>
            <label htmlFor='workspace-slug' className='text-sm'>{t('Адрес')}</label>
            <input id='workspace-slug' required minLength={2} maxLength={50} pattern='[a-z0-9\-]+' disabled={save.isPending} placeholder='my-team'
              title={t('Строчные латинские буквы, цифры и дефисы')} aria-describedby='workspace-slug-hint' aria-invalid={taken}
              value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value.trim().toLowerCase() })}
              className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 placeholder:text-muted hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none aria-invalid:border-danger' />
            <p id='workspace-slug-hint' className='text-xs text-muted'>{t('Строчные латинские буквы, цифры и дефисы')}</p>
          </div>
          {save.isError && <p role='alert' className='mt-4 text-sm text-danger'>{t(taken ? 'Такой адрес уже занят.' : getErrorText(save.error, 'Не удалось создать пространство. Попробуй ещё раз.'))}</p>}
          <button type='submit' disabled={save.isPending}
            className='mt-5 w-full rounded-full bg-accent px-5 py-3 text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>
            {save.isPending ? t('Создаём…') : t('Создать пространство')}
          </button>
        </form>
      </main>
    </div>
  )
}

export default Workspaces

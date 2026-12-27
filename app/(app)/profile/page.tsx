'use client'

import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Copy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useSession } from '@/utils/context'
import AccountMenu from '@/components/AccountMenu'
import Avatar from '@/components/Avatar'
import Logo from '@/components/Logo'
import PasswordInput from '@/components/PasswordInput'
import { getErrorText } from '@/tanstack/api'
import { authorizedRequest, clearStorage, saveStorage, sessionKey } from '@/tanstack/tanstack'
import { changePassword, updateProfile } from '@/tanstack/users'
import type { Session } from '@/types/auth'
import type { PasswordInput as PasswordValues, UserInput } from '@/types/users'

const emptyPasswords = { current: '', next: '', confirm: '' }

async function cropPhoto(file: File) {
  const image = await createImageBitmap(file)
  const side = Math.min(image.width, image.height)
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  canvas.getContext('2d')?.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 256, 256)
  return canvas.toDataURL('image/jpeg', 0.85)
}

const Profile = () => {
  const { t } = useTranslation()
  const session = useSession()
  const { user } = session
  const [name, setName] = useState(user.display_name)
  const [photo, setPhoto] = useState(user.avatar_url)
  const [photoError, setPhotoError] = useState('')
  const [copied, setCopied] = useState(false)
  const [passwords, setPasswords] = useState(emptyPasswords)
  const queryClient = useQueryClient()

  const save = useMutation({
    mutationFn: (input: UserInput) => authorizedRequest((token) => updateProfile(token, input)),
    onSuccess: (updated) => {
      const currentSession = queryClient.getQueryData<Session | null>(sessionKey)
      if (currentSession) {
        const updatedSession = { ...currentSession, user: updated }
        saveStorage(updatedSession)
        queryClient.setQueryData(sessionKey, updatedSession)
      }
      setName(updated.display_name)
      setPhoto(updated.avatar_url)
      void queryClient.invalidateQueries({ queryKey: ['members'] })
    },
  })

  const updatePassword = useMutation({
    mutationFn: (values: PasswordValues) => authorizedRequest((token) => changePassword(token, values)),
    onSuccess: () => {
      clearStorage()
      window.location.replace('/login?passwordChanged=1')
    },
  })

  const changed = name.trim() !== user.display_name || photo !== user.avatar_url
  const mismatch = passwords.confirm !== '' && passwords.next !== passwords.confirm

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Фото должно быть меньше 5 МБ.')
      return
    }

    try {
      setPhoto(await cropPhoto(file))
      setPhotoError('')
    } catch {
      setPhotoError('Не получилось открыть файл. Выбери JPG, PNG или WebP.')
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (name.trim() && changed && !save.isPending) save.mutate({ display_name: name.trim(), avatar_url: photo })
  }

  function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (passwords.next !== passwords.confirm || updatePassword.isPending) return
    updatePassword.mutate({ current_password: passwords.current, new_password: passwords.next })
  }

  return (
    <div className='m-auto flex min-h-dvh w-[92%] max-w-200 flex-col py-5'>
      <header className='flex items-center justify-between gap-4'>
        <Logo to='/workspaces' />
        <div className='w-58 min-w-0'><AccountMenu session={session} /></div>
      </header>

      <main className='flex flex-col gap-4 py-10'>
        <Link href='/workspaces' className='w-fit text-sm text-accent underline underline-offset-4 focus-visible:outline-accent'>{t('К пространствам')}</Link>
        <h1 className='mb-2 text-4xl leading-[1.08] tracking-tight sm:text-5xl'>{t('Профиль')}</h1>

        <form onSubmit={submit} className='flex flex-col gap-5 rounded-3xl border border-line bg-panel p-5 sm:p-7'>
          <div className='flex flex-wrap items-center gap-4'>
            <Avatar name={name.trim() || user.display_name} src={photo} className='size-20 text-2xl' />
            <div>
              <div className='flex flex-wrap gap-2 text-sm'>
                <label className='cursor-pointer border border-line rounded-full px-4 py-2.5 hover:bg-raised has-focus-visible:outline-2 has-focus-visible:outline-accent'>
                  {photo ? t('Сменить фото') : t('Загрузить фото')}
                  <input type='file' accept='image/*' className='sr-only' disabled={save.isPending} onChange={(event) => void choosePhoto(event)} />
                </label>
                {photo && <button type='button' disabled={save.isPending} onClick={() => setPhoto(null)} className='rounded-full px-4 py-2.5 text-danger hover:bg-danger-soft focus-visible:outline-accent'>{t('Убрать')}</button>}
              </div>
              <p role={photoError ? 'alert' : undefined} className={'mt-2 text-xs ' + (photoError ? 'text-danger' : 'text-muted')}>{t(photoError || 'До 5 МБ. Фото обрежется до квадрата.')}</p>
            </div>
          </div>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='profile-name' className='text-sm'>{t('Имя')}</label>
            <input id='profile-name' required maxLength={100} disabled={save.isPending} value={name} onChange={(event) => setName(event.target.value)}
              className='rounded-xl border border-line bg-canvas px-4 py-3 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </div>
          <dl className='grid gap-4 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-8'>
            <dt>{t('Электронная почта')}</dt><dd className='wrap-anywhere'>{user.email}</dd>
            <dt>{t('ID пользователя')}</dt>
            <dd>
              <span className='wrap-anywhere select-all'>{user.id}</span>
              <button type='button' onClick={() => navigator.clipboard.writeText(user.id).then(() => setCopied(true), () => setCopied(false))}
                className='ml-3 inline-flex items-center gap-1.5 text-accent hover:underline focus-visible:outline-accent'><Copy size={14} aria-hidden='true' /> {copied ? t('Скопировано') : t('Скопировать')}</button>
              <p className='mt-1 text-xs text-muted'>{t('По этому ID админ может добавить тебя в пространство.')}</p>
            </dd>
          </dl>
          {save.isError && <p role='alert' className='text-sm text-danger'>{t(getErrorText(save.error, 'Не удалось сохранить профиль. Попробуй ещё раз.'))}</p>}
          <div className='flex items-center gap-4'>
            <button type='submit' disabled={!changed || !name.trim() || save.isPending}
              className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>{save.isPending ? t('Сохраняем…') : t('Сохранить')}</button>
            {save.isSuccess && !changed && <p role='status' className='text-sm text-accent'>{t('Сохранено')}</p>}
          </div>
        </form>

        <form onSubmit={submitPassword} className='flex flex-col gap-4 rounded-3xl border border-line bg-panel p-5 sm:p-7'>
          <h2 className='text-2xl tracking-tight'>{t('Смена пароля')}</h2>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='current-password' className='text-sm'>{t('Текущий пароль')}</label>
            <PasswordInput id='current-password' required autoComplete='current-password' value={passwords.current} onChange={(event) => setPasswords({ ...passwords, current: event.target.value })} />
          </div>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='new-password' className='text-sm'>{t('Новый пароль')}</label>
            <PasswordInput id='new-password' required minLength={8} autoComplete='new-password' aria-describedby='new-password-hint' value={passwords.next} onChange={(event) => setPasswords({ ...passwords, next: event.target.value })} />
            <p id='new-password-hint' className='text-xs text-muted'>{t('Минимум 8 символов. После смены придётся войти заново на всех устройствах.')}</p>
          </div>
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='confirm-password' className='text-sm'>{t('Повтори новый пароль')}</label>
            <PasswordInput id='confirm-password' required autoComplete='new-password' aria-invalid={mismatch} value={passwords.confirm} onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })} />
            {mismatch && <p role='alert' className='text-sm text-danger'>{t('Пароли не совпадают')}</p>}
          </div>
          {updatePassword.isError && <p role='alert' className='text-sm text-danger'>{t(getErrorText(updatePassword.error, 'Не удалось сменить пароль. Проверь текущий пароль.'))}</p>}
          <button type='submit' disabled={updatePassword.isPending || mismatch || !passwords.current}
            className='w-fit rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>{updatePassword.isPending ? t('Меняем…') : t('Сменить пароль')}</button>
        </form>
      </main>
    </div>
  )
}

export default Profile

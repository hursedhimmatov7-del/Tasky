'use client'

import { useEffect, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { ChevronsUpDown, LogOut, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import SettingsControls from '@/components/SettingsControls'
import { logoutUser } from '@/tanstack/api'
import { clearStorage } from '@/tanstack/tanstack'
import type { Session } from '@/types/auth'
import Avatar from '@/components/Avatar'

const AccountMenu = ({ session, up = false }: { session: Session; up?: boolean }) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const { user } = session

  const logout = useMutation({
    mutationFn: logoutUser,
    onSettled: () => {
      clearStorage()
      window.location.replace('/login')
    },
  })

  useEffect(() => {
    if (!open) return

    function closeOutside(event: PointerEvent) {
      if (!menu.current?.contains(event.target as Node)) setOpen(false)
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }

    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div ref={menu} className='relative'>
      <button type='button' ref={button} aria-expanded={open} onClick={() => setOpen(!open)}
        className='flex w-full min-w-0 items-center gap-2.5 rounded-2xl p-2 text-left hover:bg-raised focus-visible:outline-accent'>
        <Avatar name={user.display_name} src={user.avatar_url} className='size-9 text-xs' />
        <span className='min-w-0 flex-1'>
          <span className='block truncate text-sm'>{user.display_name}</span>
          <span className='block truncate text-xs text-muted'>{user.email}</span>
        </span>
        <ChevronsUpDown size={15} aria-hidden='true' className='shrink-0 text-muted' />
      </button>

      {open && (
        <div className={'absolute right-0 z-30 w-58 rounded-3xl border border-line bg-panel p-2 text-sm shadow-2xl shadow-black/10 transition duration-250 ease-out starting:scale-95 starting:opacity-0 ' + (up ? 'bottom-full left-0 mb-2 origin-bottom' : 'top-full mt-2 origin-top-right')}>
          <Link href='/profile' onClick={() => setOpen(false)} className='flex items-center gap-2.5 rounded-2xl px-3 py-2.5 hover:bg-raised focus-visible:outline-accent'>
            <UserRound size={16} aria-hidden='true' /> {t('Профиль')}
          </Link>
          <button type='button' disabled={logout.isPending} onClick={() => logout.mutate(session.refresh_token)}
            className='flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left text-danger hover:bg-danger-soft focus-visible:outline-accent disabled:opacity-60'>
            <LogOut size={16} aria-hidden='true' /> {logout.isPending ? t('Выходим…') : t('Выйти')}
          </button>
          <div className='mt-1.5 border-t border-line p-2'><SettingsControls /></div>
        </div>
      )}
    </div>
  )
}

export default AccountMenu

'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useParams, usePathname, useRouter } from 'next/navigation'
import ChromeCheck from '@/components/ChromeCheck'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import Logo from '@/components/Logo'
import { roles } from '@/utils/options'
import { withReturn } from '@/utils/path'
import { getErrorText } from '@/tanstack/api'
import { acceptInvite, getInvite } from '@/tanstack/invites'
import { authorizedRequest, restoreStorage, sessionKey } from '@/tanstack/tanstack'
import { formatDate } from '@/utils/dates'

const InvitePage = () => {
  const { t, i18n } = useTranslation()
  const { token } = useParams<{ token: string }>()
  const pathname = usePathname()
  const router = useRouter()
  const queryClient = useQueryClient()

  const session = useQuery({
    queryKey: sessionKey,
    queryFn: restoreStorage,
    staleTime: Infinity,
  })

  const invite = useQuery({
    queryKey: ['invite', token],
    queryFn: () => getInvite(token),
  })

  const accept = useMutation({
    mutationFn: () => authorizedRequest((accessToken) => acceptInvite(accessToken, token)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workspaces'] })
      router.replace(invite.data ? '/w/' + invite.data.workspace.slug + '/projects' : '/workspaces')
    },
  })

  return (
    <main className='flex min-h-dvh items-center justify-center p-4'>
      <div className='w-full max-w-115 animate-rise rounded-[2.25rem] border border-line p-3'>
        <div className='night h-52 overflow-hidden rounded-[1.6rem]'><ChromeCheck className='size-full' /></div>
        <div className='p-6 sm:p-8'>
          <Logo />
          {invite.isPending && <Loading text='Загружаем приглашение…' className='mt-6' />}
          {invite.isError && <div className='mt-6'><LoadError query={invite} text='Приглашение не найдено. Попроси прислать новое.' /></div>}
          {invite.data && (
            <>
              <h1 className='mt-6 wrap-anywhere text-3xl leading-[1.08] tracking-tight'>{t('{{name}} приглашает тебя в «{{workspace}}»', { name: invite.data.invited_by.display_name, workspace: invite.data.workspace.name })}</h1>
              <dl className='mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-sm'>
                <dt className='text-muted'>{t('Почта')}</dt><dd className='wrap-anywhere'>{invite.data.email}</dd>
                <dt className='text-muted'>{t('Роль')}</dt><dd>{t(roles[invite.data.role])}</dd>
                <dt className='text-muted'>{t('Действует до')}</dt><dd>{formatDate(invite.data.expires_at, i18n.language)}</dd>
              </dl>
              {accept.isError && <p role='alert' className='mt-5 text-sm text-danger'>{t(getErrorText(accept.error, 'Не удалось принять приглашение. Проверь, что вошёл с той почтой, на которую оно пришло.'))}</p>}

              {session.data ? (
                <button type='button' disabled={accept.isPending} onClick={() => accept.mutate()}
                  className='mt-6 w-full rounded-full bg-accent px-5 py-3 text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>{accept.isPending ? t('Принимаем…') : t('Принять приглашение')}</button>
              ) : !session.isPending && (
                <div className='mt-6'>
                  <p className='mb-3 text-sm text-muted'>{t('Войди или зарегистрируйся с этой почтой, и мы вернём тебя сюда.')}</p>
                  <div className='flex gap-2 text-center text-sm'>
                    <Link href={withReturn('/register', pathname)} className='flex-1 rounded-full bg-accent px-5 py-3 text-canvas hover:bg-accent-hover focus-visible:outline-accent'>{t('Создать аккаунт')}</Link>
                    <Link href={withReturn('/login', pathname)} className='flex-1 border border-line rounded-full px-4 py-3 hover:bg-raised focus-visible:outline-accent'>{t('Войти')}</Link>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  )
}

export default InvitePage

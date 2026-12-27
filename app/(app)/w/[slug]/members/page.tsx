'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Copy, UserPlus, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useWorkspace } from '@/utils/context'
import Avatar from '@/components/Avatar'
import DeleteModal from '@/components/DeleteModal'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import Modal from '@/components/Modal'
import { roles } from '@/utils/options'
import { getErrorText } from '@/tanstack/api'
import { createInvite } from '@/tanstack/invites'
import { authorizedRequest } from '@/tanstack/tanstack'
import { addMember, getMembers, removeMember, updateMemberRole } from '@/tanstack/workspaces'
import type { AssignableRole, InviteInput, MemberInput, WorkspaceMember } from '@/types/workspaces'

const assignableRoles: AssignableRole[] = ['admin', 'member', 'guest']

const Members = () => {
  const { t } = useTranslation()
  const [modal, setModal] = useState<'invite' | 'add' | null>(null)
  const [person, setPerson] = useState('')
  const [role, setRole] = useState<AssignableRole>('member')
  const [copied, setCopied] = useState(false)
  const [removing, setRemoving] = useState<WorkspaceMember | null>(null)
  const queryClient = useQueryClient()
  const { slug, user, canManage } = useWorkspace()
  const membersKey = ['members', slug]

  const members = useQuery({
    queryKey: membersKey,
    queryFn: () => authorizedRequest((token) => getMembers(token, slug)),
  })

  const invite = useMutation({
    mutationFn: (input: InviteInput) => authorizedRequest((token) => createInvite(token, slug, input)),
  })

  const add = useMutation({
    mutationFn: (member: MemberInput) => authorizedRequest((token) => addMember(token, slug, member)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: membersKey })
      setModal(null)
    },
  })

  const changeRole = useMutation({
    mutationFn: (member: MemberInput) => authorizedRequest((token) => updateMemberRole(token, slug, member.user_id, member.role)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: membersKey }),
  })

  const remove = useMutation({
    mutationFn: (userId: string) => authorizedRequest((token) => removeMember(token, slug, userId)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: membersKey })
      setRemoving(null)
    },
  })

  const busy = invite.isPending || add.isPending
  const error = modal === 'invite' ? invite.error : add.error
  const inviteLink = invite.data ? window.location.origin + '/invites/' + encodeURIComponent(invite.data.token) : ''

  function openModal(name: 'invite' | 'add') {
    invite.reset()
    add.reset()
    setPerson('')
    setRole('member')
    setCopied(false)
    setModal(name)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    if (modal === 'invite') invite.mutate({ email: person.trim().toLowerCase(), role })
    else add.mutate({ user_id: person.trim(), role })
  }

  return (
    <section className='flex max-w-220 flex-col gap-6'>
      <header className='flex flex-wrap items-center justify-between gap-4'>
        <h1 className='text-4xl leading-[1.08] tracking-tight sm:text-5xl'>{t('Участники')}</h1>
        {canManage && (
          <div className='flex flex-wrap gap-2 text-sm'>
            <button type='button' onClick={() => openModal('add')} className='border border-line rounded-full px-4 py-2.5 hover:bg-raised focus-visible:outline-accent'>{t('Добавить по ID')}</button>
            <button type='button' onClick={() => openModal('invite')} className='flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-canvas hover:bg-accent-hover focus-visible:outline-accent'>
              <UserPlus size={17} aria-hidden='true' /> {t('Пригласить')}
            </button>
          </div>
        )}
      </header>

      {members.isPending && <Loading text='Загружаем участников…' />}
      {members.isError && <LoadError query={members} text='Не удалось загрузить участников.' />}
      {changeRole.isError && <p role='alert' className='text-sm text-danger'>{t(getErrorText(changeRole.error, 'Не удалось изменить роль. Попробуй ещё раз.'))}</p>}

      {members.data && (
        <ul className='divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel'>
          {members.data.map((member) => {
            const editable = canManage && member.role !== 'owner' && member.user_id !== user.id
            const currentRole = changeRole.isPending && changeRole.variables.user_id === member.user_id ? changeRole.variables.role : member.role

            return (
              <li key={member.user_id} className='flex items-center gap-3 px-4 py-3.5'>
                <Avatar name={member.user.display_name} src={member.user.avatar_url} className='size-10 text-sm' />
                <span className='min-w-0 flex-1'>
                  <span className='block truncate'>{member.user.display_name} {member.user_id === user.id && <span className='text-muted'>({t('это ты')})</span>}</span>
                  <span className='block truncate text-sm text-muted'>{member.user.email}</span>
                </span>
                {editable ? (
                  <>
                    <select aria-label={t('Роль {{name}}', { name: member.user.display_name })} disabled={changeRole.isPending} value={currentRole}
                      onChange={(event) => changeRole.mutate({ user_id: member.user_id, role: event.target.value as AssignableRole })}
                      className='h-10 rounded-xl border border-line bg-canvas px-3 text-sm hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
                      {assignableRoles.map((item) => <option key={item} value={item}>{t(roles[item])}</option>)}
                    </select>
                    <button type='button' aria-label={t('Удалить {{name}}', { name: member.user.display_name })} onClick={() => {
                      remove.reset()
                      setRemoving(member)
                    }} className='rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger focus-visible:outline-accent'><X size={16} aria-hidden='true' /></button>
                  </>
                ) : <span className='text-sm'>{t(roles[member.role])}</span>}
              </li>
            )
          })}
        </ul>
      )}

      {modal && (
        <Modal title={inviteLink ? t('Приглашение готово') : modal === 'invite' ? t('Пригласить в пространство') : t('Добавить участника')} busy={busy} onClose={() => setModal(null)}>
          {inviteLink ? (
            <>
              <label htmlFor='invite-link' className='text-sm leading-relaxed'>{t('Отправь эту ссылку человеку с почтой {{email}}. Она действует 7 дней.', { email: invite.data?.email })}</label>
              <div className='mt-3 flex flex-wrap gap-2'>
                <input id='invite-link' readOnly value={inviteLink} onFocus={(event) => event.target.select()}
                  className='min-w-0 flex-1 basis-60 rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
                <button type='button' onClick={() => {
                  navigator.clipboard.writeText(inviteLink).then(() => setCopied(true), () => document.getElementById('invite-link')?.focus())
                }} className='flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent'>
                  <Copy size={16} aria-hidden='true' /> {copied ? t('Скопировано') : t('Скопировать')}
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={submit}>
              <fieldset disabled={busy} className='flex flex-col gap-4'>
                <div className='flex flex-col gap-1.5'>
                  <label htmlFor='member-person' className='text-sm'>{modal === 'invite' ? t('Электронная почта') : t('ID пользователя')}</label>
                  {modal === 'invite'
                    ? <input id='member-person' type='email' autoFocus required placeholder='name@example.com' value={person} onChange={(event) => setPerson(event.target.value)}
                        className='rounded-xl border border-line bg-canvas px-4 py-2.5 placeholder:text-muted hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
                    : <input id='member-person' autoFocus required autoComplete='off' aria-describedby='member-hint' pattern='\s*[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}\s*' title={t('ID из профиля пользователя')}
                        value={person} onChange={(event) => setPerson(event.target.value)}
                        className='rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />}
                  {modal === 'add' && <p id='member-hint' className='text-xs text-muted'>{t('Человек найдёт свой ID на странице профиля.')}</p>}
                </div>
                <div className='flex flex-col gap-1.5'>
                  <label htmlFor='member-role' className='text-sm'>{t('Роль')}</label>
                  <select id='member-role' value={role} onChange={(event) => setRole(event.target.value as AssignableRole)}
                    className='rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
                    <option value='admin'>{t('Админ: управляет участниками и настройками')}</option>
                    <option value='member'>{t('Участник: создаёт и меняет задачи')}</option>
                    <option value='guest'>{t('Гость: только смотрит')}</option>
                  </select>
                </div>
              </fieldset>
              {error && <p role='alert' className='mt-4 text-sm text-danger'>{t(getErrorText(error, modal === 'invite' ? 'Не удалось создать приглашение. Попробуй ещё раз.' : 'Не удалось добавить участника. Попробуй ещё раз.'))}</p>}
              <div className='mt-6 flex flex-wrap justify-end gap-2'>
                <button type='button' disabled={busy} onClick={() => setModal(null)}
                  className='rounded-full px-4 py-2.5 text-sm text-accent hover:bg-raised focus-visible:outline-accent disabled:opacity-60'>{t('Отмена')}</button>
                <button type='submit' disabled={busy || !person.trim()}
                  className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>
                  {modal === 'invite' ? (busy ? t('Создаём…') : t('Создать ссылку')) : (busy ? t('Добавляем…') : t('Добавить'))}
                </button>
              </div>
            </form>
          )}
        </Modal>
      )}
      {removing && (
        <DeleteModal title={t('Удалить участника?')} text={t('{{name}} потеряет доступ ко всему пространству.', { name: removing.user.display_name })}
          busy={remove.isPending} error={remove.isError ? t(getErrorText(remove.error, 'Не удалось удалить участника. Попробуй ещё раз.')) : undefined}
          onClose={() => setRemoving(null)} onDelete={() => remove.mutate(removing.user_id)} />
      )}
    </section>
  )
}

export default Members

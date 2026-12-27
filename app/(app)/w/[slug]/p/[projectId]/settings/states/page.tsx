'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useProject } from '@/utils/context'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import Modal from '@/components/Modal'
import StateIcon from '@/components/StateIcon'
import { groupOrder, stateGroups } from '@/utils/options'
import { getErrorText } from '@/tanstack/api'
import { createState, deleteState, getStates, updateState } from '@/tanstack/states'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { State, StateGroup, StateInput } from '@/types/projects'

const emptyForm: StateInput = { name: '', color: '#2f3cb3', group: 'backlog', order: 0, is_default: false }

const States = () => {
  const { t } = useTranslation()
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<State | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [deleting, setDeleting] = useState<State | null>(null)
  const [transferId, setTransferId] = useState('')
  const queryClient = useQueryClient()
  const { slug, project, canManage } = useProject()

  const states = useQuery({
    queryKey: ['states', slug, project.id],
    queryFn: () => authorizedRequest((token) => getStates(token, slug, project.id)),
  })

  async function refresh() {
    await Promise.all(['states', 'issues', 'cycles', 'modules'].map((key) => queryClient.invalidateQueries({ queryKey: [key, slug, project.id] })))
  }

  const save = useMutation({
    mutationFn: (state: StateInput) => {
      if (!editing) return authorizedRequest((token) => createState(token, slug, project.id, state))

      // Отправляем только то, что изменилось
      const changes: Partial<StateInput> = Object.fromEntries(Object.entries(state).filter(([key, value]) => value !== editing[key as keyof StateInput]))
      if (changes.group) changes.is_default = state.is_default
      return authorizedRequest((token) => updateState(token, slug, project.id, editing.id, changes))
    },
    onSuccess: async () => {
      await refresh()
      setEditorOpen(false)
    },
  })

  const remove = useMutation({
    mutationFn: (state: State) => authorizedRequest((token) => deleteState(token, slug, project.id, state.id, transferId)),
    onSuccess: async () => {
      await refresh()
      setDeleting(null)
    },
  })

  function openEditor(group: StateGroup, state: State | null) {
    save.reset()
    setEditing(state)
    setForm(state
      ? { name: state.name, color: state.color, group: state.group, order: state.order, is_default: state.is_default }
      : { ...emptyForm, group, order: Math.max(-1, ...(states.data ?? []).map((item) => item.order)) + 1 })
    setEditorOpen(true)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (form.name.trim() && !save.isPending) save.mutate({ ...form, name: form.name.trim() })
  }

  const targets = states.data?.filter((state) => state.id !== deleting?.id) ?? []

  return (
    <section className='flex max-w-200 flex-col gap-4'>
      <p className='max-w-140 text-sm leading-relaxed text-muted'>{t('Каждый статус — это колонка на доске. Группа подсказывает Tasky, как считать прогресс.')}</p>

      {states.isPending && <Loading text='Загружаем статусы…' />}
      {states.isError && <LoadError query={states} text='Не удалось загрузить статусы.' />}

      {states.data && groupOrder.map((group) => (
        <section key={group} className='rounded-3xl border border-line bg-panel px-5 py-3'>
          <header className='flex items-center justify-between gap-3 border-b border-line pb-2'>
            <h2>{t(stateGroups[group])}</h2>
            {canManage && (
              <button type='button' onClick={() => openEditor(group, null)} aria-label={t('Добавить статус в группу «{{name}}»', { name: t(stateGroups[group]) })}
                className='flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm text-accent hover:bg-raised focus-visible:outline-accent'>
                <Plus size={16} aria-hidden='true' /> {t('Добавить')}
              </button>
            )}
          </header>
          <ul className='divide-y divide-line'>
            {!states.data.some((state) => state.group === group) && <li className='py-3 text-sm text-muted'>{t('В этой группе нет статусов.')}</li>}
            {states.data.filter((state) => state.group === group).map((state) => (
              <li key={state.id} className='flex min-h-13 items-center gap-3 py-2'>
                <StateIcon group={group} color={state.color} />
                <span className='min-w-0 flex-1 wrap-anywhere'>{state.name}</span>
                {state.is_default && <span className='text-sm text-muted'>{t('По умолчанию')}</span>}
                {canManage && (
                  <span className='flex'>
                    <button type='button' onClick={() => openEditor(group, state)} aria-label={t('Изменить «{{name}}»', { name: state.name })}
                      className='rounded-full p-2 text-muted hover:bg-raised hover:text-ink focus-visible:outline-accent'><Pencil size={16} aria-hidden='true' /></button>
                    <button type='button' aria-label={t('Удалить «{{name}}»', { name: state.name })} onClick={() => {
                      remove.reset()
                      setTransferId('')
                      setDeleting(state)
                    }} className='rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger focus-visible:outline-accent'><Trash2 size={16} aria-hidden='true' /></button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}

      {editorOpen && (
        <Modal title={editing ? t('Изменить статус') : t('Новый статус')} busy={save.isPending} onClose={() => setEditorOpen(false)}>
          <form onSubmit={submit}>
            <fieldset disabled={save.isPending} className='grid grid-cols-[1fr_auto] gap-4 text-sm'>
              <label className='flex min-w-0 flex-col gap-1.5'>{t('Название')}
                <input autoFocus required maxLength={50} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })}
                  className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
              </label>
              <label className='flex flex-col gap-1.5'>{t('Цвет')}
                <input type='color' value={form.color} onChange={(event) => setForm({ ...form, color: event.target.value })}
                  className='h-11 w-16 cursor-pointer rounded-xl border border-line bg-canvas p-1.5 focus-visible:outline-accent' />
              </label>
              <label className='flex min-w-0 flex-col gap-1.5'>{t('Группа')}
                <select value={form.group} onChange={(event) => setForm({ ...form, group: event.target.value as StateGroup })}
                  className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
                  {groupOrder.map((group) => <option key={group} value={group}>{t(stateGroups[group])}</option>)}
                </select>
              </label>
              <label className='flex flex-col gap-1.5'>{t('Место на доске')}
                <input type='number' required min={0} max={2147483647} step={1} value={form.order} onChange={(event) => setForm({ ...form, order: event.target.valueAsNumber || 0 })}
                  className='w-32 rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
              </label>
              <label className='col-span-2 flex cursor-pointer items-center gap-2.5'>
                <input type='checkbox' checked={form.is_default} onChange={(event) => setForm({ ...form, is_default: event.target.checked })} className='size-4 accent-accent' />
                {t('Статус по умолчанию в этой группе')}
              </label>
            </fieldset>
            {save.isError && <p role='alert' className='mt-4 text-sm text-danger'>{t(getErrorText(save.error, 'Не удалось сохранить статус. Попробуй ещё раз.'))}</p>}
            <div className='mt-6 flex flex-wrap justify-end gap-2'>
              <button type='button' disabled={save.isPending} onClick={() => setEditorOpen(false)}
                className='rounded-full px-4 py-2.5 text-sm text-accent hover:bg-raised focus-visible:outline-accent disabled:opacity-60'>{t('Отмена')}</button>
              <button type='submit' disabled={save.isPending || !form.name.trim()}
                className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>{save.isPending ? t('Сохраняем…') : t('Сохранить')}</button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title={t('Удалить статус «{{name}}»?', { name: deleting.name })} busy={remove.isPending} onClose={() => setDeleting(null)}>
          {targets.length > 0 ? (
            <label className='flex flex-col gap-1.5 text-sm'>{t('Куда перенести его задачи')}
              <select disabled={remove.isPending} value={transferId} onChange={(event) => setTransferId(event.target.value)}
                className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
                <option value='' disabled>{t('Выбери статус')}</option>
                {targets.map((state) => <option key={state.id} value={state.id}>{state.name}</option>)}
              </select>
            </label>
          ) : <p className='text-sm text-muted'>{t('Это последний статус. Его можно удалить, только если в нём нет задач.')}</p>}
          {remove.isError && <p role='alert' className='mt-3 text-sm text-danger'>{t(getErrorText(remove.error, 'Не удалось удалить статус. Попробуй ещё раз.'))}</p>}
          <div className='mt-6 flex flex-wrap justify-end gap-2'>
            <button type='button' disabled={remove.isPending} onClick={() => setDeleting(null)}
              className='rounded-full px-4 py-2.5 text-sm text-accent hover:bg-raised focus-visible:outline-accent disabled:opacity-60'>{t('Отмена')}</button>
            <button type='button' disabled={remove.isPending || (targets.length > 0 && !transferId)} onClick={() => remove.mutate(deleting)}
              className='bg-danger-solid rounded-full px-4 py-2.5 text-sm text-white hover:bg-danger-solid/85 focus-visible:outline-accent disabled:opacity-60'>{remove.isPending ? t('Удаляем…') : t('Удалить статус')}</button>
          </div>
        </Modal>
      )}
    </section>
  )
}

export default States

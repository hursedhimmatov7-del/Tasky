'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useProject } from '@/utils/context'
import DeleteModal from '@/components/DeleteModal'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import Modal from '@/components/Modal'
import { getErrorText } from '@/tanstack/api'
import { createLabel, deleteLabel, getLabels, updateLabel } from '@/tanstack/labels'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { Label, LabelInput } from '@/types/projects'

const Labels = () => {
  const { t } = useTranslation()
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<Label | null>(null)
  const [form, setForm] = useState<LabelInput>({ name: '', color: '#c2184b' })
  const [deleting, setDeleting] = useState<Label | null>(null)
  const queryClient = useQueryClient()
  const { slug, project, canManage } = useProject()

  const labels = useQuery({
    queryKey: ['labels', slug, project.id],
    queryFn: () => authorizedRequest((token) => getLabels(token, slug, project.id)),
  })

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ['labels', slug, project.id] })
    await queryClient.invalidateQueries({ queryKey: ['issues', slug, project.id] })
  }

  const save = useMutation({
    mutationFn: (label: LabelInput) => {
      if (!editing) return authorizedRequest((token) => createLabel(token, slug, project.id, label))
      return authorizedRequest((token) => updateLabel(token, slug, project.id, editing.id, {
        name: label.name === editing.name ? undefined : label.name,
        color: label.color === editing.color.toLowerCase() ? undefined : label.color,
      }))
    },
    onSuccess: async () => {
      await refresh()
      setEditorOpen(false)
    },
  })

  const remove = useMutation({
    mutationFn: (id: string) => authorizedRequest((token) => deleteLabel(token, slug, project.id, id)),
    onSuccess: async () => {
      await refresh()
      setDeleting(null)
    },
  })

  function openEditor(label: Label | null) {
    save.reset()
    setEditing(label)
    setForm(label ? { name: label.name, color: label.color.toLowerCase() } : { name: '', color: '#c2184b' })
    setEditorOpen(true)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (form.name.trim() && !save.isPending) save.mutate({ ...form, name: form.name.trim() })
  }

  return (
    <section className='flex max-w-200 flex-col gap-6'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <p className='max-w-110 text-sm leading-relaxed text-muted'>{t('Метки помогают искать задачи по теме: ошибка, дизайн, срочное для клиента.')}</p>
        {canManage && (
          <button type='button' onClick={() => openEditor(null)}
            className='flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent'>
            <Plus size={17} aria-hidden='true' /> {t('Новая метка')}
          </button>
        )}
      </div>

      {labels.isPending && <Loading text='Загружаем метки…' />}
      {labels.isError && <LoadError query={labels} text='Не удалось загрузить метки.' />}
      {labels.data?.length === 0 && <p className='text-muted'>{t('Меток пока нет.')}</p>}
      {!!labels.data?.length && (
        <ul className='divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel'>
          {labels.data.map((label) => (
            <li key={label.id} className='flex min-h-14 items-center gap-3 px-4 py-2'>
              <span aria-hidden='true' className='size-4 shrink-0 rounded-full' style={{ backgroundColor: label.color }} />
              <span className='min-w-0 flex-1 wrap-anywhere'>{label.name}</span>
              {canManage && (
                <span className='flex'>
                  <button type='button' onClick={() => openEditor(label)} aria-label={t('Изменить «{{name}}»', { name: label.name })}
                    className='rounded-full p-2 text-muted hover:bg-raised hover:text-ink focus-visible:outline-accent'><Pencil size={16} aria-hidden='true' /></button>
                  <button type='button' aria-label={t('Удалить «{{name}}»', { name: label.name })} onClick={() => {
                    remove.reset()
                    setDeleting(label)
                  }} className='rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger focus-visible:outline-accent'><Trash2 size={16} aria-hidden='true' /></button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {editorOpen && (
        <Modal title={editing ? t('Изменить метку') : t('Новая метка')} busy={save.isPending} onClose={() => setEditorOpen(false)}>
          <form onSubmit={submit}>
            <fieldset disabled={save.isPending} className='flex gap-4 text-sm'>
              <label className='flex min-w-0 flex-1 flex-col gap-1.5'>{t('Название')}
                <input autoFocus required maxLength={50} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })}
                  className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
              </label>
              <label className='flex flex-col gap-1.5'>{t('Цвет')}
                <input type='color' value={form.color} onChange={(event) => setForm({ ...form, color: event.target.value })}
                  className='h-11 w-16 cursor-pointer rounded-xl border border-line bg-canvas p-1.5 focus-visible:outline-accent' />
              </label>
            </fieldset>
            {save.isError && <p role='alert' className='mt-4 text-sm text-danger'>{t(getErrorText(save.error, 'Не удалось сохранить метку. Попробуй ещё раз.'))}</p>}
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
        <DeleteModal title={t('Удалить метку?')} text={t('«{{name}}» исчезнет из проекта и со всех его задач.', { name: deleting.name })}
          busy={remove.isPending} error={remove.isError ? t(getErrorText(remove.error, 'Не удалось удалить метку. Попробуй ещё раз.')) : undefined}
          onClose={() => setDeleting(null)} onDelete={() => remove.mutate(deleting.id)} />
      )}
    </section>
  )
}

export default Labels

'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

// На доске и в списке ищет сразу, а с других страниц проекта открывает список по Enter
const IssueSearch = ({ base, className }: { base: string; className: string }) => {
  const { t } = useTranslation()
  const pathname = usePathname()
  const router = useRouter()
  const [search, setSearch] = useState(useSearchParams().get('q') ?? '')
  const instant = pathname === base + '/board' || pathname === base + '/issues'

  function change(value: string) {
    setSearch(value)
    if (!instant) return
    const params = new URLSearchParams(window.location.search)
    if (value) params.set('q', value)
    else params.delete('q')
    window.history.replaceState(null, '', '?' + params)
  }

  return (
    <form role='search' className={'relative ' + className} onSubmit={(event) => {
      event.preventDefault()
      if (!instant && search.trim()) router.push(base + '/issues?q=' + encodeURIComponent(search.trim()))
    }}>
      <Search size={16} aria-hidden='true' className='pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted' />
      <input type='search' aria-label={t('Поиск задач')} placeholder={t('Поиск задач')} value={search} onChange={(event) => change(event.target.value)}
        className='h-10 w-full rounded-full bg-raised pr-4 pl-10 text-sm placeholder:text-muted focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
    </form>
  )
}

export default IssueSearch

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import type { IssueFilters } from '@/types/issues'

export const filterKeys = ['state', 'priority', 'assignee', 'label'] as const

// Фильтры живут в адресе страницы: ими можно поделиться, и они не теряются между доской и списком
export function useIssueFilters() {
  const params = useSearchParams()
  const query = params.get('q')?.trim() ?? ''
  const [search, setSearch] = useState(query)

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query), 300)
    return () => clearTimeout(timer)
  }, [query])

  const filters: IssueFilters = {}
  if (search) filters.search = search
  for (const key of filterKeys) {
    if (params.has(key)) filters[key] = params.getAll(key)
  }
  return filters
}

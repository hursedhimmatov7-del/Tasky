import axios from 'axios'
import { apiUrl } from '@/tanstack/api'
import { getLabels } from '@/tanstack/labels'
import type { Issue, IssueFilters, IssueInput, IssuesPage, IssueUpdateInput } from '@/types/issues'

const api = (slug: string, projectId: string) => apiUrl + '/workspaces/' + slug + '/projects/' + projectId + '/issues'

// Бэкенд ждёт массив даже для одного значения, поэтому одиночный фильтр дублируем
function toList(values?: string[]) {
  return values?.length === 1 ? [values[0], values[0]] : values
}

async function getPage(accessToken: string, slug: string, projectId: string, filters: IssueFilters, cursor?: string) {
  const { data } = await axios.get<IssuesPage>(api(slug, projectId), {
    headers: { Authorization: 'Bearer ' + accessToken },
    params: {
      ...filters,
      state: toList(filters.state),
      priority: toList(filters.priority),
      assignee: toList(filters.assignee),
      label: toList(filters.label),
      limit: 100,
      cursor,
    },
    paramsSerializer: { indexes: null },
  })
  return data
}

async function getAllPages(accessToken: string, slug: string, projectId: string, filters: IssueFilters) {
  const issues: Issue[] = []
  let cursor: string | undefined
  do {
    const page = await getPage(accessToken, slug, projectId, filters, cursor)
    issues.push(...page.data)
    cursor = page.next_cursor ?? undefined
  } while (cursor)
  return issues
}

// Бэкенд может вернуть связь с меткой без самой метки. Тогда узнаём, какие метки у задач, через фильтр по каждой из них
async function fillLabels(accessToken: string, slug: string, projectId: string, filters: IssueFilters, issues: Issue[]): Promise<Issue[]> {
  const result = issues.map((issue) => ({
    ...issue,
    assignees: (issue.assignees ?? []).filter((item) => item?.user),
    labels: (issue.labels ?? []).filter((item) => item?.label?.id),
    missing: (issue.labels ?? []).filter((item) => !item?.label?.id).length,
  }))

  if (result.some((issue) => issue.missing)) {
    for (const label of await getLabels(accessToken, slug, projectId)) {
      const waiting = result.filter((issue) => issue.missing && !issue.labels.some((item) => item.label.id === label.id))
      if (!waiting.length) continue

      const labelled = await getAllPages(accessToken, slug, projectId, { ...filters, label: [label.id] })
      const ids = new Set(labelled.map((issue) => issue.id))
      for (const issue of waiting) {
        if (!ids.has(issue.id)) continue
        issue.labels.push({ label })
        issue.missing -= 1
      }
    }
  }

  return result
}

export async function getIssues(accessToken: string, slug: string, projectId: string, filters: IssueFilters = {}) {
  const issues = await getAllPages(accessToken, slug, projectId, filters)
  return fillLabels(accessToken, slug, projectId, filters, issues)
}

export async function getIssue(accessToken: string, slug: string, projectId: string, id: string) {
  const { data } = await axios.get<Issue>(api(slug, projectId) + '/' + id, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  const [issue] = await fillLabels(accessToken, slug, projectId, { search: data.title }, [data])
  return issue
}

export async function createIssue(accessToken: string, slug: string, projectId: string, issue: IssueInput) {
  const { data } = await axios.post<Issue>(api(slug, projectId), issue, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function updateIssue(accessToken: string, slug: string, projectId: string, id: string, issue: IssueUpdateInput) {
  const { data } = await axios.patch<Issue>(api(slug, projectId) + '/' + id, issue, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  return data
}

export async function deleteIssue(accessToken: string, slug: string, projectId: string, id: string) {
  await axios.delete(api(slug, projectId) + '/' + id, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function addAssignee(accessToken: string, slug: string, projectId: string, id: string, userId: string) {
  await axios.post(api(slug, projectId) + '/' + id + '/assignees', { user_id: userId }, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function removeAssignee(accessToken: string, slug: string, projectId: string, id: string, userId: string) {
  await axios.delete(api(slug, projectId) + '/' + id + '/assignees/' + userId, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function addIssueLabel(accessToken: string, slug: string, projectId: string, id: string, labelId: string) {
  await axios.post(api(slug, projectId) + '/' + id + '/labels', { label_id: labelId }, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

export async function removeIssueLabel(accessToken: string, slug: string, projectId: string, id: string, labelId: string) {
  await axios.delete(api(slug, projectId) + '/' + id + '/labels/' + labelId, {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
}

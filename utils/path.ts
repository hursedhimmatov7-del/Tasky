// Возвращаем только на свои страницы, чужой адрес из ссылки не подойдёт
export function getReturnPath(from: string | null) {
  return from && /^\/(?![/\\])/.test(from) ? from : '/workspaces'
}

export function withReturn(path: string, from: string | null) {
  return from ? path + '?from=' + encodeURIComponent(from) : path
}

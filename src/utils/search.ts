import type { JsonValue, SearchResult } from '@/types'

interface SearchOptions {
  caseSensitive: boolean
  searchInKey: boolean
  searchInValue: boolean
}

export function searchInJson(
  data: JsonValue,
  query: string,
  options: SearchOptions
): SearchResult[] {
  const results: SearchResult[] = []
  
  if (!query.trim()) return results

  const searchQuery = options.caseSensitive ? query : query.toLowerCase()

  function traverse(value: JsonValue, path: string): void {
    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        traverse(item, `${path}[${index}]`)
      })
    } else if (value !== null && typeof value === 'object') {
      Object.entries(value as Record<string, JsonValue>).forEach(([key, val]) => {
        const currentPath = path ? `${path}.${key}` : key

        if (options.searchInKey) {
          const keyToSearch = options.caseSensitive ? key : key.toLowerCase()
          const matchIndex = keyToSearch.indexOf(searchQuery)
          
          if (matchIndex !== -1) {
            results.push({
              path: currentPath,
              key,
              value: val,
              matchType: 'key',
              indices: [[matchIndex, matchIndex + query.length]],
            })
          }
        }

        if (options.searchInValue && (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean')) {
          const valStr = String(val)
          const valToSearch = options.caseSensitive ? valStr : valStr.toLowerCase()
          const matchIndex = valToSearch.indexOf(searchQuery)
          
          if (matchIndex !== -1) {
            results.push({
              path: currentPath,
              key,
              value: val,
              matchType: 'value',
              indices: [[matchIndex, matchIndex + query.length]],
            })
          }
        }

        traverse(val, currentPath)
      })
    }
  }

  traverse(data, '')
  return results
}

export function highlightText(text: string, indices: [number, number][]): string {
  if (!indices.length) return text

  let result = ''
  let lastIndex = 0

  indices.forEach(([start, end]) => {
    result += text.slice(lastIndex, start)
    result += `<mark>${text.slice(start, end)}</mark>`
    lastIndex = end
  })

  result += text.slice(lastIndex)
  return result
}

import * as Diff from 'diff'
import type { JsonValue, DiffResult } from '@/types'

export function diffJson(oldData: JsonValue, newData: JsonValue): DiffResult[] {
  const results: DiffResult[] = []

  function compare(oldVal: JsonValue, newVal: JsonValue, path: string): void {
    const oldType = getType(oldVal)
    const newType = getType(newVal)

    if (oldVal === undefined && newVal !== undefined) {
      results.push({ type: 'added', path, newValue: newVal })
      return
    }

    if (oldVal !== undefined && newVal === undefined) {
      results.push({ type: 'removed', path, oldValue: oldVal })
      return
    }

    if (oldType !== newType) {
      results.push({ type: 'modified', path, oldValue: oldVal, newValue: newVal })
      return
    }

    if (oldType === 'primitive') {
      if (oldVal !== newVal) {
        results.push({ type: 'modified', path, oldValue: oldVal, newValue: newVal })
      } else {
        results.push({ type: 'unchanged', path, oldValue: oldVal, newValue: newVal })
      }
      return
    }

    if (oldType === 'array') {
      const oldArr = oldVal as JsonValue[]
      const newArr = newVal as JsonValue[]
      const maxLen = Math.max(oldArr.length, newArr.length)

      for (let i = 0; i < maxLen; i++) {
        const itemPath = `${path}[${i}]`
        if (i >= oldArr.length) {
          results.push({ type: 'added', path: itemPath, newValue: newArr[i] })
        } else if (i >= newArr.length) {
          results.push({ type: 'removed', path: itemPath, oldValue: oldArr[i] })
        } else {
          compare(oldArr[i], newArr[i], itemPath)
        }
      }
      return
    }

    if (oldType === 'object') {
      const oldObj = oldVal as Record<string, JsonValue>
      const newObj = newVal as Record<string, JsonValue>
      const allKeys = new Set([...Object.keys(oldObj), ...Object.keys(newObj)])

      allKeys.forEach((key) => {
        const itemPath = path ? `${path}.${key}` : key
        const hasOld = key in oldObj
        const hasNew = key in newObj

        if (!hasOld && hasNew) {
          results.push({ type: 'added', path: itemPath, newValue: newObj[key] })
        } else if (hasOld && !hasNew) {
          results.push({ type: 'removed', path: itemPath, oldValue: oldObj[key] })
        } else {
          compare(oldObj[key], newObj[key], itemPath)
        }
      })
    }
  }

  compare(oldData, newData, '')
  return results
}

function getType(value: JsonValue): 'primitive' | 'array' | 'object' {
  if (value === null || typeof value !== 'object') {
    return 'primitive'
  }
  return Array.isArray(value) ? 'array' : 'object'
}

export function generateDiffText(oldData: JsonValue, newData: JsonValue): string {
  const oldStr = JSON.stringify(oldData, null, 2)
  const newStr = JSON.stringify(newData, null, 2)
  
  const changes = Diff.diffLines(oldStr, newStr)
  
  return changes.map((change) => {
    const prefix = change.added ? '+ ' : change.removed ? '- ' : '  '
    return change.value
      .split('\n')
      .map((line) => prefix + line)
      .join('\n')
  }).join('')
}

export function getDiffStats(results: DiffResult[]): {
  added: number
  removed: number
  modified: number
  unchanged: number
} {
  return results.reduce(
    (stats, result) => {
      stats[result.type]++
      return stats
    },
    { added: 0, removed: 0, modified: 0, unchanged: 0 }
  )
}

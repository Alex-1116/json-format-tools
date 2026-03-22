import JSON5 from 'json5'
import type { JsonError, JsonValue } from '@/types'

export function parseJson(input: string): { data: JsonValue | null; error: JsonError | null } {
  if (!input.trim()) {
    return { data: null, error: { message: '输入为空' } }
  }

  try {
    const data = JSON5.parse(input)
    return { data, error: null }
  } catch (e) {
    const error = e as Error
    const match = error.message.match(/at line (\d+) column (\d+)/)
    
    return {
      data: null,
      error: {
        message: error.message,
        line: match ? parseInt(match[1]) : undefined,
        column: match ? parseInt(match[2]) : undefined,
      },
    }
  }
}

export function formatJson(data: unknown, indent: number = 2, compact: boolean = false): string {
  if (compact) {
    return JSON.stringify(data)
  }
  const validIndent = indent === 2 || indent === 4 ? indent : 2
  return JSON.stringify(data, null, validIndent)
}

export function validateJson(input: string): { valid: boolean; error: JsonError | null } {
  const { error } = parseJson(input)
  return { valid: !error, error }
}

export function autoFixJson(input: string): string {
  let fixed = input.trim()
  
  if (!fixed) {
    return fixed
  }
  
  fixed = fixed.replace(/,\s*([}\]])/g, '$1')
  
  fixed = fixed.replace(/'/g, '"')
  
  fixed = fixed.replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3')
  
  fixed = fixed.replace(/\s*:\s*/g, ': ')
  
  fixed = fixed.replace(/,\s*$/g, '')
  
  fixed = fixed.replace(/^\s*([{}\[\]])\s*$/gm, '$1')
  
  fixed = fixed.replace(/"\s*"\s*:/g, '"" :')
  
  fixed = fixed.replace(/\btrue\b/gi, 'true')
  fixed = fixed.replace(/\bfalse\b/gi, 'false')
  fixed = fixed.replace(/\bnull\b/gi, 'null')
  
  fixed = fixed.replace(/\]\s*\[/g, '], [')
  fixed = fixed.replace(/\}\s*\{/g, '}, {')
  
  fixed = fixed.replace(/\\(?!["\\/bfnrtu])/g, '\\\\')
  
  return fixed
}

export function getJsonType(value: unknown): string {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value
}

export function getValueInfo(value: unknown): { type: string; count?: number; length?: number } {
  const type = getJsonType(value)
  
  if (type === 'array') {
    return { type, length: (value as JsonValue[]).length }
  }
  
  if (type === 'object') {
    return { type, count: Object.keys(value as Record<string, JsonValue>).length }
  }
  
  if (type === 'string') {
    return { type, length: (value as string).length }
  }
  
  return { type }
}

export function getValueSize(value: unknown): number {
  if (value === null) return 4
  if (typeof value === 'boolean') return value.toString().length
  if (typeof value === 'number') return value.toString().length
  if (typeof value === 'string') return value.length
  if (Array.isArray(value)) return value.reduce((sum, item) => sum + getValueSize(item), 2)
  if (typeof value === 'object') {
    return Object.entries(value).reduce(
      (sum, [key, val]) => sum + key.length + getValueSize(val) + 4,
      2
    )
  }
  return 0
}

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

export function formatJson(data: unknown, indent: 2 | 4 = 2, compact: boolean = false): string {
  if (compact) {
    return JSON.stringify(data)
  }
  return JSON.stringify(data, null, indent)
}

export function validateJson(input: string): { valid: boolean; error: JsonError | null } {
  const { error } = parseJson(input)
  return { valid: !error, error }
}

export function autoFixJson(input: string): string {
  let fixed = input.trim()
  
  fixed = fixed.replace(/,\s*([}\]])/g, '$1')
  
  fixed = fixed.replace(/(?<!\\)'/g, '"')
  
  fixed = fixed.replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)(\s*:)/g, '$1"$2"$3')
  
  fixed = fixed.replace(/\/\/.*$/gm, '')
  fixed = fixed.replace(/\/\*[\s\S]*?\*\//g, '')
  
  fixed = balanceBrackets(fixed)
  
  fixed = fixUnclosedStrings(fixed)
  
  fixed = fixMissingCommas(fixed)
  
  return fixed
}

function balanceBrackets(input: string): string {
  let result = input
  const stack: string[] = []
  const bracketMap: Record<string, string> = { '{': '}', '[': ']' }
  const openBrackets = ['{', '[']
  const closeBrackets = ['}', ']']
  
  for (let i = 0; i < result.length; i++) {
    const char = result[i]
    if (openBrackets.includes(char)) {
      stack.push(char)
    } else if (closeBrackets.includes(char)) {
      const lastOpen = stack.pop()
      if (!lastOpen || bracketMap[lastOpen] !== char) {
        result = result.slice(0, i) + result.slice(i + 1)
        i--
      }
    }
  }
  
  while (stack.length > 0) {
    const lastOpen = stack.pop()!
    result += bracketMap[lastOpen]
  }
  
  return result
}

function fixUnclosedStrings(input: string): string {
  let result = ''
  let inString = false
  let stringChar = ''
  
  for (let i = 0; i < input.length; i++) {
    const char = input[i]
    const prevChar = i > 0 ? input[i - 1] : ''
    
    if ((char === '"' || char === "'") && prevChar !== '\\') {
      if (!inString) {
        inString = true
        stringChar = char
        result += '"'
      } else if (char === stringChar) {
        inString = false
        result += '"'
      } else {
        result += char
      }
    } else {
      result += char
    }
  }
  
  if (inString) {
    result += '"'
  }
  
  return result
}

function fixMissingCommas(input: string): string {
  let result = ''
  let inString = false
  
  for (let i = 0; i < input.length; i++) {
    const char = input[i]
    const nextChar = i < input.length - 1 ? input[i + 1] : ''
    
    if ((char === '"' || char === "'") && (i === 0 || input[i - 1] !== '\\')) {
      inString = !inString
    }
    
    result += char
    
    if (!inString && (char === '"' || char === ']' || char === '}') && 
        (nextChar === '"' || nextChar === '[' || nextChar === '{' || 
         /[a-zA-Z_]/.test(nextChar))) {
      result += ','
    }
  }
  
  return result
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

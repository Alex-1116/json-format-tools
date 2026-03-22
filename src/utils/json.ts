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

/**
 * 自动修复 JSON 字符串中的常见问题
 */
export function autoFixJson(input: string): string {
  let fixed = input.trim()
  
  // 如果为空，返回空字符串
  if (!fixed) {
    return ''
  }
  
  // 首先尝试直接解析，如果成功则直接返回格式化后的结果
  try {
    const parsed = JSON5.parse(fixed)
    return JSON.stringify(parsed, null, 2)
  } catch {
    // 继续修复
  }
  
  // 1. 移除 BOM 标记
  fixed = fixed.replace(/^\uFEFF/, '')
  
  // 2. 统一换行符
  fixed = fixed.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  
  // 3. 移除末尾的逗号 (trailing commas)
  // 处理对象和数组中的尾随逗号
  fixed = fixed.replace(/,(\s*[}\]])/g, '$1')
  
  // 4. 将单引号转换为双引号（需要小心处理引号内的引号）
  // 使用简单启发式方法：将不在双引号字符串内的单引号替换
  fixed = convertSingleQuotesToDouble(fixed)
  
  // 5. 为无引号的键添加双引号
  fixed = fixed.replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":')
  
  // 6. 修复缺少引号的字符串值（简单启发式）
  // 这个比较复杂，先尝试基本的修复
  
  // 7. 修复常见的 JSON 格式问题
  // 将 JavaScript 的 undefined 转换为 null
  fixed = fixed.replace(/:undefined\b/g, ':null')
  fixed = fixed.replace(/:undefined([,}\]])/g, ':null$1')
  
  // 8. 修复未加引号的特殊值
  fixed = fixed.replace(/([{,]\s*)(\w+)\s*:/g, (match, prefix, key) => {
    // 如果 key 已经是合法的标识符，添加引号
    if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)) {
      return `${prefix}"${key}":`
    }
    return match
  })
  
  // 9. 尝试修复注释（JSON5 支持注释，但标准 JSON 不支持）
  // 移除单行注释
  fixed = fixed.replace(/\/\/.*$/gm, '')
  // 移除多行注释
  fixed = fixed.replace(/\/\*[\s\S]*?\*\//g, '')
  
  // 10. 修复多余的逗号
  fixed = fixed.replace(/,\s*$/gm, '')
  
  // 11. 尝试解析并重新格式化
  try {
    const parsed = JSON5.parse(fixed)
    return JSON.stringify(parsed, null, 2)
  } catch (e) {
    // 如果还是失败，返回尽力修复后的结果
    return fixed
  }
}

/**
 * 将单引号转换为双引号
 * 这是一个启发式方法，可能不完美
 */
function convertSingleQuotesToDouble(str: string): string {
  let result = ''
  let inDoubleQuoteString = false
  let inSingleQuoteString = false
  let escaped = false
  
  for (let i = 0; i < str.length; i++) {
    const char = str[i]
    
    if (escaped) {
      if (inSingleQuoteString) {
        // 在单引号字符串内，将转义的单引号转换为双引号格式
        if (char === "'") {
          result += '"'
        } else {
          result += '\\' + char
        }
      } else {
        result += char
      }
      escaped = false
      continue
    }
    
    if (char === '\\') {
      escaped = true
      if (!inSingleQuoteString) {
        result += char
      }
      continue
    }
    
    if (char === '"' && !inSingleQuoteString) {
      inDoubleQuoteString = !inDoubleQuoteString
      result += char
    } else if (char === "'" && !inDoubleQuoteString) {
      inSingleQuoteString = !inSingleQuoteString
      result += '"'
    } else {
      result += char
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

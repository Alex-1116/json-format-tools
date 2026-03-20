import JSON5 from 'json5'

export interface ValidationResult {
  valid: boolean
  error?: string
  line?: number
  column?: number
}

export interface JsonNode {
  key: string
  value: any
  type: string
  path: string
  level: number
  expanded: boolean
  children?: JsonNode[]
}

export function parseJson(input: string): { data: any; error: ValidationResult } {
  try {
    const data = JSON5.parse(input)
    return { data, error: { valid: true } }
  } catch (e: any) {
    const match = e.message.match(/at line (\d+) column (\d+)/)
    return {
      data: null,
      error: {
        valid: false,
        error: e.message,
        line: match ? parseInt(match[1]) : undefined,
        column: match ? parseInt(match[2]) : undefined,
      },
    }
  }
}

export function formatJson(input: string, indent: number = 2): string {
  const { data, error } = parseJson(input)
  if (!error.valid) {
    throw new Error(error.error)
  }
  return JSON.stringify(data, null, indent)
}

export function compressJson(input: string): string {
  const { data, error } = parseJson(input)
  if (!error.valid) {
    throw new Error(error.error)
  }
  return JSON.stringify(data)
}

export function validateJson(input: string): ValidationResult {
  const { error } = parseJson(input)
  return error
}

export function autoFixJson(input: string): string {
  let fixed = input
    .replace(/,\s*([}\]])/g, '$1')
    .replace(/'/g, '"')
    .replace(/([{,]\s*)(\w+):/g, '$1"$2":')
    .replace(/:\s*'([^']*)'/g, ': "$1"')
  return fixed
}

export function buildTree(data: any, key: string = 'root', path: string = '', level: number = 0): JsonNode {
  const type = getType(data)
  const node: JsonNode = {
    key,
    value: data,
    type,
    path: path ? `${path}.${key}` : key,
    level,
    expanded: level < 2,
  }

  if (type === 'object' && data !== null) {
    node.children = Object.keys(data).map(k => buildTree(data[k], k, node.path, level + 1))
  } else if (type === 'array') {
    node.children = data.map((v: any, i: number) => buildTree(v, `[${i}]`, node.path, level + 1))
  }

  return node
}

export function getType(value: any): string {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value
}

export function getValuePreview(value: any, type: string): string {
  if (type === 'string') return `"${value}"`
  if (type === 'object') return `{${Object.keys(value).length}}`
  if (type === 'array') return `[${value.length}]`
  if (type === 'null') return 'null'
  return String(value)
}

export function searchInJson(data: any, keyword: string, caseSensitive: boolean = false): string[] {
  const paths: string[] = []
  const searchTerm = caseSensitive ? keyword : keyword.toLowerCase()

  function search(obj: any, currentPath: string) {
    if (obj === null || obj === undefined) return

    if (typeof obj === 'object') {
      for (const [key, value] of Object.entries(obj)) {
        const keyToCheck = caseSensitive ? key : key.toLowerCase()
        if (keyToCheck.includes(searchTerm)) {
          paths.push(currentPath ? `${currentPath}.${key}` : key)
        }
        search(value, currentPath ? `${currentPath}.${key}` : key)
      }
    } else {
      const valueStr = String(obj)
      const valueToCheck = caseSensitive ? valueStr : valueStr.toLowerCase()
      if (valueToCheck.includes(searchTerm)) {
        paths.push(currentPath)
      }
    }
  }

  search(data, '')
  return paths
}

export interface JsonError {
  message: string
  line?: number
  column?: number
}

export interface SearchResult {
  path: string
  key: string | null
  value: unknown
  matchType: 'key' | 'value'
  indices: [number, number][]
}

export interface DiffResult {
  type: 'added' | 'removed' | 'modified' | 'unchanged'
  path: string
  oldValue?: unknown
  newValue?: unknown
}

export interface FormatOptions {
  indent: number
  compact: boolean
}

export type JsonValue = string | number | boolean | null | JsonObject | JsonArray

export interface JsonObject {
  [key: string]: JsonValue
}

export type JsonArray = JsonValue[]

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { FormatOptions } from '@/types'
import { parseJson, formatJson } from '@/utils/json'

export const useJsonStore = defineStore('json', () => {
  const rawInput = ref('')
  const parsedData = ref<unknown>(null)
  const error = ref<{ message: string; line?: number; column?: number } | null>(null)
  const formatOptions = ref<FormatOptions>({
    indent: 2,
    compact: false,
  })

  const isValid = computed(() => parsedData.value !== null && !error.value)
  const formattedOutput = computed(() => {
    if (!parsedData.value) return ''
    return formatJson(parsedData.value, formatOptions.value.indent, formatOptions.value.compact)
  })

  function setInput(input: string): void {
    rawInput.value = input
    const result = parseJson(input)
    parsedData.value = result.data
    error.value = result.error
  }

  function setFormatOptions(options: Partial<FormatOptions>): void {
    formatOptions.value = { ...formatOptions.value, ...options }
  }

  function clearInput(): void {
    rawInput.value = ''
    parsedData.value = null
    error.value = null
  }

  function copyToClipboard(): Promise<void> {
    return navigator.clipboard.writeText(formattedOutput.value)
  }

  return {
    rawInput,
    parsedData,
    error,
    formatOptions,
    isValid,
    formattedOutput,
    setInput,
    setFormatOptions,
    clearInput,
    copyToClipboard,
  }
})

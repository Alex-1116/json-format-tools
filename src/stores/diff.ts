import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { JsonValue, DiffResult } from '@/types'
import { diffJson, getDiffStats } from '@/utils/diff'
import { parseJson } from '@/utils/json'

export const useDiffStore = defineStore('diff', () => {
  const leftInput = ref('')
  const rightInput = ref('')
  const leftData = ref<JsonValue | null>(null)
  const rightData = ref<JsonValue | null>(null)
  const diffResults = ref<DiffResult[]>([])
  const syncScroll = ref(true)

  const stats = computed(() => getDiffStats(diffResults.value))
  const hasDifferences = computed(() => 
    stats.value.added > 0 || stats.value.removed > 0 || stats.value.modified > 0
  )

  function setLeftInput(input: string): void {
    leftInput.value = input
    const result = parseJson(input)
    leftData.value = result.data
    updateDiff()
  }

  function setRightInput(input: string): void {
    rightInput.value = input
    const result = parseJson(input)
    rightData.value = result.data
    updateDiff()
  }

  function updateDiff(): void {
    if (leftData.value !== null && rightData.value !== null) {
      diffResults.value = diffJson(leftData.value, rightData.value)
    } else {
      diffResults.value = []
    }
  }

  function toggleSyncScroll(): void {
    syncScroll.value = !syncScroll.value
  }

  function clearAll(): void {
    leftInput.value = ''
    rightInput.value = ''
    leftData.value = null
    rightData.value = null
    diffResults.value = []
  }

  function swapInputs(): void {
    const tempInput = leftInput.value
    const tempData = leftData.value
    leftInput.value = rightInput.value
    leftData.value = rightData.value
    rightInput.value = tempInput
    rightData.value = tempData
    updateDiff()
  }

  return {
    leftInput,
    rightInput,
    leftData,
    rightData,
    diffResults,
    syncScroll,
    stats,
    hasDifferences,
    setLeftInput,
    setRightInput,
    toggleSyncScroll,
    clearAll,
    swapInputs,
  }
})

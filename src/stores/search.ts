import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { SearchResult } from '@/types'
import { searchInJson } from '@/utils/search'
import { useJsonStore } from './json'

export const useSearchStore = defineStore('search', () => {
  const query = ref('')
  const caseSensitive = ref(false)
  const searchInKey = ref(true)
  const searchInValue = ref(true)
  const currentIndex = ref(0)
  const results = ref<SearchResult[]>([])

  const hasResults = computed(() => results.value.length > 0)
  const currentResult = computed(() => 
    hasResults.value ? results.value[currentIndex.value] : null
  )

  function search(): void {
    const jsonStore = useJsonStore()
    if (!jsonStore.parsedData || !query.value.trim()) {
      results.value = []
      currentIndex.value = 0
      return
    }

    results.value = searchInJson(jsonStore.parsedData, query.value, {
      caseSensitive: caseSensitive.value,
      searchInKey: searchInKey.value,
      searchInValue: searchInValue.value,
    })
    currentIndex.value = 0
  }

  function nextResult(): void {
    if (hasResults.value) {
      currentIndex.value = (currentIndex.value + 1) % results.value.length
    }
  }

  function prevResult(): void {
    if (hasResults.value) {
      currentIndex.value = currentIndex.value === 0 
        ? results.value.length - 1 
        : currentIndex.value - 1
    }
  }

  function clearSearch(): void {
    query.value = ''
    results.value = []
    currentIndex.value = 0
  }

  return {
    query,
    caseSensitive,
    searchInKey,
    searchInValue,
    currentIndex,
    results,
    hasResults,
    currentResult,
    search,
    nextResult,
    prevResult,
    clearSearch,
  }
})

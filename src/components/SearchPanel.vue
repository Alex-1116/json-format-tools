<template>
  <div class="search-panel">
    <div class="search-input-wrapper">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="搜索键名或值..."
        class="search-input"
        @input="handleSearch"
        @keyup.enter="handleNext"
        @keyup.escape="handleClear"
      />
      <button
        v-if="searchQuery"
        @click="handleClear"
        class="clear-btn"
        title="清除搜索"
      >
        ×
      </button>
    </div>
    <div class="search-options">
      <label class="option">
        <input type="checkbox" v-model="caseSensitive" @change="handleSearch" />
        <span>区分大小写</span>
      </label>
    </div>
    <div class="search-actions">
      <button
        @click="handlePrev"
        :disabled="!hasResults"
        class="btn btn-sm"
        title="上一个"
      >
        ↑
      </button>
      <span class="result-count">
        {{ hasResults ? `${currentIndex + 1} / ${totalResults}` : '无结果' }}
      </span>
      <button
        @click="handleNext"
        :disabled="!hasResults"
        class="btn btn-sm"
        title="下一个"
      >
        ↓
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useSearchStore } from '@/stores'
import { useJsonStore } from '@/stores'

const jsonStore = useJsonStore()
const searchStore = useSearchStore()

const searchQuery = ref('')
const caseSensitive = ref(false)

const hasResults = computed(() => searchStore.hasResults)
const currentIndex = computed(() => searchStore.currentIndex)
const totalResults = computed(() => searchStore.results.length)

function handleSearch(): void {
  searchStore.query = searchQuery.value
  searchStore.caseSensitive = caseSensitive.value
  searchStore.search()
}

function handleNext(): void {
  searchStore.nextResult()
}

function handlePrev(): void {
  searchStore.prevResult()
}

function handleClear(): void {
  searchQuery.value = ''
  searchStore.clearSearch()
}

watch(() => jsonStore.parsedData, () => {
  if (searchQuery.value) {
    handleSearch()
  }
})
</script>

<style scoped>
.search-panel {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: var(--header-bg, #f8f9fa);
  border-bottom: 1px solid var(--border-color, #e0e0e0);
}

.search-input-wrapper {
  position: relative;
  flex: 1;
  max-width: 300px;
}

.search-input {
  width: 100%;
  padding: 6px 30px 6px 12px;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 4px;
  font-size: 13px;
  outline: none;
  background: var(--bg-color, #fff);
  color: var(--text-color, #333);
}

.search-input:focus {
  border-color: var(--primary-color, #4a90d9);
}

.clear-btn {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  border: none;
  background: transparent;
  color: var(--text-muted, #999);
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-btn:hover {
  color: var(--text-color, #333);
}

.search-options {
  display: flex;
  gap: 12px;
}

.option {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-muted, #666);
  cursor: pointer;
}

.option input {
  cursor: pointer;
}

.search-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.result-count {
  font-size: 12px;
  color: var(--text-muted, #666);
  min-width: 60px;
  text-align: center;
}

.btn {
  padding: 4px 8px;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 4px;
  background: var(--btn-bg, #fff);
  color: var(--text-color, #333);
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.btn:hover:not(:disabled) {
  background: var(--btn-hover-bg, #f0f0f0);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-sm {
  padding: 4px 8px;
}
</style>

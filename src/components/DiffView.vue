<template>
  <div class="diff-view">
    <div class="diff-header">
      <div class="diff-title">
        <span class="title-text">JSON 对比</span>
        <span v-if="hasDifferences" class="diff-stats">
          <span class="stat added">+{{ stats.added }}</span>
          <span class="stat removed">-{{ stats.removed }}</span>
          <span class="stat modified">~{{ stats.modified }}</span>
        </span>
      </div>
      <div class="diff-actions">
        <button @click="handleSwap" class="btn btn-sm">交换</button>
        <button @click="handleToggleSync" class="btn btn-sm">
          {{ syncScroll ? '取消同步滚动' : '同步滚动' }}
        </button>
        <button @click="handleClear" class="btn btn-sm btn-danger">清空</button>
      </div>
    </div>
    <div class="diff-body" ref="diffContainer">
      <div class="diff-pane left">
        <div class="pane-header">原始 JSON</div>
        <textarea
          :value="leftInput"
          @input="handleLeftInput"
          placeholder="粘贴原始 JSON..."
          class="diff-textarea"
          spellcheck="false"
          @scroll="handleLeftScroll"
        ></textarea>
      </div>
      <div class="diff-divider"></div>
      <div class="diff-pane right">
        <div class="pane-header">新 JSON</div>
        <textarea
          :value="rightInput"
          @input="handleRightInput"
          placeholder="粘贴新 JSON..."
          class="diff-textarea"
          spellcheck="false"
          @scroll="handleRightScroll"
        ></textarea>
      </div>
    </div>
    <div v-if="diffResults.length > 0" class="diff-results">
      <div class="results-header">差异详情</div>
      <div class="results-list">
        <div
          v-for="(result, index) in filteredResults"
          :key="index"
          :class="['result-item', result.type]"
        >
          <span class="result-type">{{ getTypeLabel(result.type) }}</span>
          <span class="result-path">{{ result.path || '(根)' }}</span>
          <span v-if="result.oldValue !== undefined" class="result-old">
            {{ formatValue(result.oldValue) }}
          </span>
          <span v-if="result.newValue !== undefined" class="result-new">
            {{ formatValue(result.newValue) }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDiffStore } from '@/stores'
import type { DiffResult, JsonValue } from '@/types'

const diffStore = useDiffStore()

const leftInput = computed(() => diffStore.leftInput)
const rightInput = computed(() => diffStore.rightInput)
const diffResults = computed(() => diffStore.diffResults)
const stats = computed(() => diffStore.stats)
const hasDifferences = computed(() => diffStore.hasDifferences)
const syncScroll = computed(() => diffStore.syncScroll)

const diffContainer = ref<HTMLElement | null>(null)
const showUnchanged = ref(false)

const filteredResults = computed(() => {
  if (showUnchanged.value) return diffResults.value
  return diffResults.value.filter(r => r.type !== 'unchanged')
})

function handleLeftInput(event: Event): void {
  const target = event.target as HTMLTextAreaElement
  diffStore.setLeftInput(target.value)
}

function handleRightInput(event: Event): void {
  const target = event.target as HTMLTextAreaElement
  diffStore.setRightInput(target.value)
}

function handleSwap(): void {
  diffStore.swapInputs()
}

function handleToggleSync(): void {
  diffStore.toggleSyncScroll()
}

function handleClear(): void {
  diffStore.clearAll()
}

function handleLeftScroll(event: Event): void {
  if (!syncScroll.value) return
  const target = event.target as HTMLTextAreaElement
  const rightPane = target.closest('.diff-body')?.querySelector('.right textarea') as HTMLTextAreaElement
  if (rightPane) {
    rightPane.scrollTop = target.scrollTop
  }
}

function handleRightScroll(event: Event): void {
  if (!syncScroll.value) return
  const target = event.target as HTMLTextAreaElement
  const leftPane = target.closest('.diff-body')?.querySelector('.left textarea') as HTMLTextAreaElement
  if (leftPane) {
    leftPane.scrollTop = target.scrollTop
  }
}

function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    added: '新增',
    removed: '删除',
    modified: '修改',
    unchanged: '未变',
  }
  return labels[type] || type
}

function formatValue(value: unknown): string {
  if (typeof value === 'object' && value !== null) {
    return JSON.stringify(value).slice(0, 50) + '...'
  }
  return String(value)
}
</script>

<style scoped>
.diff-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 8px;
  overflow: hidden;
  background: var(--bg-color, #fff);
}

.diff-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color, #e0e0e0);
  background: var(--header-bg, #f8f9fa);
}

.diff-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title-text {
  font-weight: 600;
  font-size: 14px;
}

.diff-stats {
  display: flex;
  gap: 8px;
}

.stat {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 3px;
}

.stat.added {
  background: #d4edda;
  color: #155724;
}

.stat.removed {
  background: #f8d7da;
  color: #721c24;
}

.stat.modified {
  background: #fff3cd;
  color: #856404;
}

.diff-actions {
  display: flex;
  gap: 8px;
}

.diff-body {
  display: flex;
  flex: 1;
  min-height: 200px;
}

.diff-pane {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.pane-header {
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 500;
  background: var(--header-bg, #f5f5f5);
  border-bottom: 1px solid var(--border-color, #e0e0e0);
}

.diff-textarea {
  flex: 1;
  border: none;
  padding: 12px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
  line-height: 1.6;
  resize: none;
  outline: none;
  background: var(--bg-color, #fff);
  color: var(--text-color, #333);
}

.diff-divider {
  width: 1px;
  background: var(--border-color, #e0e0e0);
}

.diff-results {
  border-top: 1px solid var(--border-color, #e0e0e0);
  max-height: 200px;
  overflow: auto;
}

.results-header {
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 500;
  background: var(--header-bg, #f5f5f5);
  border-bottom: 1px solid var(--border-color, #e0e0e0);
}

.results-list {
  padding: 8px;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  font-size: 12px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  border-radius: 4px;
  margin-bottom: 4px;
}

.result-item.added {
  background: #d4edda;
}

.result-item.removed {
  background: #f8d7da;
}

.result-item.modified {
  background: #fff3cd;
}

.result-type {
  font-weight: 500;
  min-width: 40px;
}

.result-path {
  color: var(--text-muted, #666);
}

.result-old {
  color: #c62828;
  text-decoration: line-through;
}

.result-new {
  color: #2e7d32;
}

.btn {
  padding: 6px 12px;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 4px;
  background: var(--btn-bg, #fff);
  color: var(--text-color, #333);
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.btn:hover {
  background: var(--btn-hover-bg, #f0f0f0);
}

.btn-sm {
  padding: 4px 10px;
}

.btn-danger {
  border-color: #ef5350;
  color: #ef5350;
}

.btn-danger:hover {
  background: #ffebee;
}
</style>

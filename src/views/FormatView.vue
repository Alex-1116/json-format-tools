<template>
  <div class="format-view">
    <div class="format-header">
      <div class="format-options">
        <label class="option">
          <span>缩进:</span>
          <select :value="indent" @change="handleIndentChange">
            <option value="2">2 空格</option>
            <option value="4">4 空格</option>
          </select>
        </label>
        <label class="option">
          <input type="checkbox" :checked="compact" @change="handleCompactChange" />
          <span>压缩模式</span>
        </label>
      </div>
      <div class="format-actions">
        <button @click="handleCopy" :disabled="!isValid" class="btn btn-primary">
          复制结果
        </button>
        <button @click="handleDownload" :disabled="!isValid" class="btn">
          下载 JSON
        </button>
      </div>
    </div>
    <SearchPanel v-if="isValid" />
    <div class="format-body">
      <div class="editor-pane">
        <JsonEditor
          v-model="rawInput"
          title="输入 JSON"
          :error="error"
          :is-valid="isValid"
          @format="handleFormat"
          @compress="handleCompress"
          @auto-fix="handleAutoFix"
          @clear="handleClear"
        />
      </div>
      <div class="tree-pane">
        <JsonTreeView 
          :data="parsedData" 
          :highlight-path="currentSearchPath"
          @node-click="handleNodeClick" 
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import JsonEditor from '@/components/JsonEditor.vue'
import JsonTreeView from '@/components/JsonTreeView.vue'
import SearchPanel from '@/components/SearchPanel.vue'
import { useJsonStore, useSearchStore } from '@/stores'
import { autoFixJson, formatJson } from '@/utils/json'

const jsonStore = useJsonStore()
const searchStore = useSearchStore()

const rawInput = computed({
  get: () => jsonStore.rawInput,
  set: (value) => jsonStore.setInput(value),
})

const parsedData = computed(() => jsonStore.parsedData)
const error = computed(() => jsonStore.error)
const isValid = computed(() => jsonStore.isValid)
const indent = computed(() => jsonStore.formatOptions.indent)
const compact = computed(() => jsonStore.formatOptions.compact)

const currentSearchPath = computed(() => searchStore.currentResult?.path || '')

watch(
  () => jsonStore.parsedData,
  () => {
    if (searchStore.query) {
      searchStore.search()
    }
  }
)

function handleIndentChange(event: Event): void {
  const target = event.target as HTMLSelectElement
  const value = parseInt(target.value) as 2 | 4
  jsonStore.setFormatOptions({ indent: value })
  
  if (jsonStore.parsedData) {
    const formatted = formatJson(jsonStore.parsedData, value, jsonStore.formatOptions.compact)
    jsonStore.setInput(formatted)
  }
}

function handleCompactChange(event: Event): void {
  const target = event.target as HTMLInputElement
  const isCompact = target.checked
  jsonStore.setFormatOptions({ compact: isCompact })
  
  if (jsonStore.parsedData) {
    const formatted = formatJson(jsonStore.parsedData, jsonStore.formatOptions.indent, isCompact)
    jsonStore.setInput(formatted)
  }
}

function handleFormat(): void {
  if (jsonStore.parsedData) {
    jsonStore.setFormatOptions({ compact: false })
    const formatted = formatJson(jsonStore.parsedData, jsonStore.formatOptions.indent, false)
    jsonStore.setInput(formatted)
  }
}

function handleCompress(): void {
  if (jsonStore.parsedData) {
    jsonStore.setFormatOptions({ compact: true })
    const compressed = formatJson(jsonStore.parsedData, jsonStore.formatOptions.indent, true)
    jsonStore.setInput(compressed)
  }
}

function handleAutoFix(): void {
  const fixed = autoFixJson(rawInput.value)
  jsonStore.setInput(fixed)
}

function handleClear(): void {
  jsonStore.clearInput()
  searchStore.clearSearch()
}

async function handleCopy(): Promise<void> {
  try {
    await jsonStore.copyToClipboard()
    alert('已复制到剪贴板')
  } catch {
    alert('复制失败')
  }
}

function handleDownload(): void {
  if (!parsedData.value) return
  
  const blob = new Blob([JSON.stringify(parsedData.value, null, indent.value)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'formatted.json'
  a.click()
  URL.revokeObjectURL(url)
}

function handleNodeClick(node: { key: string; value: unknown; path: string }): void {
  console.log('Node clicked:', node)
}
</script>

<style scoped>
.format-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 16px;
  gap: 8px;
}

.format-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: var(--header-bg, #f8f9fa);
  border-radius: 8px;
  border: 1px solid var(--border-color, #e0e0e0);
}

.format-options {
  display: flex;
  gap: 16px;
}

.option {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  cursor: pointer;
}

.option select {
  padding: 4px 8px;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 4px;
  background: var(--bg-color, #fff);
  cursor: pointer;
}

.format-actions {
  display: flex;
  gap: 8px;
}

.format-body {
  flex: 1;
  display: flex;
  gap: 16px;
  min-height: 0;
}

.editor-pane {
  flex: 1;
  min-width: 0;
}

.tree-pane {
  flex: 1;
  min-width: 0;
}

.btn {
  padding: 8px 16px;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 4px;
  background: var(--btn-bg, #fff);
  color: var(--text-color, #333);
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.btn:hover:not(:disabled) {
  background: var(--btn-hover-bg, #f0f0f0);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--primary-color, #4a90d9);
  border-color: var(--primary-color, #4a90d9);
  color: #fff;
}

.btn-primary:hover:not(:disabled) {
  background: var(--primary-hover-color, #3a7bc8);
}
</style>

<template>
  <div class="json-tree-view">
    <div class="tree-header">
      <div class="tree-title">
        <span class="title-text">树形展示</span>
        <span v-if="data" class="data-info">
          {{ dataType }} {{ dataCount }}
        </span>
      </div>
      <div class="tree-actions">
        <button @click="expandAll" class="btn btn-sm">展开全部</button>
        <button @click="collapseAll" class="btn btn-sm">折叠全部</button>
      </div>
    </div>
    <div class="tree-body" ref="treeContainer">
      <VueJsonPretty
        v-if="data"
        :data="data as Record<string, unknown>"
        :deep="deepValue"
        :show-line="showLine"
        :show-double-quotes="showDoubleQuotes"
        :highlight-selected-node="true"
        :collapsed-on-click-brackets="true"
        :selected-value="selectedValue"
        @node-click="handleNodeClick"
      />
      <div v-else class="empty-state">
        <p>暂无数据</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import VueJsonPretty from 'vue-json-pretty'
import 'vue-json-pretty/lib/styles.css'

import { getJsonType } from '@/utils/json'

interface Props {
  data: unknown
  deep?: number
  showLine?: boolean
  showDoubleQuotes?: boolean
  highlightPath?: string
}

const props = withDefaults(defineProps<Props>(), {
  deep: 3,
  showLine: true,
  showDoubleQuotes: true,
  highlightPath: '',
})

const emit = defineEmits<{
  (e: 'nodeClick', node: { key: string; value: unknown; path: string }): void
}>()

const deepValue = ref(props.deep)
const selectedValue = ref<string | string[] | undefined>(undefined)

const dataType = computed(() => {
  if (!props.data) return ''
  return getJsonType(props.data)
})

const dataCount = computed(() => {
  if (!props.data) return ''
  const type = getJsonType(props.data)
  if (type === 'array') {
    return `(${(props.data as unknown[]).length} 项)`
  }
  if (type === 'object') {
    return `(${Object.keys(props.data as Record<string, unknown>).length} 个属性)`
  }
  return ''
})

watch(
  () => props.highlightPath,
  (path) => {
    if (path && props.data) {
      selectedValue.value = getValueByPath(props.data, path)
      deepValue.value = Infinity
    }
  },
  { immediate: true }
)

function getValueByPath(data: unknown, path: string): string | string[] | undefined {
  if (!path) {
    if (typeof data === 'string') return data
    if (Array.isArray(data) && data.every(item => typeof item === 'string')) return data as string[]
    return undefined
  }
  
  const parts = path.split('.').flatMap(part => {
    const arrayMatch = part.match(/^(.+?)\[(\d+)\]$/)
    if (arrayMatch) {
      return [arrayMatch[1], parseInt(arrayMatch[2])]
    }
    const indexMatch = part.match(/^\[(\d+)\]$/)
    if (indexMatch) {
      return [parseInt(indexMatch[1])]
    }
    return [part]
  }).filter(p => p !== '')
  
  let current: unknown = data
  for (const part of parts) {
    if (current === null || current === undefined) return undefined
    if (typeof part === 'number' && Array.isArray(current)) {
      current = current[part]
    } else if (typeof part === 'string' && typeof current === 'object' && current !== null) {
      current = (current as Record<string, unknown>)[part]
    } else {
      return undefined
    }
  }
  
  if (typeof current === 'string') return current
  if (Array.isArray(current) && current.every(item => typeof item === 'string')) return current as string[]
  return undefined
}

function expandAll(): void {
  deepValue.value = Infinity
}

function collapseAll(): void {
  deepValue.value = 1
}

function handleNodeClick(node: unknown): void {
  const nodeData = node as { key?: string; content?: unknown; path?: string }
  emit('nodeClick', {
    key: nodeData.key || '',
    value: nodeData.content,
    path: nodeData.path || '',
  })
}
</script>

<style scoped>
.json-tree-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 8px;
  overflow: hidden;
  background: var(--bg-color, #fff);
}

.tree-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color, #e0e0e0);
  background: var(--header-bg, #f8f9fa);
}

.tree-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title-text {
  font-weight: 600;
  font-size: 14px;
}

.data-info {
  font-size: 12px;
  color: var(--text-muted, #666);
}

.tree-actions {
  display: flex;
  gap: 8px;
}

.tree-body {
  flex: 1;
  overflow: auto;
  padding: 16px;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-muted, #999);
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

:deep(.vjs-tree) {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
  line-height: 1.6;
}

:deep(.vjs-key) {
  color: #881391;
}

:deep(.vjs-value-string) {
  color: #1a1aa6;
}

:deep(.vjs-value-number) {
  color: #1c00cf;
}

:deep(.vjs-value-boolean) {
  color: #0d22aa;
}

:deep(.vjs-value-null) {
  color: #808080;
}

:deep(.vjs-selected) {
  background-color: #fff3cd !important;
  border-radius: 2px;
}
</style>

<template>
  <div class="json-tree-view">
    <div class="tree-toolbar">
      <button @click="expandAll" class="tree-btn">全部展开</button>
      <button @click="collapseAll" class="tree-btn">全部折叠</button>
    </div>
    <div class="tree-content">
      <JsonTreeNode
        v-if="treeData"
        :node="treeData"
        :search-keyword="searchKeyword"
        :case-sensitive="caseSensitive"
        @toggle="onToggle"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { buildTree, type JsonNode } from '../utils/jsonUtils'
import JsonTreeNode from './JsonTreeNode.vue'

const props = defineProps<{
  data: any
  searchKeyword?: string
  caseSensitive?: boolean
}>()

const expandedPaths = ref<Set<string>>(new Set())

const treeData = computed(() => {
  if (!props.data) return null
  const tree = buildTree(props.data)
  applyExpandedState(tree)
  return tree
})

function applyExpandedState(node: JsonNode) {
  if (expandedPaths.value.has(node.path)) {
    node.expanded = true
  } else if (expandedPaths.value.has(`!${node.path}`)) {
    node.expanded = false
  }
  if (node.children) {
    node.children.forEach(applyExpandedState)
  }
}

function onToggle(node: JsonNode) {
  if (node.expanded) {
    expandedPaths.value.add(node.path)
    expandedPaths.value.delete(`!${node.path}`)
  } else {
    expandedPaths.value.add(`!${node.path}`)
    expandedPaths.value.delete(node.path)
  }
}

function expandAll() {
  expandedPaths.value.clear()
  function markExpanded(node: JsonNode) {
    expandedPaths.value.add(node.path)
    if (node.children) {
      node.children.forEach(markExpanded)
    }
  }
  if (treeData.value) {
    markExpanded(treeData.value)
  }
}

function collapseAll() {
  expandedPaths.value.clear()
  function markCollapsed(node: JsonNode) {
    expandedPaths.value.add(`!${node.path}`)
    if (node.children) {
      node.children.forEach(markCollapsed)
    }
  }
  if (treeData.value) {
    markCollapsed(treeData.value)
  }
}

watch(() => props.data, () => {
  expandedPaths.value.clear()
}, { immediate: true })
</script>

<style scoped>
.json-tree-view {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.tree-toolbar {
  display: flex;
  gap: 8px;
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid #333;
}

.tree-btn {
  padding: 4px 10px;
  border: none;
  border-radius: 4px;
  background: #3c3c3c;
  color: #d4d4d4;
  cursor: pointer;
  font-size: 12px;
}

.tree-btn:hover {
  background: #4c4c4c;
}

.tree-content {
  flex: 1;
  overflow: auto;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
}
</style>

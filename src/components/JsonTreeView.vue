<script setup lang="ts">
import { ref, computed, watch, h } from 'vue'
import JSON5 from 'json5'

const props = defineProps<{
  jsonData: string
}>()

interface TreeNode {
  key: string
  value: any
  type: 'string' | 'number' | 'boolean' | 'null' | 'array' | 'object'
  children?: TreeNode[]
  isExpanded: boolean
}

const searchQuery = ref('')
const caseSensitive = ref(false)
const allExpanded = ref(true)
const parsedData = ref<TreeNode | null>(null)
const errorMessage = ref('')
const currentMatchIndex = ref(0)
const matches = ref<{ path: string[] }[]>([])

const parseJsonData = () => {
  if (!props.jsonData.trim()) {
    parsedData.value = null
    errorMessage.value = ''
    matches.value = []
    return
  }

  try {
    const data = JSON5.parse(props.jsonData)
    parsedData.value = buildTree('root', data)
    errorMessage.value = ''
    updateMatches()
  } catch (error: any) {
    parsedData.value = null
    errorMessage.value = `解析错误: ${error.message}`
    matches.value = []
  }
}

const buildTree = (key: string, value: any): TreeNode => {
  const node: TreeNode = {
    key,
    value,
    type: getType(value),
    isExpanded: allExpanded.value
  }

  if (node.type === 'object' && value !== null) {
    node.children = Object.entries(value).map(([k, v]) => buildTree(k, v))
  } else if (node.type === 'array') {
    node.children = value.map((v: any, i: number) => buildTree(String(i), v))
  }

  return node
}

const getType = (value: any): TreeNode['type'] => {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value as TreeNode['type']
}

const getTypeColor = (type: TreeNode['type']) => {
  const colors: Record<TreeNode['type'], string> = {
    string: '#ce9178',
    number: '#b5cea8',
    boolean: '#569cd6',
    null: '#569cd6',
    array: '#dcdcaa',
    object: '#dcdcaa'
  }
  return colors[type]
}

const getTypeLabel = (type: TreeNode['type'], value: any) => {
  if (type === 'array') return `[${value.length}]`
  if (type === 'object') return `{${Object.keys(value).length}}`
  return ''
}

const toggleExpand = (node: TreeNode) => {
  node.isExpanded = !node.isExpanded
}

const toggleExpandAll = () => {
  allExpanded.value = !allExpanded.value
  setExpandAll(parsedData.value, allExpanded.value)
}

const setExpandAll = (node: TreeNode | null | undefined, expanded: boolean) => {
  if (!node) return
  node.isExpanded = expanded
  if (node.children) {
    node.children.forEach(child => setExpandAll(child, expanded))
  }
}

const isMatch = (node: TreeNode): boolean => {
  if (!searchQuery.value) return false
  const query = caseSensitive.value ? searchQuery.value : searchQuery.value.toLowerCase()
  const key = caseSensitive.value ? node.key : node.key.toLowerCase()
  const valueStr = caseSensitive.value ? String(node.value) : String(node.value).toLowerCase()
  return key.includes(query) || valueStr.includes(query)
}

const updateMatches = () => {
  matches.value = []
  if (!searchQuery.value || !parsedData.value) return
  findMatches(parsedData.value, [])
  currentMatchIndex.value = 0
}

const findMatches = (node: TreeNode, path: string[]) => {
  const currentPath = [...path, node.key]
  if (isMatch(node)) {
    matches.value.push({ path: currentPath })
  }
  if (node.children) {
    node.children.forEach(child => findMatches(child, currentPath))
  }
}

const goToPrevMatch = () => {
  if (matches.value.length > 0) {
    currentMatchIndex.value = (currentMatchIndex.value - 1 + matches.value.length) % matches.value.length
  }
}

const goToNextMatch = () => {
  if (matches.value.length > 0) {
    currentMatchIndex.value = (currentMatchIndex.value + 1) % matches.value.length
  }
}

watch(() => props.jsonData, parseJsonData, { immediate: true })
watch([searchQuery, caseSensitive], updateMatches)

const hasMatches = computed(() => matches.value.length > 0)
const matchInfo = computed(() => {
  if (!hasMatches.value) return '无匹配'
  return `${currentMatchIndex.value + 1} / ${matches.value.length}`
})

const highlightText = (text: string): any => {
  if (!searchQuery.value) return text
  
  const query = caseSensitive.value ? searchQuery.value : searchQuery.value.toLowerCase()
  const textToSearch = caseSensitive.value ? text : text.toLowerCase()
  
  const parts: any[] = []
  let lastIndex = 0
  
  const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), caseSensitive.value ? 'g' : 'gi')
  let match
  
  while ((match = regex.exec(textToSearch)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }
    parts.push(h('span', { class: 'highlight' }, text.slice(match.index, match.index + searchQuery.value.length)))
    lastIndex = match.index + searchQuery.value.length
  }
  
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }
  
  return parts.length > 0 ? parts : text
}

const renderValue = (node: TreeNode) => {
  const value = node.type === 'string' ? `"${node.value}"` : String(node.value)
  if (!searchQuery.value) return value
  return highlightText(value)
}

const isCurrentMatch = (node: TreeNode): boolean => {
  if (!hasMatches.value) return false
  const currentMatch = matches.value[currentMatchIndex.value]
  if (!currentMatch) return false
  
  const nodePath = getNodePath(node)
  return JSON.stringify(nodePath) === JSON.stringify(currentMatch.path)
}

const getNodePath = (node: TreeNode): string[] => {
  const path: string[] = []
  const findPath = (current: TreeNode | null, target: TreeNode): boolean => {
    if (!current) return false
    if (current === target) {
      path.unshift(current.key)
      return true
    }
    if (current.children) {
      for (const child of current.children) {
        if (findPath(child, target)) {
          path.unshift(current.key)
          return true
        }
      }
    }
    return false
  }
  findPath(parsedData.value, node)
  return path
}

const renderTreeNode = (node: TreeNode, level: number): any => {
  const nodeIsMatch = isMatch(node)
  const nodeIsCurrentMatch = isCurrentMatch(node)
  
  return h('div', {
    class: ['tree-node', { 'match-highlight': nodeIsMatch, 'current-match': nodeIsCurrentMatch }],
    style: { paddingLeft: level * 20 + 'px' }
  }, [
    node.children && node.children.length > 0
      ? h('span', {
          class: 'expand-icon',
          onClick: () => toggleExpand(node)
        }, node.isExpanded ? '▼' : '▶')
      : h('span', { class: 'expand-icon placeholder' }),
    h('span', { class: 'node-key' }, [highlightText(node.key), ':']),
    node.type === 'array'
      ? h('span', { class: 'node-type array' }, [
          `Array ${getTypeLabel(node.type, node.value)}`,
          !node.isExpanded ? h('span', '[...]') : ''
        ])
      : node.type === 'object'
        ? h('span', { class: 'node-type object' }, [
            `Object ${getTypeLabel(node.type, node.value)}`,
            !node.isExpanded ? h('span', '{...}') : ''
          ])
        : h('span', {
            class: 'node-value',
            style: { color: getTypeColor(node.type) }
          }, renderValue(node)),
    node.children && node.isExpanded
      ? h('div', { class: 'node-children' },
          node.children.map(child => renderTreeNode(child, level + 1))
        )
      : ''
  ])
}
</script>

<template>
  <div class="tree-view-container">
    <div class="toolbar">
      <div class="search-bar">
        <input
          v-model="searchQuery"
          type="text"
          class="search-input"
          placeholder="搜索键名或值..."
        />
        <label class="checkbox-label">
          <input type="checkbox" v-model="caseSensitive" />
          区分大小写
        </label>
        <div class="search-nav">
          <button class="nav-button" @click="goToPrevMatch" :disabled="!hasMatches">↑</button>
          <button class="nav-button" @click="goToNextMatch" :disabled="!hasMatches">↓</button>
          <span class="match-info">{{ matchInfo }}</span>
        </div>
      </div>
      <button class="toolbar-button" @click="toggleExpandAll">
        {{ allExpanded ? '全部折叠' : '全部展开' }}
      </button>
    </div>
    <div class="tree-content">
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
      <div v-else-if="parsedData" class="tree-node-container">
        <component v-for="child in parsedData.children" 
                   :key="child.key" 
                   :is="() => renderTreeNode(child, 0)" />
      </div>
      <div v-else class="empty-state">
        请在格式化标签页输入 JSON 数据
      </div>
    </div>
  </div>
</template>

<style scoped>
.tree-view-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 1rem;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background-color: #252526;
  border: 1px solid #3c3c3c;
  border-radius: 4px;
  margin-bottom: 1rem;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.search-input {
  padding: 0.375rem 0.75rem;
  background-color: #1e1e1e;
  color: #ffffff;
  border: 1px solid #3c3c3c;
  border-radius: 4px;
  font-size: 0.9rem;
  min-width: 250px;
}

.search-input:focus {
  outline: none;
  border-color: #0e639c;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: #cccccc;
  font-size: 0.9rem;
  cursor: pointer;
}

.search-nav {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.nav-button {
  padding: 0.25rem 0.5rem;
  background-color: #2d2d30;
  color: #ffffff;
  border: 1px solid #3c3c3c;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
}

.nav-button:hover:not(:disabled) {
  background-color: #3c3c3c;
}

.nav-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.match-info {
  color: #858585;
  font-size: 0.8rem;
  min-width: 60px;
}

.toolbar-button {
  padding: 0.375rem 0.75rem;
  background-color: #0e639c;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.toolbar-button:hover {
  background-color: #1177bb;
}

.tree-content {
  flex: 1;
  overflow: auto;
  background-color: #1e1e1e;
  border: 1px solid #3c3c3c;
  border-radius: 4px;
  padding: 1rem;
}

.tree-node-container {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 0.9rem;
}

.tree-node {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  padding: 2px 0;
  line-height: 1.5;
}

.expand-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  margin-right: 4px;
  cursor: pointer;
  color: #858585;
  font-size: 10px;
  user-select: none;
}

.expand-icon:hover {
  color: #ffffff;
}

.expand-icon.placeholder {
  cursor: default;
}

.node-key {
  color: #9cdcfe;
  margin-right: 4px;
}

.node-value {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
}

.node-type {
  color: #dcdcaa;
  margin-right: 4px;
}

.node-type.array::after,
.node-type.object::after {
  content: '';
  margin-left: 4px;
}

.node-children {
  width: 100%;
}

.error-message {
  padding: 0.75rem;
  background-color: rgba(255, 107, 107, 0.1);
  border: 1px solid #ff6b6b;
  border-radius: 4px;
  color: #ff6b6b;
  font-size: 0.9rem;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #858585;
  font-size: 1rem;
}

.highlight {
  background-color: #ffd700;
  color: #000000;
  padding: 0 2px;
  border-radius: 2px;
}

.match-highlight {
  background-color: rgba(255, 215, 0, 0.1);
  border-radius: 2px;
}

.current-match {
  background-color: rgba(255, 215, 0, 0.3);
  border: 1px solid #ffd700;
  border-radius: 4px;
}
</style>
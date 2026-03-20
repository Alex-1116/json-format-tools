<template>
  <div class="tree-node" :style="{ paddingLeft: nodePaddingLeft }">
    <div
      class="node-content"
      :class="{ highlighted: isHighlighted }"
      @click="toggle"
    >
      <span v-if="hasChildren" class="toggle-icon">
        {{ node.expanded ? '▼' : '▶' }}
      </span>
      <span v-else class="toggle-placeholder"></span>

      <span class="node-key">{{ node.key }}:</span>

      <span v-if="!node.expanded || !hasChildren" :class="valueClass">
        {{ valuePreview }}
      </span>

      <span v-if="showMeta" class="node-meta">
        {{ metaText }}
      </span>
    </div>

    <div v-if="node.expanded && hasChildren" class="node-children">
      <JsonTreeNode
        v-for="child in node.children"
        :key="child.path"
        :node="child"
        :search-keyword="searchKeyword"
        :case-sensitive="caseSensitive"
        @toggle="$emit('toggle', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { JsonNode } from '../utils/jsonUtils'
import { getValuePreview } from '../utils/jsonUtils'

const props = defineProps<{
  node: JsonNode
  searchKeyword?: string
  caseSensitive?: boolean
}>()

const emit = defineEmits<{
  (e: 'toggle', node: JsonNode): void
}>()

const hasChildren = computed(() => {
  return props.node.children && props.node.children.length > 0
})

const valuePreview = computed(() => {
  return getValuePreview(props.node.value, props.node.type)
})

const isHighlighted = computed(() => {
  if (!props.searchKeyword) return false
  const keyword = props.caseSensitive ? props.searchKeyword : props.searchKeyword.toLowerCase()
  const key = props.caseSensitive ? props.node.key : props.node.key.toLowerCase()
  const valueStr = String(props.node.value)
  const value = props.caseSensitive ? valueStr : valueStr.toLowerCase()
  return key.includes(keyword) || value.includes(keyword)
})

const nodePaddingLeft = computed(() => {
  return `${props.node.level * 20}px`
})

const valueClass = computed(() => {
  return ['node-value', `type-${props.node.type}`]
})

const showMeta = computed(() => {
  return props.node.type === 'object' || props.node.type === 'array'
})

const metaText = computed(() => {
  if (props.node.type === 'object') {
    return `{${Object.keys(props.node.value).length}}`
  }
  return `[${props.node.value.length}]`
})

function toggle() {
  if (hasChildren.value) {
    props.node.expanded = !props.node.expanded
    emit('toggle', props.node)
  }
}
</script>

<style scoped>
.tree-node {
  user-select: none;
}

.node-content {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 4px;
  cursor: pointer;
  border-radius: 3px;
  transition: background 0.15s;
}

.node-content:hover {
  background: #2a2d2e;
}

.node-content.highlighted {
  background: #264f78;
}

.toggle-icon {
  width: 16px;
  text-align: center;
  font-size: 10px;
  color: #858585;
}

.toggle-placeholder {
  width: 16px;
}

.node-key {
  color: #9cdcfe;
}

.node-value {
  margin-left: 4px;
}

.node-value.type-string {
  color: #ce9178;
}

.node-value.type-number {
  color: #b5cea8;
}

.node-value.type-boolean {
  color: #569cd6;
}

.node-value.type-null {
  color: #569cd6;
}

.node-value.type-object,
.node-value.type-array {
  color: #d4d4d4;
}

.node-meta {
  color: #6e7681;
  font-size: 12px;
  margin-left: 4px;
}

.node-children {
  margin-top: 2px;
}
</style>

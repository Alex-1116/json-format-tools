<script setup lang="ts">
import { ref } from 'vue'
import JsonFormatter from './components/JsonFormatter.vue'
import JsonTreeView from './components/JsonTreeView.vue'
import JsonDiff from './components/JsonDiff.vue'
import JsonValidator from './components/JsonValidator.vue'

const activeTab = ref<'formatter' | 'tree' | 'diff' | 'validator'>('formatter')
const jsonInput = ref('')
const jsonOutput = ref('')

const tabs = [
  { key: 'formatter', label: '格式化' },
  { key: 'tree', label: '树形展示' },
  { key: 'diff', label: '对比差异' },
  { key: 'validator', label: '验证格式' }
]
</script>

<template>
  <div class="app-container">
    <header class="app-header">
      <h1>JSON 格式化工具</h1>
      <nav class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          :class="['tab-button', { active: activeTab === tab.key }]"
          @click="activeTab = tab.key as any"
        >
          {{ tab.label }}
        </button>
      </nav>
    </header>
    <main class="app-content">
      <JsonFormatter v-if="activeTab === 'formatter'" v-model:input="jsonInput" v-model:output="jsonOutput" />
      <JsonTreeView v-else-if="activeTab === 'tree'" :json-data="jsonInput" />
      <JsonDiff v-else-if="activeTab === 'diff'" />
      <JsonValidator v-else-if="activeTab === 'validator'" :json-data="jsonInput" />
    </main>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #1e1e1e;
}

.app-header {
  background-color: #252526;
  padding: 1rem 2rem;
  border-bottom: 1px solid #3c3c3c;
}

.app-header h1 {
  color: #ffffff;
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

.tabs {
  display: flex;
  gap: 0.5rem;
}

.tab-button {
  padding: 0.5rem 1rem;
  background-color: #2d2d30;
  color: #cccccc;
  border: 1px solid #3c3c3c;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.tab-button:hover {
  background-color: #3c3c3c;
  color: #ffffff;
}

.tab-button.active {
  background-color: #0e639c;
  color: #ffffff;
  border-color: #0e639c;
}

.app-content {
  flex: 1;
  overflow: hidden;
}
</style>
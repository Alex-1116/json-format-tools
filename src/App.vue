<template>
  <div class="app">
    <header class="app-header">
      <h1>JSON Format Tools</h1>
      <nav class="nav-tabs">
        <button
          @click="currentTab = 'format'"
          :class="['nav-tab', { active: currentTab === 'format' }]"
        >
          JSON 格式化
        </button>
        <button
          @click="currentTab = 'diff'"
          :class="['nav-tab', { active: currentTab === 'diff' }]"
        >
          对比差异
        </button>
      </nav>
    </header>

    <main class="app-main">
      <JsonEditor v-if="currentTab === 'format'" />
      <JsonDiff v-else-if="currentTab === 'diff'" />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import JsonEditor from './components/JsonEditor.vue'
import JsonDiff from './components/JsonDiff.vue'

const currentTab = ref<'format' | 'diff'>('format')
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  overflow: hidden;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  background: #1e1e1e;
  color: #d4d4d4;
}

.app {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #2d2d30;
  border-bottom: 1px solid #333;
  -webkit-app-region: drag;
}

.app-header h1 {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

.nav-tabs {
  display: flex;
  gap: 4px;
  -webkit-app-region: no-drag;
}

.nav-tab {
  padding: 6px 16px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #d4d4d4;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.nav-tab:hover {
  background: #3c3c3c;
}

.nav-tab.active {
  background: #0e639c;
  color: white;
}

.app-main {
  flex: 1;
  overflow: hidden;
}
</style>

<script setup lang="ts">
import { ref } from 'vue'
import JSON5 from 'json5'

const leftJson = ref('')
const rightJson = ref('')
const syncScroll = ref(true)
const diffResult = ref<{ left: string; right: string; hasDifferences: boolean }>({ left: '', right: '', hasDifferences: false })
const errorMessage = ref('')

const compareJson = () => {
  if (!leftJson.value.trim() || !rightJson.value.trim()) {
    diffResult.value = { left: leftJson.value, right: rightJson.value, hasDifferences: false }
    errorMessage.value = ''
    return
  }

  try {
    const left = JSON5.parse(leftJson.value)
    const right = JSON5.parse(rightJson.value)
    
    const leftStr = JSON.stringify(left, null, 2)
    const rightStr = JSON.stringify(right, null, 2)
    
    const hasDifferences = leftStr !== rightStr
    diffResult.value = { left: leftStr, right: rightStr, hasDifferences }
    errorMessage.value = ''
  } catch (error: any) {
    errorMessage.value = `解析错误: ${error.message}`
    diffResult.value = { left: '', right: '', hasDifferences: false }
  }
}

const handleScroll = (e: Event, source: 'left' | 'right') => {
  if (!syncScroll.value) return
  
  const target = e.target as HTMLTextAreaElement
  const otherPanel = source === 'left' 
    ? document.querySelector('.right-panel .json-editor') as HTMLTextAreaElement
    : document.querySelector('.left-panel .json-editor') as HTMLTextAreaElement
  
  if (otherPanel) {
    otherPanel.scrollTop = target.scrollTop
    otherPanel.scrollLeft = target.scrollLeft
  }
}

const swapJson = () => {
  const temp = leftJson.value
  leftJson.value = rightJson.value
  rightJson.value = temp
  compareJson()
}

const clearAll = () => {
  leftJson.value = ''
  rightJson.value = ''
  diffResult.value = { left: '', right: '', hasDifferences: false }
  errorMessage.value = ''
}

const exportResult = () => {
  if (!diffResult.value.left && !diffResult.value.right) return
  
  const content = `=== Left JSON ===\n${diffResult.value.left}\n\n=== Right JSON ===\n${diffResult.value.right}\n\n=== Status ===\n${diffResult.value.hasDifferences ? 'JSON 内容不同' : 'JSON 内容相同'}`
  
  const blob = new Blob([content], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'json-diff-result.txt'
  a.click()
  URL.revokeObjectURL(url)
}

const loadSampleData = () => {
  leftJson.value = JSON.stringify({
    name: "张三",
    age: 25,
    hobbies: ["读书", "游泳"],
    address: {
      city: "北京",
      district: "朝阳区"
    }
  }, null, 2)
  
  rightJson.value = JSON.stringify({
    name: "李四",
    age: 26,
    hobbies: ["读书", "跑步"],
    address: {
      city: "上海",
      district: "浦东新区"
    }
  }, null, 2)
  
  compareJson()
}
</script>

<template>
  <div class="diff-container">
    <div class="toolbar">
      <div class="toolbar-left">
        <label class="checkbox-label">
          <input type="checkbox" v-model="syncScroll" />
          同步滚动
        </label>
      </div>
      <div class="toolbar-right">
        <button class="toolbar-button secondary" @click="loadSampleData">加载示例</button>
        <button class="toolbar-button secondary" @click="swapJson">左右互换</button>
        <button class="toolbar-button" @click="compareJson">开始对比</button>
        <button class="toolbar-button" @click="exportResult" :disabled="!diffResult.hasDifferences">导出结果</button>
        <button class="toolbar-button secondary" @click="clearAll">清空</button>
      </div>
    </div>
    <div class="diff-content">
      <div class="panel-wrapper">
        <div class="panel left-panel">
          <div class="panel-header">
            <span>左侧 JSON</span>
          </div>
          <textarea
            v-model="leftJson"
            class="json-editor"
            placeholder="在此粘贴第一个 JSON..."
            spellcheck="false"
            @scroll="handleScroll($event, 'left')"
          ></textarea>
        </div>
        <div class="panel right-panel">
          <div class="panel-header">
            <span>右侧 JSON</span>
          </div>
          <textarea
            v-model="rightJson"
            class="json-editor"
            placeholder="在此粘贴第二个 JSON..."
            spellcheck="false"
            @scroll="handleScroll($event, 'right')"
          ></textarea>
        </div>
      </div>
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
      <div v-else-if="diffResult.hasDifferences !== false" class="diff-status">
        <span :class="['status-badge', { different: diffResult.hasDifferences }]">
          {{ diffResult.hasDifferences ? 'JSON 内容不同' : 'JSON 内容相同' }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.diff-container {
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

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: #cccccc;
  font-size: 0.9rem;
  cursor: pointer;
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

.toolbar-button:hover:not(:disabled) {
  background-color: #1177bb;
}

.toolbar-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.toolbar-button.secondary {
  background-color: #2d2d30;
  border: 1px solid #3c3c3c;
}

.toolbar-button.secondary:hover {
  background-color: #3c3c3c;
}

.diff-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.panel-wrapper {
  display: flex;
  gap: 1rem;
  flex: 1;
  min-height: 0;
}

.panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.panel-header {
  padding: 0.5rem 0.75rem;
  background-color: #252526;
  border: 1px solid #3c3c3c;
  border-bottom: none;
  border-radius: 4px 4px 0 0;
  font-size: 0.9rem;
  color: #cccccc;
}

.json-editor {
  flex: 1;
  padding: 0.75rem;
  background-color: #1e1e1e;
  color: #d4d4d4;
  border: 1px solid #3c3c3c;
  border-radius: 0 0 4px 4px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 0.9rem;
  line-height: 1.5;
  resize: none;
  min-height: 0;
}

.json-editor:focus {
  outline: none;
  border-color: #0e639c;
}

.error-message {
  margin-top: 1rem;
  padding: 0.75rem;
  background-color: rgba(255, 107, 107, 0.1);
  border: 1px solid #ff6b6b;
  border-radius: 4px;
  color: #ff6b6b;
  font-size: 0.9rem;
}

.diff-status {
  margin-top: 1rem;
  padding: 0.75rem;
  background-color: #252526;
  border: 1px solid #3c3c3c;
  border-radius: 4px;
  text-align: center;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.9rem;
  font-weight: 500;
  background-color: rgba(86, 204, 153, 0.1);
  color: #56cc99;
  border: 1px solid #56cc99;
}

.status-badge.different {
  background-color: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
  border-color: #ff6b6b;
}
</style>
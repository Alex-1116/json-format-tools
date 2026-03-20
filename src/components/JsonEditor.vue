<template>
  <div class="json-editor">
    <div class="toolbar">
      <div class="toolbar-group">
        <button @click="format" :disabled="!isValid" class="btn btn-primary">
          格式化
        </button>
        <button @click="compress" :disabled="!isValid" class="btn">
          压缩
        </button>
        <button @click="fixJson" class="btn" v-if="!isValid">
          自动修复
        </button>
      </div>
      <div class="toolbar-group">
        <label>缩进:</label>
        <select v-model="indent" class="select">
          <option :value="2">2 空格</option>
          <option :value="4">4 空格</option>
        </select>
      </div>
      <div class="toolbar-group">
        <button @click="copyToClipboard" class="btn" :disabled="!jsonInput">
          复制
        </button>
        <button @click="clear" class="btn btn-danger">
          清空
        </button>
      </div>
    </div>

    <div class="editor-container">
      <div class="input-section">
        <div class="section-header">
          <span>输入 JSON</span>
          <span v-if="validationResult" :class="['status-badge', validationResult.valid ? 'valid' : 'invalid']">
            {{ validationResult.valid ? '有效' : '错误' }}
          </span>
        </div>
        <textarea
          v-model="jsonInput"
          @input="onInput"
          placeholder="在此粘贴 JSON 数据..."
          class="json-textarea"
          spellcheck="false"
        ></textarea>
        <div v-if="!validationResult?.valid && validationResult?.error" class="error-panel">
          <div class="error-message">{{ validationResult.error }}</div>
          <div v-if="validationResult.line" class="error-location">
            位置: 第 {{ validationResult.line }} 行, 第 {{ validationResult.column }} 列
          </div>
        </div>
      </div>

      <div class="output-section">
        <div class="section-header">
          <span>格式化结果</span>
          <div class="view-toggle">
            <button
              @click="viewMode = 'tree'"
              :class="['toggle-btn', { active: viewMode === 'tree' }]"
            >
              树形
            </button>
            <button
              @click="viewMode = 'text'"
              :class="['toggle-btn', { active: viewMode === 'text' }]"
            >
              文本
            </button>
          </div>
        </div>

        <div class="output-content">
          <JsonTreeView
            v-if="viewMode === 'tree' && parsedData"
            :data="parsedData"
            :search-keyword="searchKeyword"
            :case-sensitive="caseSensitive"
          />
          <pre v-else-if="viewMode === 'text'" class="json-output">{{ formattedOutput }}</pre>
          <div v-else class="empty-state">
            请输入有效的 JSON 数据
          </div>
        </div>
      </div>
    </div>

    <div class="search-bar" v-if="parsedData">
      <input
        v-model="searchKeyword"
        type="text"
        placeholder="搜索键名或值..."
        class="search-input"
      />
      <label class="checkbox-label">
        <input v-model="caseSensitive" type="checkbox" />
        区分大小写
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  parseJson,
  formatJson,
  compressJson,
  validateJson,
  autoFixJson,
  type ValidationResult,
} from '../utils/jsonUtils'
import JsonTreeView from './JsonTreeView.vue'

const jsonInput = ref('')
const indent = ref(2)
const viewMode = ref<'tree' | 'text'>('tree')
const searchKeyword = ref('')
const caseSensitive = ref(false)
const validationResult = ref<ValidationResult | null>(null)

const parsedData = computed(() => {
  const { data } = parseJson(jsonInput.value)
  return data
})

const isValid = computed(() => {
  return validationResult.value?.valid ?? false
})

const formattedOutput = computed(() => {
  if (!jsonInput.value || !isValid.value) return ''
  try {
    return formatJson(jsonInput.value, indent.value)
  } catch {
    return ''
  }
})

function onInput() {
  validationResult.value = validateJson(jsonInput.value)
}

function format() {
  if (!isValid.value) return
  try {
    jsonInput.value = formatJson(jsonInput.value, indent.value)
  } catch (e) {
    console.error(e)
  }
}

function compress() {
  if (!isValid.value) return
  try {
    jsonInput.value = compressJson(jsonInput.value)
  } catch (e) {
    console.error(e)
  }
}

function fixJson() {
  if (isValid.value) return
  jsonInput.value = autoFixJson(jsonInput.value)
  validationResult.value = validateJson(jsonInput.value)
}

function copyToClipboard() {
  navigator.clipboard.writeText(jsonInput.value)
}

function clear() {
  jsonInput.value = ''
  validationResult.value = null
}

watch(jsonInput, () => {
  if (!jsonInput.value) {
    validationResult.value = null
  }
})
</script>

<style scoped>
.json-editor {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #1e1e1e;
  color: #d4d4d4;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background: #252526;
  border-bottom: 1px solid #333;
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  background: #0e639c;
  color: white;
  cursor: pointer;
  font-size: 13px;
  transition: background 0.2s;
}

.btn:hover:not(:disabled) {
  background: #1177bb;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-danger {
  background: #c75450;
}

.btn-danger:hover:not(:disabled) {
  background: #d96965;
}

.select {
  padding: 6px 12px;
  border: 1px solid #454545;
  border-radius: 4px;
  background: #3c3c3c;
  color: #d4d4d4;
  font-size: 13px;
}

.editor-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.input-section,
.output-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.input-section {
  border-right: 1px solid #333;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  background: #2d2d30;
  font-size: 13px;
  font-weight: 500;
}

.status-badge {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.status-badge.valid {
  background: #238636;
  color: white;
}

.status-badge.invalid {
  background: #c75450;
  color: white;
}

.json-textarea {
  flex: 1;
  padding: 16px;
  border: none;
  background: #1e1e1e;
  color: #d4d4d4;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
  outline: none;
}

.error-panel {
  padding: 12px 16px;
  background: #3c1e1e;
  border-top: 1px solid #c75450;
}

.error-message {
  color: #f85149;
  font-size: 13px;
  margin-bottom: 4px;
}

.error-location {
  color: #8b949e;
  font-size: 12px;
}

.output-content {
  flex: 1;
  overflow: auto;
  padding: 16px;
}

.json-output {
  margin: 0;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-all;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #6e7681;
  font-size: 14px;
}

.view-toggle {
  display: flex;
  gap: 4px;
}

.toggle-btn {
  padding: 4px 10px;
  border: none;
  border-radius: 4px;
  background: #3c3c3c;
  color: #d4d4d4;
  cursor: pointer;
  font-size: 12px;
}

.toggle-btn.active {
  background: #0e639c;
  color: white;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #252526;
  border-top: 1px solid #333;
}

.search-input {
  flex: 1;
  max-width: 300px;
  padding: 8px 12px;
  border: 1px solid #454545;
  border-radius: 4px;
  background: #3c3c3c;
  color: #d4d4d4;
  font-size: 13px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  cursor: pointer;
}

.checkbox-label input {
  cursor: pointer;
}
</style>

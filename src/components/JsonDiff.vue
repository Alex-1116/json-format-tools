<template>
  <div class="json-diff">
    <div class="toolbar">
      <button @click="compare" :disabled="!leftInput || !rightInput" class="btn btn-primary">
        对比
      </button>
      <button @click="clear" class="btn btn-danger">
        清空
      </button>
      <button @click="exportResult" :disabled="!diffResult" class="btn">
        导出结果
      </button>
    </div>

    <div class="diff-container">
      <div class="diff-panel">
        <div class="panel-header">
          <span>JSON A</span>
          <span v-if="leftValidation" :class="['status-badge', leftValidation.valid ? 'valid' : 'invalid']">
            {{ leftValidation.valid ? '有效' : '错误' }}
          </span>
        </div>
        <textarea
          v-model="leftInput"
          @input="onLeftInput"
          placeholder="输入第一个 JSON..."
          class="diff-textarea"
          spellcheck="false"
        ></textarea>
      </div>

      <div class="diff-panel">
        <div class="panel-header">
          <span>JSON B</span>
          <span v-if="rightValidation" :class="['status-badge', rightValidation.valid ? 'valid' : 'invalid']">
            {{ rightValidation.valid ? '有效' : '错误' }}
          </span>
        </div>
        <textarea
          v-model="rightInput"
          @input="onRightInput"
          placeholder="输入第二个 JSON..."
          class="diff-textarea"
          spellcheck="false"
        ></textarea>
      </div>
    </div>

    <div v-if="diffResult" class="diff-result">
      <div class="result-header">
        <span>对比结果</span>
        <div class="legend">
          <span class="legend-item added">新增</span>
          <span class="legend-item removed">删除</span>
          <span class="legend-item modified">修改</span>
        </div>
      </div>
      <div class="result-content">
        <pre class="diff-output">{{ diffResult }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { diffString } from 'json-diff'
import { validateJson, type ValidationResult } from '../utils/jsonUtils'

const leftInput = ref('')
const rightInput = ref('')
const leftValidation = ref<ValidationResult | null>(null)
const rightValidation = ref<ValidationResult | null>(null)
const diffResult = ref('')

function onLeftInput() {
  leftValidation.value = validateJson(leftInput.value)
}

function onRightInput() {
  rightValidation.value = validateJson(rightInput.value)
}

function compare() {
  if (!leftInput.value || !rightInput.value) return
  try {
    const left = JSON.parse(leftInput.value)
    const right = JSON.parse(rightInput.value)
    const diff = diffString(left, right)
    diffResult.value = diff || '两个 JSON 完全相同'
  } catch (e) {
    diffResult.value = '对比失败: ' + (e as Error).message
  }
}

function clear() {
  leftInput.value = ''
  rightInput.value = ''
  leftValidation.value = null
  rightValidation.value = null
  diffResult.value = ''
}

function exportResult() {
  if (!diffResult.value) return
  const blob = new Blob([diffResult.value], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'json-diff-result.txt'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
.json-diff {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #1e1e1e;
  color: #d4d4d4;
}

.toolbar {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  background: #252526;
  border-bottom: 1px solid #333;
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

.diff-container {
  display: flex;
  flex: 1;
  min-height: 0;
}

.diff-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.diff-panel:first-child {
  border-right: 1px solid #333;
}

.panel-header {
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

.diff-textarea {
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

.diff-result {
  flex: 1;
  display: flex;
  flex-direction: column;
  border-top: 1px solid #333;
  min-height: 200px;
}

.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  background: #2d2d30;
  font-size: 13px;
  font-weight: 500;
}

.legend {
  display: flex;
  gap: 12px;
}

.legend-item {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.legend-item.added {
  background: #238636;
  color: white;
}

.legend-item.removed {
  background: #c75450;
  color: white;
}

.legend-item.modified {
  background: #9e6a03;
  color: white;
}

.result-content {
  flex: 1;
  overflow: auto;
  padding: 16px;
}

.diff-output {
  margin: 0;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
}
</style>

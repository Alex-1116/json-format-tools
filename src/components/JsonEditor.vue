<template>
  <div class="json-editor">
    <div class="editor-header">
      <div class="editor-title">
        <span class="title-text">{{ title }}</span>
        <span v-if="isValid" class="status valid">✓ 有效</span>
        <span v-else-if="error" class="status invalid">✗ 无效</span>
      </div>
      <div class="editor-actions">
        <button @click="handleFormat" :disabled="!isValid" class="btn btn-sm">
          格式化
        </button>
        <button @click="handleCompress" :disabled="!isValid" class="btn btn-sm">
          压缩
        </button>
        <button @click="handleAutoFix" class="btn btn-sm">
          自动修复
        </button>
        <button @click="handleClear" class="btn btn-sm btn-danger">
          清空
        </button>
      </div>
    </div>
    <div class="editor-body">
      <textarea
        :value="modelValue"
        @input="handleInput"
        placeholder="在此粘贴 JSON 数据..."
        class="editor-textarea"
        spellcheck="false"
      ></textarea>
    </div>
    <div v-if="error" class="editor-error">
      <div class="error-message">{{ error.message }}</div>
      <div v-if="error.line" class="error-location">
        位置: 行 {{ error.line }}, 列 {{ error.column }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { JsonError } from '@/types'

interface Props {
  modelValue: string
  title?: string
  error?: JsonError | null
  isValid?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'format'): void
  (e: 'compress'): void
  (e: 'autoFix'): void
  (e: 'clear'): void
}

withDefaults(defineProps<Props>(), {
  title: 'JSON 编辑器',
  error: null,
  isValid: false,
})

const emit = defineEmits<Emits>()

function handleInput(event: Event): void {
  const target = event.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
}

function handleFormat(): void {
  emit('format')
}

function handleCompress(): void {
  emit('compress')
}

function handleAutoFix(): void {
  emit('autoFix')
}

function handleClear(): void {
  emit('clear')
}
</script>

<style scoped>
.json-editor {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 8px;
  overflow: hidden;
  background: var(--bg-color, #fff);
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color, #e0e0e0);
  background: var(--header-bg, #f8f9fa);
}

.editor-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title-text {
  font-weight: 600;
  font-size: 14px;
}

.status {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
}

.status.valid {
  background: #d4edda;
  color: #155724;
}

.status.invalid {
  background: #f8d7da;
  color: #721c24;
}

.editor-actions {
  display: flex;
  gap: 8px;
}

.editor-body {
  flex: 1;
  overflow: hidden;
}

.editor-textarea {
  width: 100%;
  height: 100%;
  border: none;
  padding: 16px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
  line-height: 1.6;
  resize: none;
  outline: none;
  background: var(--bg-color, #fff);
  color: var(--text-color, #333);
}

.editor-textarea::placeholder {
  color: var(--placeholder-color, #999);
}

.editor-error {
  padding: 12px 16px;
  background: #fff5f5;
  border-top: 1px solid #ffcdd2;
}

.error-message {
  color: #c62828;
  font-size: 13px;
}

.error-location {
  color: #666;
  font-size: 12px;
  margin-top: 4px;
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

.btn:hover:not(:disabled) {
  background: var(--btn-hover-bg, #f0f0f0);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-sm {
  padding: 4px 10px;
}

.btn-danger {
  border-color: #ef5350;
  color: #ef5350;
}

.btn-danger:hover {
  background: #ffebee;
}
</style>

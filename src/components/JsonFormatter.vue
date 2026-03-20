<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import JSON5 from 'json5'

const props = defineProps<{
  input: string
  output: string
}>()

const emit = defineEmits<{
  (e: 'update:input', value: string): void
  (e: 'update:output', value: string): void
}>()

const localInput = ref(props.input)
const indentSize = ref(2)
const formatMode = ref<'beautify' | 'compress'>('beautify')
const errorMessage = ref('')

const formatJson = () => {
  if (!localInput.value.trim()) {
    emit('update:output', '')
    errorMessage.value = ''
    return
  }

  try {
    const parsed = JSON5.parse(localInput.value)
    const result = formatMode.value === 'beautify'
      ? JSON.stringify(parsed, null, indentSize.value)
      : JSON.stringify(parsed)
    emit('update:output', result)
    errorMessage.value = ''
  } catch (error: any) {
    errorMessage.value = `格式错误: ${error.message}`
    emit('update:output', '')
  }
}

const copyToClipboard = async () => {
  try {
    await navigator.clipboard.writeText(props.output)
    alert('已复制到剪贴板')
  } catch (error) {
    alert('复制失败')
  }
}

const clearAll = () => {
  localInput.value = ''
  emit('update:input', '')
  emit('update:output', '')
  errorMessage.value = ''
}

watch(() => props.input, (newVal) => {
  localInput.value = newVal
})

let debounceTimer: ReturnType<typeof setTimeout> | null = null
watch(localInput, () => {
  emit('update:input', localInput.value)
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  debounceTimer = setTimeout(() => {
    formatJson()
  }, 300)
})

watch([formatMode, indentSize], formatJson)

const characterCount = computed(() => localInput.value.length)
const lineCount = computed(() => localInput.value.split('\n').length)
</script>

<template>
  <div class="formatter-container">
    <div class="toolbar">
      <div class="toolbar-left">
        <label class="toolbar-label">缩进:</label>
        <select v-model="indentSize" class="toolbar-select">
          <option :value="2">2 空格</option>
          <option :value="4">4 空格</option>
        </select>
        <label class="toolbar-label">模式:</label>
        <select v-model="formatMode" class="toolbar-select">
          <option value="beautify">美化</option>
          <option value="compress">压缩</option>
        </select>
      </div>
      <div class="toolbar-right">
        <button class="toolbar-button" @click="copyToClipboard">复制结果</button>
        <button class="toolbar-button secondary" @click="clearAll">清空</button>
      </div>
    </div>
    <div class="editor-container">
      <div class="editor-panel">
        <div class="panel-header">
          <span>输入</span>
          <span class="panel-stats">{{ characterCount }} 字符 | {{ lineCount }} 行</span>
        </div>
        <textarea
          v-model="localInput"
          class="json-editor"
          placeholder="在此粘贴 JSON 数据..."
          spellcheck="false"
        ></textarea>
      </div>
      <div class="editor-panel">
        <div class="panel-header">
          <span>输出</span>
        </div>
        <textarea
          :value="output"
          class="json-editor output"
          readonly
          placeholder="格式化结果将显示在这里..."
        ></textarea>
      </div>
    </div>
    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>
  </div>
</template>

<style scoped>
.formatter-container {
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

.toolbar-label {
  color: #cccccc;
  font-size: 0.9rem;
}

.toolbar-select {
  padding: 0.375rem 0.75rem;
  background-color: #2d2d30;
  color: #ffffff;
  border: 1px solid #3c3c3c;
  border-radius: 4px;
  font-size: 0.9rem;
  cursor: pointer;
}

.toolbar-select:focus {
  outline: none;
  border-color: #0e639c;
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

.toolbar-button.secondary {
  background-color: #2d2d30;
  border: 1px solid #3c3c3c;
}

.toolbar-button.secondary:hover {
  background-color: #3c3c3c;
}

.editor-container {
  display: flex;
  gap: 1rem;
  flex: 1;
  min-height: 0;
}

.editor-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0.75rem;
  background-color: #252526;
  border: 1px solid #3c3c3c;
  border-bottom: none;
  border-radius: 4px 4px 0 0;
  font-size: 0.9rem;
  color: #cccccc;
}

.panel-stats {
  font-size: 0.8rem;
  color: #858585;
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

.json-editor.output {
  background-color: #252526;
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
</style>
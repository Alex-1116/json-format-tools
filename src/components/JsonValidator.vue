<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import JSON5 from 'json5'

const props = defineProps<{
  jsonData: string
}>()

const localJsonData = ref(props.jsonData)
const validationResult = ref<{ valid: boolean; message: string; line?: number; column?: number }>({ valid: true, message: '' })
const autoFix = ref(false)

const validateJson = () => {
  if (!localJsonData.value.trim()) {
    validationResult.value = { valid: true, message: '' }
    return
  }

  try {
    JSON5.parse(localJsonData.value)
    validationResult.value = { valid: true, message: 'JSON 格式正确' }
  } catch (error: any) {
    const errorInfo = parseError(error.message, localJsonData.value)
    validationResult.value = {
      valid: false,
      message: errorInfo.message,
      line: errorInfo.line,
      column: errorInfo.column
    }
    
    if (autoFix.value) {
      attemptAutoFix()
    }
  }
}

const parseError = (errorMessage: string, jsonStr: string) => {
  const positionMatch = errorMessage.match(/at position (\d+)/)
  if (positionMatch) {
    const position = parseInt(positionMatch[1])
    const lines = jsonStr.substring(0, position).split('\n')
    const line = lines.length
    const column = lines[lines.length - 1].length + 1
    return {
      message: errorMessage.replace(/at position \d+/, ''),
      line,
      column
    }
  }
  
  const lineMatch = errorMessage.match(/line (\d+)/)
  const columnMatch = errorMessage.match(/column (\d+)/)
  if (lineMatch && columnMatch) {
    return {
      message: errorMessage.replace(/line \d+, column \d+:? /, ''),
      line: parseInt(lineMatch[1]),
      column: parseInt(columnMatch[1])
    }
  }
  
  return {
    message: errorMessage,
    line: undefined,
    column: undefined
  }
}

const attemptAutoFix = () => {
  let fixed = localJsonData.value
  
  fixed = fixed.replace(/,\s*([\]}])/g, '$1')
  fixed = fixed.replace(/'/g, '"')
  fixed = fixed.replace(/(\w+):/g, '"$1":')
  fixed = fixed.replace(/:\s*'([^']*)'/g, ': "$1"')
  fixed = fixed.replace(/,\s*([\]}])/g, '$1')
  
  try {
    JSON5.parse(fixed)
    if (fixed !== localJsonData.value) {
      localJsonData.value = fixed
      validationResult.value = { valid: true, message: '已自动修复常见错误' }
      return true
    }
  } catch {
  }
  
  try {
    const lines = fixed.split('\n')
    const cleanedLines: string[] = []
    
    for (const line of lines) {
      let cleaned = line.trim()
      if (cleaned.endsWith(',') && (cleanedLines.length === 0 || !cleanedLines[cleanedLines.length - 1].trim().endsWith('{'))) {
        cleaned = cleaned.slice(0, -1)
      }
      cleanedLines.push(cleaned)
    }
    
    fixed = cleanedLines.join('\n')
    JSON5.parse(fixed)
    
    if (fixed !== localJsonData.value) {
      localJsonData.value = fixed
      validationResult.value = { valid: true, message: '已自动修复常见错误' }
      return true
    }
  } catch {
  }
  
  return false
}

const fixJson = () => {
  const fixed = attemptAutoFix()
  if (!fixed) {
    validationResult.value = {
      ...validationResult.value,
      message: validationResult.value.message + ' (无法自动修复，请手动检查)'
    }
  }
}

const copyToClipboard = async () => {
  try {
    await navigator.clipboard.writeText(localJsonData.value)
    alert('已复制到剪贴板')
  } catch (error) {
    alert('复制失败')
  }
}

const clearAll = () => {
  localJsonData.value = ''
  validationResult.value = { valid: true, message: '' }
}

watch(() => props.jsonData, (newVal) => {
  localJsonData.value = newVal
}, { immediate: true })

let debounceTimer: ReturnType<typeof setTimeout> | null = null
watch(localJsonData, () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  debounceTimer = setTimeout(() => {
    validateJson()
  }, 300)
}, { immediate: true })

const characterCount = computed(() => localJsonData.value.length)
const lineCount = computed(() => localJsonData.value.split('\n').length)
</script>

<template>
  <div class="validator-container">
    <div class="toolbar">
      <div class="toolbar-left">
        <label class="checkbox-label">
          <input type="checkbox" v-model="autoFix" />
          自动修复
        </label>
      </div>
      <div class="toolbar-right">
        <button class="toolbar-button" @click="validateJson">重新验证</button>
        <button class="toolbar-button" @click="fixJson" :disabled="validationResult.valid">修复错误</button>
        <button class="toolbar-button" @click="copyToClipboard">复制</button>
        <button class="toolbar-button secondary" @click="clearAll">清空</button>
      </div>
    </div>
    <div class="validator-content">
      <div class="editor-panel">
        <div class="panel-header">
          <span>JSON 数据</span>
          <span class="panel-stats">{{ characterCount }} 字符 | {{ lineCount }} 行</span>
        </div>
        <textarea
          v-model="localJsonData"
          class="json-editor"
          placeholder="在此粘贴 JSON 数据进行验证..."
          spellcheck="false"
        ></textarea>
      </div>
      <div class="result-panel">
        <div class="panel-header">
          <span>验证结果</span>
        </div>
        <div class="result-content">
          <div v-if="validationResult.message" class="result-message">
            <div class="result-status" :class="{ valid: validationResult.valid, invalid: !validationResult.valid }">
              <span class="status-icon">{{ validationResult.valid ? '✓' : '✗' }}</span>
              <span class="status-text">{{ validationResult.message }}</span>
            </div>
            <div v-if="validationResult.line && validationResult.column" class="error-position">
              <span class="position-label">错误位置:</span>
              <span class="position-value">第 {{ validationResult.line }} 行, 第 {{ validationResult.column }} 列</span>
            </div>
          </div>
          <div v-else class="empty-result">
            输入 JSON 数据以开始验证
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.validator-container {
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

.validator-content {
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

.result-panel {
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

.result-content {
  flex: 1;
  padding: 1rem;
  background-color: #1e1e1e;
  border: 1px solid #3c3c3c;
  border-radius: 0 0 4px 4px;
  overflow: auto;
}

.result-message {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.result-status {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 4px;
}

.result-status.valid {
  background-color: rgba(86, 204, 153, 0.1);
  border: 1px solid #56cc99;
}

.result-status.invalid {
  background-color: rgba(255, 107, 107, 0.1);
  border: 1px solid #ff6b6b;
}

.status-icon {
  font-size: 1.5rem;
  font-weight: bold;
}

.result-status.valid .status-icon {
  color: #56cc99;
}

.result-status.invalid .status-icon {
  color: #ff6b6b;
}

.status-text {
  font-size: 1rem;
}

.result-status.valid .status-text {
  color: #56cc99;
}

.result-status.invalid .status-text {
  color: #ff6b6b;
}

.error-position {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1rem;
  background-color: #252526;
  border: 1px solid #3c3c3c;
  border-radius: 4px;
}

.position-label {
  color: #858585;
  font-size: 0.8rem;
}

.position-value {
  color: #d4d4d4;
  font-size: 1rem;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
}

.empty-result {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #858585;
  font-size: 1rem;
}
</style>
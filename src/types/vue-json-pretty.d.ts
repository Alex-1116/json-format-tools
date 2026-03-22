declare module 'vue-json-pretty' {
  import type { DefineComponent } from 'vue'

  interface VueJsonPrettyProps {
    data?: unknown
    deep?: number
    showLine?: boolean
    showDoubleQuotes?: boolean
    highlightSelectedNode?: boolean
    collapsedOnClickBrackets?: boolean
    selectedValue?: unknown
  }

  interface VueJsonPrettyEvents {
    'node-click': (node: {
      key?: string
      content?: unknown
      path?: string
    }) => void
  }

  const VueJsonPretty: DefineComponent<VueJsonPrettyProps, {}, {}, {}, {}, {}, {}, VueJsonPrettyEvents>

  export default VueJsonPretty
}

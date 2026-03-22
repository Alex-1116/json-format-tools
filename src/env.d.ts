/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module 'vue-json-pretty' {
  import type { DefineComponent } from 'vue'
  const VueJsonPretty: DefineComponent<{
    data: any
    deep?: number
    showLine?: boolean
    showDoubleQuotes?: boolean
    highlightSelectedNode?: boolean
    collapsedOnClickBrackets?: boolean
    selectedValue?: string | string[]
  }, {
    nodeClick: (node: any) => void
  }>
  export default VueJsonPretty
}

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

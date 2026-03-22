import { contextBridge, ipcRenderer } from 'electron'

declare const process: {
  contextIsolated?: boolean
}

const electronAPI = {
  ping: () => ipcRenderer.send('ping'),
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
  } catch (error) {
    console.error(error)
  }
} else {
  (globalThis as unknown as { electron: typeof electronAPI }).electron = electronAPI
}

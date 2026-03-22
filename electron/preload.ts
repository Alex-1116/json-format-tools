import { contextBridge, ipcRenderer } from 'electron'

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
  // @ts-expect-error: window is not defined in Node.js context
  window.electron = electronAPI
}

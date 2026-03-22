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
  // @ts-ignore: window 对象在 preload 脚本中可用
  (window as unknown as { electron: typeof electronAPI }).electron = electronAPI
}

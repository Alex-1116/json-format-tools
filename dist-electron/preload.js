import { contextBridge, ipcRenderer } from "electron";
//#region electron/preload.ts
var electronAPI = { ping: () => ipcRenderer.send("ping") };
if (process.contextIsolated) try {
	contextBridge.exposeInMainWorld("electron", electronAPI);
} catch (error) {
	console.error(error);
}
else globalThis.electron = electronAPI;
//#endregion

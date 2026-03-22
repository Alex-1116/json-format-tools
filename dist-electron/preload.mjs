let electron = require("electron");
//#region electron/preload.ts
var electronAPI = { ping: () => electron.ipcRenderer.send("ping") };
if (process.contextIsolated) try {
	electron.contextBridge.exposeInMainWorld("electron", electronAPI);
} catch (error) {
	console.error(error);
}
else window.electron = electronAPI;
//#endregion

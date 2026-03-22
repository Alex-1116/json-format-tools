import { BrowserWindow, app, ipcMain, shell } from "electron";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
//#region electron/main.ts
var __dirname = dirname(fileURLToPath(import.meta.url));
var isDev = process.env.NODE_ENV === "development" || !app.isPackaged;
function createWindow() {
	const mainWindow = new BrowserWindow({
		width: 1200,
		height: 800,
		minWidth: 800,
		minHeight: 600,
		show: false,
		autoHideMenuBar: true,
		titleBarStyle: "hiddenInset",
		trafficLightPosition: {
			x: 15,
			y: 10
		},
		webPreferences: {
			preload: join(__dirname, "preload.js"),
			sandbox: false,
			nodeIntegration: true,
			contextIsolation: true
		}
	});
	mainWindow.on("ready-to-show", () => {
		mainWindow.show();
	});
	mainWindow.webContents.setWindowOpenHandler((details) => {
		shell.openExternal(details.url);
		return { action: "deny" };
	});
	if (isDev) {
		const devServerUrl = process.env["ELECTRON_RENDERER_URL"] || "http://localhost:5173";
		mainWindow.loadURL(devServerUrl);
		mainWindow.webContents.openDevTools();
	} else mainWindow.loadFile(join(__dirname, "../dist/index.html"));
}
app.whenReady().then(() => {
	ipcMain.on("ping", () => console.log("pong"));
	createWindow();
	app.on("activate", function() {
		if (BrowserWindow.getAllWindows().length === 0) createWindow();
	});
});
app.on("window-all-closed", () => {
	if (process.platform !== "darwin") app.quit();
});
//#endregion

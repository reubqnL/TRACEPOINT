"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const node_path_1 = __importDefault(require("node:path"));
const providers_1 = require("../engine/providers");
const search_manager_1 = require("../engine/search-manager");
const database_1 = require("./database");
const ipc_1 = require("./ipc");
const permissions_1 = require("./security/permissions");
const credentials_1 = require("./security/credentials");
let database;
const createWindow = () => {
    const mainWindow = new electron_1.BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1000,
        minHeight: 700,
        webPreferences: {
            preload: node_path_1.default.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
        },
    });
    (0, permissions_1.lockDownWindow)(mainWindow);
    if (electron_1.app.isPackaged) {
        // dist-electron/electron/main.js -> dist/index.html
        mainWindow.loadFile(node_path_1.default.join(__dirname, "..", "..", "dist", "index.html"));
    }
    else {
        mainWindow.loadURL(permissions_1.DEV_SERVER_URL);
    }
};
electron_1.app.whenReady().then(() => {
    // Investigations live in a SQLite file in the OS's per-user app-data folder:
    //   Windows  %APPDATA%\TRACEPOINT\tracepoint.db
    //   macOS    ~/Library/Application Support/TRACEPOINT/tracepoint.db
    try {
        database = (0, database_1.openDatabase)(node_path_1.default.join(electron_1.app.getPath("userData"), "tracepoint.db"));
    }
    catch (error) {
        console.error("[tracepoint] could not open database:", error.cause ?? error);
        electron_1.dialog.showErrorBox("Tracepoint can't open its database", "Your investigations are stored locally and Tracepoint couldn't open them, so it will close without changing anything. " +
            "If this keeps happening, check that you have free disk space and that no other copy of Tracepoint is running.");
        electron_1.app.quit();
        return;
    }
    (0, permissions_1.lockDownSession)();
    (0, ipc_1.registerIpcHandlers)({
        investigations: new database_1.InvestigationRepository(database),
        search: new search_manager_1.SearchManager((0, providers_1.createDefaultProviders)(), {
            credentials: new credentials_1.EnvCredentialStore(),
            log: (message, error) => console.error(`[tracepoint] ${message}:`, error),
        }),
    });
    createWindow();
    electron_1.app.on("activate", () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
electron_1.app.on("before-quit", () => {
    database?.close();
    database = undefined;
});
electron_1.app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        electron_1.app.quit();
    }
});
//# sourceMappingURL=main.js.map
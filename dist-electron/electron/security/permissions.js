"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEV_SERVER_URL = void 0;
exports.isTrustedUrl = isTrustedUrl;
exports.isTrustedSender = isTrustedSender;
exports.lockDownWindow = lockDownWindow;
exports.lockDownSession = lockDownSession;
const electron_1 = require("electron");
exports.DEV_SERVER_URL = "http://localhost:5173";
/** Is `url` one of the pages Tracepoint itself serves (Vite in dev, bundled files when packaged)? */
function isTrustedUrl(url) {
    return electron_1.app.isPackaged ? url.startsWith("file://") : url === exports.DEV_SERVER_URL || url.startsWith(`${exports.DEV_SERVER_URL}/`);
}
/** IPC is only honoured from our own top-level page, never from an iframe or navigated-away content. */
function isTrustedSender(event) {
    const frame = event.senderFrame;
    return frame !== null && frame.parent === null && isTrustedUrl(frame.url);
}
function lockDownWindow(window) {
    // No pop-up windows; external links go through the validated `openProfile` IPC call instead.
    window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    window.webContents.on("will-navigate", (event, url) => {
        if (!isTrustedUrl(url))
            event.preventDefault();
    });
}
/** Tracepoint needs no camera, microphone, geolocation, notifications, etc. */
function lockDownSession() {
    electron_1.session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
}
//# sourceMappingURL=permissions.js.map
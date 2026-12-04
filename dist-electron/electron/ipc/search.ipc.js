"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerSearchIpc = registerSearchIpc;
const electron_1 = require("electron");
const ipc_1 = require("../../shared/ipc");
const errors_1 = require("../errors");
const handle_1 = require("./handle");
function registerSearchIpc(manager) {
    (0, handle_1.handle)(ipc_1.IPC_CHANNELS.searchProviders, () => manager.listProviders());
    // The manager validates the request itself; it never trusts the renderer.
    (0, handle_1.handle)(ipc_1.IPC_CHANNELS.searchRun, (request) => manager.search(request));
    (0, handle_1.handle)(ipc_1.IPC_CHANNELS.searchCancel, (searchId) => {
        if (typeof searchId === "string")
            manager.cancel(searchId);
        return null;
    });
    (0, handle_1.handle)(ipc_1.IPC_CHANNELS.openProfile, async (url) => {
        // Only https profile pages on platforms Tracepoint knows about, so a
        // compromised renderer can't use this to launch arbitrary URLs/apps.
        if (typeof url !== "string" || !manager.isKnownProfileUrl(url)) {
            throw new errors_1.ValidationError({ url: "That link can't be opened." });
        }
        await electron_1.shell.openExternal(url);
        return null;
    });
}
//# sourceMappingURL=search.ipc.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handle = handle;
const electron_1 = require("electron");
const result_1 = require("../../shared/result");
const permissions_1 = require("../security/permissions");
const to_result_1 = require("./to-result");
/**
 * Registers an IPC handler that (1) rejects untrusted senders, (2) always
 * resolves with a Result envelope instead of throwing across the process
 * boundary. Arguments arrive as `unknown`: every handler validates its own.
 */
function handle(channel, fn) {
    electron_1.ipcMain.handle(channel, async (event, ...args) => {
        if (!(0, permissions_1.isTrustedSender)(event))
            return (0, result_1.fail)({ code: "UNTRUSTED_SENDER", message: "Request blocked." });
        try {
            return (0, result_1.ok)(await fn(...args));
        }
        catch (error) {
            return (0, to_result_1.toFailure)(error);
        }
    });
}
//# sourceMappingURL=handle.js.map
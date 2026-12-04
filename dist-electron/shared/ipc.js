"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IPC_CHANNELS = void 0;
/**
 * IPC channel names.
 *
 * The preload script runs sandboxed and cannot `require()` other files, so it
 * can only `import type` from here. Making the channels a string-literal union
 * means the literals written in preload.ts are still checked by the compiler.
 */
exports.IPC_CHANNELS = {
    investigationsCreate: "investigations:create",
    investigationsList: "investigations:list",
    investigationsGet: "investigations:get",
    investigationsUpdate: "investigations:update",
    investigationsDelete: "investigations:delete",
    searchProviders: "search:providers",
    searchRun: "search:run",
    searchCancel: "search:cancel",
    openProfile: "app:open-profile",
};
//# sourceMappingURL=ipc.js.map
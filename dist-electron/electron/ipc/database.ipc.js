"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerDatabaseIpc = registerDatabaseIpc;
const ipc_1 = require("../../shared/ipc");
const validation_1 = require("../../shared/validation");
const errors_1 = require("../errors");
const handle_1 = require("./handle");
function requireId(id) {
    if (!(0, validation_1.isValidId)(id))
        throw new errors_1.ValidationError({ id: "Invalid investigation id." });
    return id;
}
function registerDatabaseIpc(repo) {
    (0, handle_1.handle)(ipc_1.IPC_CHANNELS.investigationsCreate, (input) => repo.create(input));
    (0, handle_1.handle)(ipc_1.IPC_CHANNELS.investigationsList, () => repo.getAll());
    (0, handle_1.handle)(ipc_1.IPC_CHANNELS.investigationsGet, (id) => repo.getById(requireId(id)));
    (0, handle_1.handle)(ipc_1.IPC_CHANNELS.investigationsUpdate, (id, patch) => repo.update(requireId(id), patch));
    (0, handle_1.handle)(ipc_1.IPC_CHANNELS.investigationsDelete, (id) => {
        const valid = requireId(id);
        repo.delete(valid);
        return { id: valid };
    });
}
//# sourceMappingURL=database.ipc.js.map
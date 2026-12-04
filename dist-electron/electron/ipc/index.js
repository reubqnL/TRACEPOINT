"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerIpcHandlers = registerIpcHandlers;
const database_ipc_1 = require("./database.ipc");
const search_ipc_1 = require("./search.ipc");
function registerIpcHandlers(deps) {
    (0, database_ipc_1.registerDatabaseIpc)(deps.investigations);
    (0, search_ipc_1.registerSearchIpc)(deps.search);
}
//# sourceMappingURL=index.js.map
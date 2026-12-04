"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvestigationRepository = void 0;
exports.openDatabase = openDatabase;
const node_sqlite_1 = require("node:sqlite");
const errors_1 = require("../errors");
const schema_1 = require("./schema");
/**
 * Opens (creating if needed) the SQLite database at `filePath` and brings it
 * up to the latest schema. Pass ":memory:" for tests.
 *
 * Uses Node's built-in `node:sqlite`, which avoids native-module rebuilds for
 * Electron. Everything SQLite-specific lives in this folder, so swapping in
 * better-sqlite3 later would only touch these files.
 */
function openDatabase(filePath) {
    let db;
    try {
        db = new node_sqlite_1.DatabaseSync(filePath);
        db.exec("PRAGMA journal_mode = WAL");
        db.exec("PRAGMA foreign_keys = ON");
        db.exec("PRAGMA busy_timeout = 5000");
        migrate(db);
        return db;
    }
    catch (error) {
        throw error instanceof errors_1.DatabaseError ? error : new errors_1.DatabaseError(error);
    }
}
function migrate(db) {
    const row = db.prepare("PRAGMA user_version").get();
    const current = row.user_version;
    if (current > schema_1.LATEST_SCHEMA_VERSION) {
        // Opened by a newer Tracepoint. Refusing is safer than guessing.
        throw new Error(`Database schema v${current} is newer than this version of Tracepoint supports (v${schema_1.LATEST_SCHEMA_VERSION}).`);
    }
    for (const migration of schema_1.MIGRATIONS) {
        if (migration.version <= current)
            continue;
        db.exec("BEGIN");
        try {
            db.exec(migration.sql);
            db.exec(`PRAGMA user_version = ${migration.version}`); // integer literal; PRAGMA can't be parameterised
            db.exec("COMMIT");
        }
        catch (error) {
            db.exec("ROLLBACK");
            throw new Error(`Migration ${migration.version} (${migration.name}) failed: ${String(error)}`);
        }
    }
}
var investigations_repository_1 = require("./investigations.repository");
Object.defineProperty(exports, "InvestigationRepository", { enumerable: true, get: function () { return investigations_repository_1.InvestigationRepository; } });
//# sourceMappingURL=index.js.map
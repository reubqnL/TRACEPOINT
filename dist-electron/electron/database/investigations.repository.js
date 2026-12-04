"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvestigationRepository = void 0;
const node_crypto_1 = require("node:crypto");
const errors_1 = require("../errors");
const validation_1 = require("../../shared/validation");
const toInvestigation = (row) => ({
    id: row.id,
    name: row.name,
    username: row.username,
    platform: row.platform,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
});
/** Columns a caller may change, mapped to their SQL names. Allow-list, never user input. */
const UPDATABLE = { name: "name", username: "username", platform: "platform", status: "status" };
class InvestigationRepository {
    db;
    now;
    constructor(db, now = () => new Date()) {
        this.db = db;
        this.now = now;
    }
    create(input) {
        const parsed = (0, validation_1.validateCreateInvestigation)(input);
        if (!parsed.ok)
            throw new errors_1.ValidationError(parsed.fields);
        const { name, username, platform, status } = parsed.value;
        const timestamp = this.now().toISOString();
        const id = (0, node_crypto_1.randomUUID)();
        return this.guard(() => {
            this.db
                .prepare(`INSERT INTO investigations (id, name, username, platform, status, created_at, updated_at)
                     VALUES (?, ?, ?, ?, ?, ?, ?)`)
                .run(id, name, username, platform, status, timestamp, timestamp);
            return this.mustGet(id);
        });
    }
    /** Most recently updated first. */
    getAll() {
        return this.guard(() => this.db
            .prepare("SELECT * FROM investigations ORDER BY updated_at DESC, created_at DESC, id")
            .all().map(toInvestigation));
    }
    getById(id) {
        return this.guard(() => this.mustGet(id));
    }
    update(id, patch) {
        const parsed = (0, validation_1.validateUpdateInvestigation)(patch);
        if (!parsed.ok)
            throw new errors_1.ValidationError(parsed.fields);
        const entries = Object.entries(parsed.value);
        const assignments = entries.map(([key]) => `${UPDATABLE[key]} = ?`);
        const values = entries.map(([, value]) => value);
        return this.guard(() => {
            const result = this.db
                .prepare(`UPDATE investigations SET ${assignments.join(", ")}, updated_at = ? WHERE id = ?`)
                .run(...values, this.now().toISOString(), id);
            if (result.changes === 0)
                throw new errors_1.NotFoundError("Investigation", id);
            return this.mustGet(id);
        });
    }
    delete(id) {
        this.guard(() => {
            const result = this.db.prepare("DELETE FROM investigations WHERE id = ?").run(id);
            if (result.changes === 0)
                throw new errors_1.NotFoundError("Investigation", id);
        });
    }
    mustGet(id) {
        const row = this.db.prepare("SELECT * FROM investigations WHERE id = ?").get(id);
        if (!row)
            throw new errors_1.NotFoundError("Investigation", id);
        return toInvestigation(row);
    }
    /** Lets our own typed errors through; wraps anything else (SQLite failures) in DatabaseError. */
    guard(fn) {
        try {
            return fn();
        }
        catch (error) {
            if (error instanceof errors_1.TracepointError)
                throw error;
            throw new errors_1.DatabaseError(error);
        }
    }
}
exports.InvestigationRepository = InvestigationRepository;
//# sourceMappingURL=investigations.repository.js.map
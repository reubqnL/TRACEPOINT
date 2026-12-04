"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LATEST_SCHEMA_VERSION = exports.MIGRATIONS = void 0;
exports.MIGRATIONS = [
    {
        version: 1,
        name: "create_investigations",
        sql: `
            CREATE TABLE investigations (
                id          TEXT PRIMARY KEY NOT NULL,
                name        TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 120),
                username    TEXT NOT NULL CHECK (length(trim(username)) BETWEEN 1 AND 100),
                platform    TEXT NOT NULL CHECK (length(platform) BETWEEN 1 AND 32),
                status      TEXT NOT NULL DEFAULT 'active'
                            CHECK (status IN ('active', 'completed', 'paused')),
                created_at  TEXT NOT NULL,
                updated_at  TEXT NOT NULL
            );

            -- "Recent investigations" and the default list order.
            CREATE INDEX idx_investigations_updated_at ON investigations (updated_at DESC);
            -- Dashboard counts and status filtering.
            CREATE INDEX idx_investigations_status ON investigations (status);
            -- Finding earlier work on the same handle.
            CREATE INDEX idx_investigations_username ON investigations (username COLLATE NOCASE);
        `,
    },
];
exports.LATEST_SCHEMA_VERSION = exports.MIGRATIONS[exports.MIGRATIONS.length - 1].version;
//# sourceMappingURL=schema.js.map
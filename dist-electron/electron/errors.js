"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseError = exports.NotFoundError = exports.ValidationError = exports.TracepointError = void 0;
class TracepointError extends Error {
    code;
    fields;
    constructor(code, message, fields) {
        super(message);
        this.code = code;
        this.fields = fields;
        this.name = new.target.name;
    }
}
exports.TracepointError = TracepointError;
class ValidationError extends TracepointError {
    constructor(fields) {
        super("VALIDATION", "Some details need fixing.", fields);
    }
}
exports.ValidationError = ValidationError;
class NotFoundError extends TracepointError {
    constructor(what, id) {
        super("NOT_FOUND", `${what} not found.`);
        // The id is kept out of the user-facing message but useful in logs.
        this.cause = id;
    }
}
exports.NotFoundError = NotFoundError;
/** Wraps any storage failure. The original error is kept as `cause` for logging only. */
class DatabaseError extends TracepointError {
    constructor(cause) {
        super("DATABASE", "Tracepoint couldn't read or write its local database. Your data has not been changed.");
        this.cause = cause;
    }
}
exports.DatabaseError = DatabaseError;
//# sourceMappingURL=errors.js.map
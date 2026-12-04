"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchRequestError = exports.ProviderError = void 0;
/** A failure a platform search can classify. The manager turns it into a ProviderResult. */
class ProviderError extends Error {
    kind;
    retryAfterSeconds;
    constructor(kind, message, retryAfterSeconds) {
        super(message);
        this.kind = kind;
        this.retryAfterSeconds = retryAfterSeconds;
        this.name = "ProviderError";
    }
}
exports.ProviderError = ProviderError;
/** The caller's SearchRequest was invalid. */
class SearchRequestError extends Error {
    fields;
    constructor(fields) {
        super("Invalid search request.");
        this.fields = fields;
        this.name = "SearchRequestError";
    }
}
exports.SearchRequestError = SearchRequestError;
//# sourceMappingURL=errors.js.map
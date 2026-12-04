"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toFailure = toFailure;
const errors_1 = require("../../engine/errors");
const result_1 = require("../../shared/result");
const errors_2 = require("../errors");
/**
 * Converts anything thrown in the main process into a safe IpcError.
 * Internal details (SQL, paths, stack traces) are logged here and never returned.
 */
function toFailure(error, log = console.error) {
    if (error instanceof errors_2.TracepointError) {
        if (error.code === "DATABASE")
            log("[tracepoint] database error:", error.cause);
        return (0, result_1.fail)({ code: error.code, message: error.message, fields: error.fields });
    }
    if (error instanceof errors_1.SearchRequestError) {
        return (0, result_1.fail)({ code: "VALIDATION", message: "Some details need fixing.", fields: error.fields });
    }
    log("[tracepoint] unexpected error:", error);
    return (0, result_1.fail)({ code: "INTERNAL", message: "Something went wrong. Please try again." });
}
//# sourceMappingURL=to-result.js.map
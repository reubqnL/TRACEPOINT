"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.num = exports.str = exports.isRecord = void 0;
exports.readRateLimit = readRateLimit;
exports.optionalStep = optionalStep;
const errors_1 = require("../errors");
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
exports.isRecord = isRecord;
const str = (v) => (typeof v === "string" && v ? v : undefined);
exports.str = str;
const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
exports.num = num;
/** Reads `x-ratelimit-remaining` + a reset header that is either an epoch or a delta. */
function readRateLimit(headers, names, nowSeconds = Date.now() / 1000) {
    const remaining = Number(headers.get(names.remaining));
    const reset = Number(headers.get(names.reset));
    const info = {};
    if (headers.get(names.remaining) !== null && Number.isFinite(remaining))
        info.remaining = remaining;
    if (headers.get(names.reset) !== null && Number.isFinite(reset)) {
        info.resetInSeconds = Math.max(1, names.resetIs === "epoch" ? reset - nowSeconds : reset);
    }
    return info.remaining === undefined && info.resetInSeconds === undefined ? undefined : info;
}
/**
 * Runs an optional extra step (e.g. a similar-name search). If it fails for a
 * recoverable reason the provider still returns what it already found, with a
 * note explaining the gap. Cancellation and timeouts always propagate.
 */
async function optionalStep(label, notes, step) {
    try {
        return await step();
    }
    catch (error) {
        if (error instanceof errors_1.ProviderError && error.kind !== "cancelled" && error.kind !== "timeout") {
            notes.push(`${label}: ${error.message}`);
            return undefined;
        }
        throw error;
    }
}
//# sourceMappingURL=util.js.map
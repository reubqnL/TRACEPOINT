"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SIMILAR_THRESHOLD = void 0;
exports.levenshtein = levenshtein;
exports.ratio = ratio;
exports.compareUsernames = compareUsernames;
/** Minimum string similarity for a non-identical username to be reported as "similar". */
exports.SIMILAR_THRESHOLD = 0.8;
const clean = (s) => s.normalize("NFKC").trim().replace(/^@/, "");
const stripSeparators = (s) => s.replace(/[._-]/g, "");
const round2 = (n) => Math.round(n * 100) / 100;
/** Classic edit distance (insert/delete/substitute), O(n·m) time, O(min) memory. */
function levenshtein(a, b) {
    if (a === b)
        return 0;
    if (!a.length)
        return b.length;
    if (!b.length)
        return a.length;
    if (a.length < b.length)
        [a, b] = [b, a]; // keep the row short
    let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const current = [i];
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
        }
        previous = current;
    }
    return previous[b.length];
}
/** 1 − (edit distance ÷ longer length). 1 = identical, 0 = nothing in common. */
function ratio(a, b) {
    const longest = Math.max(a.length, b.length);
    return longest === 0 ? 1 : 1 - levenshtein(a, b) / longest;
}
/**
 * Compares the username the user searched for with one a platform returned.
 *
 *   exact    identical, or identical ignoring letter case
 *   similar  equal once "." "_" "-" are removed (john_doe ≈ johndoe, 0.95),
 *            or edit-distance similarity ≥ SIMILAR_THRESHOLD
 *   none     anything else
 */
function compareUsernames(query, candidate) {
    const q = clean(query);
    const c = clean(candidate);
    if (!q || !c)
        return { kind: "none", similarity: 0, caseDiffers: false };
    if (q === c)
        return { kind: "exact", similarity: 1, caseDiffers: false };
    const ql = q.toLowerCase();
    const cl = c.toLowerCase();
    if (ql === cl)
        return { kind: "exact", similarity: 1, caseDiffers: true };
    const qs = stripSeparators(ql);
    const cs = stripSeparators(cl);
    if (qs && qs === cs)
        return { kind: "similar", similarity: 0.95, caseDiffers: false };
    const similarity = round2(Math.max(ratio(ql, cl), qs && cs ? ratio(qs, cs) : 0));
    return similarity >= exports.SIMILAR_THRESHOLD
        ? { kind: "similar", similarity, caseDiffers: false }
        : { kind: "none", similarity, caseDiffers: false };
}
//# sourceMappingURL=similarity.js.map
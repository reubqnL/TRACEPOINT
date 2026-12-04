"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LIMITS = void 0;
exports.isStatus = isStatus;
exports.isValidId = isValidId;
exports.cleanUsername = cleanUsername;
exports.validateCreateInvestigation = validateCreateInvestigation;
exports.validateUpdateInvestigation = validateUpdateInvestigation;
exports.validateSearchUsername = validateSearchUsername;
const platforms_1 = require("./platforms");
const investigation_1 = require("./types/investigation");
/**
 * Pure validation shared by the renderer (instant form feedback) and the main
 * process (the real gate: the renderer is never trusted).
 */
exports.LIMITS = {
    nameMax: 120,
    usernameMax: 100,
    /** Stricter limit for names we actually send to third-party APIs. */
    searchUsernameMax: 64,
};
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Letters, digits and the separators platforms commonly allow. */
const SEARCHABLE_USERNAME = /^[\p{L}\p{N}._-]+$/u;
function isStatus(value) {
    return typeof value === "string" && investigation_1.INVESTIGATION_STATUSES.includes(value);
}
function isValidId(value) {
    return typeof value === "string" && UUID.test(value);
}
/** Strips surrounding whitespace and one leading "@". */
function cleanUsername(raw) {
    return raw.trim().replace(/^@/, "");
}
function checkName(raw, errors) {
    if (typeof raw !== "string")
        return void (errors.name = "Name must be text.");
    const value = raw.trim();
    if (!value)
        errors.name = "Give the investigation a name.";
    else if (value.length > exports.LIMITS.nameMax)
        errors.name = `Keep the name under ${exports.LIMITS.nameMax} characters.`;
    else if (CONTROL_CHARS.test(value))
        errors.name = "Name contains invalid characters.";
    return value;
}
function checkUsername(raw, errors) {
    if (typeof raw !== "string")
        return void (errors.username = "Username must be text.");
    const value = cleanUsername(raw);
    if (!value)
        errors.username = "Enter the username to research.";
    else if (value.length > exports.LIMITS.usernameMax)
        errors.username = `Keep the username under ${exports.LIMITS.usernameMax} characters.`;
    else if (/\s/.test(value) || CONTROL_CHARS.test(value))
        errors.username = "Usernames cannot contain spaces.";
    return value;
}
function checkPlatform(raw, errors) {
    if (!(0, platforms_1.isPlatformId)(raw))
        errors.platform = `Choose one of: ${platforms_1.PLATFORM_IDS.join(", ")}.`;
    return raw;
}
function checkStatus(raw, errors) {
    if (!isStatus(raw))
        errors.status = `Status must be one of: ${investigation_1.INVESTIGATION_STATUSES.join(", ")}.`;
    return raw;
}
function asRecord(input) {
    return typeof input === "object" && input !== null && !Array.isArray(input)
        ? input
        : null;
}
function validateCreateInvestigation(input) {
    const obj = asRecord(input);
    if (!obj)
        return { ok: false, fields: { _: "Invalid request." } };
    const errors = {};
    const known = new Set(["name", "username", "platform", "status"]);
    for (const key of Object.keys(obj))
        if (!known.has(key))
            errors[key] = "Unknown field.";
    const name = checkName(obj.name, errors);
    const username = checkUsername(obj.username, errors);
    const platform = checkPlatform(obj.platform, errors);
    const status = obj.status === undefined ? "active" : checkStatus(obj.status, errors);
    if (Object.keys(errors).length)
        return { ok: false, fields: errors };
    return {
        ok: true,
        value: {
            name: name,
            username: username,
            platform: platform,
            status: status,
        },
    };
}
function validateUpdateInvestigation(input) {
    const obj = asRecord(input);
    if (!obj)
        return { ok: false, fields: { _: "Invalid request." } };
    const errors = {};
    const value = {};
    // `id`, `createdAt` and `updatedAt` are intentionally not editable.
    for (const key of Object.keys(obj)) {
        switch (key) {
            case "name":
                value.name = checkName(obj.name, errors);
                break;
            case "username":
                value.username = checkUsername(obj.username, errors);
                break;
            case "platform":
                value.platform = checkPlatform(obj.platform, errors);
                break;
            case "status":
                value.status = checkStatus(obj.status, errors);
                break;
            default: errors[key] = "This field cannot be updated.";
        }
    }
    if (!Object.keys(obj).length)
        errors._ = "Nothing to update.";
    return Object.keys(errors).length ? { ok: false, fields: errors } : { ok: true, value };
}
/**
 * Usernames are sent to third-party APIs, so they are held to a tighter
 * standard than the free-form value stored on an investigation: this also
 * prevents query-string/qualifier injection into platform search endpoints.
 */
function validateSearchUsername(raw) {
    if (typeof raw !== "string")
        return { ok: false, fields: { username: "Username must be text." } };
    const value = cleanUsername(raw);
    if (!value)
        return { ok: false, fields: { username: "Enter a username to search." } };
    if (value.length > exports.LIMITS.searchUsernameMax)
        return { ok: false, fields: { username: `Keep the username under ${exports.LIMITS.searchUsernameMax} characters.` } };
    if (!SEARCHABLE_USERNAME.test(value))
        return { ok: false, fields: { username: "Only letters, numbers, dots, underscores and hyphens can be searched." } };
    return { ok: true, value };
}
//# sourceMappingURL=validation.js.map
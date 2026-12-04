"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PLATFORM_IDS = exports.ORIGIN_PLATFORMS = void 0;
exports.isPlatformId = isPlatformId;
exports.platformLabel = platformLabel;
/**
 * Platforms an investigation's username may have originated from.
 *
 * This list is deliberately wider than the list of platforms Tracepoint can
 * *search* (see engine/providers). Some platforms, such as Discord, offer no
 * public username lookup, so they can be an origin but never a search target.
 *
 * Stored in SQLite as the plain `id` string (no CHECK constraint) so adding a
 * platform never needs a database migration.
 */
exports.ORIGIN_PLATFORMS = [
    { id: "discord", label: "Discord" },
    { id: "reddit", label: "Reddit" },
    { id: "github", label: "GitHub" },
    { id: "gitlab", label: "GitLab" },
    { id: "hackernews", label: "Hacker News" },
    { id: "x", label: "X (Twitter)" },
    { id: "instagram", label: "Instagram" },
    { id: "tiktok", label: "TikTok" },
    { id: "twitch", label: "Twitch" },
    { id: "steam", label: "Steam" },
    { id: "youtube", label: "YouTube" },
    { id: "other", label: "Other" },
];
exports.PLATFORM_IDS = exports.ORIGIN_PLATFORMS.map((p) => p.id);
function isPlatformId(value) {
    return typeof value === "string" && exports.PLATFORM_IDS.includes(value);
}
function platformLabel(id) {
    return exports.ORIGIN_PLATFORMS.find((p) => p.id === id)?.label ?? id;
}
//# sourceMappingURL=platforms.js.map
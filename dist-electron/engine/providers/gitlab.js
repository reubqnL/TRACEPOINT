"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gitlabProvider = void 0;
const util_1 = require("./util");
/**
 * GitLab.com — official REST API (https://docs.gitlab.com/ee/api/users.html).
 *   exact:   GET /users?username={name}
 *   similar: GET /users?search={name}
 *
 * No credentials needed. Only users whose state is "active" are reported, so
 * blocked/banned accounts are never surfaced.
 */
function toProfiles(json) {
    if (!Array.isArray(json))
        return [];
    const out = [];
    for (const item of json) {
        if (!(0, util_1.isRecord)(item) || item.state !== "active")
            continue;
        const username = (0, util_1.str)(item.username);
        const profileUrl = (0, util_1.str)(item.web_url);
        if (!username || !profileUrl)
            continue;
        out.push({ username, profileUrl, profile: { displayName: (0, util_1.str)(item.name) } });
    }
    return out;
}
exports.gitlabProvider = {
    id: "gitlab",
    label: "GitLab",
    docsUrl: "https://handbook.gitlab.com/handbook/legal/policies/website-terms-of-use/",
    supportsSimilar: true,
    requiredCredentials: [],
    apiHosts: ["gitlab.com"],
    profileHosts: ["gitlab.com"],
    minRequestIntervalMs: 1000,
    parseRateLimit: (headers) => (0, util_1.readRateLimit)(headers, { remaining: "ratelimit-remaining", reset: "ratelimit-reset", resetIs: "epoch" }),
    async search({ username }, ctx) {
        const q = encodeURIComponent(username);
        const notes = [];
        const exact = await ctx.http.getJson(`https://gitlab.com/api/v4/users?username=${q}`);
        const profiles = exact.status === 200 ? toProfiles(exact.json) : [];
        const similar = await (0, util_1.optionalStep)("Similar-name search", notes, () => ctx.http.getJson(`https://gitlab.com/api/v4/users?search=${q}&per_page=10`));
        if (similar?.status === 200)
            profiles.push(...toProfiles(similar.json));
        return { profiles, notes };
    },
};
//# sourceMappingURL=gitlab.js.map
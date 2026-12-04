"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDefaultProviders = createDefaultProviders;
const github_1 = require("./github");
const gitlab_1 = require("./gitlab");
const hackernews_1 = require("./hackernews");
const reddit_1 = require("./reddit");
/**
 * Registered platform providers, in display order.
 *
 * Platforms with no public, terms-compliant username lookup (Discord,
 * Instagram, TikTok, X, …) are deliberately absent. They can still be chosen
 * as an investigation's *origin* platform. See docs/search-engine.md.
 */
function createDefaultProviders() {
    return [github_1.githubProvider, gitlab_1.gitlabProvider, (0, reddit_1.createRedditProvider)(), hackernews_1.hackerNewsProvider];
}
//# sourceMappingURL=index.js.map
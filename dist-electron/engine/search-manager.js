"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchManager = void 0;
const node_crypto_1 = require("node:crypto");
const platforms_1 = require("../shared/platforms");
const validation_1 = require("../shared/validation");
const errors_1 = require("./errors");
const http_1 = require("./http");
const rate_limiter_1 = require("./rate-limiter");
const result_normalizer_1 = require("./result-normalizer");
const DEFAULT_PROVIDER_TIMEOUT_MS = 30_000;
class SearchManager {
    providers;
    options;
    schedulers = new Map();
    running = new Map();
    constructor(providers, options) {
        this.providers = providers;
        this.options = options;
    }
    listProviders() {
        return this.providers.map((p) => ({
            id: p.id,
            label: p.label,
            supportsSimilar: p.supportsSimilar,
            requiresCredentials: p.requiredCredentials.length > 0,
            configured: this.isConfigured(p),
            docsUrl: p.docsUrl,
        }));
    }
    /** True if `url` is an https profile link on a platform Tracepoint knows. Used before opening links externally. */
    isKnownProfileUrl(url) {
        return this.providers.some((p) => (0, result_normalizer_1.isHttpsOnHost)(url, p.profileHosts));
    }
    /** Aborts an in-flight search. Providers already finished keep their results. */
    cancel(searchId) {
        const controller = this.running.get(searchId);
        controller?.abort();
        return controller !== undefined;
    }
    async search(request) {
        const username = this.validate(request);
        const searchId = request.searchId ?? (0, node_crypto_1.randomUUID)();
        const controller = new AbortController();
        this.running.set(searchId, controller);
        const startedAt = this.options.now?.() ?? new Date();
        try {
            const results = await Promise.all(this.providers
                .filter((p) => !request.providerIds || request.providerIds.includes(p.id))
                .map((p) => this.runProvider(p, username, request, controller.signal)));
            return {
                searchId,
                query: { username, originPlatform: request.originPlatform },
                startedAt: startedAt.toISOString(),
                completedAt: (this.options.now?.() ?? new Date()).toISOString(),
                results,
            };
        }
        finally {
            this.running.delete(searchId);
        }
    }
    // ------------------------------------------------------------------ internals
    validate(request) {
        const errors = {};
        const username = (0, validation_1.validateSearchUsername)(request?.username);
        if (!username.ok)
            Object.assign(errors, username.fields);
        if (!(0, platforms_1.isPlatformId)(request?.originPlatform))
            errors.originPlatform = "Choose the platform the username came from.";
        if (request?.providerIds !== undefined) {
            const known = new Set(this.providers.map((p) => p.id));
            const ok = Array.isArray(request.providerIds) && request.providerIds.every((id) => known.has(id));
            if (!ok)
                errors.providerIds = "Unknown platform requested.";
        }
        if (request?.searchId !== undefined && (!(0, validation_1.isValidId)(request.searchId) || this.running.has(request.searchId))) {
            errors.searchId = "Invalid or duplicate search id.";
        }
        if (Object.keys(errors).length)
            throw new errors_1.SearchRequestError(errors);
        return username.value;
    }
    isConfigured(provider) {
        try {
            return provider.requiredCredentials.every((key) => Boolean(this.options.credentials.get(key)));
        }
        catch (error) {
            // A faulty credential store must degrade one platform, never the whole search.
            this.options.log?.(`Credential lookup failed for ${provider.id}`, error);
            return false;
        }
    }
    schedulerFor(provider) {
        let scheduler = this.schedulers.get(provider.id);
        if (!scheduler) {
            scheduler = new rate_limiter_1.RequestScheduler(provider.minRequestIntervalMs, this.options.http?.now, this.options.sleep);
            this.schedulers.set(provider.id, scheduler);
        }
        return scheduler;
    }
    /** Never rejects: every outcome becomes a ProviderResult. */
    async runProvider(provider, username, request, userSignal) {
        const started = Date.now();
        const result = (status, extra = {}) => ({
            providerId: provider.id,
            platformLabel: provider.label,
            status,
            matches: [],
            durationMs: Date.now() - started,
            ...extra,
        });
        if (provider.id === request.originPlatform && !request.includeOriginPlatform) {
            return result("skipped", { message: `Skipped: ${(0, platforms_1.platformLabel)(provider.id)} is where this username came from.` });
        }
        if (!this.isConfigured(provider)) {
            return result("not_configured", {
                message: `${provider.label} needs API credentials before it can be searched. Its terms require registered access.`,
            });
        }
        // One controller per provider: aborts on user cancel OR this provider's own timeout.
        const controller = new AbortController();
        let timedOut = false;
        const onCancel = () => controller.abort();
        userSignal.addEventListener("abort", onCancel, { once: true });
        const timer = setTimeout(() => {
            timedOut = true;
            controller.abort();
        }, this.options.providerTimeoutMs ?? DEFAULT_PROVIDER_TIMEOUT_MS);
        try {
            if (userSignal.aborted)
                throw new errors_1.ProviderError("cancelled", "Search cancelled.");
            const http = (0, http_1.createProviderHttp)(provider, this.schedulerFor(provider), controller.signal, this.options.http);
            const output = await provider.search({ username }, { http, credentials: this.options.credentials, signal: controller.signal });
            const retrievedAt = (this.options.now?.() ?? new Date()).toISOString();
            const matches = (0, result_normalizer_1.normaliseProfiles)(provider, output.profiles, username, retrievedAt);
            return result("ok", { matches, message: output.notes?.length ? output.notes.join(" ") : undefined });
        }
        catch (error) {
            if (timedOut)
                return result("timeout", { message: `${provider.label} took too long to respond.` });
            if (userSignal.aborted)
                return result("cancelled", { message: "Search cancelled." });
            if (error instanceof errors_1.ProviderError) {
                return result(error.kind, { message: error.message, retryAfterSeconds: error.retryAfterSeconds });
            }
            this.options.log?.(`Unexpected error in ${provider.id} provider`, error);
            return result("error", { message: `Something went wrong searching ${provider.label}.` });
        }
        finally {
            clearTimeout(timer);
            userSignal.removeEventListener("abort", onCancel);
        }
    }
}
exports.SearchManager = SearchManager;
//# sourceMappingURL=search-manager.js.map
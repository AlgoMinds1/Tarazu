const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/+$/, "");
async function fetchWithOfflineCache(url, cacheKey) {
    try {
        const res = await fetch(`${API_BASE}${url}`);
        if (!res.ok)
            throw new Error(`HTTP ${res.status}`);
        const data = (await res.json());
        if (typeof window !== "undefined") {
            try {
                window.localStorage.setItem(cacheKey, JSON.stringify(data));
            }
            catch {
                // Ignore quota errors
            }
        }
        return { data, fromOfflineCache: false };
    }
    catch (err) {
        if (typeof window !== "undefined") {
            const cached = window.localStorage.getItem(cacheKey);
            if (cached) {
                return { data: JSON.parse(cached), fromOfflineCache: true };
            }
        }
        throw err;
    }
}
export async function fetchMandis(params = {}) {
    const qs = new URLSearchParams();
    if (params.crop)
        qs.set("crop", params.crop);
    if (params.q)
        qs.set("q", params.q);
    if (params.page)
        qs.set("page", String(params.page));
    if (params.limit)
        qs.set("limit", String(params.limit));
    const query = qs.toString();
    return fetchWithOfflineCache(`/api/v1/mandis${query ? `?${query}` : ""}`, `mm-cache-mandis-${query}`);
}
export async function fetchForecast(mandiId, crop, horizon = 14) {
    return fetchWithOfflineCache(`/api/v1/forecasts?mandi_id=${encodeURIComponent(mandiId)}&crop=${encodeURIComponent(crop)}&horizon=${horizon}`, `mm-cache-forecast-${mandiId}-${crop}-${horizon}`);
}
export async function fetchTrustLedger(page = 1, limit = 20) {
    return fetchWithOfflineCache(`/api/v1/trust-ledger?page=${page}&limit=${limit}`, `mm-cache-trust-${page}-${limit}`);
}
export async function postBhavCheck(payload) {
    const res = await fetch(`${API_BASE}/api/v1/bhav-check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    if (!res.ok)
        throw new Error(`Bhav Check failed (${res.status})`);
    return (await res.json());
}

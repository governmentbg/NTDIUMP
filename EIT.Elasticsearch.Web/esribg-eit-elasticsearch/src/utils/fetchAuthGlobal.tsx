import type { AuthContextType } from "../context/AuthContext";

let authContext: AuthContextType | null = null;
let csrfToken: string | null = null;
let csrfPromise: Promise<string> | null = null;

export const setAuthContext = (auth: AuthContextType) => {
    authContext = auth;
};

async function loadCsrfToken(): Promise<string> {
    if (csrfToken) return csrfToken;

    if (!csrfPromise) {
        csrfPromise = fetch(window.config?.API_URL + "/bff/csrf", {
            credentials: "include"
        })
            .then(res => {
                if (!res.ok) {
                    throw new Error("Failed to fetch CSRF token");
                }
                return res.json();
            })
            .then(data => {
                csrfToken = data.csrfToken;
                csrfPromise = null;
                return csrfToken!;
            })
            .catch(err => {
                csrfPromise = null;
                throw err;
            });
    }

    return csrfPromise;
}

function clearCsrfToken() {
    csrfToken = null;
    csrfPromise = null;
}

export const fetchAuth = async (
    input: RequestInfo,
    init: RequestInit = {}
): Promise<Response> => {

    const method = (init.method ?? "GET").toUpperCase();

    const headers: Record<string, string> = {
        ...(init.headers as Record<string, string> || {})
    };

    if (method !== "GET") {
        const token = await loadCsrfToken();
        headers["X-CSRF-TOKEN"] = token;
    }

    if (init.body && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(input, {
        ...init,
        credentials: "include",
        headers
    });

    if (response.status === 400 && method !== "GET") {
        clearCsrfToken();
        const retryToken = await loadCsrfToken();
        headers["X-CSRF-TOKEN"] = retryToken;

        return fetch(input, {
            ...init,
            credentials: "include",
            headers
        });
    }

    if (response.status === 401 && authContext) {
        console.warn("fetchAuth: 401 => logout");
        clearCsrfToken();
        await authContext.logout();
        throw new Error("Unauthorized (401)");
    }

    return response;
};
import { BACKEND_PORT } from "./http";

// ── Token Management ──
export const getToken = () => sessionStorage.getItem("token");

export const setToken = (token) => sessionStorage.setItem("token", token);

export const removeToken = () => sessionStorage.removeItem("token");

// ── User Profile ──
export const getUserProfile = () => {
    try {
        const raw = sessionStorage.getItem("userProfile");
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

export const getAdminProfile = () => {
    try {
        const raw = sessionStorage.getItem("adminProfile");
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

// ── Auth Check ──
export const isUserLoggedIn = () => {
    const token = getToken();
    const profile = getUserProfile();
    return !!(token && profile);
};

export const isAdminLoggedIn = () => {
    const token = getToken();
    const profile = getAdminProfile();
    return !!(token && profile);
};

// ── Logout ──
export const logoutUser = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("userProfile");
};

export const logoutAdmin = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("adminProfile");
};

// ── Authenticated Fetch (auto-attaches JWT Bearer token) ──
export const authFetch = async (url, options = {}) => {
    const token = getToken();
    const headers = {
        ...(options.headers || {}),
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    // Only set Content-Type for non-FormData bodies
    if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(url, { ...options, headers });

    // Auto-logout on 401 (expired/invalid token)
    if (response.status === 401) {
        const json = await response.clone().json().catch(() => ({}));
        if (json.message?.includes("expired") || json.message?.includes("Invalid token") || json.message?.includes("No token")) {
            sessionStorage.clear();
            window.location.href = "/login";
            return response;
        }
    }

    return response;
};

// ── Shortcut: authenticated API URL fetch ──
export const apiFetch = (path, options = {}) => {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return authFetch(`${BACKEND_PORT}${normalizedPath}`, options);
};

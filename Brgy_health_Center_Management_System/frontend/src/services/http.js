const rawBackendUrl = import.meta.env.VITE_BACKEND_API_PORT || "http://localhost:3000";

export const BACKEND_PORT = rawBackendUrl.replace(/\/+$/, "");

export const apiUrl = (path) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${BACKEND_PORT}${normalizedPath}`;
};
import axios from "axios";

/**
 * client.js — Axios instance
 *
 * Base URL: in dev, Vite's proxy forwards /api → http://localhost:3001
 * so no absolute URL is needed. In production, set VITE_API_BASE_URL.
 *
 * The Authorization header is injected per-request in each page component
 * via the setAuth helper below, so this module doesn't need direct access
 * to the AuthContext (avoiding circular dependency issues).
 */
const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ? `${import.meta.env.VITE_API_BASE_URL}/api` : "/api",
  headers: { "Content-Type": "application/json" },
});

/**
 * setAuthToken(token)
 * Call this after login to attach the Bearer token to all future requests.
 * Call with null on logout.
 *
 * @param {string|null} token
 */
export function setAuthToken(token) {
  if (token) {
    client.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete client.defaults.headers.common["Authorization"];
  }
}

export default client;

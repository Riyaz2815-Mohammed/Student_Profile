import React, { createContext, useContext, useState, useCallback } from "react";

/**
 * AuthContext.jsx
 *
 * Stores the JWT in React state (in memory), NOT in localStorage.
 * This means the token is cleared on page refresh — acceptable for a course
 * assignment; for production you'd add a refresh-token flow.
 *
 * Exposes:
 *   token    — the raw JWT string, or null if not authenticated
 *   user     — basic user info { id, email }, or null
 *   login()  — store token + user after a successful login API call
 *   logout() — clear everything and redirect to /login
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user,  setUser]  = useState(null);

  // Called by LoginPage after a successful /api/auth/login response
  const login = useCallback((jwt, userData) => {
    setToken(jwt);
    setUser(userData);
  }, []);

  // Called by the nav logout button
  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook — cleaner than importing useContext everywhere
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

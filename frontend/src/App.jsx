import React from "react";
import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import { setAuthToken } from "./api/client.js";

import RegisterPage      from "./pages/RegisterPage.jsx";
import LoginPage         from "./pages/LoginPage.jsx";
import ProfileCreatePage from "./pages/ProfileCreatePage.jsx";
import ProfileViewPage   from "./pages/ProfileViewPage.jsx";

/* ── Protected route wrapper ── */
function RequireAuth({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}

/* ── Navigation bar (only shown when logged in) ── */
function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    setAuthToken(null);
    logout();
    navigate("/login");
  }

  return (
    <nav className="nav">
      <Link to="/profile/view" className="nav-brand">🎓 Student Profile</Link>
      <div className="nav-actions">
        {user && (
          <span style={{ fontSize: "0.875rem", color: "var(--color-muted)" }}>
            {user.email}
          </span>
        )}
        <Link to="/profile/view"   className="nav-link">View Profile</Link>
        <Link to="/profile/create" className="nav-link">Edit Profile</Link>
        <button className="nav-btn-logout" onClick={handleLogout}>Log out</button>
      </div>
    </nav>
  );
}

/* ── App ── */
export default function App() {
  const { token } = useAuth();

  return (
    <>
      {token && <Navbar />}
      <Routes>
        {/* Public routes */}
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login"    element={<LoginPage />} />

        {/* Protected routes */}
        <Route
          path="/profile/create"
          element={<RequireAuth><ProfileCreatePage /></RequireAuth>}
        />
        <Route
          path="/profile/view"
          element={<RequireAuth><ProfileViewPage /></RequireAuth>}
        />

        {/* Default redirect */}
        <Route
          path="*"
          element={<Navigate to={token ? "/profile/view" : "/login"} replace />}
        />
      </Routes>
    </>
  );
}

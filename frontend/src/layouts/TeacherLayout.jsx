import React, { useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import "./Workspace.css";
import "../pages/Teacher/Teacher.css";

export default function TeacherLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const reviewing = location.pathname.startsWith("/account/review/");

  async function handleLogout() {
    if (pending) return;

    setPending(true);
    setError("");

    try {
      await logout();
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="ws-layout teacher-layout">
      <aside className="ws-sidebar">
        <Link to="/" className="ws-brand">
          <span>S</span>
          <div>
            Smart Student
            <small>Оқытушы кеңістігі</small>
          </div>
        </Link>

        <span className="ws-nav-label">ОҚЫТУШЫ МӘЗІРІ</span>

        <nav className="ws-navigation" aria-label="Оқытушы мәзірі">
          <NavLink to="/account" end>
            <span aria-hidden="true">▦</span> Менің пәндерім
          </NavLink>

          <Link to="/">
            <span aria-hidden="true">↗</span> Басты бет
          </Link>
        </nav>

        <div className="teacher-sidebar-note">
          <span>✦</span>
          <strong>Кері байланыс маңызды</strong>
          <p>
            Бағамен бірге студентке келесі қадамын
            түсіндіретін пікір қалдыр.
          </p>
        </div>

        <div className="ws-sidebar-bottom">
          <div className="ws-user">
            <div className="ws-avatar">
              {user.full_name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <strong>{user.full_name}</strong>
              <small>Оқытушы</small>
            </div>
          </div>

          {error && (
            <p className="ws-error-text" role="alert">{error}</p>
          )}

          <button
            className="ws-logout"
            disabled={pending}
            onClick={handleLogout}
          >
            {pending ? "Шығуда..." : "Аккаунттан шығу ↗"}
          </button>
        </div>
      </aside>

      <div className="ws-main">
        <header className="ws-header">
          <div>
            <span className="ws-kicker">БІЛІМГЕ БАҒЫТ БЕР</span>
            <h1>
              {reviewing
                ? "Тексеру және бағалау"
                : "Оқытушы кабинеті"}
            </h1>
          </div>

          <span className="teacher-role">Оқытушы</span>
        </header>

        <main className="ws-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
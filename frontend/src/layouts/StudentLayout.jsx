import React, { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useMatch,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import "./Workspace.css";


export default function StudentLayout() {
  const { user, logout, retry: refreshSession } = useAuth();
  const location = useLocation();
  const isCareer = useMatch("/account/career");
  const isStudyPlan = useMatch("/account/study-plan");

  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      setStatus("loading");
      setError("");

      try {
        const data = await api("/profile/me", {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setProfile(data);
        setStatus("ready");
      } catch (err) {
        if (controller.signal.aborted) return;

        if (err.status === 401) {
          refreshSession();
          return;
        }

        setError(err.message);
        setStatus("error");
      }
    }

    loadProfile();

    return () => controller.abort();
  }, [attempt, user.id]);

  async function handleLogout() {
    if (leaving) return;

    setLeaving(true);
    setLogoutError("");

    try {
      await logout();
    } catch (err) {
      setLogoutError(err.message);
    } finally {
      setLeaving(false);
    }
  }

  const isProfile = location.pathname === "/account/profile";
  const isDiary =
    location.pathname.startsWith("/account/diary") ||
    location.pathname.startsWith("/account/assignments");
  const isTutor = location.pathname.startsWith("/account/tutor");
  const isQuestionnaire =
    location.pathname.startsWith("/account/questionnaire");

  return (
    <div className="ws-layout">
      <aside className="ws-sidebar">
        <Link to="/" className="ws-brand">
          <span>S</span>
          <div>
            Smart Student
            <small>AI & Career Navigator</small>
          </div>
        </Link>

        <span className="ws-nav-label">ЖЕКЕ КЕҢІСТІК</span>

        <nav className="ws-navigation" aria-label="Студент мәзірі">
          <NavLink to="/account" end>
            <span aria-hidden="true">◫</span> Шолу
          </NavLink>
          <NavLink to="/account/profile">
            <span aria-hidden="true">◎</span> Менің профилім
          </NavLink>
          <NavLink to="/account/diary">
            <span aria-hidden="true">▦</span> Күнделік
          </NavLink>
          <NavLink to="/account/tutor">
            <span aria-hidden="true">✦</span> AI тәлімгер
          </NavLink>
          <NavLink to="/account/questionnaire">
            <span aria-hidden="true">✓</span> Сауалнама
          </NavLink>
          <NavLink to="/account/career">
            <span aria-hidden="true">↗</span> Мансап навигаторы
          </NavLink>
          <NavLink to="/account/study-plan">
            <span aria-hidden="true">☷</span> Оқу жоспары
          </NavLink>
        </nav>


        <div className="ws-sidebar-bottom">
          <div className="ws-user">
            <div className="ws-avatar">
              {user.full_name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <strong>{user.full_name}</strong>
              <small>Студент</small>
            </div>
          </div>

          {logoutError && (
            <p className="ws-error-text" role="alert">
              {logoutError}
            </p>
          )}

          <button
            className="ws-logout"
            onClick={handleLogout}
            disabled={leaving}
          >
            {leaving ? "Шығуда..." : "Аккаунттан шығу ↗"}
          </button>
        </div>
      </aside>

      <div className="ws-main">
        <header className="ws-header">
          <div>
            <span className="ws-kicker">СЕНІҢ ОҚУ КЕҢІСТІГІҢ</span>
           <h1>
              {isProfile
                ? "Менің профилім"
                : isDiary
                  ? "Онлайн күнделік"
                  : isTutor
                    ? "AI тәлімгер"
                    : isQuestionnaire
                      ? "Қызығушылық сауалнамасы"
                      : isCareer
                        ? "Мансап навигаторы"
                        : isStudyPlan
                          ? "Оқу жоспары"
                          : "Жеке кабинет"}
            </h1>
          </div>

          <Link to="/account/profile" className="ws-header-profile">
            <span className="ws-avatar">
              {user.full_name.slice(0, 1).toUpperCase()}
            </span>
            <span>Профиль</span>
          </Link>
        </header>

        <main className="ws-content">
          {status === "loading" && (
            <div className="ws-panel ws-state" role="status">
              Профиль жүктелуде…
            </div>
          )}

          {status === "error" && (
            <div className="ws-panel ws-state">
              <p role="alert">{error}</p>
              <button
                className="ws-button"
                onClick={() => setAttempt((value) => value + 1)}
              >
                Қайта жүктеу
              </button>
            </div>
          )}

          {status === "ready" && (
            <Outlet context={{ profile, setProfile }} />
          )}
        </main>
      </div>
    </div>
  );
}
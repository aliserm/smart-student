import React, { useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import "./Auth.css";

const roleNames = {
  student: "Студент",
  teacher: "Оқытушы",
  admin: "Әкімші",
};

export default function Account() {
  const { user, logout } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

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
    <main className="account-page">
      <section className="account-card">
        <Link to="/" className="auth-back">← Басты бет</Link>

        <div className="account-avatar">
          {user.full_name.slice(0, 1).toUpperCase()}
        </div>

        <span className="auth-eyebrow">ЖЕКЕ АККАУНТ</span>
        <h1>Қош келдіңіз, {user.full_name}!</h1>
        <p className="account-description">
          Оқу жолыңыз осы жерден басталады.
        </p>

        <dl className="account-details">
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt>Рөл</dt>
            <dd>{roleNames[user.role] || user.role}</dd>
          </div>
        </dl>

        {error && (
          <div className="auth-alert error" role="alert">
            {error}
          </div>
        )}

        <button
          className="auth-submit"
          onClick={handleLogout}
          disabled={pending}
        >
          {pending ? "Шығуда..." : "Аккаунттан шығу"}
        </button>
      </section>
    </main>
  );
}
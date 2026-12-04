import React, { useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import "./Auth.css";

export default function Auth({ mode }) {
  const isRegister = mode === "register";

  const { user, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to="/account" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (pending) return;

    setError("");

    const cleanName = fullName.trim().replace(/\s+/g, " ");

    if (isRegister && cleanName.length < 2) {
      setError("Аты-жөніңіз кемінде 2 таңбадан тұруы керек.");
      return;
    }

    if (isRegister && password !== confirmation) {
      setError("Құпиясөздер сәйкес келмейді.");
      return;
    }

    setPending(true);

    try {
      if (isRegister) {
        await api("/auth/register", {
          method: "POST",
          body: {
            full_name: cleanName,
            email: email.trim(),
            password,
          },
        });

        navigate("/login", {
          replace: true,
          state: {
            registered: true,
            email: email.trim(),
          },
        });
      } else {
        await login(email.trim(), password);
        navigate("/account", { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <aside className="auth-story">
          <Link to="/" className="auth-brand">
            <span>S</span>
            Smart Student
          </Link>

          <div className="auth-story-copy">
            <span className="auth-eyebrow">
              AI & CAREER NAVIGATOR
            </span>

            <h1>
              Сенің білімің.
              <br />
              Сенің бағытың.
              <br />
              <em>Сенің болашағың.</em>
            </h1>

            <p>
              Сабақты түсінуден бастап, өзіңе жақын
              мансапты таңдауға дейін.
            </p>

            <div className="auth-benefits">
              <div><span>✦</span> Қадамдап үйрететін AI тәлімгер</div>
              <div><span>▦</span> Оқуыңды реттейтін күнделік</div>
              <div><span>↗</span> Өзіңе сай мансап бағыты</div>
            </div>
          </div>

          <Link to="/" className="auth-back">
            ← Басты бетке
          </Link>
        </aside>

        <section className="auth-form-panel">
          <div className="auth-form-heading">
            <span className="auth-eyebrow">
              {isRegister ? "АЛҒАШҚЫ ҚАДАМ" : "ҚАЙТА ҚОШ КЕЛДІҢ"}
            </span>

            <h2>
              {isRegister ? "Аккаунт құру" : "Аккаунтқа кіру"}
            </h2>

            <p>
              {isRegister
                ? "Студент ретінде тіркеліп, өз жолыңды баста."
                : "Жеке оқу кеңістігіңе орал."}
            </p>
          </div>

          {!isRegister && location.state?.registered && (
            <div className="auth-alert success" role="status">
              Аккаунт құрылды. Енді email мен құпиясөз арқылы кіріңіз.
            </div>
          )}

          {error && (
            <div className="auth-alert error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <fieldset className="auth-fields" disabled={pending}>
              {isRegister && (
                <label className="auth-field">
                  <span>Аты-жөніңіз</span>
                  <input
                    name="full_name"
                    autoComplete="name"
                    placeholder="Аты-жөніңізді енгізіңіз"
                    minLength={2}
                    maxLength={100}
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    required
                  />
                </label>
              )}

              <label className="auth-field">
                <span>Email</span>
                <input
                  name="email"
                  type="email"
                  autoComplete="username"
                  placeholder="student@example.com"
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </label>

              <label className="auth-field">
                <span>Құпиясөз</span>
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    isRegister ? "new-password" : "current-password"
                  }
                  placeholder={
                    isRegister ? "Кемінде 10 таңба" : "Құпиясөзіңіз"
                  }
                  minLength={isRegister ? 10 : 1}
                  maxLength={128}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </label>

              {isRegister && (
                <label className="auth-field">
                  <span>Құпиясөзді қайталау</span>
                  <input
                    name="confirmation"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Құпиясөзді қайта енгізіңіз"
                    minLength={10}
                    maxLength={128}
                    value={confirmation}
                    onChange={(event) =>
                      setConfirmation(event.target.value)
                    }
                    required
                  />
                </label>
              )}

              <label className="auth-checkbox">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(event) =>
                    setShowPassword(event.target.checked)
                  }
                />
                Құпиясөзді көрсету
              </label>

              <button
                className="auth-submit"
                type="submit"
                disabled={pending}
              >
                {pending
                  ? "Орындалуда..."
                  : isRegister
                    ? "Аккаунт құру ↗"
                    : "Кіру ↗"}
              </button>
            </fieldset>
          </form>

          <p className="auth-switch">
            {isRegister ? "Аккаунтыңыз бар ма? " : "Әлі тіркелмедіңіз бе? "}
            <Link to={isRegister ? "/login" : "/register"}>
              {isRegister ? "Кіру" : "Тіркелу"}
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
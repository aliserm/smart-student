import React, { useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import useApiQuery from "../../hooks/useApiQuery";
import { api } from "../../services/api";
import "../../layouts/Workspace.css";
import "./AdminPanel.css";

const roleNames = {
  student: "Студент",
  teacher: "Оқытушы",
  admin: "Әкімші",
};

function AdminData({ path, emptyMessage, children }) {
  const { status, data, error, reload } = useApiQuery(path);

  if (status === "loading") {
    return <p className="ws-muted" role="status">Жүктелуде…</p>;
  }

  if (status === "error") {
    return (
      <>
        <p className="ws-notice ws-notice-error" role="alert">{error}</p>
        <button className="ws-secondary-button" type="button" onClick={reload}>
          Қайта жүктеу
        </button>
      </>
    );
  }

  if (data.length === 0) {
    return <p className="ws-muted">{emptyMessage}</p>;
  }

  return children(data);
}

function AdminUserRow({ account }) {
  const { retry: refreshSession } = useAuth();
  const [role, setRole] = useState(account.role);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function makeTeacher() {
    if (saving) return;

    const confirmed = window.confirm(
      `${account.full_name} (${account.email}) аккаунтына оқытушы рөлін бересіз бе?`,
    );
    if (!confirmed) return;

    setSaving(true);
    setError("");

    try {
      const updated = await api(`/admin/users/${account.id}/make-teacher`, {
        method: "POST",
      });
      setRole(updated.role);
    } catch (err) {
      if (err.status === 401) {
        refreshSession();
      } else {
        setError(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <tr>
      <th scope="row">{account.full_name}</th>
      <td>{account.email}</td>
      <td><span className="ws-role-badge">{roleNames[role]}</span></td>
      <td>
        {role === "student" && (
          <button
            className="ws-secondary-button"
            type="button"
            disabled={saving}
            onClick={makeTeacher}
          >
            {saving ? "Сақталуда…" : "Оқытушы рөлін беру"}
          </button>
        )}
        {error && <p className="ws-error-text" role="alert">{error}</p>}
      </td>
    </tr>
  );
}

function AdminCourse({ course }) {
  const { retry: refreshSession } = useAuth();
  const [savedCourse, setSavedCourse] = useState(course);
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  async function saveCourse(event) {
    event.preventDefault();
    if (saving) return;

    const cleanTitle = title.trim();
    if (cleanTitle.length < 2) {
      setNotice({ error: true, text: "Пән атауы кемінде екі таңбадан тұрсын." });
      return;
    }

    setSaving(true);
    setNotice(null);

    try {
      const updated = await api(`/admin/courses/${course.id}`, {
        method: "PUT",
        body: { title: cleanTitle, description: description.trim() },
      });
      setSavedCourse(updated);
      setTitle(updated.title);
      setDescription(updated.description);
      setNotice({ error: false, text: "Пән мәліметі сақталды." });
    } catch (err) {
      if (err.status === 401) {
        refreshSession();
      } else {
        setNotice({ error: true, text: err.message });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <details className="admin-course">
      <summary>{savedCourse.title}</summary>
      <p className="ws-muted">{savedCourse.teacher_name}</p>

      <form onSubmit={saveCourse}>
        <label className="ws-field">
          <span>Пән атауы</span>
          <input
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setNotice(null);
            }}
            minLength={2}
            maxLength={150}
            required
            disabled={saving}
          />
        </label>

        <label className="ws-field">
          <span>Сипаттамасы</span>
          <textarea
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              setNotice(null);
            }}
            rows={3}
            maxLength={1500}
            disabled={saving}
          />
        </label>

        <div className="ws-form-actions">
          <button className="ws-button" type="submit" disabled={saving}>
            {saving ? "Сақталуда…" : "Өзгерісті сақтау"}
          </button>
        </div>

        {notice && (
          <p
            className={`ws-notice ${notice.error ? "ws-notice-error" : "ws-notice-success"}`}
            role={notice.error ? "alert" : "status"}
          >
            {notice.text}
          </p>
        )}
      </form>
    </details>
  );
}

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const [leaving, setLeaving] = useState(false);
  const [logoutError, setLogoutError] = useState("");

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

  return (
    <div className="admin-page">
      <header className="ws-header admin-header">
        <div>
          <Link className="ws-inline-link" to="/">← Басты бет</Link>
          <h1>Әкімші панелі</h1>
        </div>

        <div className="admin-account">
          <span>{user.full_name}</span>
          <button
            className="ws-secondary-button"
            type="button"
            onClick={handleLogout}
            disabled={leaving}
          >
            {leaving ? "Шығуда…" : "Аккаунттан шығу"}
          </button>
        </div>
      </header>

      <main className="ws-content ws-page">
        {logoutError && (
          <p className="ws-notice ws-notice-error" role="alert">{logoutError}</p>
        )}

        <section className="ws-panel" aria-labelledby="admin-users">
          <h2 id="admin-users">Пайдаланушылар</h2>
          <AdminData path="/admin/users" emptyMessage="Пайдаланушы тізімі бос.">
            {(accounts) => (
              <div
                className="admin-table-wrap"
                tabIndex={0}
                role="region"
                aria-labelledby="admin-users"
              >
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Аты-жөні</th>
                      <th scope="col">Email</th>
                      <th scope="col">Рөлі</th>
                      <th scope="col">Әрекет</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.map((account) => (
                      <AdminUserRow key={account.id} account={account} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminData>
        </section>

        <section className="ws-panel" aria-labelledby="admin-courses">
          <h2 id="admin-courses">Пәндер</h2>
          <AdminData path="/admin/courses" emptyMessage="Әзірге пән ашылмаған.">
            {(courses) => courses.map((course) => (
              <AdminCourse key={course.id} course={course} />
            ))}
          </AdminData>
        </section>
      </main>
    </div>
  );
}
import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";

function toForm(profile) {
  return {
    institution: profile.institution,
    study_program: profile.study_program,
    study_year: profile.study_year?.toString() || "",
    interests: profile.interests.join(", "),
    skills: profile.skills.join(", "),
    goal: profile.goal,
  };
}

function parseTags(text, label) {
  const values = text
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  const unique = [];
  const seen = new Set();

  for (const value of values) {
    const key = value.toLowerCase();

    if (!seen.has(key)) {
      seen.add(key);
      unique.push(value);
    }
  }

  if (unique.length > 15) {
    throw new Error(`${label}: ең көбі 15 элемент енгізуге болады.`);
  }

  if (unique.some((value) => value.length < 2 || value.length > 50)) {
    throw new Error(
      `${label}: әр элемент 2–50 таңбадан тұруы керек.`,
    );
  }

  return unique;
}

export default function Profile() {
  const { user, retry: refreshSession } = useAuth();
  const { profile, setProfile } = useOutletContext();

  const [form, setForm] = useState(() => toForm(profile));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const dirty =
    JSON.stringify(form) !== JSON.stringify(toForm(profile));

  function updateField(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  }

  function resetForm() {
    setForm(toForm(profile));
    setError("");
    setMessage("");
  }

  async function handleSave(event) {
    event.preventDefault();

    if (pending) return;

    setError("");
    setMessage("");

    let payload;

    try {
      payload = {
        institution: form.institution.trim(),
        study_program: form.study_program.trim(),
        study_year: form.study_year ? Number(form.study_year) : null,
        interests: parseTags(form.interests, "Қызығушылықтар"),
        skills: parseTags(form.skills, "Дағдылар"),
        goal: form.goal.trim(),
      };
    } catch (err) {
      setError(err.message);
      return;
    }

    setPending(true);

    try {
      const saved = await api("/profile/me", {
        method: "PUT",
        body: payload,
      });

      setProfile(saved);
      setForm(toForm(saved));
      setMessage("Профиль сақталды.");
    } catch (err) {
      if (err.status === 401) {
        refreshSession();
      } else {
        setError(err.message);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="ws-profile-grid">
      <section className="ws-panel">
        <div className="ws-panel-heading">
          <div>
            <span className="ws-kicker">ӨЗІҢ ТУРАЛЫ АЙТ</span>
            <h2 className="ws-form-title">Профиль мәліметтері</h2>
          </div>
        </div>

        <p className="ws-muted">
          Өрістерді біртіндеп толтыра аласың.
          Дағдылар — өзің көрсеткен мәліметтер.
        </p>

        <form onSubmit={handleSave}>
          <fieldset className="ws-form-fields" disabled={pending}>
            <div className="ws-form-row">
              <label className="ws-field">
                <span>Оқу орны</span>
                <input
                  name="institution"
                  value={form.institution}
                  onChange={updateField}
                  maxLength={150}
                  placeholder="Университет немесе колледж"
                />
              </label>

              <label className="ws-field">
                <span>Оқу бағыты / мамандық</span>
                <input
                  name="study_program"
                  value={form.study_program}
                  onChange={updateField}
                  maxLength={150}
                  placeholder="Мысалы: Ақпараттық жүйелер"
                />
              </label>
            </div>

            <label className="ws-field">
              <span>Курс</span>
              <select
                name="study_year"
                value={form.study_year}
                onChange={updateField}
              >
                <option value="">Көрсетілмеген</option>
                {[1, 2, 3, 4, 5, 6].map((year) => (
                  <option key={year} value={year}>
                    {year}-курс
                  </option>
                ))}
              </select>
            </label>

            <label className="ws-field">
              <span>Қызығушылықтар</span>
              <textarea
                name="interests"
                value={form.interests}
                onChange={updateField}
                maxLength={1000}
                rows={2}
                placeholder="Бағдарламалау, дизайн, деректерді талдау"
                aria-describedby="interests-help"
              />
              <small id="interests-help">
                Үтірмен бөл. Ең көбі 15 элемент, әрқайсысы 2–50 таңба.
              </small>
            </label>

            <label className="ws-field">
              <span>Дағдылар</span>
              <textarea
                name="skills"
                value={form.skills}
                onChange={updateField}
                maxLength={1000}
                rows={2}
                placeholder="Python, Excel, презентация жасау"
                aria-describedby="skills-help"
              />
              <small id="skills-help">
                Өзің меңгерген дағдыларды үтірмен бөліп жаз.
              </small>
            </label>

            <label className="ws-field">
              <span>Жеке мақсат</span>
              <textarea
                name="goal"
                value={form.goal}
                onChange={updateField}
                maxLength={1500}
                rows={5}
                placeholder="Нені үйренгің келеді? Қандай бағытты зерттегің келеді?"
              />
              <small>{form.goal.length} / 1500 таңба</small>
            </label>

            {error && (
              <div className="ws-notice ws-notice-error" role="alert">
                {error}
              </div>
            )}

            {message && (
              <div className="ws-notice ws-notice-success" role="status">
                {message}
              </div>
            )}

            <div className="ws-form-actions">
              <button
                type="submit"
                className="ws-button"
                disabled={pending || !dirty}
              >
                {pending ? "Сақталуда..." : "Өзгерістерді сақтау"}
              </button>

              <button
                type="button"
                className="ws-secondary-button"
                disabled={pending || !dirty}
                onClick={resetForm}
              >
                Болдырмау
              </button>
            </div>

            <p className="ws-save-note">
              {dirty
                ? "Сақталмаған өзгерістер бар."
                : "Барлық өзгерістер сақталған."}
            </p>
          </fieldset>
        </form>
      </section>

      <aside className="ws-stack">
        <section className="ws-panel ws-profile-card">
          <div className="ws-profile-avatar">
            {user.full_name.slice(0, 1).toUpperCase()}
          </div>

          <h3>{user.full_name}</h3>
          <p className="ws-muted ws-break">{user.email}</p>
          <span className="ws-role-badge">Студент</span>

          <div className="ws-profile-completion">
            <div>
              <span>Сақталған профиль</span>
              <strong>{profile.completion_percent}%</strong>
            </div>
            <progress
              value={profile.completion_percent}
              max={100}
              aria-label="Сақталған профильдің толтырылуы"
            />
          </div>
        </section>

        <section className="ws-panel ws-profile-tip">
          <span className="ws-kicker">КІШКЕНТАЙ КЕҢЕС</span>
          <h3>Нақты мақсат жаз</h3>
          <p className="ws-muted">
            «Бағдарламалауды үйрену» дегеннің орнына
            «Python көмегімен алғашқы деректерді талдау
            жобамды жасау» деп нақтылап көр.
          </p>
        </section>
      </aside>
    </div>
  );
}
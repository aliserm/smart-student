import React, { useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import useApiQuery from "../../hooks/useApiQuery";
import { api } from "../../services/api";
import { formatDate } from "../../utils/diary";

function CreateCourse({ onCreated }) {
  const { retry: refreshSession } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (pending) return;

    setPending(true);
    setError("");

    try {
      const course = await api("/courses", {
        method: "POST",
        body: {
          title: title.trim(),
          description: description.trim(),
        },
      });

      setTitle("");
      setDescription("");
      onCreated(course);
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
    <details className="ws-panel teacher-create-course">
      <summary>＋ Жаңа пән құру</summary>

      <form onSubmit={handleSubmit}>
        <fieldset className="ws-form-fields" disabled={pending}>
          <label className="ws-field">
            <span>Пән атауы</span>
            <input
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              minLength={2}
              maxLength={150}
              placeholder="Мысалы: Python бағдарламалау"
              required
            />
          </label>

          <label className="ws-field">
            <span>Қысқаша сипаттама</span>
            <textarea
              name="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1500}
              rows={3}
              placeholder="Пәнде не оқытылады?"
            />
          </label>

          {error && (
            <div className="ws-notice ws-notice-error" role="alert">
              {error}
            </div>
          )}

          <div>
            <button
              className="ws-button"
              type="submit"
              disabled={pending}
            >
              {pending ? "Құрылуда..." : "Пәнді құру"}
            </button>
          </div>
        </fieldset>
      </form>
    </details>
  );
}

function CoursePanel({ course }) {
  const { retry: refreshSession } = useAuth();

  const tasksQuery = useApiQuery(
    `/courses/${course.id}/assignments`,
  );
  const studentsQuery = useApiQuery(
    `/courses/${course.id}/students`,
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(course.join_code);
      setCopyMessage("Код көшірілді.");
    } catch {
      setCopyMessage("Кодты белгілеп, Ctrl+C арқылы көшіріңіз.");
    }
  }

  async function createTask(event) {
    event.preventDefault();

    if (pending) return;

    setPending(true);
    setError("");
    setMessage("");

    try {
      let dueAt = null;

      if (deadline) {
        const date = new Date(`${deadline}+05:00`);

        if (Number.isNaN(date.getTime())) {
          throw new Error("Тапсыру мерзімін тексеріңіз.");
        }

        dueAt = date.toISOString();
      }

      await api(`/courses/${course.id}/assignments`, {
        method: "POST",
        body: {
          title: title.trim(),
          description,
          due_at: dueAt,
        },
      });

      setTitle("");
      setDescription("");
      setDeadline("");
      setMessage("Тапсырма жарияланды.");
      tasksQuery.reload();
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
    <div className="ws-page">
      <section className="ws-panel">
        <div className="ws-panel-heading">
          <div>
            <span className="ws-kicker">ТАҢДАЛҒАН ПӘН</span>
            <h3>{course.title}</h3>
          </div>
          <span className="teacher-role">Менің пәнім</span>
        </div>

        {course.description && (
          <p className="ws-muted">{course.description}</p>
        )}

        <div className="teacher-join-code">
          <div>
            <span>Студенттерді шақыру коды</span>
            <code>{course.join_code}</code>
          </div>
          <button
            type="button"
            className="ws-secondary-button"
            onClick={copyCode}
          >
            Көшіру
          </button>
        </div>

        {copyMessage && (
          <p className="ws-muted" role="status">{copyMessage}</p>
        )}
      </section>

      <div className="teacher-columns">
        <section className="ws-panel">
          <span className="ws-kicker">ЖАҢА ОҚУ ҚАДАМЫ</span>
          <h3>Тапсырма жариялау</h3>

          <form onSubmit={createTask}>
            <fieldset className="ws-form-fields" disabled={pending}>
              <label className="ws-field">
                <span>Тапсырма атауы</span>
                <input
                  name="task_title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  minLength={2}
                  maxLength={150}
                  placeholder="Мысалы: Python функциялары"
                  required
                />
              </label>

              <label className="ws-field">
                <span>Тапсырма шарты</span>
                <textarea
                  name="task_description"
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  minLength={5}
                  maxLength={10000}
                  rows={7}
                  placeholder="Не орындау керек және нені ескеру қажет?"
                  required
                />
              </label>

              <label className="ws-field">
                <span>Мерзімі — Қазақстан уақыты, UTC+5</span>
                <input
                  name="deadline"
                  type="datetime-local"
                  value={deadline}
                  onChange={(event) => setDeadline(event.target.value)}
                />
                <small>
                  Бос қалдырсаңыз, тапсыру мерзімі белгіленбейді.
                </small>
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

              <div>
                <button
                  className="ws-button"
                  type="submit"
                  disabled={pending}
                >
                  {pending ? "Жариялануда..." : "Тапсырманы жариялау ↗"}
                </button>
              </div>
            </fieldset>
          </form>
        </section>

        <div className="ws-stack">
          <section className="ws-panel">
            <div className="ws-panel-heading">
              <h3>Тапсырмалар</h3>
              <button
                className="ws-secondary-button"
                onClick={tasksQuery.reload}
                disabled={tasksQuery.status === "loading"}
              >
                ↻ Жаңарту
              </button>
            </div>

            {tasksQuery.status === "loading" && (
              <p className="ws-muted" role="status">Жүктелуде…</p>
            )}

            {tasksQuery.status === "error" && (
              <p className="ws-error-text" role="alert">
                {tasksQuery.error}
              </p>
            )}

            {tasksQuery.status === "ready" && (
              tasksQuery.data.length ? (
                <div className="teacher-task-list">
                  {tasksQuery.data.map((task) => (
                    <Link
                      className="teacher-task-link"
                      to={`/account/review/${task.id}`}
                      key={task.id}
                    >
                      <strong>{task.title}</strong>
                      <span>{formatDate(task.due_at)}</span>
                      <small>Жауаптарды тексеру ↗</small>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="ws-muted">
                  Бұл пәнде әлі тапсырма жоқ.
                </p>
              )
            )}
          </section>

          <section className="ws-panel">
            <div className="ws-panel-heading">
              <h3>Пән студенттері</h3>
              <button
                className="ws-secondary-button"
                onClick={studentsQuery.reload}
                disabled={studentsQuery.status === "loading"}
              >
                ↻
              </button>
            </div>

            {studentsQuery.status === "loading" && (
              <p className="ws-muted" role="status">Жүктелуде…</p>
            )}

            {studentsQuery.status === "error" && (
              <p className="ws-error-text" role="alert">
                {studentsQuery.error}
              </p>
            )}

            {studentsQuery.status === "ready" && (
              studentsQuery.data.length ? (
                <div className="ws-checklist">
                  {studentsQuery.data.map((student) => (
                    <div key={student.id}>
                      <span>{student.full_name}</span>
                      <span className="ws-muted">Студент</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="ws-muted">
                  Әлі студент қосылмаған. Қосылу кодын бөлісіңіз.
                </p>
              )
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default function TeacherDashboard() {
  const { user } = useAuth();
  const query = useApiQuery("/courses/teaching");

  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState("");

  const courses = query.data || [];
  const selected =
    courses.find((course) => course.id === selectedId) ||
    courses[0];

  function onCreated(course) {
    setSelectedId(course.id);
    setMessage(`«${course.title}» пәні құрылды.`);
    query.reload();
  }

  return (
    <div className="ws-page">
      <section className="ws-welcome">
        <div>
          <span className="ws-kicker">ОҚЫТУШЫ КЕҢІСТІГІ</span>
          <h2>Сәлем, {user.full_name}!</h2>
          <p>
            Пәндеріңізді басқарыңыз, тапсырма беріңіз және
            студенттердің дамуына кері байланыс арқылы көмектесіңіз.
          </p>
        </div>
        <span className="ws-welcome-symbol" aria-hidden="true">↗</span>
      </section>

      <CreateCourse onCreated={onCreated} />

      {message && (
        <div className="ws-notice ws-notice-success" role="status">
          {message}
        </div>
      )}

      {query.status === "loading" && (
        <div className="ws-panel ws-state" role="status">
          Пәндер жүктелуде…
        </div>
      )}

      {query.status === "error" && (
        <div className="ws-panel ws-state">
          <p role="alert">{query.error}</p>
          <button className="ws-button" onClick={query.reload}>
            Қайта жүктеу
          </button>
        </div>
      )}

      {query.status === "ready" && courses.length === 0 && (
        <div className="ws-panel ws-state">
          Алғашқы пәніңізді жоғарыдағы форма арқылы құрыңыз.
        </div>
      )}

      {query.status === "ready" && selected && (
        <>
          <div className="teacher-course-grid" aria-label="Пән таңдау">
            {courses.map((course) => (
              <button
                className={`teacher-course-button ${
                  selected.id === course.id ? "is-selected" : ""
                }`}
                key={course.id}
                aria-pressed={selected.id === course.id}
                onClick={() => setSelectedId(course.id)}
              >
                <span aria-hidden="true">▦</span>
                <strong>{course.title}</strong>
                <small>Пәнді басқару ↗</small>
              </button>
            ))}
          </div>

          <CoursePanel key={selected.id} course={selected} />
        </>
      )}
    </div>
  );
}
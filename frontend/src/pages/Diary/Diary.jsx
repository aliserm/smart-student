import React, { useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import useApiQuery from "../../hooks/useApiQuery";
import { api } from "../../services/api";
import {
  assignmentStatus,
  formatDate,
} from "../../utils/diary";
import "./Diary.css";

export default function Diary() {
  const { retry: refreshSession } = useAuth();

  const coursesQuery = useApiQuery("/courses/mine");
  const [selectedId, setSelectedId] = useState(null);
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");
  const [joinMessage, setJoinMessage] = useState("");

  const courses = coursesQuery.data || [];

  const selectedCourse =
    courses.find((course) => course.id === selectedId) ||
    courses[0] ||
    null;

  const assignmentsQuery = useApiQuery(
    selectedCourse
      ? `/courses/${selectedCourse.id}/assignments`
      : null,
  );

  const assignments = assignmentsQuery.data || [];

  const graded = assignments.filter(
    (assignment) => assignment.my_submission?.score != null,
  );

  const average = graded.length
    ? (
        graded.reduce(
          (sum, assignment) =>
            sum + assignment.my_submission.score,
          0,
        ) / graded.length
      ).toFixed(1)
    : "—";

  async function handleJoin(event) {
    event.preventDefault();

    if (joining) return;

    setJoining(true);
    setJoinError("");
    setJoinMessage("");

    try {
      const course = await api("/courses/join", {
        method: "POST",
        body: { join_code: code.trim().toUpperCase() },
      });

      setSelectedId(course.id);
      setCode("");
      setJoinMessage(`«${course.title}» пәніне қосылдыңыз.`);
      coursesQuery.reload();
    } catch (err) {
      if (err.status === 401) {
        refreshSession();
      } else {
        setJoinError(err.message);
      }
    } finally {
      setJoining(false);
    }
  }

  return (
    <div className="ws-page">
      <section className="ws-panel diary-intro">
        <div>
          <span className="ws-kicker">ОҚУЫҢДЫ РЕТТЕ</span>
          <h2>Сенің пәндерің мен тапсырмаларың</h2>
          <p className="ws-muted">
            Пәнге қосылып, тапсырмаларды орында және
            оқытушының кері байланысын бақыла.
          </p>
        </div>
        <span className="diary-intro-icon" aria-hidden="true">▦</span>
      </section>

      <section className="ws-panel">
        <h3>Пәнге қосылу</h3>

        <form className="diary-join-form" onSubmit={handleJoin}>
          <label className="ws-field">
            <span>Оқытушы берген 12 таңбалық код</span>
            <input
              name="join_code"
              value={code}
              onChange={(event) => {
                setCode(
                  event.target.value.replace(/\s/g, "").toUpperCase(),
                );
                setJoinError("");
                setJoinMessage("");
              }}
              placeholder="Мысалы: A1B2C3D4E5F6"
              minLength={12}
              maxLength={12}
              pattern="[A-Fa-f0-9]{12}"
              autoComplete="off"
              disabled={joining}
              required
            />
          </label>

          <button
            className="ws-button"
            type="submit"
            disabled={joining}
          >
            {joining ? "Қосылуда..." : "Пәнге қосылу ↗"}
          </button>
        </form>

        {joinError && (
          <div className="ws-notice ws-notice-error diary-notice" role="alert">
            {joinError}
          </div>
        )}

        {joinMessage && (
          <div className="ws-notice ws-notice-success diary-notice" role="status">
            {joinMessage}
          </div>
        )}
      </section>

      {coursesQuery.status === "loading" && (
        <div className="ws-panel ws-state" role="status">
          Пәндер жүктелуде…
        </div>
      )}

      {coursesQuery.status === "error" && (
        <div className="ws-panel ws-state">
          <p role="alert">{coursesQuery.error}</p>
          <button className="ws-button" onClick={coursesQuery.reload}>
            Қайта жүктеу
          </button>
        </div>
      )}

      {coursesQuery.status === "ready" && courses.length === 0 && (
        <div className="ws-panel diary-empty">
          <span aria-hidden="true">▦</span>
          <h3>Алғашқы пәніңе қосыл</h3>
          <p className="ws-muted">
            Оқытушыдан қосылу кодын алып, жоғарыдағы өріске енгіз.
          </p>
        </div>
      )}

      {coursesQuery.status === "ready" && selectedCourse && (
        <>
          <section className="diary-course-grid" aria-label="Пән таңдау">
            {courses.map((course) => (
              <button
                key={course.id}
                className={`diary-course ${
                  selectedCourse.id === course.id ? "is-selected" : ""
                }`}
                aria-pressed={selectedCourse.id === course.id}
                onClick={() => setSelectedId(course.id)}
              >
                <span className="diary-course-icon">▦</span>
                <strong>{course.title}</strong>
                <small>{course.teacher_name}</small>
              </button>
            ))}
          </section>

          <section className="ws-panel">
            <div className="ws-panel-heading">
              <div>
                <span className="ws-kicker">ТАҢДАЛҒАН ПӘН</span>
                <h3>{selectedCourse.title}</h3>
              </div>
              <button
                className="ws-secondary-button"
                onClick={assignmentsQuery.reload}
                disabled={assignmentsQuery.status === "loading"}
              >
                Жаңарту ↻
              </button>
            </div>

            {selectedCourse.description && (
              <p className="ws-muted">{selectedCourse.description}</p>
            )}

            {assignmentsQuery.status === "loading" && (
              <p className="ws-muted" role="status">
                Тапсырмалар жүктелуде…
              </p>
            )}

            {assignmentsQuery.status === "error" && (
              <p className="ws-error-text" role="alert">
                {assignmentsQuery.error}
              </p>
            )}

            {assignmentsQuery.status === "ready" && (
              <>
                <div className="diary-metrics">
                  <div>
                    <span>Тапсырмалар</span>
                    <strong>{assignments.length}</strong>
                  </div>
                  <div>
                    <span>Бағаланған</span>
                    <strong>{graded.length}</strong>
                  </div>
                  <div>
                    <span>Орташа балл</span>
                    <strong>{average}</strong>
                  </div>
                </div>

                <p className="diary-help">
                  Орташа балл осы пәннің бағаланған тапсырмалары
                  бойынша тең салмақпен есептеледі. Уақыт: UTC+5.
                </p>

                {assignments.length === 0 ? (
                  <p className="ws-muted">
                    Оқытушы әлі тапсырма жарияламаған.
                  </p>
                ) : (
                  <div className="diary-task-list">
                    {assignments.map((assignment) => {
                      const status = assignmentStatus(assignment);
                      const submission = assignment.my_submission;

                      return (
                        <Link
                          className="diary-task"
                          to={`/account/assignments/${assignment.id}`}
                          key={assignment.id}
                        >
                          <div>
                            <strong>{assignment.title}</strong>
                            <p>{formatDate(assignment.due_at)}</p>

                            {submission?.is_late && (
                              <small className="diary-late">
                                Кеш тапсырылған
                              </small>
                            )}
                          </div>

                          <div className="diary-task-result">
                            <span className={`diary-status ${status.type}`}>
                              {status.label}
                            </span>

                            <strong>
                              {submission?.score != null
                                ? `${submission.score} / 100`
                                : "Ашу ↗"}
                            </strong>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
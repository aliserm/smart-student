import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import useApiQuery from "../../hooks/useApiQuery";
import { api } from "../../services/api";
import { formatDate } from "../../utils/diary";

function GradeForm({ assignmentId, submission, onSaved }) {
  const { retry: refreshSession } = useAuth();

  const [score, setScore] = useState(
    submission.score?.toString() ?? "",
  );
  const [feedback, setFeedback] = useState(submission.feedback);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (pending) return;

    setError("");

    const numericScore = Number(score);

    if (
      score.trim() === "" ||
      !Number.isInteger(numericScore) ||
      numericScore < 0 ||
      numericScore > 100
    ) {
      setError("Баға 0–100 аралығындағы бүтін сан болуы керек.");
      return;
    }

    setPending(true);

    try {
      await api(
        `/assignments/${assignmentId}/submissions/${submission.student_id}/grade`,
        {
          method: "PUT",
          body: {
            score: numericScore,
            feedback,
            revision: submission.revision,
          },
        },
      );

      onSaved();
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
    <div className="teacher-columns">
      <section className="ws-panel">
        <div className="ws-panel-heading">
          <div>
            <span className="ws-kicker">СТУДЕНТТІҢ ЖАУАБЫ</span>
            <h3>{submission.student_name}</h3>
          </div>
          <span className="teacher-role">
            {submission.score != null
              ? `${submission.score} / 100`
              : "Тексерілуде"}
          </span>
        </div>

        <p className="ws-muted">
          {formatDate(submission.submitted_at)}
          {" · "}
          {submission.revision}-нұсқа
        </p>

        {submission.is_late && (
          <p className="teacher-late">Кеш тапсырылған</p>
        )}

        <pre className="teacher-answer">{submission.content}</pre>
      </section>

      <section className="ws-panel">
        <span className="ws-kicker">БАҒАЛАУ ЖӘНЕ КЕРІ БАЙЛАНЫС</span>
        <h3>Нәтижені сақтау</h3>

        <form onSubmit={handleSubmit}>
          <fieldset className="ws-form-fields" disabled={pending}>
            <label className="ws-field">
              <span>Баға — 0–100 балл</span>
              <input
                name="score"
                type="number"
                min={0}
                max={100}
                step={1}
                value={score}
                onChange={(event) => setScore(event.target.value)}
                placeholder="Мысалы: 90"
                required
              />
            </label>

            <label className="ws-field">
              <span>Студентке пікір</span>
              <textarea
                name="feedback"
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
                maxLength={2000}
                rows={7}
                placeholder="Не дұрыс орындалды? Нені жақсарту керек?"
              />
              <small>{feedback.length} / 2000 таңба</small>
            </label>

            {error && (
              <div className="ws-notice ws-notice-error" role="alert">
                {error}
              </div>
            )}

            <button
              className="ws-button"
              type="submit"
              disabled={pending}
            >
              {pending ? "Сақталуда..." : "Баға мен пікірді сақтау"}
            </button>
          </fieldset>
        </form>

        <p className="ws-muted">
          Басқа студентті таңдаудан немесе бетті жаңартудан
          бұрын өзгерістерді сақтаңыз.
        </p>
      </section>
    </div>
  );
}

function ReviewContent({ assignmentId }) {
  const taskQuery = useApiQuery(`/assignments/${assignmentId}`);
  const submissionsQuery = useApiQuery(
    `/assignments/${assignmentId}/submissions`,
  );

  const studentsQuery = useApiQuery(
    taskQuery.data
      ? `/courses/${taskQuery.data.course_id}/students`
      : null,
  );

  const [selectedId, setSelectedId] = useState("");
  const [message, setMessage] = useState("");

  const queries = [taskQuery, submissionsQuery, studentsQuery];
  const failed = queries.find((query) => query.status === "error");

  function reloadAll() {
    taskQuery.reload();
    submissionsQuery.reload();
    studentsQuery.reload();
    setMessage("");
  }

  if (failed) {
    return (
      <div className="ws-panel ws-state">
        <p role="alert">{failed.error}</p>
        <button className="ws-button" onClick={reloadAll}>
          Қайта жүктеу
        </button>
        <p>
          <Link className="ws-inline-link" to="/account">
            Пәндерге оралу
          </Link>
        </p>
      </div>
    );
  }

  if (queries.some((query) => query.status !== "ready")) {
    return (
      <div className="ws-panel ws-state" role="status">
        Тапсырма мен жауаптар жүктелуде…
      </div>
    );
  }

  const task = taskQuery.data;
  const submissions = submissionsQuery.data;
  const students = studentsQuery.data;

  const selected =
    submissions.find(
      (item) => item.student_id.toString() === selectedId,
    ) || submissions[0];

  const submittedIds = new Set(
    submissions.map((item) => item.student_id),
  );

  const waiting = students.filter(
    (student) => !submittedIds.has(student.id),
  );

  const gradedCount = submissions.filter(
    (item) => item.score != null,
  ).length;

  return (
    <div className="ws-page">
      <div className="teacher-toolbar">
        <Link className="ws-inline-link" to="/account">
          ← Пәндерге оралу
        </Link>
        <button className="ws-secondary-button" onClick={reloadAll}>
          Жауаптарды жаңарту ↻
        </button>
      </div>

      <section className="ws-panel">
        <span className="ws-kicker">ТАПСЫРМА</span>
        <h2 className="teacher-task-title">{task.title}</h2>
        <p className="ws-muted">
          Мерзімі: {formatDate(task.due_at)} · UTC+5
        </p>
        <p className="teacher-description">{task.description}</p>
      </section>

      <section className="ws-stats" aria-label="Тапсырма көрсеткіштері">
        <article className="ws-panel ws-stat">
          <span>Пән студенттері</span>
          <strong>{students.length}</strong>
          <p>Пәнге қосылған</p>
        </article>
        <article className="ws-panel ws-stat">
          <span>Жауап жіберген</span>
          <strong>{submissions.length}</strong>
          <p>Осы тапсырма бойынша</p>
        </article>
        <article className="ws-panel ws-stat">
          <span>Бағаланған</span>
          <strong>{gradedCount}</strong>
          <p>Бағасы сақталған</p>
        </article>
      </section>

      {message && (
        <div className="ws-notice ws-notice-success" role="status">
          {message}
        </div>
      )}

      {selected ? (
        <>
          <section className="ws-panel">
            <label className="ws-field">
              <span>Тексерілетін студент</span>
              <select
                value={selected.student_id}
                onChange={(event) => {
                  setSelectedId(event.target.value);
                  setMessage("");
                }}
              >
                {submissions.map((item) => (
                  <option key={item.student_id} value={item.student_id}>
                    {item.student_name}
                    {" — "}
                    {item.score != null
                      ? `${item.score} балл`
                      : "Бағаланбаған"}
                  </option>
                ))}
              </select>
            </label>
          </section>

          <GradeForm
            key={`${selected.student_id}:${selected.revision}:${selected.graded_at || ""}`}
            assignmentId={assignmentId}
            submission={selected}
            onSaved={() => {
              setMessage("Баға мен пікір сақталды.");
              submissionsQuery.reload();
            }}
          />
        </>
      ) : (
        <section className="ws-panel ws-state">
          Студенттер әлі жауап жібермеген.
        </section>
      )}

      {waiting.length > 0 && (
        <section className="ws-panel">
          <h3>Әлі тапсырмаған студенттер — {waiting.length}</h3>
          <div className="ws-tags">
            {waiting.map((student) => (
              <span key={student.id}>{student.full_name}</span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function TeacherReview() {
  const { assignmentId } = useParams();

  return (
    <ReviewContent
      key={assignmentId}
      assignmentId={assignmentId}
    />
  );
}
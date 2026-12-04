import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import useApiQuery from "../../hooks/useApiQuery";
import { api } from "../../services/api";
import { formatDate } from "../../utils/diary";
import "./Diary.css";

function AssignmentForm({ assignment, reload }) {
  const { retry: refreshSession } = useAuth();

  const [submission, setSubmission] = useState(
    assignment.my_submission,
  );
  const [content, setContent] = useState(
    assignment.my_submission?.content || "",
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const graded = submission?.score != null;
  const unchanged = content === (submission?.content || "");

  async function handleSubmit(event) {
    event.preventDefault();

    if (pending || graded || !content.trim()) return;

    setPending(true);
    setError("");
    setMessage("");

    try {
      const saved = await api(
        `/assignments/${assignment.id}/submission`,
        {
          method: "PUT",
          body: { content },
        },
      );

      setSubmission(saved);
      setMessage("Жауап жіберілді. Оқытушының тексеруін күтіңіз.");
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
      <div className="diary-page-toolbar">
        <Link className="ws-inline-link" to="/account/diary">
          ← Күнделікке оралу
        </Link>
        <button
          className="ws-secondary-button"
          onClick={reload}
          disabled={pending}
        >
          Қайта жүктеу ↻
        </button>
      </div>

      <section className="ws-panel">
        <span className="ws-kicker">ТАПСЫРМА</span>
        <h2 className="diary-task-title">{assignment.title}</h2>

        <p className="diary-deadline">
          Мерзімі: {formatDate(assignment.due_at)} · UTC+5
        </p>

        <div className="diary-description">
          {assignment.description}
        </div>
      </section>

      <Link
        className="ws-button tutor-task-button"
        to={`/account/tutor?assignment=${assignment.id}`}
      >
        ✦ AI-мен бірге түсіну
      </Link>

      <div className="diary-assignment-grid">
        <section className="ws-panel">
          <h3>Менің жауабым</h3>
          <p className="ws-muted">
            Шешіміңді және оны қалай орындағаныңды жаз.
          </p>

          <form onSubmit={handleSubmit}>
            <label className="ws-field">
              <span>Жауап мәтіні</span>
              <textarea
                className="diary-answer-input"
                name="content"
                value={content}
                onChange={(event) => {
                  setContent(event.target.value);
                  setMessage("");
                  setError("");
                }}
                placeholder="Жауабыңды осында енгіз..."
                rows={13}
                maxLength={20000}
                readOnly={graded}
                disabled={pending}
                required
              />
              <small>{content.length} / 20000 таңба</small>
            </label>

            {error && (
              <div className="ws-notice ws-notice-error diary-notice" role="alert">
                {error}
              </div>
            )}

            {message && (
              <div className="ws-notice ws-notice-success diary-notice" role="status">
                {message}
              </div>
            )}

            <div className="diary-submit-row">
              <button
                type="submit"
                className="ws-button"
                disabled={
                  pending || graded || !content.trim() || unchanged
                }
              >
                {pending
                  ? "Жіберілуде..."
                  : submission
                    ? "Жауапты жаңарту"
                    : "Жауапты жіберу ↗"}
              </button>
            </div>

            <p className="diary-help">
              {graded
                ? "Жауап бағаланған. Оны өзгерту жабылған."
                : "Бағаланғанға дейін жауапты жаңарта аласың."}
            </p>

            {!unchanged && !graded && (
              <p className="diary-late">
                Мәтінде әлі жіберілмеген өзгерістер бар.
                Қайта жүктесең, олар жоғалады.
              </p>
            )}
          </form>
        </section>

        <aside className="ws-stack">
          <section className="ws-panel">
            <span className="ws-kicker">НӘТИЖЕ</span>

            {graded ? (
              <>
                <div className="diary-score">
                  {submission.score}<span>/ 100</span>
                </div>
                <span className="diary-status graded">Бағаланған</span>
                <h3>Оқытушының пікірі</h3>
                <p className="diary-feedback">
                  {submission.feedback || "Пікір қалдырылмаған."}
                </p>
              </>
            ) : (
              <>
                <h3>
                  {submission ? "Тексерілуде" : "Әлі тапсырылмаған"}
                </h3>
                <p className="ws-muted">
                  {submission
                    ? "Оқытушы бағалағаннан кейін нәтиже осы жерде көрсетіледі."
                    : "Жауабыңды жазып, тексеруге жібер."}
                </p>
              </>
            )}
          </section>

          {submission && (
            <section className="ws-panel">
              <h3>Жіберу мәліметтері</h3>

              <dl className="ws-info-list">
                <div>
                  <dt>Уақыты</dt>
                  <dd>{formatDate(submission.submitted_at)}</dd>
                </div>
                <div>
                  <dt>Нұсқа</dt>
                  <dd>{submission.revision}</dd>
                </div>
                <div>
                  <dt>Мерзім</dt>
                  <dd className={submission.is_late ? "diary-late" : "ws-complete"}>
                    {submission.is_late ? "Кеш тапсырылған" : "Уақытында"}
                  </dd>
                </div>
              </dl>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function AssignmentPage() {
  const { assignmentId } = useParams();
  const query = useApiQuery(`/assignments/${assignmentId}`);

  if (query.status === "loading") {
    return (
      <div className="ws-panel ws-state" role="status">
        Тапсырма жүктелуде…
      </div>
    );
  }

  if (query.status === "error") {
    return (
      <div className="ws-panel ws-state">
        <p role="alert">{query.error}</p>
        <button className="ws-button" onClick={query.reload}>
          Қайта жүктеу
        </button>
        <p>
          <Link className="ws-inline-link" to="/account/diary">
            Күнделікке оралу
          </Link>
        </p>
      </div>
    );
  }

  if (!query.data) return null;

  return (
    <AssignmentForm
      key={query.data.id}
      assignment={query.data}
      reload={query.reload}
    />
  );
}
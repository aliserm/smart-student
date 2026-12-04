import React, { useState } from "react";
import {
  Link,
  useNavigate,
  useOutletContext,
  useSearchParams,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import useApiQuery from "../../hooks/useApiQuery";
import { api } from "../../services/api";

function StartForm({ assignmentId }) {
  const navigate = useNavigate();
  const { retry: refreshSession } = useAuth();

  const { refreshChats, pendingChatId } = useOutletContext();

  const assignmentQuery = useApiQuery(
    assignmentId ? `/assignments/${assignmentId}` : null,
  );

  const [title, setTitle] = useState("");
  const [consent, setConsent] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const assignment = assignmentQuery.data;

  const assignmentReady =
    !assignmentId || assignmentQuery.status === "ready";

  const disabled =
    creating || pendingChatId !== null || !assignmentReady;

  async function createChat(event) {
    event.preventDefault();

    if (disabled || !consent) return;

    setCreating(true);
    setError("");

    try {
      const chat = await api("/tutor/chats", {
        method: "POST",
        body: {
          title: title.trim() || "Жаңа әңгіме",
          assignment_id: assignmentId,
          consent: true,
        },
      });

      refreshChats();
      navigate(`/account/tutor/${chat.id}`);
    } catch (err) {
      if (err.status === 401) {
        refreshSession();
      } else {
        setError(err.message);
      }
    } finally {
      setCreating(false);
    }
  }

  return (
    <section className="tutor-start">
      <div className="tutor-emblem" aria-hidden="true">✦</div>
      <span className="ws-kicker">ЖЕКЕ AI ТӘЛІМГЕР</span>

      <h2>
        Түсінбеген жерің —
        <br />
        үйренудің бастамасы.
      </h2>

      <p className="tutor-start-description">
        Дайын жауаппен шектелмей, тапсырманы түсініп орындауға
        көмектесетін әңгіме баста.
      </p>

      {assignmentId && assignmentQuery.status === "loading" && (
        <p className="ws-muted" role="status">
          Тапсырма жүктелуде…
        </p>
      )}

      {assignmentId && assignmentQuery.status === "error" && (
        <div className="ws-notice ws-notice-error" role="alert">
          <p>{assignmentQuery.error}</p>
          <button
            className="ws-secondary-button"
            onClick={assignmentQuery.reload}
          >
            Қайта жүктеу
          </button>
        </div>
      )}

      {assignment && (
        <div className="tutor-context-card">
          <span className="ws-kicker">ОСЫ ТАПСЫРМАНЫ ТАЛДАЙМЫЗ</span>
          <h3>{assignment.title}</h3>
          <p>{assignment.description}</p>
          <Link
            className="ws-inline-link"
            to={`/account/assignments/${assignment.id}`}
          >
            Тапсырмаға оралу ↗
          </Link>
        </div>
      )}

      <form className="tutor-start-form" onSubmit={createChat}>
        {!assignmentId && (
          <label className="ws-field">
            <span>Әңгіме тақырыбы</span>
            <input
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              minLength={2}
              maxLength={150}
              placeholder="Мысалы: Python функцияларын түсіну"
              disabled={creating}
            />
            <small>Бос қалдыруға болады.</small>
          </label>
        )}

        <label className="tutor-consent">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            disabled={disabled}
            required
          />
          <span>
            Тапсырма мәтіні мен чат хабарламаларының Google Gemini
            сервисіне жіберілуіне келісемін.
          </span>
        </label>

        <p className="tutor-privacy-note">
          Тегін тарифте мазмұн Google өнімдерін жақсартуға
          қолданылуы мүмкін. Жеке және құпия мәліметтерді жазба.
        </p>

        {error && (
          <div className="ws-notice ws-notice-error" role="alert">
            {error}
          </div>
        )}

        <button
          className="ws-button"
          type="submit"
          disabled={disabled || !consent}
        >
          {creating ? "Әңгіме ашылуда..." : "Әңгімені бастау ↗"}
        </button>
      </form>
    </section>
  );
}

export default function TutorStart() {
  const [params] = useSearchParams();
  const value = params.get("assignment");

  if (value !== null && !/^[1-9]\d*$/.test(value)) {
    return (
      <div className="ws-panel ws-state">
        Тапсырма нөмірі дұрыс емес.
        <p>
          <Link className="ws-inline-link" to="/account/tutor">
            Жалпы әңгіме ашу
          </Link>
        </p>
      </div>
    );
  }

  const assignmentId = value === null ? null : Number(value);

  return (
    <StartForm
      key={value ?? "general"}
      assignmentId={assignmentId}
    />
  );
}
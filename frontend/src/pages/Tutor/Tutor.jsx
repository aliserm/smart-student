import React, { useState } from "react";
import {
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import useApiQuery from "../../hooks/useApiQuery";
import { formatDate } from "../../utils/diary";
import "./Tutor.css";

export default function Tutor() {
  const query = useApiQuery("/tutor/chats");
  const navigate = useNavigate();
  const location = useLocation();

  const [pendingChatId, setPendingChatId] = useState(null);
  const busy = pendingChatId !== null;

  return (
    <div className="tutor-shell">
      <aside className="tutor-history">
        <div className="tutor-history-heading">
          <span className="ws-kicker">СЕНІҢ ТӘЛІМГЕРІҢ</span>
          <h2>Бірге түсінейік.</h2>
          <p>
            Сұрақ қой. Ойлан. Келесі қадамды бірге тап.
          </p>
        </div>

        <button
          className="ws-button tutor-new-button"
          disabled={busy}
          onClick={() => navigate("/account/tutor")}
        >
          ＋ Жаңа әңгіме
        </button>

        <div className="tutor-history-label">
          <span>Әңгімелер</span>
          <button
            className="tutor-refresh"
            aria-label="Әңгімелерді жаңарту"
            disabled={busy || query.status === "loading"}
            onClick={query.reload}
          >
            ↻
          </button>
        </div>

        {query.status === "loading" && (
          <p className="ws-muted" role="status">Жүктелуде…</p>
        )}

        {query.status === "error" && (
          <p className="ws-error-text" role="alert">
            {query.error}
          </p>
        )}

        <div className="tutor-history-list">
          {(query.data || []).map((chat) => (
            <button
              key={chat.id}
              className={`tutor-history-item ${
                location.pathname === `/account/tutor/${chat.id}`
                  ? "is-active"
                  : ""
              }`}
              disabled={busy}
              onClick={() => navigate(`/account/tutor/${chat.id}`)}
            >
              <strong>{chat.title}</strong>
              <small>
                {chat.assignment_id ? "Тапсырма бойынша" : "Жалпы оқу"}
              </small>
              <time>{formatDate(chat.updated_at)}</time>
            </button>
          ))}
        </div>

        {query.status === "ready" && query.data.length === 0 && (
          <p className="ws-muted">
            Алғашқы әңгімең осы жерде сақталады.
          </p>
        )}
      </aside>

      <div className="tutor-workspace">
        <Outlet
          context={{
            refreshChats: query.reload,
            pendingChatId,
            setPendingChatId,
          }}
        />
      </div>
    </div>
  );
}
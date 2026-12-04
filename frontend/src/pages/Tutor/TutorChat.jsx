import React, {
  memo,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  useOutletContext,
  useParams,
} from "react-router-dom";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { useAuth } from "../../context/AuthContext";
import useApiQuery from "../../hooks/useApiQuery";
import { api } from "../../services/api";

const Message = memo(function Message({ message }) {
  const assistant = message.role === "assistant";

  return (
    <article className={`tutor-message ${assistant ? "ai" : "student"}`}>
      <span className="tutor-message-avatar" aria-hidden="true">
        {assistant ? "✦" : "С"}
      </span>

      <div className="tutor-message-body">
        <strong className="tutor-message-author">
          {assistant ? "AI тәлімгер" : "Сен"}
        </strong>

        {assistant ? (
          <div className="tutor-markdown">
            <Markdown
              remarkPlugins={[remarkGfm]}
              skipHtml
              components={{
                img: () => null,
                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {children}
                  </a>
                ),
              }}
            >
              {message.content}
            </Markdown>
          </div>
        ) : (
          <p className="tutor-student-text">{message.content}</p>
        )}
      </div>
    </article>
  );
});

function ChatBody({ initial, reload }) {
  const { retry: refreshSession } = useAuth();

  const {
    refreshChats,
    pendingChatId,
    setPendingChatId,
  } = useOutletContext();

  const [view, setView] = useState(initial);
  const [draft, setDraft] = useState("");
  const [pendingText, setPendingText] = useState("");
  const [error, setError] = useState("");

  const requestInFlight = useRef(false);
  const endRef = useRef(null);

  const busy = pendingChatId !== null;
  const waitingHere = pendingChatId === view.chat.id;
  const limitReached = view.chat.turn_count >= 40;

  useEffect(() => {
    endRef.current?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [view.messages.length, pendingText]);

  async function handleSend(event) {
    event.preventDefault();

    if (
      busy ||
      requestInFlight.current ||
      limitReached ||
      !draft.trim()
    ) {
      return;
    }

    const content = draft;

    requestInFlight.current = true;
    setPendingChatId(view.chat.id);
    setPendingText(content);
    setError("");

    try {
      const result = await api(
        `/tutor/chats/${view.chat.id}/messages`,
        {
          method: "POST",
          body: { content },
        },
      );

      setView((previous) => ({
        chat: result.chat,
        messages: [
          ...previous.messages,
          result.user_message,
          result.assistant_message,
        ],
      }));

      setDraft("");
      refreshChats();
    } catch (err) {
      if (err.status === 401) {
        refreshSession();
      } else {
        setError(err.message);
      }
    } finally {
      requestInFlight.current = false;
      setPendingText("");
      setPendingChatId(null);
    }
  }

  function handleKeyDown(event) {
    if (
      event.key === "Enter" &&
      (event.ctrlKey || event.metaKey) &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <section className="tutor-thread">
      <header className="tutor-thread-header">
        <div>
          <span className="ws-kicker">AI-МЕН БІРГЕ ҮЙРЕН</span>
          <h2>{view.chat.title}</h2>

          {view.chat.assignment_id && (
            <Link
              className="ws-inline-link"
              to={`/account/assignments/${view.chat.assignment_id}`}
            >
              Тапсырманы ашу ↗
            </Link>
          )}
        </div>

        <button
          className="tutor-refresh"
          onClick={reload}
          disabled={busy}
          aria-label="Диалог тарихын қайта жүктеу"
          title="Диалогты жаңарту"
        >
          ↻
        </button>
      </header>

      <div
        className="tutor-messages"
        role="log"
        aria-label="Оқу диалогы"
        aria-live="polite"
        aria-relevant="additions"
      >
        {view.messages.length === 0 && !pendingText && (
          <div className="tutor-chat-empty">
            <span aria-hidden="true">✦</span>
            <h3>Қай жерден бастаймыз?</h3>
            <p>
              Қай тақырып немесе тапсырманың қай бөлігі
              түсініксіз екенін жаз.
            </p>

            <div className="tutor-suggestions">
              {[
                "Тапсырманы қарапайым тілмен түсіндірші",
                "Қай қадамнан бастауым керек?",
                "Ұқсас мысалмен түсіндірші",
              ].map((text) => (
                <button
                  key={text}
                  disabled={busy}
                  onClick={() => setDraft(text)}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}

        {view.messages.map((message) => (
          <Message key={message.id} message={message} />
        ))}

        {pendingText && (
          <Message
            message={{
              role: "user",
              content: pendingText,
            }}
          />
        )}

        {waitingHere && (
          <div className="tutor-waiting" role="status">
            <span>✦</span>
            AI сұрағыңды талдап жатыр…
          </div>
        )}

        <div ref={endRef} />
      </div>

      {error && (
        <div className="tutor-chat-error" role="alert">
          {error} Мәтінің енгізу өрісінде сақталды.
        </div>
      )}

      <form className="tutor-compose" onSubmit={handleSend}>
        <label className="ws-field">
          <span>Тәлімгерге хабарлама</span>
          <textarea
            name="message"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={3000}
            rows={3}
            placeholder="Қай жерін түсінбедің? Не істеп көрдің?"
            disabled={busy || limitReached}
            required
          />
        </label>

        <div className="tutor-compose-bottom">
          <small>
            {draft.length} / 3000 · Ctrl+Enter — жіберу
          </small>
          <button
            className="ws-button"
            type="submit"
            disabled={busy || limitReached || !draft.trim()}
          >
            {waitingHere ? "Күте тұр…" : "Жіберу ↑"}
          </button>
        </div>

        <p className="tutor-footnote">
          {limitReached
            ? "Осы диалогтың шегіне жеттің. Жаңа әңгіме аш."
            : `Осы әңгімеде ${view.chat.turn_count} / 40 сұрақ. AI жауабын тексеріп, түсінбегеніңді нақтыла.`}
        </p>
      </form>
    </section>
  );
}

export default function TutorChat() {
  const { chatId } = useParams();
  const query = useApiQuery(`/tutor/chats/${chatId}`);

  if (query.status === "loading") {
    return (
      <div className="ws-panel ws-state" role="status">
        Әңгіме жүктелуде…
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
      </div>
    );
  }

  if (!query.data) return null;

  return (
    <ChatBody
      key={query.data.chat.id}
      initial={query.data}
      reload={query.reload}
    />
  );
}
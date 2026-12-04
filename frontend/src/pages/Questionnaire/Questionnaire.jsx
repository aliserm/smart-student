import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import useApiQuery from "../../hooks/useApiQuery";
import { api } from "../../services/api";
import { formatDate } from "../../utils/diary";
import "./Questionnaire.css";

const PAGE_SIZE = 6;

const colors = {
  practical: "#8ebdff",
  analytical: "#aa98ff",
  creative: "#e6a2d8",
  social: "#82e4c4",
  initiative: "#f0bd95",
  organization: "#e3d186",
};

function Results({ result, onRetake, justSaved }) {
  const leading = result.scores.filter((item) =>
    result.leading_categories.includes(item.category),
  );

  let heading = "Қызығушылықтарыңды зерттеуді жалғастыр";

  if (leading.length === result.scores.length) {
    heading = "Бағыттар бойынша көрсеткіштерің тең";
  } else if (leading.length === 1) {
    heading = leading[0].name;
  } else if (leading.length > 1) {
    heading = "Бірнеше бағыт қатар алда";
  }

  return (
    <div className="ws-page">
      {justSaved && (
        <div className="ws-notice ws-notice-success" role="status">
          Сауалнама нәтижесі сақталды.
        </div>
      )}

      <section className="survey-result-hero">
        <div>
          <span className="ws-kicker">СЕНІҢ ҚЫЗЫҒУШЫЛЫҚ КАРТАҢ</span>
          <h2>{heading}</h2>
          <p>
            Нәтиже осы сауалнамадағы жауаптарың бойынша есептелді.
            Қызығушылықтарың өзгерсе, сауалнаманы қайта өте аласың.
          </p>
        </div>
        <span className="survey-hero-icon" aria-hidden="true">◎</span>
      </section>

      <section className="ws-panel">
        <div className="ws-panel-heading">
          <div>
            <span className="ws-kicker">АЛТЫ БАҒЫТ БОЙЫНША</span>
            <h3>Қызығушылық көрсеткіштері</h3>
          </div>
          <span className="survey-index-badge">0–100 индекс</span>
        </div>

        <div className="survey-chart">
          {result.scores.map((item) => {
            const isLeading = result.leading_categories.includes(
              item.category,
            );

            return (
              <div className="survey-chart-row" key={item.category}>
                <div className="survey-chart-label">
                  <span>{item.name}</span>
                  <strong>{item.interest_index} / 100</strong>
                </div>

                <div
                  className="survey-bar"
                  role="meter"
                  aria-label={item.name}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={item.interest_index}
                >
                  <div
                    style={{
                      width: `${item.interest_index}%`,
                      background: colors[item.category] || "#aa98ff",
                    }}
                  />
                </div>

                {isLeading && (
                  <small className="survey-leading-label">
                    Осы жауаптардағы алдыңғы бағыт
                  </small>
                )}
              </div>
            );
          })}
        </div>

        <p className="survey-help">
          Индекс — осы сауалнама ішіндегі қызығушылық көрсеткіші.
          Ол мамандыққа жарамдылық ықтималдығы емес.
        </p>
      </section>

      <div className="survey-result-grid">
        <section className="ws-panel">
          <h3>Нені байқауға болады?</h3>

          {leading.length > 0 ? (
            <div className="ws-tags">
              {leading.map((item) => (
                <span key={item.category}>{item.name}</span>
              ))}
            </div>
          ) : (
            <p className="ws-muted">
              Жауаптарыңда айқын басым бағыт байқалмады.
              Өзіңе ұнайтын әрекеттерді тәжірибе арқылы зерттеп көр.
            </p>
          )}

          <p className="ws-muted">
            Бағыттардың ұпайлары тең болуы мүмкін.
            Бұл жағдайда бір бағытты міндетті түрде таңдау қажет емес.
          </p>
        </section>

        <section className="ws-panel">
          <span className="ws-kicker">ЖЕКЕ ДЕРЕКТЕРІҢМЕН БІРГЕ</span>
          <h3>Мақсатыңды да ескер</h3>
          <p className="ws-muted">
            Қызығушылықтарыңды профильдегі дағдыларыңмен,
            оқу нәтижелеріңмен және жеке мақсатыңмен салыстыр.
          </p>
          <Link className="ws-inline-link" to="/account/profile">
            Профильді қарау ↗
          </Link>
        </section>
      </div>

      <details className="ws-panel survey-calculation">
        <summary>Нәтиже қалай есептелді?</summary>

        <p className="ws-muted">
          Әр бағытта үш сұрақ бар. Жиналатын балл — 3-тен 15-ке дейін.
          Индекс мына формуламен есептеледі:
        </p>

        <code className="survey-formula">
          (жиналған балл − 3) / 12 × 100
        </code>

        <div className="survey-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Бағыт</th>
                <th>Балл</th>
                <th>Индекс</th>
              </tr>
            </thead>
            <tbody>
              {result.scores.map((item) => (
                <tr key={item.category}>
                  <td>{item.name}</td>
                  <td>{item.raw_score} / {item.max_score}</td>
                  <td>{item.interest_index}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <div className="survey-result-actions">
        <button className="ws-button" onClick={onRetake}>
          Сауалнаманы қайта өту ↗
        </button>
        <Link className="ws-secondary-button" to="/account">
          Кабинетке оралу
        </Link>
      </div>

      <p className="survey-help">
        Сақталған уақыты: {formatDate(result.completed_at)} · UTC+5.
        MVP үшін жасалған авторлық өзін-өзі бағалау сауалнамасы.
      </p>
    </div>
  );
}

function QuestionnaireContent({ schema, initialResult }) {
  const { retry: refreshSession } = useAuth();

  const [result, setResult] = useState(initialResult);
  const [editing, setEditing] = useState(!initialResult);
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [justSaved, setJustSaved] = useState(false);

  const stepHeadingRef = useRef(null);

  const total = schema.questions.length;
  const stepCount = Math.ceil(total / PAGE_SIZE);

  const currentQuestions = schema.questions.slice(
    step * PAGE_SIZE,
    (step + 1) * PAGE_SIZE,
  );

  const answeredCount = schema.questions.filter((question) =>
    [1, 2, 3, 4, 5].includes(answers[question.id]),
  ).length;

  const pageComplete = currentQuestions.every((question) =>
    [1, 2, 3, 4, 5].includes(answers[question.id]),
  );

  const isLastStep = step === stepCount - 1;
  const progress = Math.round((answeredCount / total) * 100);

  useEffect(() => {
    if (editing) {
      stepHeadingRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [step, editing]);

  function retake() {
    setAnswers({});
    setStep(0);
    setError("");
    setJustSaved(false);
    setEditing(true);
  }

  function chooseAnswer(questionId, value) {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: value,
    }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    if (!pageComplete) {
      setError("Осы кезеңдегі барлық сұраққа жауап бер.");
      return;
    }

    if (!isLastStep) {
      setStep((value) => value + 1);
      setError("");
      return;
    }

    if (answeredCount !== total) {
      setError("Барлық сұраққа жауап беру қажет.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const saved = await api("/questionnaire/me", {
        method: "PUT",
        body: {
          version: schema.version,
          answers: schema.questions.map((question) => ({
            question_id: question.id,
            value: answers[question.id],
          })),
        },
      });

      setResult(saved);
      setJustSaved(true);
      setEditing(false);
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

  if (!editing && result) {
    return (
      <Results
        result={result}
        onRetake={retake}
        justSaved={justSaved}
      />
    );
  }

  return (
    <div className="ws-page">
      <section className="survey-intro">
        <div>
          <span className="ws-kicker">ӨЗІҢЕ ЖАҚЫН БАҒЫТТАРДЫ ЗЕРТТЕ</span>
          <h2>{schema.title}</h2>
          <p>{schema.description}</p>
        </div>
        <div className="survey-question-count">
          <strong>{total}</strong>
          <span>сұрақ</span>
        </div>
      </section>

      <div className="survey-form-grid">
        <section className="ws-panel">
          <div className="survey-step-heading" ref={stepHeadingRef}>
            <div>
              <span className="ws-kicker">
                {step + 1} / {stepCount} КЕЗЕҢ
              </span>
              <h3>
                Қандай әрекеттер саған қызық?
              </h3>
            </div>
            <span className="survey-index-badge">
              {step * PAGE_SIZE + 1}–{Math.min(
                (step + 1) * PAGE_SIZE,
                total,
              )} сұрақ
            </span>
          </div>

          <form onSubmit={handleSubmit}>
            <fieldset className="survey-fields" disabled={saving}>
              {currentQuestions.map((question) => (
                <fieldset
                  className="survey-question"
                  key={question.id}
                >
                  <legend>
                    <span>{question.id.toString().padStart(2, "0")}</span>
                    {question.text}
                  </legend>

                  <div className="survey-options">
                    {schema.scale.map((option) => (
                      <label
                        className="survey-option"
                        key={option.value}
                      >
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          value={option.value}
                          checked={
                            answers[question.id] === option.value
                          }
                          onChange={() =>
                            chooseAnswer(question.id, option.value)
                          }
                          required
                        />
                        <span className="survey-option-content">
                          <b>{option.value}</b>
                          <small>{option.label}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}

              {error && (
                <div className="ws-notice ws-notice-error" role="alert">
                  {error}
                </div>
              )}

              <div className="survey-navigation">
                <button
                  className="ws-secondary-button"
                  type="button"
                  disabled={step === 0 || saving}
                  onClick={() => {
                    setStep((value) => value - 1);
                    setError("");
                  }}
                >
                  ← Артқа
                </button>

                <button
                  className="ws-button"
                  type="submit"
                  disabled={
                    saving ||
                    !pageComplete ||
                    (isLastStep && answeredCount !== total)
                  }
                >
                  {saving
                    ? "Сақталуда..."
                    : isLastStep
                      ? "Нәтижені көру ↗"
                      : "Келесі кезең →"}
                </button>
              </div>
            </fieldset>
          </form>
        </section>

        <aside className="survey-side">
          <section className="ws-panel">
            <span className="ws-kicker">ОРЫНДАЛУ БАРЫСЫ</span>
            <div className="survey-progress-number">
              {progress}<span>%</span>
            </div>

            <progress
              className="survey-progress"
              value={answeredCount}
              max={total}
              aria-label="Жауап берілген сұрақтар"
            />

            <p className="ws-muted" aria-live="polite">
              {total} сұрақтың {answeredCount}-іне жауап берілді.
            </p>

            <div className="survey-step-dots" aria-hidden="true">
              {Array.from({ length: stepCount }, (_, index) => (
                <span
                  className={
                    index === step
                      ? "current"
                      : index < step
                        ? "passed"
                        : ""
                  }
                  key={index}
                >
                  {index + 1}
                </span>
              ))}
            </div>
          </section>

          <section className="ws-panel survey-tip">
            <span className="ws-kicker">ӨЗ ОЙЫҢДЫ БЕЛГІЛЕ</span>
            <h3>Қабілет пен қызығушылықты ажырат</h3>
            <p className="ws-muted">
              Бір әрекетті әлі меңгермесең де, ол сені
              қызықтыруы мүмкін. Мұнда «қаншалықты жақсы
              орындаймын?» емес, «қаншалықты қызықтырады?»
              деген сұраққа жауап бер.
            </p>
          </section>

          {result && (
            <button
              className="ws-secondary-button"
              disabled={saving}
              onClick={() => {
                setEditing(false);
                setJustSaved(false);
              }}
            >
              Бұрынғы нәтижеге оралу
            </button>
          )}

          <p className="survey-help">
            Жаңа жауаптар соңғы кезеңдегі батырманы басқанда сақталады.
          </p>
        </aside>
      </div>
    </div>
  );
}

export default function Questionnaire() {
  const schemaQuery = useApiQuery("/questionnaire");
  const resultQuery = useApiQuery("/questionnaire/me");

  const queries = [schemaQuery, resultQuery];
  const failed = queries.find((query) => query.status === "error");

  function reload() {
    schemaQuery.reload();
    resultQuery.reload();
  }

  if (failed) {
    return (
      <section className="ws-panel ws-state">
        <p role="alert">{failed.error}</p>
        <button className="ws-button" onClick={reload}>
          Қайта жүктеу
        </button>
      </section>
    );
  }

  if (queries.some((query) => query.status !== "ready")) {
    return (
      <section className="ws-panel ws-state" role="status">
        Сауалнама жүктелуде…
      </section>
    );
  }

  return (
    <QuestionnaireContent
      key={schemaQuery.data.version}
      schema={schemaQuery.data}
      initialResult={resultQuery.data}
    />
  );
}
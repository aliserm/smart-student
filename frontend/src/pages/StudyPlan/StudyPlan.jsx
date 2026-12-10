import React, { useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import useApiQuery from "../../hooks/useApiQuery";
import { api } from "../../services/api";
import "./StudyPlan.css";

function StudyPlanCard({ plan }) {
  const { retry: refreshSession } = useAuth();
  const [steps, setSteps] = useState(plan.steps);
  const [savingPosition, setSavingPosition] = useState(null);
  const [error, setError] = useState("");

  const completedSteps = steps.filter((step) => step.completed).length;
  const progress = steps.length
    ? Math.round(completedSteps / steps.length * 100)
    : 0;

  async function changeStep(position, completed) {
    if (savingPosition !== null) return;

    setSavingPosition(position);
    setError("");

    try {
      const careerId = encodeURIComponent(plan.career_id);
      const savedStep = await api(
        `/study-plans/${careerId}/steps/${position}`,
        {
          method: "PATCH",
          body: { completed },
        },
      );

      setSteps((current) => current.map((step) => (
        step.position === savedStep.position ? savedStep : step
      )));
    } catch (err) {
      if (err.status === 401) {
        refreshSession();
      } else {
        setError(err.message);
      }
    } finally {
      setSavingPosition(null);
    }
  }

  return (
    <article className="ws-panel">
      <h3>{plan.career_title}</h3>

      <div className="ws-progress-summary">
        <div
          className="ws-progress-ring"
          style={{ "--percent": progress }}
          role="progressbar"
          aria-label={`${plan.career_title} жоспарының прогресі`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <span aria-hidden="true">{progress}%</span>
        </div>

        <div>
          <strong>Оқу барысы</strong>
          <p className="ws-muted" aria-live="polite">
            {completedSteps} / {steps.length} қадам орындалды
          </p>
        </div>
      </div>

      <ol className="study-plan-steps">
        {steps.map((step) => (
          <li key={step.position}>
            <label>
              <input
                type="checkbox"
                checked={step.completed}
                disabled={savingPosition !== null}
                onChange={(event) => changeStep(step.position, event.target.checked)}
              />
              <span>{step.text}</span>
            </label>
          </li>
        ))}
      </ol>

      {savingPosition !== null && (
        <p className="ws-muted" role="status">Сақталуда…</p>
      )}

      {error && (
        <p className="ws-notice ws-notice-error" role="alert">{error}</p>
      )}
    </article>
  );
}

export default function StudyPlan() {
  const { status, data, error, reload } = useApiQuery("/study-plans");

  if (status === "loading") {
    return (
      <div className="ws-panel ws-state" role="status">
        Оқу жоспарлары жүктелуде…
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="ws-panel ws-state">
        <p role="alert">{error}</p>
        <button className="ws-button" type="button" onClick={reload}>
          Қайта жүктеу
        </button>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <section className="ws-welcome">
        <div>
          <h2>Әзірге оқу жоспары жоқ</h2>
          <p>Мансап навигаторынан бағыт таңдап, оның оқу жоспарын сақта.</p>
          <Link className="ws-button" to="/account/career">
            Мансап навигаторына өту
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="ws-page">
      {data.map((plan) => (
        <StudyPlanCard key={plan.career_id} plan={plan} />
      ))}

      <div>
        <Link className="ws-secondary-button" to="/account/career">
          Басқа бағытты қарау
        </Link>
      </div>
    </div>
  );
}
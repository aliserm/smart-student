import React, { useId, useState } from "react";
import { Link } from "react-router-dom";

import useApiQuery from "../../hooks/useApiQuery";
import "./Career.css";

import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";

const number = new Intl.NumberFormat("kk-KZ", {
  maximumFractionDigits: 2,
});

function formatScore(score) {
  return score == null ? "Дерек жоқ" : `${number.format(score)} / 100`;
}

function TextList({ items, ordered = false }) {
  const List = ordered ? "ol" : "ul";

  return (
    <List className="career-list">
      {items.map((item) => <li key={item}>{item}</li>)}
    </List>
  );
}

function SavePlanButton({ careerId }) {
  const { retry: refreshSession } = useAuth();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function savePlan() {
    if (saving) return;

    setSaving(true);
    setError("");

    try {
      await api("/study-plans", {
        method: "POST",
        body: { career_id: careerId },
      });

      setSaved(true);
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

  return (
    <div className="career-plan-action">
      {saved ? (
        <Link className="ws-secondary-button" to="/account/study-plan">
          Оқу жоспарын ашу
        </Link>
      ) : (
        <button
          className="ws-button"
          type="button"
          onClick={savePlan}
          disabled={saving}
        >
          {saving ? "Сақталуда…" : "Жоспарды сақтау"}
        </button>
      )}

      {error && (
        <p className="ws-notice ws-notice-error" role="alert">{error}</p>
      )}
    </div>
  );
}

function CareerCard({ career }) {
  return (
    <article className="ws-panel career-card">
      <header>
        <span className="career-rank">{career.rank}-орын</span>
        <h3>{career.title}</h3>
        <p>{career.description}</p>
      </header>

      <dl className="career-metrics">
        <div>
          <dt>Сәйкестік индексі</dt>
          <dd>{formatScore(career.match_index)}</dd>
        </div>
        <div>
          <dt>Деректердің қамтылуы</dt>
          <dd>{career.data_coverage}%</dd>
        </div>
      </dl>

      <details className="career-card-details">
        <summary>Ұсыныстың себебі</summary>

        {career.reasons.length > 0 ? (
          <TextList items={career.reasons} />
        ) : (
          <p>Қолдағы деректерден бұл бағытпен айқын сәйкестік табылмады.</p>
        )}

        <dl className="career-components">
          {career.components.map((component) => (
            <div key={component.key}>
              <dt>{component.label}</dt>
              <dd>
                {formatScore(component.score)}
                {component.score !== null && (
                  <small>
                    Есептеудегі салмағы {number.format(component.effective_weight)}%
                  </small>
                )}
              </dd>
            </div>
          ))}
        </dl>

        {career.grade_evidence.length > 0 && (
          <>
            <h4>Есепке алынған пәндер</h4>
            <ul className="career-list">
              {career.grade_evidence.map((grade) => (
                <li key={grade.course_id}>
                  {grade.title} · {formatScore(grade.average_score)}
                  {" "}({grade.graded_count} бағаланған тапсырма)
                </li>
              ))}
            </ul>
          </>
        )}

        {career.skills_to_learn.length > 0 && (
          <>
            <h4>Үйренуге болатын дағдылар</h4>
            <div className="ws-tags">
              {career.skills_to_learn.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          </>
        )}

        <h4>Келесі қадамдар</h4>
        <TextList items={career.next_steps} ordered />
      </details>
      <SavePlanButton careerId={career.id} />
    </article>
  );
}

function CareerSelect({ label, careers, value, excluded, onChange }) {
  const selectId = useId();

  return (
    <div className="ws-field">
      <label htmlFor={selectId}>{label}</label>
      <select
        id={selectId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {careers.map(({ id, title }) => (
          <option key={id} value={id} disabled={id === excluded}>
            {title}
          </option>
        ))}
      </select>
    </div>
  );
}

function CareerComparison({ careers }) {
  const [firstId, setFirstId] = useState(careers[0].id);
  const [secondId, setSecondId] = useState(careers[1].id);
  const first = careers.find((career) => career.id === firstId);
  const second = careers.find((career) => career.id === secondId);

  const rows = [
    ["Сәйкестік индексі", formatScore(first.match_index), formatScore(second.match_index)],
    ["Деректердің қамтылуы", `${first.data_coverage}%`, `${second.data_coverage}%`],
    ...first.components.map(({ key, label, score }) => [
      label,
      formatScore(score),
      formatScore(second.components.find((component) => component.key === key)?.score),
    ]),
    [
      "Үйренуге болатын дағдылар",
      first.skills_to_learn.join(", ") || "—",
      second.skills_to_learn.join(", ") || "—",
    ],
  ];

  return (
    <details className="ws-panel career-disclosure">
      <summary id="career-compare-heading">Бағыттарды салыстыру</summary>

      <div className="career-selects">
        <CareerSelect
          label="Бірінші бағыт"
          careers={careers}
          value={firstId}
          excluded={secondId}
          onChange={setFirstId}
        />
        <CareerSelect
          label="Екінші бағыт"
          careers={careers}
          value={secondId}
          excluded={firstId}
          onChange={setSecondId}
        />
      </div>

      <table className="career-table" aria-labelledby="career-compare-heading">
        <thead>
          <tr>
            <th scope="col">Көрсеткіш</th>
            <th scope="col">{first.title}</th>
            <th scope="col">{second.title}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, firstValue, secondValue]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{firstValue}</td>
              <td>{secondValue}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function InputLinks() {
  return (
    <div className="ws-form-actions">
      <Link className="ws-button" to="/account/questionnaire">
        Сауалнамаға өту
      </Link>
      <Link className="ws-secondary-button" to="/account/profile">
        Профильді толықтыру
      </Link>
    </div>
  );
}

export default function Career() {
  const { status, data, error, reload } = useApiQuery("/career/recommendations");

  if (status === "loading") {
    return (
      <div className="ws-panel ws-state" role="status">
        Мансап ұсыныстары жүктелуде…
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

  const { recommendations, missing_inputs: missingInputs, notes } = data;

  return (
    <div className="ws-page career-page">
      {data.status === "needs_data" ? (
        <section className="ws-welcome">
          <div>
            <h2>Ұсыныс алу үшін қызығушылығыңды көрсет</h2>
            <p>Сауалнамадан өт немесе профильге қызығушылықтарыңды қос.</p>
            <InputLinks />
          </div>
        </section>
      ) : (
        <section className="career-results" aria-labelledby="career-results-heading">
          <h2 id="career-results-heading">Саған ұсынылған бағыттар</h2>
          {recommendations.length > 1 && (
            <CareerComparison careers={recommendations} />
          )}

          {recommendations.length > 0 ? (
            <div className="career-grid">
              {recommendations.map((career) => (
                <CareerCard key={career.id} career={career} />
              ))}
            </div>
          ) : (
            <p className="ws-muted">Әзірге ұсыныстар жоқ.</p>
          )}
        </section>
      )}

      {missingInputs.length > 0 && (
        <details className="ws-panel career-disclosure">
          <summary>Есептеуге жетіспейтін деректер</summary>
          <TextList items={missingInputs} />
          {data.status === "ready" && <InputLinks />}
        </details>
      )}

      {notes.length > 0 && (
        <details className="ws-panel career-disclosure">
          <summary>Ұсыныстар қалай есептеледі?</summary>
          <TextList items={notes} />
        </details>
      )}
    </div>
  );
}
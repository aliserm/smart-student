import React from "react";
import { Link, useOutletContext } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const { profile } = useOutletContext();

  const checklist = [
    ["Оқу орны", Boolean(profile.institution)],
    ["Оқу бағыты", Boolean(profile.study_program)],
    ["Курс", profile.study_year !== null],
    ["Қызығушылықтар", profile.interests.length > 0],
    ["Дағдылар", profile.skills.length > 0],
    ["Жеке мақсат", Boolean(profile.goal)],
  ];

  return (
    <div className="ws-page">
      <section className="ws-welcome">
        <div>
          <span className="ws-kicker">БҮГІНГІ ҚАДАМ — ЕРТЕҢГІ МҮМКІНДІК</span>
          <h2>Сәлем, {user.full_name}!</h2>
          <p>
            Өзің туралы мәліметтерді толықтыр.
            Олар оқу және мансап бағытыңды таңдауға негіз болады.
          </p>
          <Link to="/account/profile" className="ws-button">
            Профильді толықтыру ↗
          </Link>
        </div>

        <div className="ws-welcome-symbol" aria-hidden="true">✦</div>
      </section>

      <section className="ws-stats" aria-label="Профиль көрсеткіштері">
        <article className="ws-panel ws-stat">
          <span>Профильдің толтырылуы</span>
          <strong>{profile.completion_percent}<small>%</small></strong>
          <p>Алты негізгі өріс бойынша</p>
        </article>

        <article className="ws-panel ws-stat">
          <span>Қызығушылықтар</span>
          <strong>{profile.interests.length}</strong>
          <p>Өзің көрсеткен бағыттар</p>
        </article>

        <article className="ws-panel ws-stat">
          <span>Дағдылар</span>
          <strong>{profile.skills.length}</strong>
          <p>Өзің көрсеткен дағдылар</p>
        </article>
      </section>

      <div className="ws-dashboard-grid">
        <section className="ws-panel">
          <div className="ws-panel-heading">
            <div>
              <span className="ws-kicker">ӨЗІҢДІ ТАНЫ</span>
              <h3>Сенің профилің</h3>
            </div>
            <Link className="ws-inline-link" to="/account/profile">
              Өзгерту ↗
            </Link>
          </div>

          <div className="ws-progress-summary">
            <div
              className="ws-progress-ring"
              style={{ "--percent": profile.completion_percent }}
              role="progressbar"
              aria-label="Профильдің толтырылуы"
              aria-valuenow={profile.completion_percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span>{profile.completion_percent}%</span>
            </div>
            <div>
              <strong>
                {profile.completion_percent === 100
                  ? "Профилің толық!"
                  : "Әр мәлімет маңызды"}
              </strong>
              <p className="ws-muted">
                Бұл көрсеткіш үлгеріміңді емес,
                профильдің толтырылуын көрсетеді.
              </p>
            </div>
          </div>

          <div className="ws-checklist">
            {checklist.map(([label, complete]) => (
              <div key={label}>
                <span>{label}</span>
                <span className={complete ? "ws-complete" : "ws-muted"}>
                  {complete ? "✓ Толтырылған" : "Толтырылмаған"}
                </span>
              </div>
            ))}
          </div>
        </section>

        <div className="ws-stack">
          <section className="ws-panel ws-goal">
            <span className="ws-kicker">БАҒЫТЫҢДЫ АНЫҚТА</span>
            <h3>Менің мақсатым</h3>
            <p>
              {profile.goal ||
                "Қандай білім алғың келеді? Қандай жобаны жасағың келеді? Алғашқы мақсатыңды жаз."}
            </p>
            <Link className="ws-inline-link" to="/account/profile">
              Мақсатты өзгерту ↗
            </Link>
          </section>

          <section className="ws-panel">
            <h3>Оқу ақпараты</h3>
            <dl className="ws-info-list">
              <div>
                <dt>Оқу орны</dt>
                <dd>{profile.institution || "Көрсетілмеген"}</dd>
              </div>
              <div>
                <dt>Бағыт</dt>
                <dd>{profile.study_program || "Көрсетілмеген"}</dd>
              </div>
              <div>
                <dt>Курс</dt>
                <dd>
                  {profile.study_year
                    ? `${profile.study_year}-курс`
                    : "Көрсетілмеген"}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <section className="ws-panel">
        <div className="ws-panel-heading">
          <h3>Қызығушылықтарым</h3>
          <div className="ws-form-actions">
            <Link to="/account/profile" className="ws-button">
              Профильді толықтыру ↗
            </Link>

            <Link to="/account/career" className="ws-secondary-button">
              Мансап ұсыныстарын көру
            </Link>
          </div>
        </div>

        {profile.interests.length > 0 ? (
          <div className="ws-tags">
            {profile.interests.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        ) : (
          <p className="ws-muted">
            Өзіңе ұнайтын салалар мен әрекеттерді профильге қос.
          </p>
        )}
      </section>
    </div>
  );
}
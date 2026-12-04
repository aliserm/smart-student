import React, { useState } from "react";
import "./Home.css";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const previews = [
  {
    id: "tutor",
    label: "AI тәлімгер",
    title: "Жауапты жаттама. Мағынасын түсін.",
    text: "Тапсырманы бірге талдап, шешімге қадамдап кел.",
  },
  {
    id: "diary",
    label: "Күнделік",
    title: "Оқу барысы — бір қарағанда.",
    text: "Пәндеріңді, бағаларыңды және тапсырмаларыңды бақыла.",
  },
  {
    id: "career",
    label: "Мансап",
    title: "Қызығушылығыңды бағытқа айналдыр.",
    text: "Мүмкін бағыттарды зерттеп, келесі қадамыңды анықта.",
  },
];

const features = [
  {
    number: "01",
    type: "purple",
    symbol: "✦",
    title: "Түсінуге көмектесетін AI",
    text: "Қарапайым түсіндірме, бағыттайтын сұрақтар және қатені талдау.",
    tags: ["Қадамдап үйрену", "Кері байланыс"],
  },
  {
    number: "02",
    type: "mint",
    symbol: "▦",
    title: "Жинақы оқу кеңістігі",
    text: "Пәндер, тапсырмалар және бағалар арқылы оқу барысын бақылау.",
    tags: ["Онлайн күнделік", "Үлгерім"],
  },
  {
    number: "03",
    type: "peach",
    symbol: "↗",
    title: "Өзіңе жақын мансап",
    text: "Қызығушылықтарың, дағдыларың және үлгерімің негізіндегі ұсыныстар.",
    tags: ["Бағыт таңдау", "Жеке жоспар"],
  },
];

const questions = [
  {
    question: "AI тапсырманың дайын жауабын бере ме?",
    answer:
      "Негізгі мақсат — түсінуге көмектесу. Тәлімгер алдымен сұрақтар мен ишаралар береді, қажет кезде шешу жолын қадамдап түсіндіреді.",
  },
  {
    question: "Мансап бағытын тек бағалар анықтай ма?",
    answer:
      "Бағалармен бірге қызығушылықтар, дағдылар және студенттің мақсаттары ескеріледі. Ұсыныс студенттің таңдауын шектемейді.",
  },
  {
    question: "Қазір бұл бетте нені көруге болады?",
    answer:
      "Қазір платформаның бастапқы интерфейсі мен интерактивті демосы дайындалып жатыр. Тіркелу, нақты күнделік және AI байланысы келесі кезеңдерде қосылады.",
  },
];

function TutorPreview() {
  const [answer, setAnswer] = useState(null);

  return (
    <div className="tutor-preview">
      <div className="message student-message">
        <span>Студент</span>
        <p>2x + 6 = 14 теңдеуін қалай шығарамын?</p>
      </div>

      <div className="message ai-message">
        <span>✦ AI тәлімгер</span>
        <p>
          Алдымен x бар мүшені жеке қалдырайық.
          Екі жақтан да 6-ны азайтсақ, не шығады?
        </p>
      </div>

      <div className="answer-options" aria-label="Жауап нұсқалары">
        <button
          className={answer === "correct" ? "selected-answer" : ""}
          onClick={() => setAnswer("correct")}
        >
          2x = 8
        </button>
        <button
          className={answer === "wrong" ? "wrong-answer" : ""}
          onClick={() => setAnswer("wrong")}
        >
          2x = 20
        </button>
      </div>

      <div className="tutor-feedback" aria-live="polite">
        {answer === null && "Жауапты таңдап көр ↑"}
        {answer === "wrong" &&
          "Оң жақтан да 6-ны азайтамыз: 14 − 6. Тағы байқап көр."}
        {answer === "correct" &&
          "Дұрыс! 2x = 8. Екі жақты 2-ге бөлсек, x = 4."}
      </div>

      <p className="preview-note">
        Алдын ала жазылған диалог. Нақты AI әлі қосылған жоқ.
      </p>
    </div>
  );
}

function DiaryPreview() {
  const subjects = [
    { name: "Бағдарламалау", grade: 92 },
    { name: "Математика", grade: 85 },
    { name: "Ағылшын тілі", grade: 88 },
  ];

  return (
    <div className="diary-preview">
      <div className="mini-heading">
        <div>
          <span className="small-label">ОҚУ ҮЛГЕРІМІ</span>
          <h4>Сенің пәндерің</h4>
        </div>
        <span className="soft-badge">100 балдық шкала</span>
      </div>

      {subjects.map((subject) => (
        <div className="subject-row" key={subject.name}>
          <div className="subject-info">
            <span>{subject.name}</span>
            <strong>{subject.grade}</strong>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label={subject.name}
            aria-valuenow={subject.grade}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div style={{ width: `${subject.grade}%` }} />
          </div>
        </div>
      ))}

      <div className="assignment-example">
        <span className="assignment-icon">↳</span>
        <div>
          <strong>Python: циклдер</strong>
          <p>Тақырыпты AI тәлімгермен бірге талдау</p>
        </div>
      </div>

      <p className="preview-note">
        Бағалар мен тапсырма — үлгі деректер.
      </p>
    </div>
  );
}

function CareerPreview() {
  return (
    <div className="career-preview">
      <span className="soft-badge">Бағыт мысалы</span>
      <h4>Data Analyst</h4>
      <p className="career-description">
        Деректерден заңдылық тауып, шешім қабылдауға
        көмектесетін маман.
      </p>

      <div className="skill-tags">
        <span>Аналитика</span>
        <span>Python</span>
        <span>SQL</span>
      </div>

      <div className="career-reason">
        <span>Неге осы бағыт?</span>
        <p>
          Мысалдағы студент математика мен бағдарламалауға
          қызығады, деректермен жұмыс істеуді ұнатады.
        </p>
      </div>

      <div className="career-next">
        <span>Келесі қадам</span>
        <strong>SQL негіздері → шағын талдау жобасы</strong>
      </div>

      <p className="preview-note">
        Бұл жеке ұсыныс емес, интерфейс мысалы.
      </p>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();

  const [activePreview, setActivePreview] = useState("tutor");
  const [menuOpen, setMenuOpen] = useState(false);

  const active = previews.find((item) => item.id === activePreview);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="home-page" id="top">
      <header className="site-header">
        <div className="container header-inner">
          <a
            href="#top"
            className="brand"
            aria-label="Smart Student — басты бет"
            onClick={closeMenu}
          >
            <span className="brand-mark">S<span /></span>
            <span>
              Smart Student
              <small>AI & Career Navigator</small>
            </span>
          </a>

          <button
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            aria-label={menuOpen ? "Мәзірді жабу" : "Мәзірді ашу"}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          <nav
            id="main-navigation"
            className={`main-navigation ${menuOpen ? "is-open" : ""}`}
            aria-label="Негізгі мәзір"
          >
            <a href="#features" onClick={closeMenu}>Мүмкіндіктер</a>
            <a href="#how-it-works" onClick={closeMenu}>Қалай жұмыс істейді?</a>
            <a href="#faq" onClick={closeMenu}>Сұрақтар</a>
            {user ? (
              <Link
                to="/account"
                className="button button-small"
                onClick={closeMenu}
              >
                Аккаунтым ↗
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={closeMenu}>
                  Кіру
                </Link>

                <Link
                  to="/register"
                  className="button button-small"
                  onClick={closeMenu}
                >
                  Тіркелу ↗
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="hero container">
          <div className="hero-copy">
            <div className="hero-label">
              <span />
              ОҚУЫҢНАН — ӨЗ БАҒЫТЫҢА
            </div>

            <h1>
              Бүгін түсін.
              <br />
              Ертең <span>өз жолыңды</span> тап.
            </h1>

            <p className="hero-description">
              Сабақты түсінуге көмектесетін AI тәлімгер.
              Оқуыңды реттейтін күнделік. Қабілетіңді
              бағытқа айналдыратын мансап навигаторы.
            </p>

            <div className="hero-actions">
              <a className="button" href="#platform-demo">
                Платформаны зерттеу <span>↗</span>
              </a>
              <a className="text-link" href="#how-it-works">
                Қалай жұмыс істейді? <span>↓</span>
              </a>
            </div>

            <div className="hero-principles">
              <span>✦ Қадамдап үйрену</span>
              <span>◎ Өзіңе сай бағыт</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />

            <div className="visual-note note-top">
              <span className="note-symbol">✦</span>
              <div>
                <strong>Түсінуден басталады</strong>
                <small>Әр сұрақ — жаңа қадам</small>
              </div>
            </div>

            <div className="journey-card">
              <div className="journey-top">
                <span className="small-label">СЕНІҢ ДАМУ ЖОЛЫҢ</span>
                <span className="soft-badge">Концепт</span>
              </div>

              <div className="journey-title">
                <div className="journey-avatar">↗</div>
                <div>
                  <h2>Мүмкіндігіңді аш</h2>
                  <p>Өзіңе сай қарқынмен</p>
                </div>
              </div>

              <div className="journey-steps">
                <div className="journey-step">
                  <span className="journey-dot">01</span>
                  <div>
                    <strong>Өзіңді таны</strong>
                    <p>Қызығушылықтар мен дағдылар</p>
                  </div>
                </div>
                <div className="journey-step">
                  <span className="journey-dot">02</span>
                  <div>
                    <strong>Түсініп үйрен</strong>
                    <p>AI тәлімгермен бірге</p>
                  </div>
                </div>
                <div className="journey-step">
                  <span className="journey-dot">03</span>
                  <div>
                    <strong>Бағытыңды таңда</strong>
                    <p>Мақсат пен жеке оқу жоспары</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="visual-note note-bottom">
              <span className="note-symbol mint-symbol">↗</span>
              <div>
                <strong>Кішкентай қадам. Үлкен мүмкіндік.</strong>
                <small>Өз қарқыныңмен алға жылжы</small>
              </div>
            </div>
          </div>
        </section>

        <section className="features-section section-space" id="features">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="section-label">БІРТҰТАС ОҚУ КЕҢІСТІГІ</span>
                <h2>Оқу мен болашақтың байланысы.</h2>
              </div>
              <p>
                Білім алу, үлгерімді бақылау және бағыт
                таңдау бір-бірін толықтырады.
              </p>
            </div>

            <div className="feature-grid">
              {features.map((feature) => (
                <article
                  className={`feature-card ${feature.type}`}
                  key={feature.number}
                >
                  <div className="feature-top">
                    <span className="feature-symbol" aria-hidden="true">
                      {feature.symbol}
                    </span>
                    <span className="feature-number">{feature.number}</span>
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                  <div className="feature-tags">
                    {feature.tags.map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="container section-space" id="platform-demo">
          <div className="section-heading">
            <div>
              <span className="section-label">ПЛАТФОРМАҒА КӨЗ ЖҮГІРТ</span>
              <h2>Ішінде не бар?</h2>
            </div>
            <p>
              Үш бөлімді ауыстырып көр.
              Барлық деректер — көрсетуге арналған үлгілер.
            </p>
          </div>

          <div className="demo-layout">
            <div className="demo-description">
              <div className="preview-switcher" aria-label="Демо бөлімдері">
                {previews.map((preview) => (
                  <button
                    key={preview.id}
                    className={
                      activePreview === preview.id ? "active" : ""
                    }
                    aria-pressed={activePreview === preview.id}
                    onClick={() => setActivePreview(preview.id)}
                  >
                    {preview.label}
                  </button>
                ))}
              </div>

              <h3>{active.title}</h3>
              <p>{active.text}</p>

              <div className="demo-disclaimer">
                <span>i</span>
                <p>
                  Интерактивті демо. Нақты деректермен жұмыс
                  және AI байланысы келесі кезеңдерде қосылады.
                </p>
              </div>
            </div>

            <div className="demo-window">
              <div className="window-toolbar">
                <div className="window-dots" aria-hidden="true">
                  <i /><i /><i />
                </div>
                <span>Smart Student / {active.label}</span>
                <span className="demo-badge">ДЕМО</span>
              </div>

              <div className="window-content">
                {activePreview === "tutor" && <TutorPreview />}
                {activePreview === "diary" && <DiaryPreview />}
                {activePreview === "career" && <CareerPreview />}
              </div>
            </div>
          </div>
        </section>

        <section className="container section-space" id="how-it-works">
          <div className="section-heading">
            <div>
              <span className="section-label">ҚАРАПАЙЫМ БАСТАУ</span>
              <h2>Үш қадам — бір бағыт.</h2>
            </div>
            <p>Платформаның жоспарланған пайдаланушы жолы.</p>
          </div>

          <div className="process-grid">
            <article>
              <span className="process-number">01 / ТАНЫСУ</span>
              <h3>Профиліңді толтыр</h3>
              <p>
                Оқу бағытыңды, қызығушылықтарыңды және
                мақсаттарыңды көрсет.
              </p>
            </article>
            <article>
              <span className="process-number">02 / ДАМУ</span>
              <h3>Түсініп оқы</h3>
              <p>
                Тапсырмаларды AI тәлімгермен талдап,
                оқу барысыңды күнделіктен бақыла.
              </p>
            </article>
            <article>
              <span className="process-number">03 / БАҒЫТ</span>
              <h3>Жоспарыңды құр</h3>
              <p>
                Ұсынылған бағыттарды зерттеп, өзіңе
                қажетті дағдыларды дамытуға кіріс.
              </p>
            </article>
          </div>
        </section>

        <section className="container section-space faq-section" id="faq">
          <div>
            <span className="section-label">СҰРАҒЫҢ БАР МА?</span>
            <h2>Алдымен осыдан баста.</h2>
          </div>

          <div className="faq-list">
            {questions.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>Smart Student AI</strong>
            <p>Түсініп оқы. Саналы таңда.</p>
          </div>
          <span>Әзірленіп жатқан MVP · Қазақ тілінде</span>
          <a href="#top">Жоғарыға ↑</a>
        </div>
      </footer>
    </div>
  );
}
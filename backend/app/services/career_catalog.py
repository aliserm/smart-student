WEIGHTS = {
    "survey": 35,
    "interests": 20,
    "skills": 20,
    "grades": 15,
    "education": 5,
    "goal": 5,
}

LABELS = {
    "survey": "Сауалнама",
    "interests": "Қызығушылықтар",
    "skills": "Көрсетілген дағдылар",
    "grades": "Қатысты пәндердің бағалары",
    "education": "Оқу бағыты",
    "goal": "Жеке мақсат",
}

INTERESTS = {
    "data": {
        "name": "Деректерді талдау",
        "aliases": ["деректерді талдау", "аналитика", "data analysis", "анализ данных"],
    },
    "coding": {
        "name": "Бағдарламалау",
        "aliases": ["бағдарламалау", "программирование", "programming", "python", "код жазу"],
    },
    "math": {
        "name": "Математика және логика",
        "aliases": ["математика", "статистика", "логика", "mathematics", "statistics"],
    },
    "design": {
        "name": "Дизайн және шығармашылық",
        "aliases": ["дизайн", "design", "шығармашылық", "сурет салу", "творчество"],
    },
    "people": {
        "name": "Адамдармен жұмыс",
        "aliases": ["адамдармен жұмыс", "коммуникация", "қарым-қатынас", "communication"],
    },
    "teaching": {
        "name": "Оқыту және түсіндіру",
        "aliases": ["оқыту", "педагогика", "teaching", "education", "түсіндіру"],
    },
    "business": {
        "name": "Бизнес және бастама",
        "aliases": ["бизнес", "business", "кәсіпкерлік", "менеджмент", "көшбасшылық"],
    },
    "organization": {
        "name": "Ұйымдастыру",
        "aliases": ["ұйымдастыру", "жоспарлау", "planning", "жобаны басқару"],
    },
    "hardware": {
        "name": "Техника және құрылғылар",
        "aliases": ["техника", "электроника", "робототехника", "engineering", "құрылғылар"],
    },
}

SKILLS = {
    "python": {"name": "Python", "aliases": ["python", "пайтон"]},
    "sql": {"name": "SQL", "aliases": ["sql", "postgresql", "mysql"]},
    "excel": {"name": "Excel", "aliases": ["excel", "google sheets", "электрондық кестелер"]},
    "git": {"name": "Git", "aliases": ["git", "github", "gitlab"]},
    "figma": {"name": "Figma", "aliases": ["figma", "фигма"]},
    "prototype": {"name": "Прототип жасау", "aliases": ["прототип жасау", "прототиптеу", "prototyping"]},
    "research": {"name": "Пайдаланушыны зерттеу", "aliases": ["ux research", "пайдаланушыны зерттеу"]},
    "communication": {"name": "Коммуникация", "aliases": ["коммуникация", "communication", "қарым-қатынас"]},
    "presentation": {"name": "Презентация жасау", "aliases": ["презентация жасау", "presentation", "powerpoint"]},
    "teaching": {"name": "Түсіндіру және оқыту", "aliases": ["оқыту", "түсіндіру", "teaching"]},
    "planning": {"name": "Жоспарлау", "aliases": ["жоспарлау", "planning", "жобаны басқару"]},
    "cad": {"name": "CAD құралдары", "aliases": ["autocad", "solidworks", "cad"]},
    "electronics": {"name": "Электроника негіздері", "aliases": ["электроника", "electronics", "arduino"]},
    "troubleshooting": {"name": "Техникалық ақауды анықтау", "aliases": ["диагностика", "troubleshooting", "жөндеу"]},
}

CAREERS = [
    {
        "id": "data-analyst",
        "title": "Деректерді талдаушы",
        "description": "Деректерді өңдеу, салыстыру және нәтижелерін түсіндіру бағыты.",
        "survey": {"analytical": 0.7, "organization": 0.3},
        "interests": ["data", "math"],
        "skills": ["python", "sql", "excel"],
        "course_terms": ["python", "статистика", "математика", "деректерді талдау", "sql"],
        "education_terms": ["ақпараттық жүйелер", "информатика", "математика", "экономика"],
        "goal_terms": ["data analyst", "деректерді талдау", "аналитик"],
        "project": "Кестедегі деректерді талдап, қорытындысы бар шағын жоба жасау.",
    },
    {
        "id": "software-developer",
        "title": "Бағдарламалық жасақтама әзірлеушісі",
        "description": "Қосымшалардың логикасын және деректермен жұмысын әзірлеу бағыты.",
        "survey": {"analytical": 0.65, "practical": 0.25, "organization": 0.1},
        "interests": ["coding", "math"],
        "skills": ["python", "sql", "git"],
        "course_terms": ["python", "бағдарламалау", "программирование", "алгоритмдер", "дерекқор"],
        "education_terms": ["ақпараттық жүйелер", "информатика", "бағдарламалық инженерия", "computer science"],
        "goal_terms": ["әзірлеуші", "разработчик", "developer", "қосымша жасау"],
        "project": "Дерекқормен жұмыс істейтін шағын қосымша жасау.",
    },
    {
        "id": "ux-ui-designer",
        "title": "UX/UI дизайнері",
        "description": "Пайдаланушыға түсінікті интерфейстерді зерттеу және жобалау бағыты.",
        "survey": {"creative": 0.65, "social": 0.25, "analytical": 0.1},
        "interests": ["design", "people"],
        "skills": ["figma", "prototype", "research"],
        "course_terms": ["дизайн", "design", "интерфейс", "графика"],
        "education_terms": ["дизайн", "design", "ақпараттық жүйелер", "информатика"],
        "goal_terms": ["ux", "ui", "дизайнер", "интерфейс"],
        "project": "Студенттік сервистің интерфейс прототипін жасап, пайдаланушымен тексеру.",
    },
    {
        "id": "education-mentor",
        "title": "Оқыту және білім беру бағыты",
        "description": "Тақырыптарды түсіндіру, оқу материалдарын дайындау және үйренуге көмектесу.",
        "survey": {"social": 0.7, "creative": 0.2, "organization": 0.1},
        "interests": ["teaching", "people"],
        "skills": ["teaching", "communication", "presentation"],
        "course_terms": ["педагогика", "психология", "оқыту әдістемесі", "коммуникация"],
        "education_terms": ["педагогика", "білім беру", "education", "оқыту"],
        "goal_terms": ["мұғалім", "оқытушы", "тәлімгер", "teacher", "mentor"],
        "project": "Бір тақырыпқа түсіндірме материал және шағын жаттығу дайындау.",
    },
    {
        "id": "project-coordinator",
        "title": "Жоба үйлестірушісі",
        "description": "Команда жұмысын, міндеттерді және орындалу мерзімдерін ұйымдастыру бағыты.",
        "survey": {"initiative": 0.5, "organization": 0.35, "social": 0.15},
        "interests": ["business", "organization", "people"],
        "skills": ["planning", "communication", "excel"],
        "course_terms": ["жобаны басқару", "менеджмент", "management", "экономика"],
        "education_terms": ["менеджмент", "экономика", "бизнес", "management"],
        "goal_terms": ["жоба менеджері", "project manager", "үйлестіруші", "команда басқару"],
        "project": "Шағын жобаның міндеттерін, мерзімдерін және жауаптыларын жоспарлау.",
    },
    {
        "id": "technical-specialist",
        "title": "Техникалық жобалау және қолдау бағыты",
        "description": "Құрылғыларды зерттеу, техникалық шешімдер жасау және ақауларды анықтау.",
        "survey": {"practical": 0.65, "analytical": 0.35},
        "interests": ["hardware", "math"],
        "skills": ["cad", "electronics", "troubleshooting"],
        "course_terms": ["физика", "электроника", "робототехника", "сызба", "cad"],
        "education_terms": ["инженерия", "электроника", "автоматтандыру", "engineering"],
        "goal_terms": ["инженер", "техник", "робот", "құрылғы жасау"],
        "project": "Қарапайым құрылғының үлгісін немесе техникалық сызбасын дайындау.",
    },
]
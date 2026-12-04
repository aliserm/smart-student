VERSION = "interest-v1"

CATEGORIES = [
    {"id": "practical", "name": "Практикалық және техникалық жұмыс"},
    {"id": "analytical", "name": "Талдау және зерттеу"},
    {"id": "creative", "name": "Шығармашылық"},
    {"id": "social", "name": "Адамдарға көмектесу және оқыту"},
    {"id": "initiative", "name": "Бастама және көшбасшылық"},
    {"id": "organization", "name": "Ұйымдастыру және нақтылық"},
]

QUESTIONS = [
    {
        "id": 1,
        "category": "practical",
        "text": "Құрылғыларды құрастыру немесе жөндеу.",
    },
    {
        "id": 2,
        "category": "analytical",
        "text": "Деректерді салыстырып, заңдылықтарды табу.",
    },
    {
        "id": 3,
        "category": "creative",
        "text": "Сурет, дизайн немесе көрнекі материал жасау.",
    },
    {
        "id": 4,
        "category": "social",
        "text": "Біреуге түсінбеген тақырыбын түсіндіру.",
    },
    {
        "id": 5,
        "category": "initiative",
        "text": "Жаңа идея ұсынып, оны іске асыруға адамдарды тарту.",
    },
    {
        "id": 6,
        "category": "organization",
        "text": "Мәліметтер мен құжаттарды ретке келтіру.",
    },
    {
        "id": 7,
        "category": "practical",
        "text": "Техникалық құралдардың қалай жұмыс істейтінін тәжірибеде тексеру.",
    },
    {
        "id": 8,
        "category": "analytical",
        "text": "Күрделі мәселенің себебін логика арқылы анықтау.",
    },
    {
        "id": 9,
        "category": "creative",
        "text": "Мәтін, оқиға немесе ерекше презентация ойлап табу.",
    },
    {
        "id": 10,
        "category": "social",
        "text": "Адамды тыңдап, оның мәселесін шешуге көмектесу.",
    },
    {
        "id": 11,
        "category": "initiative",
        "text": "Келіссөз жүргізіп, өз ұсынысымды дәлелдеу.",
    },
    {
        "id": 12,
        "category": "organization",
        "text": "Кестелердегі есептер мен деректердің дәлдігін тексеру.",
    },
    {
        "id": 13,
        "category": "practical",
        "text": "Нақты бұйымның немесе құрылғының жұмыс істейтін үлгісін жасау.",
    },
    {
        "id": 14,
        "category": "analytical",
        "text": "Болжам құрып, оны зерттеу немесе тәжірибе арқылы тексеру.",
    },
    {
        "id": 15,
        "category": "creative",
        "text": "Видео, музыка немесе басқа шығармашылық жоба жасау.",
    },
    {
        "id": 16,
        "category": "social",
        "text": "Басқалардың оқуына немесе дамуына қолдау көрсету.",
    },
    {
        "id": 17,
        "category": "initiative",
        "text": "Топты ортақ мақсатқа бастап, жауапкершілік алу.",
    },
    {
        "id": 18,
        "category": "organization",
        "text": "Жұмыс жоспарын, мерзімдер мен ресурстарды реттеу.",
    },
]


def calculate_scores(answers: dict[str, int]) -> dict:
    scores = []

    for category in CATEGORIES:
        question_ids = [
            question["id"]
            for question in QUESTIONS
            if question["category"] == category["id"]
        ]

        raw_score = sum(
            answers[str(question_id)]
            for question_id in question_ids
        )

        minimum = len(question_ids)
        maximum = len(question_ids) * 5

        index = round(
            (raw_score - minimum) / (maximum - minimum) * 100,
            1,
        )

        scores.append({
            "category": category["id"],
            "name": category["name"],
            "raw_score": raw_score,
            "max_score": maximum,
            "interest_index": index,
        })

    scores.sort(
        key=lambda item: item["interest_index"],
        reverse=True,
    )

    highest = scores[0]["interest_index"]

    leading = [
        item["category"]
        for item in scores
        if item["interest_index"] == highest and highest > 0
    ]

    return {
        "scores": scores,
        "leading_categories": leading,
    }
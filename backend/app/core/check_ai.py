import os
import time

from google import genai
from google.genai import errors, types


def main():
    print("1. Тексеру басталды.", flush=True)

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "").strip()

    if not api_key:
        raise SystemExit("GEMINI_API_KEY табылмады.")

    if not model:
        raise SystemExit("GEMINI_MODEL көрсетілмеген.")

    print(f"2. Модель: {model}", flush=True)

    started = time.perf_counter()

    try:
        with genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(
                timeout=30000,
                retry_options=types.HttpRetryOptions(
                    attempts=1,
                ),
            ),
        ) as client:
            print("3. Google API-ға сұрау жіберілуде…", flush=True)

            response = client.models.generate_content(
                model=model,
                contents=(
                    "Қазақ тілінде бір қысқа сөйлеммен "
                    "студентке сәлем айт."
                ),
                config=types.GenerateContentConfig(
                    max_output_tokens=1024,
                ),
            )

        elapsed = time.perf_counter() - started
        text = (response.text or "").strip()

        print(f"4. Жауап {elapsed:.1f} секундта келді.", flush=True)

        if not text:
            raise SystemExit("API жауабы келді, бірақ мәтін бос.")

        print(text, flush=True)

    except errors.APIError as error:
        print(f"API қатесі. HTTP коды: {error.code}", flush=True)

        # Диагностикада нақты кілт көрсетілмейді.
        detail = str(error.message or "").replace(
            api_key,
            "[HIDDEN]",
        )

        print(detail[:600], flush=True)
        raise SystemExit(1)

    except Exception as error:
        elapsed = time.perf_counter() - started

        print(
            f"{elapsed:.1f} секундтан кейін қате шықты: "
            f"{type(error).__name__}",
            flush=True,
        )
        raise SystemExit(1)


if __name__ == "__main__":
    main()
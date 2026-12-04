export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function api(path, options = {}) {
  const { body, headers, ...rest } = options;

  let response;

  try {
    response = await fetch(`/api${path}`, {
      ...rest,
      credentials: "same-origin",
      headers: {
        ...(body !== undefined
          ? { "Content-Type": "application/json" }
          : {}),
        ...headers,
      },
      ...(body !== undefined
        ? { body: JSON.stringify(body) }
        : {}),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;

    throw new ApiError(
      "Сервермен байланыс орнамады. Қайта байқап көріңіз.",
      0,
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    let message = "Сұрау орындалмады. Қайта байқап көріңіз.";

    if (typeof data?.detail === "string") {
      message = data.detail;
    } else if (response.status === 422) {
      message =
        "Енгізілген мәліметтерді тексеріңіз. Email дұрыс, " +
        "ал құпиясөз талапқа сай болуы керек.";
    }

    throw new ApiError(message, response.status);
  }

  return data;
}
import { useCallback, useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function useApiQuery(path) {
  const { retry: refreshSession } = useAuth();
  const [attempt, setAttempt] = useState(0);

  const [state, setState] = useState({
    path: null,
    status: "idle",
    data: null,
    error: "",
  });

  const reload = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  useEffect(() => {
    if (!path) return;

    const controller = new AbortController();

    setState({
      path,
      status: "loading",
      data: null,
      error: "",
    });

    async function load() {
      try {
        const data = await api(path, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setState({
          path,
          status: "ready",
          data,
          error: "",
        });
      } catch (err) {
        if (controller.signal.aborted) return;

        if (err.status === 401) {
          refreshSession();
          return;
        }

        setState({
          path,
          status: "error",
          data: null,
          error: err.message,
        });
      }
    }

    load();

    return () => controller.abort();
  }, [path, attempt]);

  if (!path) {
    return {
      status: "idle",
      data: null,
      error: "",
      reload,
    };
  }

  // Басқа пәннің бұрынғы деректерін көрсетпейміз.
  if (state.path !== path) {
    return {
      status: "loading",
      data: null,
      error: "",
      reload,
    };
  }

  return { ...state, reload };
}
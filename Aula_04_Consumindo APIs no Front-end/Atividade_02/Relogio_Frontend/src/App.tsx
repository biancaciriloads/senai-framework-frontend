import { useCallback, useEffect, useRef, useState } from "react";

interface ClockResponse {
  dateTime: string;
  date: string;
  time: string;
  timeZone: string;
}

const BRAZIL_TIMEZONE = "America/Sao_Paulo";
const apiUrl = (import.meta.env.VITE_CLOCK_API_URL ?? "http://localhost:4320")
  .trim()
  .replace(/\/+$/, "");

function formatTimeInBrazil(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
      throw new Error("Invalid date");
    }
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: BRAZIL_TIMEZONE,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return "—:—:—";
  }
}

function formatDateInBrazil(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
      throw new Error("Invalid date");
    }
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: BRAZIL_TIMEZONE,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  } catch {
    return "—/—/——";
  }
}

function isClockResponse(value: unknown): value is ClockResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const payload = value as Record<string, unknown>;
  const dateTime =
    typeof payload.dataHora === "string"
      ? payload.dataHora
      : typeof payload.dateTime === "string"
      ? payload.dateTime
      : undefined;
  const date =
    typeof payload.data === "string"
      ? payload.data
      : typeof payload.date === "string"
      ? payload.date
      : undefined;
  const time =
    typeof payload.hora === "string"
      ? payload.hora
      : typeof payload.time === "string"
      ? payload.time
      : undefined;
  const timeZone =
    typeof payload.fusoHorario === "string"
      ? payload.fusoHorario
      : typeof payload.timeZone === "string"
      ? payload.timeZone
      : undefined;

  return (
    typeof dateTime === "string" &&
    typeof date === "string" &&
    typeof time === "string" &&
    typeof timeZone === "string" &&
    !Number.isNaN(Date.parse(dateTime))
  );
}

function normalizeClockResponse(value: unknown): ClockResponse | null {
  if (!isClockResponse(value)) {
    return null;
  }

  const payload = value as unknown as Record<string, unknown>;
  return {
    dateTime: String(payload.dataHora ?? payload.dateTime),
    date: String(payload.data ?? payload.date),
    time: String(payload.hora ?? payload.time),
    timeZone: String(payload.fusoHorario ?? payload.timeZone),
  };
}

function App() {
  const [clock, setClock] = useState<ClockResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const activeRequest = useRef<AbortController | null>(null);

  const loadClock = useCallback(async () => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch(`${apiUrl}/data-hora`, {
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`A API respondeu com o status ${response.status}.`);
      }

      const data: unknown = await response.json();
      const normalized = normalizeClockResponse(data);
      if (!normalized) {
        throw new Error("A resposta da API não tem o formato esperado.");
      }

      setClock(normalized);
    } catch (requestError) {
      if (controller.signal.aborted) {
        return;
      }

      setError(
        requestError instanceof Error
          ? requestError.message
          : "Não foi possível consultar a API.",
      );
    } finally {
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadClock();
    const intervalId = window.setInterval(() => void loadClock(), 30_000);

    return () => {
      window.clearInterval(intervalId);
      activeRequest.current?.abort();
    };
  }, [loadClock]);

  return (
    <main className="page-shell">
      <section className="clock-card" aria-labelledby="page-title">
        <div className="card-topline">
          <span className="brand-mark" aria-hidden="true">
            S
          </span>
          <span className="brand-name">SENAI · FRAMEWORKS FRONT-END</span>
          <span className={`connection-status${error ? " is-offline" : ""}`}>
            <span className="status-dot" aria-hidden="true" />
            {error ? "Sem conexão" : "API conectada"}
          </span>
        </div>

        <div className="clock-content">
          <p className="eyebrow">DATA E HORA DA API</p>
          <h1 id="page-title">Um instante, agora.</h1>
          <p className="intro">
            A hora oficial vem de uma API Express e é consultada em tempo real.
          </p>

          <div className="time-panel" aria-live="polite" aria-busy={isLoading}>
            <span className="time-label">HORÁRIO DE BRASÍLIA</span>
            {clock ? (
              <>
                <time className="time-value" dateTime={clock.dateTime}>
                  {formatTimeInBrazil(clock.dateTime)}
                </time>
                <p className="date-value">{formatDateInBrazil(clock.dateTime)}</p>
              </>
            ) : (
              <p className="time-placeholder">
                {isLoading ? "A consultar..." : "Horário indisponível"}
              </p>
            )}
          </div>

          {error && (
            <p className="error-message" role="alert">
              {error} Confirme se a API está em execução e tente novamente.
            </p>
          )}

          <button
            className="refresh-button"
            type="button"
            onClick={() => void loadClock()}
            disabled={isLoading}
          >
            <span aria-hidden="true">↻</span>
            {isLoading ? "A consultar" : "Atualizar horário"}
          </button>
        </div>

        <footer className="card-footer">
          <span>Fonte: API própria · Express.js</span>
          <span>Fuso: {BRAZIL_TIMEZONE}</span>
        </footer>
      </section>
      <p className="page-caption">ATIVIDADE 02 · CONSUMINDO APIs NO FRONT-END</p>
    </main>
  );
}

export default App;
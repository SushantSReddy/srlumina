import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";

const FOCUS_TIMER_KEY = "sr-lumina-focus-timer-v1";
const DEFAULT_DURATION_SECONDS = 25 * 60;

type FocusTimerState = {
  durationSeconds: number;
  remainingSeconds: number;
  endsAt: number | null;
};

export type FocusTimerControls = FocusTimerState & {
  isRunning: boolean;
  start: () => void;
  toggle: () => void;
  reset: () => void;
};

function parseTimerState(raw: string | null): FocusTimerState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const value = parsed as Record<string, unknown>;
    if (
      typeof value.durationSeconds !== "number" ||
      !Number.isFinite(value.durationSeconds) ||
      value.durationSeconds < 60 ||
      value.durationSeconds > 3 * 60 * 60 ||
      typeof value.remainingSeconds !== "number" ||
      !Number.isFinite(value.remainingSeconds) ||
      value.remainingSeconds < 0 ||
      (value.endsAt !== null && typeof value.endsAt !== "number")
    ) return null;
    return {
      durationSeconds: value.durationSeconds,
      remainingSeconds: Math.min(value.durationSeconds, value.remainingSeconds),
      endsAt: typeof value.endsAt === "number" && Number.isFinite(value.endsAt) ? value.endsAt : null,
    };
  } catch {
    return null;
  }
}

export function useFocusTimer(): FocusTimerControls {
  const [timer, setTimer] = useState<FocusTimerState>({
    durationSeconds: DEFAULT_DURATION_SECONDS,
    remainingSeconds: DEFAULT_DURATION_SECONDS,
    endsAt: null,
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = parseTimerState(localStorage.getItem(FOCUS_TIMER_KEY));
    if (stored) {
      const remainingSeconds = stored.endsAt === null
        ? stored.remainingSeconds
        : Math.max(0, Math.ceil((stored.endsAt - Date.now()) / 1000));
      setTimer({
        ...stored,
        remainingSeconds,
        endsAt: remainingSeconds > 0 ? stored.endsAt : null,
      });
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(FOCUS_TIMER_KEY, JSON.stringify(timer));
    } catch {
      // The timer remains usable if browser storage is unavailable.
    }
  }, [hydrated, timer]);

  useEffect(() => {
    const endsAt = timer.endsAt;
    if (endsAt === null) return;
    const syncRemaining = () => {
      const remainingSeconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setTimer((current) => {
        if (current.endsAt !== endsAt || current.remainingSeconds === remainingSeconds) return current;
        return {
          ...current,
          remainingSeconds,
          endsAt: remainingSeconds > 0 ? endsAt : null,
        };
      });
    };
    syncRemaining();
    const interval = window.setInterval(syncRemaining, 500);
    return () => window.clearInterval(interval);
  }, [timer.endsAt]);

  const start = () => {
    setTimer((current) => {
      if (current.endsAt !== null) return current;
      const remainingSeconds = current.remainingSeconds > 0
        ? current.remainingSeconds
        : current.durationSeconds;
      return {
        ...current,
        remainingSeconds,
        endsAt: Date.now() + remainingSeconds * 1000,
      };
    });
  };

  const reset = () => setTimer({
    durationSeconds: DEFAULT_DURATION_SECONDS,
    remainingSeconds: DEFAULT_DURATION_SECONDS,
    endsAt: null,
  });

  const toggle = () => {
    if (timer.endsAt === null) {
      start();
      return;
    }
    const remainingSeconds = Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000));
    setTimer((current) => current.endsAt === timer.endsAt
      ? { ...current, remainingSeconds, endsAt: null }
      : current);
  };

  return {
    ...timer,
    isRunning: timer.endsAt !== null,
    start,
    toggle,
    reset,
  };
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainder = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

export function FocusSessionCard({ timer }: { timer: FocusTimerControls }) {
  const size = 96;
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = 1 - timer.remainingSeconds / timer.durationSeconds;
  const complete = timer.remainingSeconds === 0;

  return (
    <section className="glass flex min-h-44 flex-col items-center justify-between rounded-[1.75rem] p-4">
      <div className="flex w-full items-center gap-2 text-left">
        <Timer className="h-4 w-4 text-primary" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold">Focus session</h2>
          <p className="text-[11px] text-muted-foreground">25-minute study block</p>
        </div>
      </div>

      <div className="relative my-2" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="rotate-[-90deg] text-primary" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="color-mix(in oklab, currentColor 16%, transparent)"
            strokeWidth={stroke}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            fill="none"
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <span className="font-mono text-lg font-semibold tabular-nums" aria-live="polite">
            {formatTime(timer.remainingSeconds)}
          </span>
        </div>
      </div>

      <div className="flex w-full items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={timer.toggle}
          className="h-8 flex-1 rounded-full bg-foreground/5 px-3 text-xs"
        >
          {timer.isRunning ? <Pause /> : <Play />}
          {complete ? "Start again" : timer.isRunning ? "Pause" : "Start"}
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={timer.reset}
          title="Reset focus timer"
          aria-label="Reset focus timer"
          className="h-8 w-8 shrink-0 rounded-full"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
      </div>
    </section>
  );
}
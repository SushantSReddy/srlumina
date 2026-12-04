import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SubjectMeta } from "@/components/tracker/LogSheet";

export function SubjectRings({
  subjects,
  totals,
  total,
  dailyGoal,
  perSubjectGoal,
  onPick,
  onReset,
  resettingId,
}: {
  subjects: SubjectMeta[];
  totals: Record<string, number>;
  total: number;
  dailyGoal: number;
  perSubjectGoal: number;
  onPick: (s: SubjectMeta) => void;
  onReset?: (s: SubjectMeta) => void;
  resettingId?: string | null;
}) {
  const chartSize = 160;
  const center = chartSize / 2;
  const radii = [70, 50, 30];
  const goalPercent = Math.min(100, Math.round((total / Math.max(1, dailyGoal)) * 100));

  return (
    <section className="glass rounded-[1.75rem] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">Today's questions</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {total >= dailyGoal ? "Daily goal reached" : `${Math.max(0, dailyGoal - total)} to go`}
          </p>
        </div>
        <p className="shrink-0 text-right text-sm font-semibold tabular-nums">
          {total}<span className="text-muted-foreground"> / {dailyGoal} Qs</span>
        </p>
      </div>

      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-foreground/10"
        role="progressbar"
        aria-label="Daily question goal"
        aria-valuemin={0}
        aria-valuemax={dailyGoal}
        aria-valuenow={Math.min(total, dailyGoal)}
      >
        <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${goalPercent}%` }} />
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,148px)_minmax(0,1fr)] items-center gap-3 max-[380px]:grid-cols-1">
        <div className="relative mx-auto" style={{ width: chartSize, height: chartSize }}>
          <svg
            width={chartSize}
            height={chartSize}
            viewBox={`0 0 ${chartSize} ${chartSize}`}
            className="rotate-[-90deg]"
            aria-hidden="true"
          >
            {subjects.slice(0, 3).map((subject, index) => {
              const radius = radii[index] ?? radii[radii.length - 1] ?? 30;
              const circumference = 2 * Math.PI * radius;
              const value = totals[subject.id] ?? 0;
              const progress = Math.min(1, perSubjectGoal > 0 ? value / perSubjectGoal : 0);
              return (
                <g key={subject.id}>
                  <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke="color-mix(in oklab, currentColor 12%, transparent)"
                    strokeWidth={8}
                    fill="none"
                  />
                  <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={subject.color}
                    strokeWidth={8}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - progress)}
                    fill="none"
                    style={{ transition: "stroke-dashoffset 500ms cubic-bezier(0.2,0.8,0.2,1)" }}
                  />
                </g>
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="max-w-[48px] truncate text-xs font-bold tabular-nums">{total}</span>
            <span className="text-[9px] text-muted-foreground">today</span>
          </div>
        </div>

        <div className="min-w-0 space-y-1">
          {subjects.map((subject) => {
            const value = totals[subject.id] ?? 0;
            return (
              <div key={subject.id} className="flex min-w-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onPick(subject)}
                  aria-label={`Log ${subject.label} questions, ${value} of ${perSubjectGoal}`}
                  className="h-10 min-w-0 flex-1 justify-start gap-2 rounded-xl px-2 text-left"
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: subject.color }} />
                  <span className="min-w-0 flex-1 truncate text-xs font-medium">{subject.label}</span>
                  <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{value}</span>
                </Button>
                {onReset && value > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onReset(subject)}
                    disabled={resettingId === subject.id}
                    title={`Reset ${subject.label}`}
                    aria-label={`Reset ${subject.label}`}
                    className="h-7 w-7 shrink-0 rounded-full text-muted-foreground"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

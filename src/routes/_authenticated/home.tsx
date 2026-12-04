import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, ChevronRight, Play, Plus, RotateCcw, Trophy, BookOpen, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getProfile, getTodaySummary, resetToday } from "@/lib/tracker.functions";
import { BottomNav } from "@/components/tracker/BottomNav";
import { SubjectRings } from "@/components/tracker/SubjectRings";
import { FocusSessionCard, useFocusTimer } from "@/components/tracker/FocusSessionCard";
import { DailyQuote } from "@/components/tracker/DailyQuote";

import { LogSheet, type SubjectMeta } from "@/components/tracker/LogSheet";
import { ExamCountdown } from "@/components/tracker/ExamCountdown";
import { MeshBackground } from "@/components/tracker/MeshBackground";
import { Footer } from "@/components/tracker/Footer";
import { TopHeader } from "@/components/tracker/TopHeader";
import { TodayTasksCard } from "@/components/tracker/tasks/TodayTasksCard";
import {
  DreamCollegeBanner,
  DreamCollegeShowcase,
} from "@/components/tracker/DreamCollege";
import type { Stream } from "@/lib/exam-dates";
import { listTasks, type Task } from "@/lib/tasks.functions";
import { isoDay } from "@/components/tracker/tasks/util";

export const Route = createFileRoute("/_authenticated/home")({
  component: Home,
  head: () => ({ meta: [
    { title: "Today — SR Lumina" },
    { name: "description", content: "Log today's solved questions and keep your JEE/NEET study streak alive." },
    { property: "og:title", content: "Today — SR Lumina" },
    { property: "og:description", content: "Log today's solved questions and keep your streak alive." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
});

const JEE_SUBJECTS: SubjectMeta[] = [
  { id: "physics", label: "Physics", color: "var(--ios-blue)" },
  { id: "chemistry", label: "Chemistry", color: "var(--ios-mint)" },
  { id: "math", label: "Math", color: "var(--ios-indigo)" },
];
const NEET_SUBJECTS: SubjectMeta[] = [
  { id: "physics", label: "Physics", color: "var(--ios-blue)" },
  { id: "chemistry", label: "Chemistry", color: "var(--ios-mint)" },
  { id: "biology", label: "Biology", color: "var(--ios-green)" },
];

function Home() {
  const navigate = useNavigate();
  const getProfileFn = useServerFn(getProfile);
  const getTodayFn = useServerFn(getTodaySummary);
  const listTasksFn = useServerFn(listTasks);

  const profileQ = useQuery({ queryKey: ["profile"], queryFn: () => getProfileFn() });
  const todayQ = useQuery({ queryKey: ["today"], queryFn: () => getTodayFn() });
  const tasksQ = useQuery({ queryKey: ["tasks"], queryFn: () => listTasksFn() });
  const focusTimer = useFocusTimer();
  const qc = useQueryClient();
  const resetFn = useServerFn(resetToday);
  const resetMut = useMutation({
    mutationFn: (subject: SubjectMeta["id"] | null) =>
      resetFn({ data: { subject: subject ?? null } }),
    onSuccess: (_d, subject) => {
      toast.success(subject ? `${subject} cleared for today` : "Today's log cleared");
      qc.invalidateQueries({ queryKey: ["today"] });
      qc.invalidateQueries({ queryKey: ["streak"] });
      qc.invalidateQueries({ queryKey: ["analytics"] });
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Couldn't reset"),
  });
  function handleReset() {
    if (window.confirm("Reset all questions logged today? This cannot be undone.")) {
      resetMut.mutate(null);
    }
  }
  function handleResetSubject(s: SubjectMeta) {
    if (window.confirm(`Reset today's ${s.label} count?`)) {
      resetMut.mutate(s.id);
    }
  }

  useEffect(() => {
    if (profileQ.data && (!profileQ.data.stream || !profileQ.data.class_level || !profileQ.data.target_year)) {
      navigate({ to: "/onboarding", replace: true });
    }
  }, [profileQ.data, navigate]);

  const [active, setActive] = useState<SubjectMeta | null>(null);
  const [showSubjectPicker, setShowSubjectPicker] = useState(false);

  const subjects = profileQ.data?.stream === "neet" ? NEET_SUBJECTS : JEE_SUBJECTS;

  // Home-screen shortcut deep link: /home?log=physics
  useEffect(() => {
    if (typeof window === "undefined" || !profileQ.data) return;
    const want = new URLSearchParams(window.location.search).get("log");
    if (!want) return;
    const match = subjects.find((s) => s.id === want);
    if (match) setActive(match);
    window.history.replaceState({}, "", window.location.pathname);
  }, [profileQ.data, subjects]);

  const goal = profileQ.data?.daily_goal ?? 50;
  const total = todayQ.data?.total ?? 0;
  const stream = (profileQ.data?.stream as Stream | null) ?? null;
  const year = profileQ.data?.target_year ?? null;

  return (
    <div className="relative min-h-dvh pb-28">
      <MeshBackground />
      <TopHeader />

      <section className="mx-auto mt-1 max-w-3xl px-4">
        <DreamCollegeBanner />
      </section>

      {stream && year && (
        <section className="mx-auto mt-3 max-w-3xl px-4">
          <ExamCountdown stream={stream} year={year} classLevel={profileQ.data?.class_level} />
        </section>
      )}

      <main className="mx-auto mt-4 max-w-3xl space-y-4 px-4 pb-8">
        <div className="grid grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] gap-3 max-[360px]:grid-cols-1">
          <FocusSessionCard timer={focusTimer} />
          <TodayTasksCard />
        </div>

        <SubjectRings
          subjects={subjects}
          totals={(todayQ.data?.totals as Record<string, number>) ?? {}}
          total={total}
          dailyGoal={goal}
          perSubjectGoal={Math.max(1, Math.ceil(goal / subjects.length))}
          onPick={setActive}
          onReset={handleResetSubject}
          resettingId={resetMut.isPending ? (resetMut.variables ?? null) : null}
        />
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={resetMut.isPending || total === 0}
            className="h-8 rounded-full px-3 text-xs text-muted-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {resetMut.isPending ? "Resetting…" : "Reset today"}
          </Button>
        </div>

        <UpNextMockCard tasks={tasksQ.data ?? []} />

        <section aria-label="Quick actions" className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowSubjectPicker((visible) => !visible)}
            aria-expanded={showSubjectPicker}
            className="glass h-12 rounded-full px-3 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" /> Log Questions
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={focusTimer.start}
            disabled={focusTimer.isRunning}
            className="glass h-12 rounded-full px-3 text-xs font-semibold"
          >
            <Play className="h-4 w-4" />
            {focusTimer.isRunning ? "Timer Running" : focusTimer.remainingSeconds < focusTimer.durationSeconds ? "Resume Timer" : "Start Timer"}
          </Button>
        </section>

        {showSubjectPicker && (
          <section className="glass rounded-2xl p-3" aria-label="Choose a subject to log">
            <div className="grid grid-cols-3 gap-2">
              {subjects.map((subject) => (
                <Button
                  key={subject.id}
                  type="button"
                  variant="secondary"
                  onClick={() => { setActive(subject); setShowSubjectPicker(false); }}
                  className="h-10 min-w-0 rounded-xl px-2 text-xs"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: subject.color }} />
                  <span className="truncate">{subject.label}</span>
                </Button>
              ))}
            </div>
          </section>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Button asChild variant="outline" className="glass h-auto min-h-16 justify-start rounded-2xl p-4 text-left whitespace-normal">
            <Link to="/pyq">
              <BookOpen className="h-5 w-5 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">PYQ practice</span>
                <span className="mt-1 block text-xs text-muted-foreground">JEE Main · JEE Advanced · NEET</span>
              </span>
              <ChevronRight />
            </Link>
          </Button>
          <Button asChild variant="outline" className="glass h-auto min-h-16 justify-start rounded-2xl p-4 text-left whitespace-normal">
            <Link to="/mindset">
              <Sparkles className="h-5 w-5 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">Topper's Mindset</span>
                <span className="mt-1 block text-xs text-muted-foreground">Principles · Daily OS · 7-day challenge</span>
              </span>
              <ChevronRight />
            </Link>
          </Button>
          <Button asChild variant="outline" className="glass h-auto min-h-14 justify-start rounded-2xl p-4 text-left whitespace-normal sm:col-span-2">
            <Link to="/friends">
              <Trophy className="h-5 w-5 shrink-0 text-primary" />
              <span className="min-w-0 flex-1 font-semibold">Friends ranking</span>
              <span className="text-xs text-muted-foreground">See who's ahead</span>
              <ChevronRight />
            </Link>
          </Button>
        </div>

        <DailyQuote />
        <DreamCollegeShowcase />
      </main>

      <LogSheet
        open={!!active}
        onClose={() => setActive(null)}
        subject={active}
        stream={stream}
      />

      <Footer className="mt-8" />
      <BottomNav />
    </div>
  );
}

function nextMockTask(tasks: Task[]) {
  const today = isoDay();
  const candidates = tasks
    .filter((task) => /mock|test/i.test(task.title) && !task.completed_at && (!task.due_on || task.due_on >= today))
    .sort((a, b) => {
      const dateOrder = (a.due_on ?? "9999-12-31").localeCompare(b.due_on ?? "9999-12-31");
      if (dateOrder !== 0) return dateOrder;
      return (a.due_time ?? "99:99").localeCompare(b.due_time ?? "99:99");
    });
  return candidates[0] ?? null;
}

function formatTaskDate(day: string) {
  const date = new Date(`${day}T12:00:00`);
  if (Number.isNaN(date.getTime())) return day;
  return new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(date);
}

function UpNextMockCard({ tasks }: { tasks: Task[] }) {
  const task = nextMockTask(tasks);

  return (
    <section className="glass rounded-[1.75rem] p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">Up Next</h2>
        <span className="text-[11px] text-muted-foreground">Mock test</span>
      </div>
      {task ? (
        <div className="mt-3 flex min-w-0 items-center gap-3 rounded-2xl bg-foreground/5 p-3">
          <div className="flex w-12 shrink-0 flex-col items-center border-r border-border pr-3">
            <CalendarDays className="mb-1 h-4 w-4 text-primary" />
            <span className="text-[10px] text-muted-foreground">{task.due_on ? formatTaskDate(task.due_on) : "Date unset"}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="break-words text-sm font-semibold">{task.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {task.due_time ? `${task.due_time} · ` : ""}Scheduled in Tasks
            </p>
          </div>
          <Button asChild type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0 rounded-full">
            <Link to="/tasks" aria-label="View scheduled mock test"><ChevronRight /></Link>
          </Button>
        </div>
      ) : (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-foreground/5 p-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">No mock test scheduled</p>
            <p className="mt-1 text-xs text-muted-foreground">Add a test task when you're ready.</p>
          </div>
          <Button asChild type="button" variant="ghost" size="sm" className="shrink-0 rounded-full px-2 text-xs">
            <Link to="/tasks">Plan <ChevronRight /></Link>
          </Button>
        </div>
      )}
    </section>
  );
}

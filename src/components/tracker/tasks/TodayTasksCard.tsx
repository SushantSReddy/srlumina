import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listTasks, toggleTask, type Task } from "@/lib/tasks.functions";
import { isoDay } from "./util";

export function TodayTasksCard() {
  const qc = useQueryClient();
  const listFn = useServerFn(listTasks);
  const toggleFn = useServerFn(toggleTask);
  const tasksQ = useQuery({ queryKey: ["tasks"], queryFn: () => listFn() });

  const toggleMut = useMutation({
    mutationFn: (v: { id: string; done: boolean }) => toggleFn({ data: v }),
    onMutate: async (v) => {
      const prev = qc.getQueryData<Task[]>(["tasks"]);
      qc.setQueryData<Task[]>(["tasks"], (old) =>
        (old ?? []).map((t) => (t.id === v.id ? { ...t, completed_at: v.done ? new Date().toISOString() : null } : t)),
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(["tasks"], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const today = isoDay();
  const dueItems = (tasksQ.data ?? []).filter((t) => t.due_on && t.due_on <= today);
  const items = dueItems.slice(0, 5);
  const completed = dueItems.filter((task) => !!task.completed_at).length;

  return (
    <section className="glass min-h-44 rounded-[1.75rem] p-4">
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">Today's Targets</h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">Tasks due today</p>
        </div>
        <span className="ml-2 shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold tabular-nums text-primary">
          {completed}/{dueItems.length}
        </span>
      </div>
      {items.length > 0 ? (
        <div className="mt-3 space-y-1.5">
          {items.map((task) => {
            const done = !!task.completed_at;
            return (
              <div key={task.id} className="flex min-w-0 items-center gap-2">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label={done ? "Mark incomplete" : "Mark complete"}
                  aria-pressed={done}
                  onClick={() => toggleMut.mutate({ id: task.id, done: !done })}
                  className={`h-5 w-5 shrink-0 rounded-full border p-0 ${
                    done ? "border-transparent bg-primary text-primary-foreground" : "border-foreground/30"
                  }`}
                >
                  {done && <Check className="h-3 w-3" strokeWidth={3} />}
                </Button>
                <span className={`min-w-0 flex-1 truncate text-xs ${done ? "line-through text-muted-foreground" : ""}`}>
                  {task.title}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">No targets scheduled for today.</p>
          <Button asChild type="button" size="sm" variant="ghost" className="shrink-0 rounded-full px-2 text-xs">
            <Link to="/tasks">Add target <ChevronRight /></Link>
          </Button>
        </div>
      )}
      <div className="mt-2 flex justify-end">
        <Link to="/tasks" className="inline-flex items-center gap-0.5 text-[11px] text-muted-foreground">
          View all <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}

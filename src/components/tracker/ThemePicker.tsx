import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

type AppTheme = "default" | "warm-dusk";

const THEMES: { id: AppTheme; label: string; hint: string; swatch: string[] }[] = [
  {
    id: "default",
    label: "Original",
    hint: "Blue Liquid Glass",
    swatch: ["oklch(0.9755 0.0045 258.32)", "oklch(0.5697 0.1376 249.08)", "oklch(0.1498 0.0161 265.8)"],
  },
  {
    id: "warm-dusk",
    label: "Warm Dusk",
    hint: "Champagne & caramel glass",
    swatch: ["oklch(0.58 0.07 77)", "oklch(0.42 0.08 55)", "oklch(0.94 0.02 80)"],
  },
];

export function normalizeAppTheme(value: string | null): AppTheme {
  return value === "warm-dusk" || value === "claude" ? "warm-dusk" : "default";
}

export function applyAppTheme(theme: AppTheme) {
  document.documentElement.classList.toggle("theme-warm-dusk", theme === "warm-dusk");
}

export function ThemePicker() {
  const [theme, setTheme] = useState<AppTheme>("default");

  useEffect(() => {
    const stored = localStorage.getItem("app-theme");
    const next = normalizeAppTheme(stored);
    setTheme(next);
    applyAppTheme(next);
    if (stored === "claude") localStorage.setItem("app-theme", "warm-dusk");
  }, []);

  const pick = (next: AppTheme) => {
    setTheme(next);
    localStorage.setItem("app-theme", next);
    applyAppTheme(next);
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {THEMES.map((t) => (
        <Button
          key={t.id}
          type="button"
          variant="outline"
          aria-pressed={theme === t.id}
          onClick={() => pick(t.id)}
          className={`h-auto w-full items-stretch justify-start whitespace-normal rounded-2xl p-3 text-left tap active:tap-active ${
            theme === t.id
              ? "border-primary bg-secondary"
              : "border-border bg-surface"
          }`}
        >
          <span className="block w-full min-w-0">
            <span className="mb-2 flex items-center gap-1.5">
              {t.swatch.map((color) => (
                <span
                  key={color}
                  className="h-5 w-5 rounded-full border border-border"
                  style={{ background: color }}
                />
              ))}
              {theme === t.id && <Check className="ml-auto h-4 w-4 text-primary" />}
            </span>
            <span className="block text-sm font-semibold">{t.label}</span>
            <span className="block text-xs text-muted-foreground">{t.hint}</span>
          </span>
        </Button>
      ))}
    </div>
  );
}
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ADMIN_PASSCODE_STORAGE_KEY } from "@/lib/admin-config";
import { adminListWorksheets } from "@/lib/worksheets.functions";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin portal | Clumber Academy" },
      { name: "description", content: "Private admin area for Clumber Academy." },
      { property: "og:title", content: "Admin portal | Clumber Academy" },
      { property: "og:description", content: "Private admin area for Clumber Academy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

const tabs = [
  { to: "/admin/worksheets", label: "Worksheets & Lessons", exact: false },
  { to: "/admin/cards", label: "Revision Cards", exact: false },
  { to: "/admin/blog", label: "Blog Articles", exact: false },
  { to: "/admin/labs", label: "Interactive Labs", exact: false },
  { to: "/admin/students", label: "Students", exact: false },
] as const;

function AdminLayout() {
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(true);
  const [entry, setEntry] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const check = useServerFn(adminListWorksheets);

  const tryPasscode = async (code: string) => {
    setBusy(true);
    try {
      await check({ data: { passcode: code } });
      sessionStorage.setItem(ADMIN_PASSCODE_STORAGE_KEY, code);
      setUnlocked(true);
      setError("");
    } catch {
      setError("That passcode was not recognised.");
      setUnlocked(false);
    } finally {
      setBusy(false);
      setChecking(false);
    }
  };

  useEffect(() => {
    const stored = sessionStorage.getItem(ADMIN_PASSCODE_STORAGE_KEY);
    if (stored) void tryPasscode(stored);
    else setChecking(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (checking) {
    return (
      <section className="mx-auto flex max-w-md flex-col items-center px-5 py-24 sm:px-6">
        <Loader2 className="size-6 animate-spin text-primary" />
      </section>
    );
  }

  if (!unlocked) {
    return (
      <section className="mx-auto flex max-w-md flex-col px-5 py-24 sm:px-6">
        <div className="rounded-lg border border-primary/10 bg-card p-8">
          <Lock className="size-6 text-secondary" />
          <h1 className="mt-4 font-display text-2xl font-extrabold">Admin portal</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter the passcode to manage the Student Hub, worksheets and blog.
          </p>
          <form
            className="mt-6 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void tryPasscode(entry.trim());
            }}
          >
            <Label htmlFor="passcode">Passcode</Label>
            <Input
              id="passcode"
              type="password"
              value={entry}
              onChange={(e) => setEntry(e.target.value)}
              autoComplete="off"
            />
            {error && <p className="text-sm text-secondary">{error}</p>}
            <Button type="submit" size="lg" disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : <Lock />} Unlock
            </Button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-secondary">Private area</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold">Admin portal</h1>
        </div>
      </div>
      <nav aria-label="Admin sections" className="mt-6 flex flex-wrap gap-2 border-b border-primary/15 pb-4">
        {tabs.map((tab) => (
          <Link
            key={tab.to}
            to={tab.to}
            activeOptions={{ exact: tab.exact }}
            activeProps={{ className: "border-primary bg-primary text-primary-foreground shadow-md" }}
            inactiveProps={{ className: "border-primary/25 bg-card text-primary shadow-sm hover:-translate-y-0.5 hover:border-primary/60" }}
            className="inline-flex min-h-11 items-center rounded-full border-2 px-5 py-2 text-sm font-semibold transition-all"
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <div className="mt-8">
        <Outlet />
      </div>
    </section>
  );
}

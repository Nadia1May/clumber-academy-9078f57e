import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StudentHubDoor } from "@/components/student-hub-door";
import { IGCSE_FIRST_LESSON_ID } from "@/lib/course-pricing";
import leafLogo from "@/assets/leaf-logo.png.asset.json";

const links = [
  { to: "/", label: "Home" },
  { to: "/courses", label: "Courses & pricing" },
  { to: "/revision", label: "Revision & Labs" },
  { to: "/tuition", label: "1:1 tuition" },
  { to: "/blog", label: "Blog" },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isStudentHub = pathname.startsWith("/student-hub");

  useEffect(() => {
    if (isStudentHub) setOpen(false);
  }, [isStudentHub]);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-primary/15 bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
          <Link
            to={isStudentHub ? "/student-hub" : "/"}
            className="flex min-w-0 items-center gap-2"
            onClick={() => setOpen(false)}
          >
            <img
              src={leafLogo.url}
              alt="Clumber Academy leaf logo"
              width={290}
              height={369}
              className="h-10 w-auto shrink-0"
            />
            <span className="min-w-0">
              <span className="block font-display text-base font-extrabold leading-tight sm:text-xl">
                Clumber Academy
              </span>
              <span className="mt-1 hidden text-xs text-muted-foreground sm:block">
                Your Path, Your Pace.
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            {isStudentHub ? (
              <Button asChild variant="outline" size="sm">
                <Link to="/">Main website</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="calm" className="hidden md:inline-flex">
                  <Link to="/worksheets/$id" params={{ id: IGCSE_FIRST_LESSON_ID }}>
                    Try free lesson
                  </Link>
                </Button>
                <StudentHubDoor>
                  {(start) => (
                    <Button variant="brand" className="hidden sm:inline-flex" onClick={start}>
                      Student Hub
                    </Button>
                  )}
                </StudentHubDoor>
                <Button
                  variant="outline"
                  aria-expanded={open}
                  aria-controls="site-menu"
                  onClick={() => setOpen(!open)}
                >
                  {open ? <X /> : <Menu />}
                  <span>Menu</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {!isStudentHub && open && (
        <div className="fixed inset-0 z-[60]">
          <button
            type="button"
            aria-label="Dismiss menu"
            className="absolute inset-0 bg-primary/40"
            onClick={() => setOpen(false)}
          />
          <nav
            id="site-menu"
            aria-label="Mobile navigation"
            className="absolute right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col gap-3 overflow-y-auto bg-card p-6 shadow-lg"
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="font-display text-xl font-extrabold">Menu</p>
              <Button variant="ghost" size="icon" aria-label="Close menu" onClick={() => setOpen(false)}>
                <X />
              </Button>
            </div>
            {links.map((link) => (
              <MobileNavigationLink key={link.label} link={link} close={() => setOpen(false)} />
            ))}
            <StudentHubDoor onNavigate={() => setOpen(false)}>
              {(start) => (
                <Button variant="brand" size="lg" className="mt-auto" onClick={start}>
                  Student Hub
                </Button>
              )}
            </StudentHubDoor>
          </nav>
        </div>
      )}

      <main>{children}</main>

      <footer className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-2 md:items-end">
          <div>
            <p className="font-display text-3xl font-extrabold">Your Path, Your Pace.</p>
            <p className="mt-3 max-w-md text-primary-foreground/75">
              Calm, interactive science courses with optional personal support, built around the individual learner.
            </p>
          </div>
          <div className="md:text-right">
            <p className="text-sm text-primary-foreground/65">Course enrolment and enquiries</p>
            <a
              className="mt-3 inline-block break-all font-display text-xl font-semibold hover:text-secondary-tint"
              href="mailto:clumberacademy@gmail.com"
            >
              clumberacademy@gmail.com
            </a>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-primary-foreground/15 px-6 py-5">
          <Link
            to="/student-hub"
            className="inline-flex min-h-11 items-center text-sm text-primary-foreground/75 hover:text-secondary-tint"
          >
            Student Hub
          </Link>
          <Link
            to="/admin"
            className="inline-flex min-h-11 items-center text-sm text-primary-foreground/75 hover:text-secondary-tint"
          >
            Admin log in
          </Link>
        </div>
      </footer>
    </div>
  );
}

type NavigationItem = (typeof links)[number];

function MobileNavigationLink({ link, close }: { link: NavigationItem; close: () => void }) {
  const className =
    "flex min-h-12 items-center rounded-xl border-2 border-primary/20 px-4 font-semibold transition hover:border-primary/60";
  return (
    <Link
      to={link.to}
      onClick={close}
      className={className}
      activeProps={{ className: "border-secondary bg-secondary text-secondary-foreground" }}
    >
      {link.label}
    </Link>
  );
}

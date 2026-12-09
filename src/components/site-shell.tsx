import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import leafLogo from "@/assets/leaf-logo.png.asset.json";

const links = [
  { to: "/", label: "Home" },
  { to: "/courses", label: "Courses" },
  { to: "/worksheets/$id", id: "230e554b-522e-4ae2-88e2-3bc48e932d21", label: "Free lesson" },
  { to: "/tuition", label: "1:1 tuition" },
  { to: "/", hash: "about", label: "About" },
  { to: "/blog", label: "Blog" },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-dvh bg-background text-foreground lg:pl-60">
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-60 flex-col border-r border-primary/15 bg-card p-5 lg:flex">
        <Link to="/" className="flex flex-col items-start gap-3">
          <img src={leafLogo.url} alt="Clumber Academy leaf logo" width={290} height={369} className="h-14 w-auto" />
          <span className="font-display text-xl font-extrabold">Clumber Academy</span>
          <span className="text-sm text-muted-foreground">Your Path, Your Pace.</span>
        </Link>
        <nav aria-label="Main navigation" className="mt-8 flex flex-col gap-3">
          {links.map((link) => <NavigationLink key={link.label} link={link} />)}
        </nav>
        <Button asChild variant="brand" className="mt-auto w-full"><Link to="/student-hub">Enter student code</Link></Button>
      </aside>
      <header className="sticky top-0 z-50 border-b border-primary/15 bg-card shadow-card lg:hidden">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-5 sm:px-6">
          <Link to="/" className="flex min-w-0 shrink-0 items-center gap-3" onClick={() => setOpen(false)}>
            <img src={leafLogo.url} alt="Clumber Academy leaf logo" width={290} height={369} className="h-12 w-auto shrink-0" />
            <span className="min-w-0">
              <span className="block truncate font-display text-xl font-extrabold leading-none">Clumber Academy</span>
              <span className="mt-1 hidden text-xs text-muted-foreground sm:block">Your Path, Your Pace.</span>
            </span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
            {links.map((link) => <NavigationLink key={link.label} link={link} />)}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <Button asChild variant="brand" className="hidden sm:inline-flex"><Link to="/student-hub">Enter student code</Link></Button>
            <Button variant="ghost" className="lg:hidden" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
              {open ? <X /> : <Menu />}<span>Menu</span>
            </Button>
          </div>
        </div>
      </header>
      {open && <div className="fixed inset-0 z-[60]">
        <button type="button" aria-label="Dismiss menu" className="absolute inset-0 bg-primary/40" onClick={() => setOpen(false)} />
        <nav id="site-menu" aria-label="Mobile navigation" className="absolute right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col gap-3 overflow-y-auto bg-card p-6 shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <p className="font-display text-xl font-extrabold">Menu</p>
            <Button variant="ghost" size="icon" aria-label="Close menu" onClick={() => setOpen(false)}><X /></Button>
          </div>
          {links.map((link) => <MobileNavigationLink key={link.label} link={link} close={() => setOpen(false)} />)}
          <Button asChild variant="brand" size="lg" className="mt-auto"><Link to="/student-hub" onClick={() => setOpen(false)}>Enter student code</Link></Button>
        </nav>
      </div>}
      <main>{children}</main>
      <footer className=" bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-2 md:items-end">
          <div><p className="font-display text-3xl font-extrabold">Your Path, Your Pace.</p><p className="mt-3 max-w-md text-primary-foreground/75">Calm, interactive science courses with optional personal support, built around the individual learner.</p></div>
          <div className="md:text-right"><p className="text-sm text-primary-foreground/65">Course enrolment and enquiries</p><a className="mt-3 inline-block break-all font-display text-xl font-semibold hover:text-secondary-tint" href="mailto:clumberacademy@gmail.com">clumberacademy@gmail.com</a></div>
        </div>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-primary-foreground/15 px-6 py-5">
          <Link to="/student-hub" className="inline-flex min-h-11 items-center text-sm text-primary-foreground/75 hover:text-secondary-tint">Student Hub</Link>
          <Link to="/admin" className="inline-flex min-h-11 items-center text-sm text-primary-foreground/75 hover:text-secondary-tint">Admin log in</Link>
        </div>
      </footer>
    </div>
  );
}

type NavigationItem = (typeof links)[number];

function NavigationLink({ link }: { link: NavigationItem }) {
  const className = "inline-flex min-h-11 items-center rounded-full border border-primary/20 px-4 text-base font-semibold transition hover:bg-muted";
  if (link.to === "/worksheets/$id") return <Link to={link.to} params={{ id: link.id }} className={className}>{link.label}</Link>;
  if ("hash" in link) return <Link to={link.to} hash={link.hash} className={className}>{link.label}</Link>;
  return <Link to={link.to} activeOptions={{ exact: true, includeHash: true }} className={className} activeProps={{ className: "border-secondary bg-secondary text-secondary-foreground" }}>{link.label}</Link>;
}

function MobileNavigationLink({ link, close }: { link: NavigationItem; close: () => void }) {
  const className = "flex min-h-12 items-center rounded-xl border-2 border-primary/20 px-4 font-semibold transition hover:border-primary/60";
  if (link.to === "/worksheets/$id") return <Link to={link.to} params={{ id: link.id }} onClick={close} className={className}>{link.label}</Link>;
  if ("hash" in link) return <Link to={link.to} hash={link.hash} onClick={close} className={className}>{link.label}</Link>;
  return <Link to={link.to} onClick={close} className={className} activeProps={{ className: "border-secondary bg-secondary text-secondary-foreground" }}>{link.label}</Link>;
}

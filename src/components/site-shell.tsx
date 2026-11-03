import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import leafLogo from "@/assets/leaf-logo.png.asset.json";

const links = [
  { to: "/", label: "Home" },
  { to: "/tuition", label: "Tuition" },
  { to: "/student-hub", label: "Student Hub" },
  { to: "/blog", label: "Blog" },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-primary/10 bg-background/95 backdrop-blur">
        <div className="mx-auto grid h-20 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)}>
            <img src={leafLogo.url} alt="Clumber Academy leaf logo" width={290} height={369} className="h-12 w-auto shrink-0" />
            <span className="min-w-0">
              <span className="block truncate font-display text-xl font-extrabold leading-none">Clumber Academy</span>
              <span className="mt-1 block text-xs text-muted-foreground">Your Path, Your Pace.</span>
            </span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-2 md:flex">
            {links.map((link) => <Link key={link.to} to={link.to} className="rounded-full border border-foreground/25 px-4 py-2 text-sm font-semibold transition-colors hover:bg-foreground/10" activeProps={{ className: "bg-secondary text-secondary-foreground border-secondary" }} activeOptions={link.to === "/" ? { exact: true } : {}}>{link.label}</Link>)}
            <Button asChild variant="brand" size="lg"><Link to="/contact">Book a free consultation</Link></Button>
          </nav>
          <Button variant="ghost" size="icon" className="min-h-11 min-w-11 md:hidden" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </Button>
        </div>
        {open && <nav aria-label="Mobile navigation" className="px-5 pb-4 md:hidden">
          <div className="mx-auto max-w-7xl rounded-xl bg-card p-3 shadow-card">
            <div className="flex flex-wrap gap-2">
              {links.map((link) => <Link key={link.to} to={link.to} onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center rounded-full border border-primary/25 px-4 text-sm font-semibold transition-colors hover:bg-primary/10" activeProps={{ className: "bg-secondary text-secondary-foreground border-secondary" }} activeOptions={link.to === "/" ? { exact: true } : {}}>{link.label}</Link>)}
            </div>
            <Button asChild variant="brand" size="lg" className="mt-3 w-full"><Link to="/contact" onClick={() => setOpen(false)}>Book a free consultation</Link></Button>
          </div>
        </nav>}
      </header>
      <main>{children}</main>
      <footer className="mt-20 bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-2 md:items-end">
          <div><p className="font-display text-3xl font-extrabold">Your Path, Your Pace.</p><p className="mt-3 max-w-md text-primary-foreground/75">Supportive online science tuition built around the individual learner.</p></div>
          <div className="md:text-right"><p className="text-xs text-primary-foreground/60">Booking & enquiries</p><a className="mt-3 inline-block break-all font-display text-xl font-semibold hover:text-secondary-tint" href="mailto:clumberacademy@gmail.com">clumberacademy@gmail.com</a></div>
        </div>
        <div className="mx-auto max-w-7xl border-t border-primary-foreground/15 px-6 py-5">
          <Link to="/admin" className="inline-flex min-h-11 items-center text-sm text-primary-foreground/75 hover:text-secondary-tint">Admin log in</Link>
        </div>
      </footer>
    </div>
  );
}
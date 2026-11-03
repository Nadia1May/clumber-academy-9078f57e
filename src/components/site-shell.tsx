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
      <header className="sticky top-0 z-50 border-b border-primary/15 bg-card shadow-card">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)}>
            <img src={leafLogo.url} alt="Clumber Academy leaf logo" width={290} height={369} className="h-12 w-auto shrink-0" />
            <span className="min-w-0">
              <span className="block truncate font-display text-xl font-extrabold leading-none">Clumber Academy</span>
              <span className="mt-1 block text-xs text-muted-foreground">Your Path, Your Pace.</span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-3">
            <Button asChild variant="brand" size="lg" className="hidden sm:inline-flex"><Link to="/contact">Book a free consultation</Link></Button>
            <Button variant="ghost" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
              {open ? <X /> : <Menu />}<span>Menu</span>
            </Button>
          </div>
        </div>
      </header>
      {open && <div className="fixed inset-0 z-[60]">
        <button type="button" aria-label="Close menu" className="absolute inset-0 bg-primary/40" onClick={() => setOpen(false)} />
        <nav id="site-menu" aria-label="Main navigation" className="absolute right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col gap-3 bg-card p-6 shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <p className="font-display text-xl font-extrabold">Menu</p>
            <Button variant="ghost" size="icon" aria-label="Close menu" onClick={() => setOpen(false)}><X /></Button>
          </div>
          {links.map((link) => <Link key={link.to} to={link.to} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-xl border-2 border-primary/20 px-4 font-semibold transition hover:border-primary/60" activeProps={{ className: "bg-secondary text-secondary-foreground border-secondary" }} activeOptions={link.to === "/" ? { exact: true } : {}}>{link.label}</Link>)}
          <Button asChild variant="brand" size="lg" className="mt-auto"><Link to="/contact" onClick={() => setOpen(false)}>Book a free consultation</Link></Button>
        </nav>
      </div>}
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
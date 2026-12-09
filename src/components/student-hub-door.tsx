import { Link, useNavigate } from "@tanstack/react-router";
import { BookOpen, KeyRound, Loader2, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FREE_SAMPLE_LESSON_ID } from "@/lib/lesson-access";
import { linkStudentAccount, readStudentAccount } from "@/lib/student-account";
import { normaliseStudentCode } from "@/lib/student-codes";

/** Student Hub button: a device that already holds a code goes straight in, everyone else picks between their code and the free area. */
export function StudentHubDoor({ children, onNavigate }: { children: (open: () => void) => ReactNode; onNavigate?: () => void }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [entry, setEntry] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const close = () => { setOpen(false); setTyping(false); setMessage(""); };
  const enter = () => { close(); onNavigate?.(); void navigate({ to: "/student-hub" }); };
  const start = () => { if (readStudentAccount()) enter(); else setOpen(true); };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const submit = async () => {
    const code = normaliseStudentCode(entry);
    if (!code) return;
    setBusy(true);
    setMessage("");
    try {
      if (await linkStudentAccount(code)) { setEntry(""); enter(); }
      else setMessage("That code was not recognised. Check it and try again, or ask Nadia.");
    } catch {
      setMessage("Something went wrong saving your code. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const card = "flex flex-col gap-3 rounded-3xl bg-card p-6 text-left text-foreground shadow-lg";
  return <>
    {children(start)}
    {open && <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-labelledby="hub-door-title">
      <button type="button" aria-label="Close Student Hub choices" className="absolute inset-0 bg-primary/90" onClick={close} />
      <div className="relative my-auto w-full max-w-3xl">
        <div className="mb-5 flex items-start justify-between gap-4 text-primary-foreground">
          <div>
            <h2 id="hub-door-title" className="font-display text-2xl font-extrabold sm:text-3xl">Welcome to the Student Hub</h2>
            <p className="mt-1 text-primary-foreground/80">Pick the door that fits you today.</p>
          </div>
          <Button variant="outline" onClick={close}><X /> Close</Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={card}>
            <KeyRound className="size-8 text-secondary" aria-hidden />
            <h3 className="font-display text-xl font-bold">I have a student code</h3>
            <p className="text-muted-foreground">Type your code once to open your course. This device will remember you, no password needed.</p>
            {typing ? <form className="mt-auto flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
              <Label htmlFor="hub-door-code">Your access code</Label>
              <Input id="hub-door-code" autoFocus value={entry} onChange={(event) => setEntry(event.target.value)} autoComplete="off" autoCapitalize="characters" placeholder="FOX-MAPLE-4821" />
              <Button type="submit" variant="brand" size="lg" disabled={busy || !entry.trim()}>{busy ? <Loader2 className="animate-spin" /> : <KeyRound />} Open my course</Button>
              {message && <p role="alert" className="text-sm text-secondary">{message}</p>}
            </form> : <Button variant="brand" size="lg" className="mt-auto" onClick={() => setTyping(true)}>Enter my student code</Button>}
          </div>
          <div className={card}>
            <BookOpen className="size-8 text-secondary" aria-hidden />
            <h3 className="font-display text-xl font-bold">I'm just exploring</h3>
            <p className="text-muted-foreground">Try a whole lesson to see how it feels. Revision cards and interactive labs are free too. No sign-up, no card details.</p>
            <Button asChild size="lg" className="mt-auto whitespace-normal"><Link to="/worksheets/$id" params={{ id: FREE_SAMPLE_LESSON_ID }} onClick={() => { close(); onNavigate?.(); }}>Try sample lesson (Animal Cells)</Link></Button>
            <Link to="/student-hub" search={{ tab: "confidence" }} onClick={() => { close(); onNavigate?.(); }} className="inline-flex min-h-11 items-center justify-center text-sm font-semibold text-secondary underline underline-offset-4">Or explore free revision cards &amp; labs</Link>
          </div>
        </div>
      </div>
    </div>}
  </>;
}

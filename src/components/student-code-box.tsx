import { useEffect, useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { normaliseStudentCode } from "@/lib/student-codes";
import { linkStudentAccount, readStudentAccount, STUDENT_ACCOUNT_EVENT, unlinkStudentAccount, type StudentAccount } from "@/lib/student-account";

/** Quiet box on the Student Hub where a student types their personal code once to save progress to their account. */
export function StudentCodeBox({ linkCode, onLinked }: { linkCode?: string; onLinked?: () => void }) {
  const [account, setAccount] = useState<StudentAccount | null>(null);
  const [open, setOpen] = useState(false);
  const [entry, setEntry] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const link = async (raw: string) => {
    const code = normaliseStudentCode(raw);
    if (!code) return;
    setBusy(true);
    setMessage("");
    try {
      const ok = await linkStudentAccount(code);
      if (ok) { setOpen(false); setEntry(""); }
      else { setOpen(true); setMessage("That code was not recognised. Check it and try again, or ask Nadia."); }
    } catch {
      setOpen(true);
      setMessage("Something went wrong saving your code. Please try again.");
    } finally {
      setBusy(false);
      onLinked?.();
    }
  };

  useEffect(() => {
    const sync = () => setAccount(readStudentAccount());
    sync();
    window.addEventListener(STUDENT_ACCOUNT_EVENT, sync);
    // A personal link from Nadia carries the code, or a returning device refreshes its ticks.
    const saved = readStudentAccount();
    if (linkCode && linkCode !== saved?.code) void link(linkCode);
    else if (saved) void linkStudentAccount(saved.code).then((ok) => { if (!ok) unlinkStudentAccount(); }).catch(() => undefined);
    return () => window.removeEventListener(STUDENT_ACCOUNT_EVENT, sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (account) {
    return <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl card-surface px-5 py-4">
      <p className="min-w-0"><strong>Hi {account.firstName}.</strong> Your lesson ticks are being saved to your account.</p>
      <Button variant="outline" size="sm" onClick={unlinkStudentAccount}>Unlink this device</Button>
    </div>;
  }
  if (!open) {
    return <Button variant="outline" disabled={busy} onClick={() => setOpen(true)}>{busy ? <Loader2 className="animate-spin" /> : <KeyRound />} Have an access code? Enter it here</Button>;
  }
  return <form className="rounded-2xl card-surface p-5" onSubmit={(event) => { event.preventDefault(); void link(entry); }}>
    <Label htmlFor="student-code">Your access code</Label>
    <p className="mt-1 text-sm text-muted-foreground">Type it once and this device will remember you. No password needed.</p>
    <div className="mt-3 flex flex-wrap gap-3">
      <Input id="student-code" value={entry} onChange={(event) => setEntry(event.target.value)} autoComplete="off" autoCapitalize="characters" placeholder="FOX-MAPLE-4821" className="max-w-xs" />
      <Button type="submit" disabled={busy || !entry.trim()}>{busy ? <Loader2 className="animate-spin" /> : <KeyRound />} Save my code</Button>
      <Button type="button" variant="ghost" onClick={() => { setOpen(false); setMessage(""); }}>Not now</Button>
    </div>
    {message && <p role="alert" className="mt-3 text-sm text-secondary">{message}</p>}
  </form>;
}

import { useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  beginCheckIn,
  CHECK_IN_EVENT,
  checkInDue,
  readCheckInSession,
  snoozeCheckIn,
  withInterval,
  workedMinutes,
  writeCheckInSession,
  type CheckInSession,
} from "@/lib/check-in-session";
import {
  DEFAULT_BREAK_MINUTES,
  DEFAULT_CHECK_IN_MINUTES,
  PROFILE_EVENT,
  readStudentProfile,
} from "@/lib/student-profile";

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** A calm, optional pause: translucent green screen with a cream card asking what the learner needs. */
export function GentleCheckInModal({
  open,
  workedMinutes,
  defaultBreakMinutes,
  onSnooze10,
  onResumeWork,
  onTurnOff,
}: {
  open: boolean;
  workedMinutes: number;
  defaultBreakMinutes: number;
  onSnooze10: () => void;
  onResumeWork: () => void;
  onTurnOff?: () => void;
}) {
  const [breakEndsAt, setBreakEndsAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!open) setBreakEndsAt(null);
  }, [open]);

  useEffect(() => {
    if (!breakEndsAt) return;
    const tick = () => setSecondsLeft(Math.max(0, Math.round((breakEndsAt - Date.now()) / 1000)));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [breakEndsAt]);

  const onBreak = breakEndsAt !== null;
  const breakOver = onBreak && secondsLeft === 0;
  const worked = `${workedMinutes} ${workedMinutes === 1 ? "minute" : "minutes"}`;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(next) => !next && onResumeWork()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-primary/80 backdrop-blur-sm" />
        <DialogPrimitive.Content
          onPointerDownOutside={(event) => event.preventDefault()}
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-primary/15 bg-card p-6 text-center text-foreground shadow-xl outline-hidden sm:p-8"
        >
          <Leaf className="mx-auto size-8 text-secondary" aria-hidden="true" />

          {!onBreak && (
            <>
              <DialogPrimitive.Title className="mt-3 font-display text-2xl font-bold">
                Let's check in
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-3 text-base leading-relaxed text-muted-foreground">
                You've been working for {worked}. What does your body need?
              </DialogPrimitive.Description>
              <div className="mt-6 grid gap-3">
                <Button
                  type="button"
                  variant="brand"
                  onClick={() => setBreakEndsAt(Date.now() + defaultBreakMinutes * 60 * 1000)}
                >
                  Take a {defaultBreakMinutes} minute break
                </Button>
                <Button type="button" variant="outline" onClick={onSnooze10}>
                  Snooze for 10 minutes
                </Button>
                <Button type="button" variant="outline" onClick={onResumeWork}>
                  I'm fine, keep going
                </Button>
                {onTurnOff && (
                  <Button type="button" variant="ghost" size="sm" onClick={onTurnOff}>
                    Turn off check-ins for today
                  </Button>
                )}
              </div>
            </>
          )}

          {onBreak && (
            <>
              <DialogPrimitive.Title className="mt-3 font-display text-2xl font-bold">
                {breakOver ? "Break finished" : "Enjoy your break"}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-3 text-base leading-relaxed text-muted-foreground">
                {breakOver
                  ? "Come back whenever you feel ready, there is no rush."
                  : "Stretch, have a drink or look away from the screen."}
              </DialogPrimitive.Description>
              {!breakOver && (
                <p
                  role="timer"
                  aria-label={`${Math.ceil(secondsLeft / 60)} minutes of break left`}
                  className="mt-5 font-display text-5xl font-bold tabular-nums text-primary"
                >
                  {clock(secondsLeft)}
                </p>
              )}
              <div className="mt-6 grid gap-3">
                <Button type="button" variant={breakOver ? "brand" : "outline"} onClick={onResumeWork}>
                  {breakOver ? "Back to my work" : "End my break early"}
                </Button>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Watches today's check-in session on every page, so the pause arrives during lessons and revision too. */
export function GentleCheckIn() {
  const [session, setSession] = useState<CheckInSession | null>(null);
  const [intervalMins, setIntervalMins] = useState(DEFAULT_CHECK_IN_MINUTES);
  const [breakMins, setBreakMins] = useState(DEFAULT_BREAK_MINUTES);
  const [due, setDue] = useState(false);

  useEffect(() => {
    const sync = () => setSession(readCheckInSession());
    const syncProfile = () => {
      const profile = readStudentProfile();
      setIntervalMins(profile?.checkInMinutes ?? DEFAULT_CHECK_IN_MINUTES);
      setBreakMins(profile?.breakMinutes ?? DEFAULT_BREAK_MINUTES);
    };
    sync();
    syncProfile();
    window.addEventListener(CHECK_IN_EVENT, sync);
    window.addEventListener("storage", sync);
    window.addEventListener(PROFILE_EVENT, syncProfile);
    return () => {
      window.removeEventListener(CHECK_IN_EVENT, sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener(PROFILE_EVENT, syncProfile);
    };
  }, []);

  useEffect(() => {
    if (session && session.intervalMins !== intervalMins) writeCheckInSession(withInterval(session, intervalMins));
  }, [session, intervalMins]);

  useEffect(() => {
    if (!session) {
      setDue(false);
      return;
    }
    const check = () => setDue(checkInDue(session, Date.now()));
    check();
    const timer = window.setInterval(check, 15 * 1000);
    return () => window.clearInterval(timer);
  }, [session]);

  if (!session) return null;

  return (
    <GentleCheckInModal
      open={due}
      workedMinutes={due ? workedMinutes(session, Date.now()) : 0}
      defaultBreakMinutes={breakMins}
      onSnooze10={() => writeCheckInSession(snoozeCheckIn(session, Date.now()))}
      onResumeWork={() => writeCheckInSession(beginCheckIn(Date.now(), intervalMins))}
      onTurnOff={() => writeCheckInSession(null)}
    />
  );
}

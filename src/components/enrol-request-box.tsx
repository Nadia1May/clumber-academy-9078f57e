import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Send, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitEnrolmentRequest } from "@/lib/enquiries.functions";

/** Lets a family ask Nadia to enrol them on a locked course or module. Nothing unlocks until Nadia adds the student herself. */
export function EnrolRequestBox({ enrolment, courseLabel }: { enrolment: string; courseLabel: string }) {
  const send = useServerFn(submitEnrolmentRequest);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", studentName: "", targetExamMonth: "", message: "" });
  const [status, setStatus] = useState<"idle" | "busy" | "sent" | "error">("idle");

  if (status === "sent") {
    return <p role="status" className="rounded-2xl card-surface p-5"><strong>Thank you, your request has reached Nadia.</strong> She will reply by email with how to pay. Your personal access code is sent once payment has arrived.</p>;
  }
  if (!open) return <Button onClick={() => setOpen(true)}><Sprout /> Enrol with Nadia</Button>;

  const field = (key: keyof typeof form) => ({ value: form[key], onChange: (event: { target: { value: string } }) => setForm({ ...form, [key]: event.target.value }) });
  return <form className="grid gap-4 rounded-2xl card-surface p-5" onSubmit={async (event) => {
    event.preventDefault();
    setStatus("busy");
    try { await send({ data: { ...form, enrolment } }); setStatus("sent"); }
    catch { setStatus("error"); }
  }}>
    <p><strong>Ask to enrol on {courseLabel}.</strong> This sends Nadia a message. She will email you back with how to pay, and the lessons open once payment has arrived.</p>
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="grid gap-2"><Label htmlFor="enrol-name">Your name</Label><Input id="enrol-name" required maxLength={120} autoComplete="name" {...field("name")} /></div>
      <div className="grid gap-2"><Label htmlFor="enrol-email">Your email</Label><Input id="enrol-email" type="email" required maxLength={200} autoComplete="email" {...field("email")} /></div>
    </div>
    <div className="grid gap-2"><Label htmlFor="enrol-student">Student's name, if it is not you</Label><Input id="enrol-student" maxLength={120} {...field("studentName")} /></div>
    <div className="grid gap-2"><Label htmlFor="enrol-exam-month">Target exam month and year (optional)</Label><Input id="enrol-exam-month" type="month" {...field("targetExamMonth")} /></div>
    <div className="grid gap-2"><Label htmlFor="enrol-message">Anything you would like Nadia to know (optional)</Label><Textarea id="enrol-message" rows={3} maxLength={2000} {...field("message")} /></div>
    <div className="flex flex-wrap gap-3">
      <Button type="submit" disabled={status === "busy"}>{status === "busy" ? <Loader2 className="animate-spin" /> : <Send />} Send my request</Button>
      <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Not now</Button>
    </div>
    {status === "error" && <p role="alert" className="text-sm text-secondary">Sorry, that did not send. Please try again, or email clumberacademy@gmail.com.</p>}
  </form>;
}

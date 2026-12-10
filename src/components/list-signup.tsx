import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { joinList } from "@/lib/enquiries.functions";

/** One email field that adds the visitor to a waiting list or the mailing list. */
export function ListSignup({ list, buttonLabel, thanks, offerUpdates = false }: { list: string; buttonLabel: string; thanks: string; offerUpdates?: boolean }) {
  const send = useServerFn(joinList);
  const [email, setEmail] = useState("");
  const [alsoUpdates, setAlsoUpdates] = useState(false);
  const [status, setStatus] = useState<"idle" | "busy" | "sent" | "error">("idle");
  const id = `list-email-${list}`;
  const updatesId = `list-updates-${list}`;

  if (status === "sent") return <p role="status" className="font-semibold">{thanks}</p>;
  return (
    <form className="grid gap-3" onSubmit={async (event) => {
      event.preventDefault();
      setStatus("busy");
      try { await send({ data: { email, list, ...(offerUpdates ? { alsoUpdates } : {}) } }); setStatus("sent"); }
      catch { setStatus("error"); }
    }}>
      <Label htmlFor={id}>Your email</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input id={id} type="email" required maxLength={200} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="min-h-12 bg-background sm:flex-1" />
        <Button type="submit" variant="brand" size="lg" disabled={status === "busy"} className="h-auto min-h-12 whitespace-normal py-3">{status === "busy" && <Loader2 className="animate-spin" />}{buttonLabel}</Button>
      </div>
      {offerUpdates && <div className="flex items-start gap-3 pt-1">
        <Checkbox id={updatesId} checked={alsoUpdates} onCheckedChange={(checked) => setAlsoUpdates(checked === true)} className="mt-0.5 size-5" />
        <Label htmlFor={updatesId} className="cursor-pointer leading-relaxed">Also send me Clumber Academy news, including new courses and blog posts (optional)</Label>
      </div>}
      {status === "error" && <p role="alert" className="text-sm text-secondary">Sorry, that did not send. Please try again, or email clumberacademy@gmail.com.</p>}
    </form>
  );
}

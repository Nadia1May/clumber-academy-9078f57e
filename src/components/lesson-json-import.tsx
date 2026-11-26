import { useState } from "react";
import { ClipboardPaste, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { parseLessonJson, type ImportedLesson } from "@/lib/lesson-import";

type Props = {
  /** True when the lesson already has activities that a paste would replace. */
  hasContent: boolean;
  onApply: (lesson: ImportedLesson) => Promise<void>;
};

export function LessonJsonImport({ hasContent, onApply }: Props) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const apply = async () => {
    const result = parseLessonJson(code);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onApply(result.lesson);
      setCode("");
      setOpen(false);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Something went wrong adding that lesson.");
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <div>
        <Button type="button" variant="brand" onClick={() => setOpen(true)}>
          <ClipboardPaste /> Paste lesson code
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-3 rounded-lg border border-primary/10 bg-card p-6">
      <h3 className="font-display text-xl font-bold">Paste lesson code</h3>
      <p className="text-sm text-muted-foreground">
        Paste the whole lesson code here. It fills in the objectives, reading, activities, exam questions and revision
        cards. Your chapter, section and lesson number stay as they are.
      </p>
      {hasContent && (
        <p className="text-sm font-semibold">This replaces the activities already in this lesson.</p>
      )}
      <Textarea
        aria-label="Lesson code"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        rows={8}
        placeholder="Paste here, starting with { and ending with }"
      />
      {error && (
        <p className="text-sm font-semibold text-destructive" role="alert">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="button" disabled={busy || !code.trim()} onClick={() => void apply()}>
          {busy ? <Loader2 className="animate-spin" /> : <ClipboardPaste />} Add to this lesson
        </Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { InteractiveLab } from "@/lib/interactive-labs.functions";

export function InteractiveLabsPanel({ labs }: { labs: InteractiveLab[] }) {
  const [filter, setFilter] = useState("All labs");
  const filters = useMemo(
    () => ["All labs", ...new Set(labs.flatMap((lab) => [...lab.stages, ...lab.subjects]))],
    [labs],
  );
  const visible = filter === "All labs"
    ? labs
    : labs.filter((lab) => lab.stages.includes(filter) || lab.subjects.includes(filter));

  return (
    <div>
      <p className="max-w-2xl text-muted-foreground">
        Playful ways to revisit science concepts. Choose a lab and explore at your own pace, with no lesson to complete.
      </p>
      {labs.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2" aria-label="Filter interactive labs">
          {filters.map((item) => (
            <Button
              key={item}
              size="sm"
              variant={filter === item ? "default" : "ghost"}
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item}
            </Button>
          ))}
        </div>
      )}
      {visible.length === 0 ? (
        <p className="mt-7 rounded-lg border border-primary/10 bg-chapter p-6 text-muted-foreground">
          No interactive labs are here yet. Please check back soon.
        </p>
      ) : (
        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {visible.map((lab) => (
            <article key={lab.id} className="card-surface flex flex-col rounded-2xl p-6">
              <FlaskConical className="size-7 text-secondary" aria-hidden="true" />
              <h3 className="mt-4 font-display font-bold">{lab.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{lab.summary}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                {[...lab.stages, ...lab.subjects].map((tag) => (
                  <span key={tag} className="rounded-full border border-primary/20 px-3 py-1">{tag}</span>
                ))}
              </div>
              <Button asChild variant="brand" size="lg" className="mt-6 self-start">
                <Link to="/labs/$slug" params={{ slug: lab.slug }}>
                  Explore lab <ArrowRight />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

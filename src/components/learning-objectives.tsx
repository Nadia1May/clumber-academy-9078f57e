import { learningObjectives } from "@/lib/worksheet-objectives";

/**
 * The lesson's learning objectives, shown under the title. Colours are
 * inherited so the same calm list works on the green lesson banner and the
 * terracotta admin preview.
 */
export function LearningObjectives({ text }: { text: string }) {
  const items = learningObjectives(text);
  if (items.length === 0) return null;
  return (
    <div className="mt-4 max-w-2xl">
      <p className="text-sm font-semibold opacity-90">
        {items.length > 1 ? "By the end of this lesson, you will be able to:" : "In this lesson:"}
      </p>
      {items.length === 1 ? (
        <p className="mt-2 opacity-85">{items[0]}</p>
      ) : (
        <ul className="mt-3 grid gap-2">
          {items.map((item, index) => (
            <li key={`${index}-${item}`} className="flex gap-3 opacity-85">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-current" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

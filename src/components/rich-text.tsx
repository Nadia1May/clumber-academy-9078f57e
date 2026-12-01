import { Fragment } from "react";
import { parseRichText, type InlineToken } from "@/lib/rich-text";

/** Lets science text use <sub> and <sup>, for example CO<sub>2</sub>, without allowing any other HTML. */
function withScripts(text: string): React.ReactNode {
  if (!text.includes("<su")) return text;
  return text.split(/(<su[bp]>[^<]*<\/su[bp]>)/).map((piece, index) => {
    const match = /^<(su[bp])>([^<]*)<\/su[bp]>$/.exec(piece);
    if (!match) return <Fragment key={index}>{piece}</Fragment>;
    return match[1] === "sub" ? <sub key={index}>{match[2]}</sub> : <sup key={index}>{match[2]}</sup>;
  });
}

function Inline({ tokens }: { tokens: InlineToken[] }) {
  return (
    <>
      {tokens.map((token, index) => {
        let node: React.ReactNode = withScripts(token.text);
        if (token.underline) node = <u className="underline-offset-4">{node}</u>;
        if (token.italic) node = <em>{node}</em>;
        if (token.bold) node = <strong className="font-semibold text-foreground">{node}</strong>;
        return <Fragment key={index}>{node}</Fragment>;
      })}
    </>
  );
}

/** Renders teacher text with bold, italics, underline and bullet points. */
export function RichText({ text, className = "" }: { text: string; className?: string }) {
  const blocks = parseRichText(text);
  return (
    <div className={`grid gap-3 ${className}`}>
      {blocks.map((block, index) =>
        block.type === "list" ? (
          <ul key={index} className="grid list-disc gap-1.5 pl-6 marker:text-secondary">
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>
                <Inline tokens={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={index}>
            {block.lines.map((line, lineIndex) => (
              <Fragment key={lineIndex}>
                {lineIndex > 0 && <br />}
                <Inline tokens={line} />
              </Fragment>
            ))}
          </p>
        ),
      )}
    </div>
  );
}

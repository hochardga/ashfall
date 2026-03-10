import { cn } from "@/lib/utils";

function renderBlock(block: string, index: number) {
  const lines = block
    .split("\n")
    .map((line) => line.trimEnd())
    .filter(Boolean);

  if (lines.length === 0) {
    return null;
  }

  if (lines.every((line) => line.trim().startsWith("- "))) {
    return (
      <ul className="space-y-2 pl-5 text-sm leading-7 text-ashfall-text-muted" key={index}>
        {lines.map((line) => (
          <li key={line}>{line.trim().slice(2)}</li>
        ))}
      </ul>
    );
  }

  if (lines.every((line) => /^\d+\./.test(line.trim()))) {
    return (
      <ol className="space-y-2 pl-5 text-sm leading-7 text-ashfall-text-muted" key={index}>
        {lines.map((line) => (
          <li key={line}>{line.trim().replace(/^\d+\.\s*/, "")}</li>
        ))}
      </ol>
    );
  }

  if (lines[0]?.trim().startsWith("> ")) {
    return (
      <blockquote
        className="border-l-2 border-ashfall-secondary/40 pl-4 text-sm italic leading-7 text-ashfall-text"
        key={index}
      >
        {lines.map((line) => line.replace(/^>\s?/, "")).join(" ")}
      </blockquote>
    );
  }

  return (
    <p
      className="whitespace-pre-line text-sm leading-7 text-ashfall-text-muted"
      key={index}
    >
      {lines.join("\n")}
    </p>
  );
}

export function RichText({
  className,
  content,
}: {
  className?: string;
  content?: string | null;
}) {
  if (!content) {
    return null;
  }

  const blocks = content.split(/\n{2,}/);

  return (
    <div className={cn("space-y-4", className)}>
      {blocks.map((block, index) => renderBlock(block, index))}
    </div>
  );
}

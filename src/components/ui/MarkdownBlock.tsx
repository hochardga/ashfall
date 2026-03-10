import { Fragment } from "react";

function renderBlock(block: string, index: number) {
  const trimmed = block.trim();

  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith("### ")) {
    return (
      <h3 key={index} className="text-lg font-semibold text-ink">
        {trimmed.slice(4)}
      </h3>
    );
  }

  if (trimmed.startsWith("## ")) {
    return (
      <h2 key={index} className="text-2xl font-semibold text-ink">
        {trimmed.slice(3)}
      </h2>
    );
  }

  if (trimmed.startsWith("- ")) {
    const items = trimmed
      .split("\n")
      .map((line) => line.replace(/^- /, "").trim())
      .filter(Boolean);

    return (
      <ul key={index}>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }

  const lines = trimmed.split("\n");

  return (
    <p key={index}>
      {lines.map((line, lineIndex) => (
        <Fragment key={`${index}-${lineIndex}`}>
          {line}
          {lineIndex < lines.length - 1 ? <br /> : null}
        </Fragment>
      ))}
    </p>
  );
}

export function MarkdownBlock({ markdown }: { markdown: string }) {
  return <div className="markdown">{markdown.split(/\n{2,}/).map(renderBlock)}</div>;
}

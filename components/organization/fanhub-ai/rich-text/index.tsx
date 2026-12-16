import { Fragment } from "react";
import LinkedText from "@/components/common/linked-text";

interface RichTextProps {
  text: string;
}

// "**bold**" spans; the text between them.
const BOLD = /\*\*(.+?)\*\*/g;
// "- item" / "* item" at the start of a line.
const BULLET = /^(\s*)[-*]\s+/;

// One line: bold where the agent wrote **…**, links where it wrote a web address.
function Line({ line }: { line: string }) {
  const parts: { bold: boolean; text: string }[] = [];
  let last = 0;
  for (const match of line.matchAll(BOLD)) {
    if (match.index > last) parts.push({ bold: false, text: line.slice(last, match.index) });
    parts.push({ bold: true, text: match[1] });
    last = match.index + match[0].length;
  }
  if (last < line.length) parts.push({ bold: false, text: line.slice(last) });
  return (
    <>
      {parts.map((part, i) =>
        part.bold ? (
          <strong key={i} className="font-semibold">
            <LinkedText text={part.text} />
          </strong>
        ) : (
          <LinkedText key={i} text={part.text} />
        )
      )}
    </>
  );
}

// The same text as one plain line, e.g. for the chat list's preview: no "**" marks, list items as "•", line
// breaks as spaces.
export function plainText(text: string) {
  return text
    .split("\n")
    .map((line) => line.replace(BULLET, "$1• ").replace(BOLD, "$1").trim())
    .filter(Boolean)
    .join(" ");
}

// The agent's text with the little Markdown it writes: **bold** and "- " list items (shown as "•"). Line
// breaks stay when the parent has `whitespace-pre-line`.
export default function RichText({ text }: RichTextProps) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          <Line line={line.replace(BULLET, "$1• ")} />
          {i < lines.length - 1 && "\n"}
        </Fragment>
      ))}
    </>
  );
}

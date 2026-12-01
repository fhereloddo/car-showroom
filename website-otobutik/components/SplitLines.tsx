import React from "react";

interface SplitLinesProps {
  lines: readonly string[];
  as?: "h1" | "h2" | "h3";
  className?: string;
  style?: React.CSSProperties;
  mode?: "hero" | "scroll";
}

export function SplitLines({
  lines,
  as: Tag = "h2",
  className,
  style,
  mode = "scroll",
}: SplitLinesProps) {
  return (
    <Tag
      className={className}
      style={style}
      data-split-group={mode}
    >
      {lines.map((line, idx) => (
        <span key={idx} className="split-line-mask">
          <span
            className="split-line-inner"
            data-split-line={mode}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}

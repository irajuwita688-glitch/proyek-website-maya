"use client";

import { ExternalLink } from "lucide-react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { cn } from "@/lib/utils";
import { SolutionAccordion } from "./solution-accordion";

const SOLUTION_PATTERN =
  /^:::pembahasan[ \t]*(.*)\r?\n([\s\S]*?)^:::[ \t]*$/gm;

type Segment =
  | { type: "markdown"; value: string }
  | { type: "solution"; title: string; value: string };

function splitContent(content: string): Segment[] {
  const segments: Segment[] = [];
  let lastIndex = 0;

  for (const match of content.matchAll(SOLUTION_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      segments.push({
        type: "markdown",
        value: content.slice(lastIndex, index),
      });
    }
    segments.push({
      type: "solution",
      title: match[1] ?? "",
      value: match[2] ?? "",
    });
    lastIndex = index + match[0].length;
  }

  if (lastIndex < content.length) {
    segments.push({ type: "markdown", value: content.slice(lastIndex) });
  }

  return segments.filter((segment) => segment.value.trim().length > 0);
}

function MarkdownBlock({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[
        [
          rehypeKatex,
          {
            throwOnError: false,
            strict: false,
            trust: false,
            output: "html",
          },
        ],
      ]}
      components={{
        a: ({ href, children: linkChildren }) => {
          const external = href?.startsWith("http");
          return (
            <a
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer noopener" : undefined}
            >
              {linkChildren}
              {external ? (
                <ExternalLink
                  size={12}
                  className="ml-1 inline-block align-baseline"
                />
              ) : null}
            </a>
          );
        },
        table: ({ children: tableChildren }) => (
          <div className="scrollbar-slim overflow-x-auto">
            <table>{tableChildren}</table>
          </div>
        ),
        input: (props) => (
          <input
            {...props}
            disabled
            className="mr-1.5 h-3.5 w-3.5 accent-brand-600"
          />
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  );
}

export function MarkdownMathRenderer({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  if (!content?.trim()) {
    return (
      <p className="rounded-xl border border-dashed border-line bg-white p-6 text-center text-sm text-muted">
        Belum ada konten. Mulai menulis di editor materi.
      </p>
    );
  }

  const segments = splitContent(content);

  return (
    <div className={cn("article-body", className)}>
      {segments.map((segment, index) =>
        segment.type === "solution" ? (
          <SolutionAccordion key={`solution-${index}`} title={segment.title}>
            <MarkdownBlock>{segment.value}</MarkdownBlock>
          </SolutionAccordion>
        ) : (
          <MarkdownBlock key={`markdown-${index}`}>
            {segment.value}
          </MarkdownBlock>
        ),
      )}
    </div>
  );
}

export function MarkdownPreview({ children }: { children: string }) {
  return (
    <div className="article-body text-[0.95rem]">
      <MarkdownBlock>{children}</MarkdownBlock>
    </div>
  );
}

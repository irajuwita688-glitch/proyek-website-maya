import katex from "katex";
import { cn } from "@/lib/utils";

type TexProps = {
  children: string;
  block?: boolean;
  className?: string;
};

/**
 * Small KaTeX wrapper. Renders LaTeX to static HTML so it works in both
 * Server and Client Components without extra runtime dependencies.
 */
export function Tex({ children, block = false, className }: TexProps) {
  let html: string;
  try {
    html = katex.renderToString(children, {
      displayMode: block,
      throwOnError: false,
      strict: false,
      trust: false,
      output: "html",
    });
  } catch {
    return (
      <code className={cn("rounded bg-slate-100 px-1.5 py-0.5", className)}>
        {children}
      </code>
    );
  }

  if (block) {
    return (
      <div
        className={cn("katex-block overflow-x-auto", className)}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={cn("katex-inline", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

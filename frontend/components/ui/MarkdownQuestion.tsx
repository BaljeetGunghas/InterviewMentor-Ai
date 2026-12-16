"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

interface Props {
  content: string;
  className?: string;
}

const components: Components = {
  p: ({ children }) => (
    <p className="mb-2 last:mb-0 text-slate-200 leading-relaxed">{children}</p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-slate-50">{children}</strong>
  ),
  // Detect inline vs block by checking if the parent is <pre>
  // react-markdown v8+: `inline` prop is unreliable; check children for newlines instead
  code: ({ children, className }) => {
    const isBlock = className?.startsWith("language-") ||
                    String(children).includes("\n");
    return isBlock ? (
      <code className="block w-full text-xs font-mono text-emerald-300 leading-relaxed whitespace-pre-wrap break-all">
        {children}
      </code>
    ) : (
      <code className="inline px-1.5 py-0.5 rounded bg-slate-800 text-[#06B6D4] text-xs font-mono border border-slate-700">
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="my-2 p-3 rounded-xl bg-slate-900 border border-slate-700 overflow-x-auto whitespace-pre-wrap break-all text-xs font-mono">
      {children}
    </pre>
  ),
  ul: ({ children }) => (
    <ul className="my-1.5 flex flex-col gap-0.5">{children}</ul>
  ),
  li: ({ children }) => (
    <li className="flex gap-2 text-slate-300 text-sm">
      <span className="text-[#7C3AED] shrink-0 mt-0.5">▸</span>
      <span>{children}</span>
    </li>
  ),
  h1: ({ children }) => <h1 className="text-base font-bold text-slate-50 mb-1 mt-2">{children}</h1>,
  h2: ({ children }) => <h2 className="text-sm font-bold text-slate-100 mb-1 mt-2">{children}</h2>,
  h3: ({ children }) => <h3 className="text-xs font-semibold text-slate-300 mb-1 mt-1.5 uppercase tracking-wide">{children}</h3>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-[#7C3AED] pl-3 my-1.5 text-slate-400 italic">
      {children}
    </blockquote>
  ),
};

/**
 * Close any unclosed markdown syntax so the renderer doesn't break mid-stream.
 * - Odd number of ``` → append closing ```
 * - Odd number of ` (single backtick) → append closing `
 * - Unclosed ** → append **
 */
function sanitize(raw: string): string {
  let s = raw;

  // Close unclosed triple-backtick code fences
  const fences = (s.match(/```/g) || []).length;
  if (fences % 2 !== 0) s += "\n```";

  // Close unclosed inline backticks (only if no open fence)
  if (fences % 2 === 0) {
    const backticks = (s.match(/(?<!`)`(?!`)/g) || []).length;
    if (backticks % 2 !== 0) s += "`";
  }

  // Close unclosed bold **
  const bolds = (s.match(/\*\*/g) || []).length;
  if (bolds % 2 !== 0) s += "**";

  return s;
}

export function MarkdownQuestion({ content, className = "" }: Props) {
  return (
    <div className={`markdown-question text-sm text-slate-200 leading-relaxed ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {sanitize(content)}
      </ReactMarkdown>
    </div>
  );
}

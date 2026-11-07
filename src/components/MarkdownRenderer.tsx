import React from 'react';

interface MarkdownRendererProps {
  content?: string | null;
  className?: string;
  compact?: boolean;
}

// Convert common LaTeX math commands to clean Unicode symbols
function formatLatexMath(math: string): string {
  let s = math;
  const replacements: [RegExp, string][] = [
    [/\\rightarrow/g, '→'],
    [/\\leftarrow/g, '←'],
    [/\\leftrightarrow/g, '↔'],
    [/\\Rightarrow/g, '⇒'],
    [/\\Leftarrow/g, '⇐'],
    [/\\Leftrightarrow/g, '⇔'],
    [/\\mapsto/g, '↦'],
    [/\\subseteq/g, '⊆'],
    [/\\nsubseteq/g, '⊈'],
    [/\\subset/g, '⊂'],
    [/\\supset/g, '⊃'],
    [/\\supseteq/g, '⊇'],
    [/\\cap/g, '∩'],
    [/\\cup/g, '∪'],
    [/\\varnothing|\\emptyset/g, '∅'],
    [/\\in/g, '∈'],
    [/\\notin/g, '∉'],
    [/\\times/g, '×'],
    [/\\cdot/g, '·'],
    [/\\pm/g, '±'],
    [/\\mp/g, '∓'],
    [/\\neq|\\ne/g, '≠'],
    [/\\leq|\\le/g, '≤'],
    [/\\geq|\\ge/g, '≥'],
    [/\\approx/g, '≈'],
    [/\\equiv/g, '≡'],
    [/\\sim/g, '∼'],
    [/\\forall/g, '∀'],
    [/\\exists/g, '∃'],
    [/\\nexists/g, '∄'],
    [/\\infty/g, '∞'],
    [/\\dots|\\ldots/g, '…'],
    [/\\cdots/g, '⋯'],
    [/\\alpha/g, 'α'],
    [/\\beta/g, 'β'],
    [/\\gamma/g, 'γ'],
    [/\\Gamma/g, 'Γ'],
    [/\\delta/g, 'δ'],
    [/\\Delta/g, 'Δ'],
    [/\\epsilon/g, 'ε'],
    [/\\zeta/g, 'ζ'],
    [/\\eta/g, 'η'],
    [/\\theta/g, 'θ'],
    [/\\Theta/g, 'Θ'],
    [/\\lambda/g, 'λ'],
    [/\\Lambda/g, 'Λ'],
    [/\\mu/g, 'μ'],
    [/\\nu/g, 'ν'],
    [/\\xi/g, 'ξ'],
    [/\\pi/g, 'π'],
    [/\\Pi/g, 'Π'],
    [/\\rho/g, 'ρ'],
    [/\\sigma/g, 'σ'],
    [/\\Sigma/g, 'Σ'],
    [/\\tau/g, 'τ'],
    [/\\phi/g, 'φ'],
    [/\\Phi/g, 'Φ'],
    [/\\chi/g, 'χ'],
    [/\\psi/g, 'ψ'],
    [/\\omega/g, 'ω'],
    [/\\Omega/g, 'Ω'],
    [/\\sum/g, '∑'],
    [/\\prod/g, '∏'],
    [/\\int/g, '∫'],
    [/\\sqrt\{([^}]+)\}/g, '√($1)'],
    [/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)'],
    [/\\text\{([^}]+)\}/g, '$1'],
    [/\\mathbf\{([^}]+)\}/g, '$1'],
    [/\\mathit\{([^}]+)\}/g, '$1'],
  ];

  for (const [pattern, rep] of replacements) {
    s = s.replace(pattern, rep);
  }

  // Also replace simple ASCII arrows
  s = s.replace(/<->/g, '↔').replace(/->/g, '→').replace(/<-/g, '←');

  return s.trim();
}

/**
 * Pre-process raw text to normalize inline headings, split mid-sentence bullet lists,
 * fix interrupted markdown tables, and replace bare LaTeX symbols.
 */
/**
 * Pre-process raw text to normalize inline headings, split mid-sentence bullet lists,
 * fix interrupted markdown tables, and replace bare LaTeX symbols.
 */
function normalizeMarkdownText(raw: string): string {
  if (!raw) return '';

  let text = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // Split headings that got concatenated mid-line (e.g. "...rules. ### Definition" or "attribute(s). ### Key Points")
  text = text.replace(/([^\n])\s+(#{1,6}\s+[^\n]+)/g, '$1\n\n$2\n\n');

  // Split bullet points concatenated mid-line (e.g. "...determines. - It represents... - Functional...")
  text = text.replace(/([^\n])\s+([*•-]\s+[^\n]+)/g, '$1\n$2');

  // Clean up standalone pipe lines that break tables (e.g. a line containing only "|")
  text = text.replace(/\n\s*\|\s*\n/g, '\n');

  // Repair table rows missing a closing pipe when they have cells (e.g. "| **Trivial FD** | ...")
  const lines = text.split('\n');
  const fixedLines = lines.map((l) => {
    const trimmed = l.trim();
    if (trimmed.startsWith('|') && !trimmed.endsWith('|') && trimmed.split('|').length >= 3) {
      return trimmed + ' |';
    }
    return l;
  });
  text = fixedLines.join('\n');

  // Replace any bare LaTeX commands outside delimiters (e.g. \rightarrow, \subseteq, \varnothing)
  text = formatLatexMath(text);

  return text;
}

/**
 * Inline Tokenizer & Renderer
 * Handles:
 * - Math: \( ... \), $ ... $, \[ ... \]
 * - Bold + Underline: **__text__** or __**text**__
 * - Bold + Italic: ***text***
 * - Bold: **text**
 * - Underline: <u>text</u>, <ins>text</ins>, __text__
 * - Italic: *text* or _text_
 * - Highlight: ==text==
 * - Strikethrough: ~~text~~
 * - Inline Code: `text`
 * - Links: [label](url)
 */
function renderInlineContent(text: string, keyPrefix = 'inline'): React.ReactNode[] {
  if (!text) return [];

  // Match inline tokens in precedence order
  const regex = /(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^$\n]+\$|`[^`\n]+`|\*\*\*[^*\n]+\*\*\*|\*\*[^*\n]+\*\*|<u>[\s\S]*?<\/u>|<ins>[\s\S]*?<\/ins>|__[^_\n]+__|==[^=\n]+==|~~[^~\n]+~~|\*[^*\n]+\*|(?<=\s|^)_[^_\n]+_(?=\s|$|[.,;:!?])|\[[^\]]+\]\([^)]+\))/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let index = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${index++}`;

    if (token.startsWith('\\(') && token.endsWith('\\)')) {
      const mathInner = token.slice(2, -2);
      nodes.push(
        <span
          key={key}
          className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-md bg-indigo-50 border border-indigo-200/80 text-indigo-950 font-mono text-[11px] font-semibold tracking-wide shadow-2xs"
          title="Mathematical Notation"
        >
          {formatLatexMath(mathInner)}
        </span>
      );
    } else if (token.startsWith('\\[') && token.endsWith('\\]')) {
      const mathInner = token.slice(2, -2);
      nodes.push(
        <div
          key={key}
          className="my-2 p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200/90 text-indigo-950 font-mono text-xs font-semibold text-center overflow-x-auto shadow-2xs"
        >
          {formatLatexMath(mathInner)}
        </div>
      );
    } else if (token.startsWith('$') && token.endsWith('$') && token.length > 2) {
      const mathInner = token.slice(1, -1);
      nodes.push(
        <span
          key={key}
          className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-md bg-indigo-50 border border-indigo-200/80 text-indigo-950 font-mono text-[11px] font-semibold tracking-wide shadow-2xs"
        >
          {formatLatexMath(mathInner)}
        </span>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      const codeInner = token.slice(1, -1);
      nodes.push(
        <code
          key={key}
          className="font-mono text-[11.5px] px-1.5 py-0.5 rounded-md bg-slate-100 text-indigo-700 border border-slate-200/80 font-semibold"
        >
          {codeInner}
        </code>
      );
    } else if (token.startsWith('***') && token.endsWith('***')) {
      const inner = token.slice(3, -3);
      nodes.push(
        <strong key={key} className="font-extrabold italic text-slate-900 tracking-tight">
          {renderInlineContent(inner, `${key}-bi`)}
        </strong>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      const inner = token.slice(2, -2);
      nodes.push(
        <strong key={key} className="font-bold text-slate-900">
          {renderInlineContent(inner, `${key}-b`)}
        </strong>
      );
    } else if (token.startsWith('__') && token.endsWith('__')) {
      const inner = token.slice(2, -2);
      nodes.push(
        <span key={key} className="font-bold underline underline-offset-3 decoration-indigo-500 text-slate-900">
          {renderInlineContent(inner, `${key}-u`)}
        </span>
      );
    } else if (token.startsWith('<u>') && token.endsWith('</u>')) {
      const inner = token.slice(3, -4);
      nodes.push(
        <u key={key} className="underline underline-offset-3 decoration-indigo-500 font-semibold text-slate-900">
          {renderInlineContent(inner, `${key}-u`)}
        </u>
      );
    } else if (token.startsWith('<ins>') && token.endsWith('</ins>')) {
      const inner = token.slice(5, -6);
      nodes.push(
        <ins key={key} className="underline underline-offset-3 decoration-indigo-500 font-semibold text-slate-900">
          {renderInlineContent(inner, `${key}-ins`)}
        </ins>
      );
    } else if (token.startsWith('==') && token.endsWith('==')) {
      const inner = token.slice(2, -2);
      nodes.push(
        <mark key={key} className="bg-amber-100 px-1 py-0.5 rounded text-amber-900 font-medium">
          {renderInlineContent(inner, `${key}-mark`)}
        </mark>
      );
    } else if (token.startsWith('~~') && token.endsWith('~~')) {
      const inner = token.slice(2, -2);
      nodes.push(
        <s key={key} className="line-through text-slate-400">
          {renderInlineContent(inner, `${key}-s`)}
        </s>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      const inner = token.slice(1, -1);
      nodes.push(
        <em key={key} className="italic text-slate-800">
          {renderInlineContent(inner, `${key}-i`)}
        </em>
      );
    } else if (token.startsWith('_') && token.endsWith('_')) {
      const inner = token.slice(1, -1);
      nodes.push(
        <em key={key} className="italic text-slate-800">
          {renderInlineContent(inner, `${key}-i`)}
        </em>
      );
    } else if (token.startsWith('[') && token.includes('](') && token.endsWith(')')) {
      const closingBracket = token.indexOf('](');
      const label = token.slice(1, closingBracket);
      const url = token.slice(closingBracket + 2, -1);
      nodes.push(
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-600 underline underline-offset-2 hover:text-indigo-800 transition-colors font-medium"
        >
          {label}
        </a>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'code'; lang: string; code: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'hr' }
  | { type: 'callout'; tag: string; title: string; content: string }
  | { type: 'paragraph'; text: string };

function isTableDelimiter(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  // Check if line consists mostly of dashes, pipes, colons, spaces
  return /^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?$/.test(trimmed);
}

function parseTableCells(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.substring(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.substring(0, trimmed.length - 1);
  return trimmed.split('|').map((c) => c.trim());
}

function parseBlocks(normalizedText: string): Block[] {
  const lines = normalizedText.split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Empty lines
    if (!trimmed) {
      i++;
      continue;
    }

    // Code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // consume closing ```
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // Horizontal rule
    if (/^(\*{3,}|-{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    // Headings: # H1, ## H2, ### H3, #### H4
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      i++;
      continue;
    }

    // Section numbered headers (e.g., "1. Theoretical Foundations & Problem Formulation:")
    const sectionMatch = trimmed.match(/^(\d+)\.\s+([A-Z][A-Za-z0-9\s&—\-:()]+:)$/);
    if (sectionMatch) {
      blocks.push({
        type: 'heading',
        level: 3,
        text: trimmed,
      });
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'quote', text: quoteLines.join(' ') });
      continue;
    }

    // Table
    if (trimmed.startsWith('|') || (trimmed.includes('|') && i + 1 < lines.length && isTableDelimiter(lines[i + 1]))) {
      let headers: string[] = [];
      const rows: string[][] = [];

      // Check if current line is header followed by delimiter
      if (i + 1 < lines.length && isTableDelimiter(lines[i + 1])) {
        headers = parseTableCells(trimmed);
        i += 2; // skip header and delimiter
      } else if (isTableDelimiter(trimmed)) {
        // Delimiter without header
        i++;
      }

      // Collect rows
      while (i < lines.length && lines[i].trim().includes('|')) {
        const lineTrim = lines[i].trim();
        // Skip stray delimiter rows or empty single-pipe lines
        if (lineTrim === '|' || isTableDelimiter(lineTrim)) {
          i++;
          continue;
        }
        rows.push(parseTableCells(lineTrim));
        i++;
      }

      if (headers.length > 0 || rows.length > 0) {
        blocks.push({ type: 'table', headers, rows });
      }
      continue;
    }

    // Unordered List: - item, * item, • item
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'list', ordered: false, items });
      continue;
    }

    // Ordered List: 1. item
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'list', ordered: true, items });
      continue;
    }

    // Callout / Note alerts: (e.g. NOTE: ..., CRITICAL: ...)
    const calloutMatch = trimmed.match(/^(CRITICAL|NOTE|IMPORTANT|DEFINITION|WARNING|KEY POINT):\s*(.+)$/i);
    if (calloutMatch) {
      blocks.push({
        type: 'callout',
        tag: calloutMatch[1].toUpperCase(),
        title: calloutMatch[1],
        content: calloutMatch[2],
      });
      i++;
      continue;
    }

    // Paragraph: collect lines until an empty line or block marker
    const paraLines: string[] = [rawLine];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('|') &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+[.)]\s+/.test(lines[i].trim()) &&
      !/^(\*{3,}|-{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i++;
    }

    blocks.push({
      type: 'paragraph',
      text: paraLines.join('\n'),
    });
  }

  return blocks;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  className = '',
  compact = false,
}) => {
  if (!content || !content.trim()) {
    return <span className="text-slate-400 italic text-xs">No content provided</span>;
  }

  const normalized = normalizeMarkdownText(content);
  const blocks = parseBlocks(normalized);

  return (
    <div className={`markdown-content text-slate-700 leading-relaxed space-y-3 ${className}`}>
      {blocks.map((block, idx) => {
        const key = `block-${idx}`;

        switch (block.type) {
          case 'heading': {
            if (block.level === 1) {
              return (
                <div key={key} className="pt-2 pb-1 border-b border-slate-200">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    {renderInlineContent(block.text, `${key}-h1`)}
                  </h1>
                </div>
              );
            }
            if (block.level === 2) {
              return (
                <div key={key} className="pt-2 pb-1 border-b border-slate-100">
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                    {renderInlineContent(block.text, `${key}-h2`)}
                  </h2>
                </div>
              );
            }
            if (block.level === 3) {
              return (
                <h3
                  key={key}
                  className="text-sm sm:text-base font-bold text-indigo-950 pt-2 flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-3.5 bg-indigo-600 rounded-full inline-block shrink-0" />
                  {renderInlineContent(block.text, `${key}-h3`)}
                </h3>
              );
            }
            return (
              <h4 key={key} className="text-xs sm:text-sm font-bold text-slate-800 pt-1">
                {renderInlineContent(block.text, `${key}-h4`)}
              </h4>
            );
          }

          case 'table': {
            return (
              <div
                key={key}
                className="my-3 overflow-x-auto rounded-2xl border border-slate-200 shadow-2xs bg-white"
              >
                <table className="w-full text-left text-xs border-collapse">
                  {block.headers.length > 0 && (
                    <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-200">
                      <tr>
                        {block.headers.map((h, hIdx) => (
                          <th key={`th-${hIdx}`} className="px-3.5 py-2.5 font-bold tracking-wide">
                            {renderInlineContent(h, `${key}-th-${hIdx}`)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody className="divide-y divide-slate-100">
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={`tr-${rIdx}`}
                        className="hover:bg-slate-50/70 transition-colors odd:bg-white even:bg-slate-50/30"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={`td-${rIdx}-${cIdx}`}
                            className="px-3.5 py-2 text-slate-700 align-top"
                          >
                            {renderInlineContent(cell, `${key}-td-${rIdx}-${cIdx}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }

          case 'list': {
            if (block.ordered) {
              return (
                <ol key={key} className="list-decimal list-outside space-y-1.5 pl-5 text-xs text-slate-700 my-2">
                  {block.items.map((item, iIdx) => (
                    <li key={`li-${iIdx}`} className="leading-relaxed pl-1">
                      {renderInlineContent(item, `${key}-item-${iIdx}`)}
                    </li>
                  ))}
                </ol>
              );
            }
            return (
              <ul key={key} className="space-y-1.5 text-xs text-slate-700 my-2 pl-1">
                {block.items.map((item, iIdx) => (
                  <li key={`li-${iIdx}`} className="flex items-start gap-2 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                    <span className="flex-1">{renderInlineContent(item, `${key}-item-${iIdx}`)}</span>
                  </li>
                ))}
              </ul>
            );
          }

          case 'quote': {
            return (
              <blockquote
                key={key}
                className="border-l-3 border-indigo-400 bg-indigo-50/30 pl-3.5 py-1.5 my-2 text-xs italic text-slate-700 rounded-r-lg"
              >
                {renderInlineContent(block.text, `${key}-q`)}
              </blockquote>
            );
          }

          case 'code': {
            return (
              <div key={key} className="my-3 rounded-2xl bg-slate-900 text-slate-100 p-4 font-mono text-xs overflow-x-auto shadow-sm">
                {block.lang && (
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono pb-2 border-b border-slate-800 mb-2">
                    {block.lang}
                  </div>
                )}
                <pre className="leading-relaxed">
                  <code>{block.code}</code>
                </pre>
              </div>
            );
          }

          case 'hr': {
            return <hr key={key} className="my-4 border-slate-200" />;
          }

          case 'callout': {
            return (
              <div
                key={key}
                className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 flex items-start gap-2.5 my-2"
              >
                <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white font-extrabold text-[10px] uppercase tracking-wider shrink-0 mt-0.5">
                  {block.tag}
                </span>
                <div className="text-xs text-indigo-950 font-medium leading-relaxed">
                  {renderInlineContent(block.content, `${key}-callout`)}
                </div>
              </div>
            );
          }

          case 'paragraph':
          default: {
            return (
              <p
                key={key}
                className={`${compact ? 'text-xs' : 'text-sm'} text-slate-700 leading-relaxed whitespace-pre-line`}
              >
                {renderInlineContent(block.text, `${key}-p`)}
              </p>
            );
          }
        }
      })}
    </div>
  );
};

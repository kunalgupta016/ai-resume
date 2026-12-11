import React from 'react';

/**
 * Safely parses inline markdown (**bold**, *italic*, `code`) into React elements.
 * Never uses dangerouslySetInnerHTML.
 */
function renderInline(text, keyPrefix = 'inline') {
  if (!text) return null;

  const tokens = [];
  // Match inline code, bold (**...**), or italic (*...*)
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-[#F5F2EC] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 font-mono text-[0.85em] text-[#9A3412] dark:text-primary-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key} className="font-semibold text-[#1C1917] dark:text-white">
          {renderInline(token.slice(2, -2), `${key}-b`)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={key} className="italic text-[#1C1917] dark:text-surface-100">
          {renderInline(token.slice(1, -1), `${key}-i`)}
        </em>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

export default function MarkdownText({ content, className = '' }) {
  if (!content || typeof content !== 'string') {
    return null;
  }

  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block ```
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i += 1;
      }
      blocks.push({ type: 'code', lang, content: codeLines.join('\n') });
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Heading (#, ##, ###, ####)
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        content: headingMatch[2].trim(),
      });
      i += 1;
      continue;
    }

    // Bullet list (- or *)
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, '').trim());
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Numbered list (1. 2. etc.)
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, '').trim());
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph (collect consecutive non-special lines)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !/^#{1,4}\s+/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: 'paragraph', content: paraLines.join(' ') });
  }

  return (
    <div className={`space-y-2.5 text-sm text-[#1C1917] dark:text-surface-200 leading-relaxed ${className}`}>
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          const sizeClass =
            block.level === 1
              ? 'font-serif text-lg font-semibold text-[#1C1917] dark:text-white pt-1'
              : block.level === 2
                ? 'font-serif text-base font-semibold text-[#1C1917] dark:text-white pt-1'
                : 'text-sm font-semibold text-[#1C1917] dark:text-white pt-0.5';
          return (
            <div key={idx} className={sizeClass}>
              {renderInline(block.content, `h-${idx}`)}
            </div>
          );
        }

        if (block.type === 'code') {
          return (
            <div
              key={idx}
              className="rounded-lg overflow-hidden border border-[#E5E2DC] dark:border-surface-700 bg-[#FAF9F6] dark:bg-surface-900"
            >
              {block.lang && (
                <div className="px-3 py-1 border-b border-[#E5E2DC] dark:border-surface-700 bg-[#F5F2EC] dark:bg-surface-800/80 text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-surface-400">
                  {block.lang}
                </div>
              )}
              <pre className="p-3 overflow-x-auto text-xs font-mono text-[#1C1917] dark:text-surface-100 leading-relaxed">
                <code>{block.content}</code>
              </pre>
            </div>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={idx} className="space-y-1.5 pl-5 list-disc marker:text-[#C2410C]">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="leading-relaxed">
                  {renderInline(item, `ul-${idx}-${itemIdx}`)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={idx} className="space-y-1.5 pl-5 list-decimal marker:font-mono marker:text-xs marker:text-[#C2410C]">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="leading-relaxed">
                  {renderInline(item, `ol-${idx}-${itemIdx}`)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx} className="leading-relaxed">
            {renderInline(block.content, `p-${idx}`)}
          </p>
        );
      })}
    </div>
  );
}

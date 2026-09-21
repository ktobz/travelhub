/**
 * Minimal, dependency-free Markdown renderer.
 *
 * Supports the subset our seeded content uses: headings (#..###), unordered and
 * ordered lists, blockquotes, bold, inline code, links and paragraphs. Kept tiny
 * on purpose — no extra bundle weight for a marketing/legal site.
 */
import React from 'react';

function inline(text, keyPrefix) {
  const nodes = [];
  let rest = text;
  let i = 0;
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/;

  while (rest) {
    const match = rest.match(pattern);
    if (!match) {
      nodes.push(rest);
      break;
    }
    const idx = match.index;
    if (idx > 0) nodes.push(rest.slice(0, idx));
    const token = match[0];
    if (token.startsWith('**')) {
      nodes.push(<strong key={`${keyPrefix}-${i++}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`')) {
      nodes.push(
        <code key={`${keyPrefix}-${i++}`} className="rounded bg-gray-100 px-1.5 py-0.5 text-[0.85em] font-mono text-primary-700">
          {token.slice(1, -1)}
        </code>
      );
    } else {
      const m = token.match(/\[([^\]]+)\]\(([^)]+)\)/);
      nodes.push(
        <a key={`${keyPrefix}-${i++}`} href={m[2]} className="text-primary-600 underline underline-offset-2 hover:text-primary-700">
          {m[1]}
        </a>
      );
    }
    rest = rest.slice(idx + token.length);
  }
  return nodes;
}

export default function Markdown({ content = '', className = '' }) {
  if (!content) return null;
  const lines = content.split('\n');
  const blocks = [];
  let list = null;
  let key = 0;

  const flushList = () => {
    if (!list) return;
    const Tag = list.ordered ? 'ol' : 'ul';
    blocks.push(
      <Tag key={`l-${key++}`} className={`my-4 space-y-2 pl-6 ${list.ordered ? 'list-decimal' : 'list-disc'} text-gray-600`}>
        {list.items.map((it, idx) => (
          <li key={idx}>{inline(it, `li-${key}-${idx}`)}</li>
        ))}
      </Tag>
    );
    list = null;
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flushList();
      continue;
    }
    if (line.startsWith('### ')) {
      flushList();
      blocks.push(<h3 key={`h-${key++}`} className="mt-8 mb-3 text-lg font-bold text-gray-900">{inline(line.slice(4), `h3-${key}`)}</h3>);
    } else if (line.startsWith('## ')) {
      flushList();
      blocks.push(<h2 key={`h-${key++}`} className="mt-10 mb-4 text-2xl font-bold text-gray-900 font-serif">{inline(line.slice(3), `h2-${key}`)}</h2>);
    } else if (line.startsWith('# ')) {
      flushList();
      blocks.push(<h1 key={`h-${key++}`} className="mt-6 mb-4 text-3xl font-bold text-gray-900 font-serif">{inline(line.slice(2), `h1-${key}`)}</h1>);
    } else if (line.startsWith('> ')) {
      flushList();
      blocks.push(<blockquote key={`q-${key++}`} className="my-4 border-l-4 border-primary-200 bg-primary-50/50 px-4 py-2 text-gray-700 italic">{inline(line.slice(2), `q-${key}`)}</blockquote>);
    } else if (/^\d+\.\s/.test(line)) {
      if (!list || !list.ordered) { flushList(); list = { ordered: true, items: [] }; }
      list.items.push(line.replace(/^\d+\.\s/, ''));
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      if (!list || list.ordered) { flushList(); list = { ordered: false, items: [] }; }
      list.items.push(line.slice(2));
    } else {
      flushList();
      blocks.push(<p key={`p-${key++}`} className="my-4 leading-relaxed text-gray-600">{inline(line, `p-${key}`)}</p>);
    }
  }
  flushList();

  return <div className={className}>{blocks}</div>;
}

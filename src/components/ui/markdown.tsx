import * as React from 'react';

import { cn } from '../../lib/utils';
import { Separator } from './separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table';
import './markdown.css';
import './scrollbar.css';

const BACKTICK = '\x60';

type InlineNode =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: InlineNode[] }
  | { type: 'emphasis'; children: InlineNode[] }
  | { type: 'strikethrough'; children: InlineNode[] }
  | { type: 'code'; value: string }
  | { type: 'link'; href: string; title?: string; children: InlineNode[] }
  | { type: 'image'; src: string; alt: string; title?: string };

type ListItem = {
  task: 'checked' | 'unchecked' | null;
  children: InlineNode[];
  subBlocks: BlockNode[];
};

type BlockNode =
  | { type: 'heading'; level: number; children: InlineNode[] }
  | { type: 'paragraph'; children: InlineNode[] }
  | { type: 'codeBlock'; language?: string; code: string }
  | { type: 'list'; ordered: boolean; start: number; items: ListItem[] }
  | { type: 'blockquote'; children: BlockNode[] }
  | { type: 'hr' }
  | {
      type: 'table';
      header: InlineNode[][];
      aligns: Array<'left' | 'center' | 'right'>;
      rows: InlineNode[][][];
    };

const ENTITY_MAP: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  copy: '\u00a9',
  reg: '\u00ae',
  trade: '\u2122',
  hellip: '\u2026',
  mdash: '\u2014',
  ndash: '\u2013',
};

function decodeEntity(name: string): string | null {
  if (name.startsWith('#x') || name.startsWith('#X')) {
    const code = Number.parseInt(name.slice(2), 16);
    return Number.isFinite(code) ? String.fromCodePoint(code) : null;
  }
  if (name.startsWith('#')) {
    const code = Number.parseInt(name.slice(1), 10);
    return Number.isFinite(code) ? String.fromCodePoint(code) : null;
  }
  return ENTITY_MAP[name] ?? null;
}

function decodeEntities(text: string): string {
  return text.replace(/&([A-Za-z0-9#]+);/g, (whole, name: string) => {
    const decoded = decodeEntity(name);
    return decoded === null ? whole : decoded;
  });
}

function unescape(text: string): string {
  return text.replace(/\\([!"#$%&'()*+,\-.\/:[\]\\^_`{|}~])/g, '$1');
}

function parseDestination(
  text: string,
  start: number,
): { href: string; title?: string; end: number } | null {
  let i = start;
  while (i < text.length && text[i] === ' ') i += 1;
  if (i >= text.length) return null;
  let href = '';
  if (text[i] === '<') {
    const close = text.indexOf('>', i + 1);
    if (close === -1) return null;
    href = text.slice(i + 1, close);
    i = close + 1;
  } else {
    while (i < text.length && text[i] !== ' ' && text[i] !== ')') {
      href += text[i];
      i += 1;
    }
  }
  while (i < text.length && text[i] === ' ') i += 1;
  let title: string | undefined;
  if (text[i] === '"' || text[i] === "'" || text[i] === '(') {
    const quote = text[i] === '(' ? ')' : text[i];
    const close = text.indexOf(quote, i + 1);
    if (close === -1) return null;
    title = text.slice(i + 1, close);
    i = close + 1;
    while (i < text.length && text[i] === ' ') i += 1;
  }
  if (text[i] !== ')') return null;
  return {
    href: decodeEntities(unescape(href)),
    title: title === undefined ? undefined : decodeEntities(unescape(title)),
    end: i + 1,
  };
}

function parseBracket(
  text: string,
  start: number,
  isImage: boolean,
): { label: string; href: string; title?: string; end: number } | null {
  const open = isImage ? start + 1 : start;
  let depth = 0;
  let i = open;
  while (i < text.length) {
    if (text[i] === '\\') i += 2;
    else if (text[i] === '[') depth += 1;
    else if (text[i] === ']') {
      depth -= 1;
      if (depth === 0) break;
    }
    i += 1;
  }
  if (depth !== 0 || i >= text.length || text[i] !== ']') return null;
  const label = text.slice(open + 1, i);
  if (text[i + 1] !== '(') return null;
  const dest = parseDestination(text, i + 2);
  if (!dest) return null;
  return { label, href: dest.href, title: dest.title, end: dest.end };
}

function parseInline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let buffer = '';
  const flush = () => {
    if (buffer) {
      nodes.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (
      ch === '\\' &&
      i + 1 < text.length &&
      /[!"#$%&'()*+,\-.\/:[\]\\^_`{|}~]/.test(text[i + 1])
    ) {
      buffer += text[i + 1];
      i += 2;
      continue;
    }
    if (ch === '&') {
      const m = text.slice(i).match(/^&([A-Za-z0-9#]+);/);
      if (m) {
        const decoded = decodeEntity(m[1]);
        if (decoded !== null) {
          buffer += decoded;
          i += m[0].length;
          continue;
        }
      }
      buffer += ch;
      i += 1;
      continue;
    }
    if (ch === BACKTICK) {
      let fenceLen = 0;
      while (text[i + fenceLen] === BACKTICK) fenceLen += 1;
      const fence = BACKTICK.repeat(fenceLen);
      const closeAt = text.indexOf(fence, i + fenceLen);
      if (closeAt === -1) {
        buffer += fence;
        i += fenceLen;
        continue;
      }
      let content = text.slice(i + fenceLen, closeAt).replace(/\n/g, ' ');
      if (
        content.length >= 2 &&
        content.startsWith(' ') &&
        content.endsWith(' ') &&
        content.trim() !== ''
      ) {
        content = content.slice(1, -1);
      }
      flush();
      nodes.push({ type: 'code', value: content });
      i = closeAt + fenceLen;
      continue;
    }
    if (ch === '!' && text[i + 1] === '[') {
      const parsed = parseBracket(text, i, true);
      if (parsed) {
        flush();
        nodes.push({
          type: 'image',
          src: parsed.href,
          alt: decodeEntities(unescape(parsed.label)),
          title: parsed.title,
        });
        i = parsed.end;
        continue;
      }
    }
    if (ch === '[') {
      const parsed = parseBracket(text, i, false);
      if (parsed) {
        flush();
        nodes.push({
          type: 'link',
          href: parsed.href,
          title: parsed.title,
          children: parseInline(parsed.label),
        });
        i = parsed.end;
        continue;
      }
    }
    if (ch === '<') {
      const m = text.slice(i).match(/^<(https?:\/\/[^\s>]+)>/);
      if (m) {
        flush();
        nodes.push({ type: 'link', href: m[1], children: [{ type: 'text', value: m[1] }] });
        i += m[0].length;
        continue;
      }

      buffer += ch;
      i += 1;
      continue;
    }
    const triple = text.slice(i).match(/^\*\*\*|^___/);
    const double = text.slice(i).match(/^\*\*|^__/);
    const single = text.slice(i).match(/^\*|^_/);
    const strike = text.slice(i).match(/^~~/);
    if (strike) {
      const close = text.indexOf('~~', i + 2);
      if (close > i + 2) {
        flush();
        nodes.push({ type: 'strikethrough', children: parseInline(text.slice(i + 2, close)) });
        i = close + 2;
        continue;
      }
    }
    if (triple) {
      const delim = triple[0];
      const close = text.indexOf(delim, i + delim.length);
      if (close > i + delim.length) {
        flush();
        nodes.push({
          type: 'strong',
          children: [
            { type: 'emphasis', children: parseInline(text.slice(i + delim.length, close)) },
          ],
        });
        i = close + delim.length;
        continue;
      }
    }
    if (double) {
      const delim = double[0];
      const close = text.indexOf(delim, i + delim.length);
      if (close > i + delim.length) {
        flush();
        nodes.push({ type: 'strong', children: parseInline(text.slice(i + delim.length, close)) });
        i = close + delim.length;
        continue;
      }
    }
    if (single) {
      const delim = single[0];
      if (delim === '_' && i > 0 && /[A-Za-z0-9]/.test(text[i - 1])) {
        buffer += delim;
        i += 1;
        continue;
      }
      const close = text.indexOf(delim, i + 1);
      if (close > i + 1 && text[i + 1] !== ' ' && text[close - 1] !== ' ') {
        flush();
        nodes.push({ type: 'emphasis', children: parseInline(text.slice(i + 1, close)) });
        i = close + 1;
        continue;
      }
    }
    buffer += ch;
    i += 1;
  }
  flush();
  return nodes;
}

function renderInline(nodes: InlineNode[], keyPrefix: string): React.ReactNode[] {
  return nodes.map((node, index) => {
    const key = keyPrefix + '-' + index;
    switch (node.type) {
      case 'text':
        return <React.Fragment key={key}>{decodeEntities(node.value)}</React.Fragment>;
      case 'strong':
        return <strong key={key}>{renderInline(node.children, key)}</strong>;
      case 'emphasis':
        return <em key={key}>{renderInline(node.children, key)}</em>;
      case 'strikethrough':
        return <del key={key}>{renderInline(node.children, key)}</del>;
      case 'code':
        return (
          <code key={key} data-slot="markdown-code">
            {node.value}
          </code>
        );
      case 'link':
        return (
          <a
            key={key}
            data-slot="markdown-link"
            className="hover-elevate"
            href={node.href}
            title={node.title}
          >
            {renderInline(node.children, key)}
          </a>
        );
      case 'image':
        return (
          <img
            key={key}
            data-slot="markdown-image"
            src={node.src}
            alt={node.alt}
            title={node.title}
          />
        );
    }
  });
}

const ATX_RE = /^\s{0,3}(#{1,6})(?:\s+(.*)|\s*)$/;
const FENCE_RE = new RegExp('^\\s{0,3}(\\x60{3,}|~{3,})\\s*(.*)$');
const HR_RE = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/;
const QUOTE_RE = /^\s{0,3}>\s?(.*)$/;
const SETEXT_RE = /^\s{0,3}(=+|-+)\s*$/;

function indentOf(line: string): number {
  let count = 0;
  while (count < line.length && line[count] === ' ') count += 1;
  return count;
}

function listMarker(
  line: string,
): { indent: number; ordered: boolean; start: number; content: string } | null {
  const indent = indentOf(line);
  const rest = line.slice(indent);
  const unordered = rest.match(/^[-*+]\s+(.*)$/);
  if (unordered) return { indent, ordered: false, start: 1, content: unordered[1] };
  const ordered = rest.match(/^(\d+)(?:\.|\))\s+(.*)$/);
  if (ordered)
    return { indent, ordered: true, start: Number.parseInt(ordered[1], 10), content: ordered[2] };
  return null;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim();
  const body = trimmed.startsWith('|') ? trimmed.slice(1) : trimmed;
  const stripped = body.endsWith('|') && !body.endsWith('\\|') ? body.slice(0, -1) : body;
  return stripped.split('|').map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  if (!line.includes('|') && !line.includes('-')) return false;
  const cells = splitTableRow(line);
  return cells.length > 0 && cells.every((cell) => /^:?-+:?$/.test(cell));
}

function isBlockStart(lines: string[], index: number): boolean {
  const line = lines[index];
  if (FENCE_RE.test(line) || ATX_RE.test(line) || HR_RE.test(line) || QUOTE_RE.test(line))
    return true;
  if (listMarker(line)) return true;
  if (line.includes('|') && index + 1 < lines.length && isTableSeparator(lines[index + 1]))
    return true;
  return false;
}

function parseList(lines: string[], startIndex: number): { node: BlockNode; next: number } {
  const first = listMarker(lines[startIndex])!;
  const baseIndent = first.indent;
  const ordered = first.ordered;
  const start = first.start;
  const items: ListItem[] = [];
  let i = startIndex;
  while (i < lines.length) {
    const marker = listMarker(lines[i]);
    if (!marker || marker.indent !== baseIndent) break;
    let content = marker.content;
    let task: ListItem['task'] = null;
    const taskMatch = content.match(/^\[(\s|x|X)\]\s+(.*)$/);
    if (taskMatch) {
      task = taskMatch[1].toLowerCase() === 'x' ? 'checked' : 'unchecked';
      content = taskMatch[2];
    }
    i += 1;
    const subBlocks: BlockNode[] = [];
    while (i < lines.length && lines[i].trim() !== '') {
      const nextMarker = listMarker(lines[i]);
      if (nextMarker && nextMarker.indent > baseIndent) {
        const nested = parseList(lines, i);
        subBlocks.push(nested.node);
        i = nested.next;
        continue;
      }
      if (indentOf(lines[i]) > baseIndent) {
        content = content + ' ' + lines[i].trim();
        i += 1;
        continue;
      }
      break;
    }
    items.push({ task, children: parseInline(content), subBlocks });
  }
  return { node: { type: 'list', ordered, start, items }, next: i };
}

function parseBlocks(lines: string[]): BlockNode[] {
  const blocks: BlockNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') {
      i += 1;
      continue;
    }
    const fence = line.match(FENCE_RE);
    if (fence) {
      const fenceChar = fence[1][0];
      const fenceLen = fence[1].length;
      const language = fence[2].trim() || undefined;
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length) {
        const closing = lines[i].match(new RegExp('^\\s{0,3}(\\x60{3,}|~{3,})\\s*$'));
        if (closing && closing[1][0] === fenceChar && closing[1].length >= fenceLen) {
          i += 1;
          break;
        }
        codeLines.push(lines[i]);
        i += 1;
      }
      blocks.push({ type: 'codeBlock', language, code: codeLines.join('\n') });
      continue;
    }
    const heading = line.match(ATX_RE);
    if (heading) {
      const content = (heading[2] ?? '').replace(/\s+#*\s*$/, '').trim();
      blocks.push({ type: 'heading', level: heading[1].length, children: parseInline(content) });
      i += 1;
      continue;
    }
    if (HR_RE.test(line)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }
    if (QUOTE_RE.test(line)) {
      const inner: string[] = [];
      while (i < lines.length) {
        const quoted = lines[i].match(QUOTE_RE);
        if (quoted) {
          inner.push(quoted[1]);
          i += 1;
          continue;
        }
        if (lines[i].trim() !== '' && !isBlockStart(lines, i)) {
          inner.push(lines[i]);
          i += 1;
          continue;
        }
        break;
      }
      blocks.push({ type: 'blockquote', children: parseBlocks(inner) });
      continue;
    }
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headerCells = splitTableRow(line);
      const separatorCells = splitTableRow(lines[i + 1]);
      if (headerCells.length === separatorCells.length) {
        const aligns = separatorCells.map((cell) => {
          const starts = cell.startsWith(':');
          const ends = cell.endsWith(':');
          if (starts && ends) return 'center' as const;
          if (ends) return 'right' as const;
          return 'left' as const;
        });
        const rows: InlineNode[][][] = [];
        i += 2;
        while (i < lines.length && lines[i].trim() !== '' && lines[i].includes('|')) {
          const cells = splitTableRow(lines[i]);
          const padded = headerCells.map((_, index) => cells[index] ?? '');
          rows.push(padded.map((cell) => parseInline(cell)));
          i += 1;
        }
        blocks.push({
          type: 'table',
          header: headerCells.map((cell) => parseInline(cell)),
          aligns,
          rows,
        });
        continue;
      }
    }
    if (listMarker(line)) {
      const parsed = parseList(lines, i);
      blocks.push(parsed.node);
      i = parsed.next;
      continue;
    }
    const paragraphLines: string[] = [];
    while (i < lines.length && lines[i].trim() !== '') {
      const underline = lines[i].match(SETEXT_RE);
      if (paragraphLines.length > 0 && underline) {
        blocks.push({
          type: 'heading',
          level: underline[1][0] === '=' ? 1 : 2,
          children: parseInline(paragraphLines.join(' ').trim()),
        });
        i += 1;
        paragraphLines.length = 0;
        break;
      }
      if (paragraphLines.length > 0 && isBlockStart(lines, i)) break;
      paragraphLines.push(lines[i].trim());
      i += 1;
    }
    if (paragraphLines.length > 0) {
      blocks.push({ type: 'paragraph', children: parseInline(paragraphLines.join(' ')) });
    }
  }
  return blocks;
}

function renderBlocks(blocks: BlockNode[], keyPrefix: string): React.ReactNode[] {
  return blocks.map((block, index) => {
    const key = keyPrefix + '-' + index;
    switch (block.type) {
      case 'heading': {
        const tag = ('h' + block.level) as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
        return React.createElement(
          tag,
          { key, 'data-slot': 'markdown-heading', 'data-level': String(block.level) },
          renderInline(block.children, key),
        );
      }
      case 'paragraph':
        return (
          <p key={key} data-slot="markdown-paragraph">
            {renderInline(block.children, key)}
          </p>
        );
      case 'codeBlock':
        return (
          <pre
            key={key}
            data-slot="markdown-code-block"
            data-language={block.language}
            className="pds-scrollbar"
          >
            <code>{block.code}</code>
          </pre>
        );
      case 'list': {
        const ListTag = block.ordered ? 'ol' : 'ul';
        return React.createElement(
          ListTag,
          {
            key,
            'data-slot': 'markdown-list',
            'data-ordered': String(block.ordered),
            ...(block.ordered ? { start: block.start } : {}),
          },
          block.items.map((item, itemIndex) => (
            <li key={key + '-' + itemIndex} data-slot="markdown-list-item">
              {item.task !== null ? (
                <span
                  data-slot="markdown-task"
                  data-checked={String(item.task === 'checked')}
                  aria-hidden="true"
                >
                  {item.task === 'checked' ? '\u2611' : '\u2610'}
                </span>
              ) : null}
              {renderInline(item.children, key + '-' + itemIndex)}
              {renderBlocks(item.subBlocks, key + '-' + itemIndex)}
            </li>
          )),
        );
      }
      case 'blockquote':
        return (
          <blockquote key={key} data-slot="markdown-blockquote">
            <Separator orientation="vertical" />
            <div data-slot="markdown-blockquote-content">{renderBlocks(block.children, key)}</div>
          </blockquote>
        );
      case 'hr':
        return <Separator key={key} />;
      case 'table':
        return (
          <Table key={key} data-slot="markdown-table">
            <TableHeader>
              <TableRow>
                {block.header.map((cell, cellIndex) => (
                  <TableHead key={cellIndex} style={{ textAlign: block.aligns[cellIndex] }}>
                    {renderInline(cell, key + '-head-' + cellIndex)}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {block.rows.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <TableCell key={cellIndex} style={{ textAlign: block.aligns[cellIndex] }}>
                      {renderInline(cell, key + '-row-' + rowIndex + '-' + cellIndex)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        );
    }
  });
}

export type MarkdownProps = {
  source?: string;
  children?: string;
  className?: string;
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>;

const Markdown = React.forwardRef<HTMLDivElement, MarkdownProps>(function Markdown(
  { source, children, className, ...props },
  ref,
) {
  const text = source !== undefined ? source : typeof children === 'string' ? children : '';
  const blocks = React.useMemo(() => parseBlocks(text.split('\n')), [text]);
  return (
    <div ref={ref} data-slot="markdown" className={cn(className)} {...props}>
      {renderBlocks(blocks, 'md')}
    </div>
  );
});
Markdown.displayName = 'Markdown';

export { Markdown };

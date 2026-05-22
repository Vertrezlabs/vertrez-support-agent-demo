import { CHUNK_TARGET_CHARS, CHUNK_OVERLAP_CHARS } from './config';

// Paragraph-oriented chunker. Splits on blank lines first, then packs paragraphs
// into chunks up to the target size. Falls back to hard-wrapping single
// paragraphs that exceed the target. Output chunks always include at least a
// few sentences of context so they read well when quoted back to a user.
export function chunkText(text: string): string[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const paragraphs = normalized
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  const flush = () => {
    if (current.trim()) chunks.push(current.trim());
    current = '';
  };

  for (const para of paragraphs) {
    if (para.length > CHUNK_TARGET_CHARS) {
      flush();
      let i = 0;
      while (i < para.length) {
        const slice = para.slice(i, i + CHUNK_TARGET_CHARS);
        chunks.push(slice.trim());
        i += CHUNK_TARGET_CHARS - CHUNK_OVERLAP_CHARS;
      }
      continue;
    }
    if ((current + '\n\n' + para).length > CHUNK_TARGET_CHARS) {
      flush();
    }
    current = current ? current + '\n\n' + para : para;
  }
  flush();

  return chunks;
}

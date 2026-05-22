// Seeds the in-memory vector store by chunking and embedding the markdown
// help docs in data/seed-docs/. The resulting embeddings are written to
// data/seed-embeddings.json so the dev server doesn't have to recompute on
// every restart.

import fs from 'node:fs/promises';
import path from 'node:path';
import { chunkText } from '../lib/chunker';
import { embedTexts } from '../lib/embeddings';
import { SEED_EMBEDDINGS_PATH } from '../lib/config';
import type { DocChunkRecord } from '../lib/vectorStore';

const SEED_DOCS_DIR = path.join(process.cwd(), 'data', 'seed-docs');

async function main() {
  const startedAt = Date.now();
  const entries = (await fs.readdir(SEED_DOCS_DIR))
    .filter((f) => f.endsWith('.md'))
    .sort();

  if (entries.length === 0) {
    console.error(`No markdown files found in ${SEED_DOCS_DIR}.`);
    process.exit(1);
  }

  const records: DocChunkRecord[] = [];
  for (const filename of entries) {
    const filePath = path.join(SEED_DOCS_DIR, filename);
    const content = await fs.readFile(filePath, 'utf-8');
    const chunks = chunkText(content);
    if (chunks.length === 0) {
      console.warn(`  skipped (no chunks): ${filename}`);
      continue;
    }
    const embeddings = await embedTexts(chunks);
    for (let i = 0; i < chunks.length; i++) {
      records.push({
        id: `${filename}#${i}`,
        documentName: filename,
        content: chunks[i],
        chunkIndex: i,
        embedding: embeddings[i],
      });
    }
    console.log(`  embedded ${chunks.length} chunks  ${filename}`);
  }

  const outPath = path.join(process.cwd(), SEED_EMBEDDINGS_PATH);
  await fs.writeFile(outPath, JSON.stringify(records));
  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(
    `\nSeeded ${records.length} chunks from ${entries.length} docs in ${elapsed}s`,
  );
  console.log(`Wrote ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

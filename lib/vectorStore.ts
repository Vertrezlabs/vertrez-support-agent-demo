import fs from 'node:fs/promises';
import path from 'node:path';
import { cosineSimilarity } from './embeddings';
import { SEED_EMBEDDINGS_PATH } from './config';

export interface DocChunkRecord {
  id: string;
  documentName: string;
  content: string;
  chunkIndex: number;
  embedding: number[];
}

export interface SearchHit {
  record: DocChunkRecord;
  similarity: number;
}

// In-memory store, persists for the lifetime of the Node process.
// Single-process Next.js dev/start is the only target; intentional.
class DocVectorStore {
  private records: DocChunkRecord[] = [];
  private seeded = false;
  private loadingPromise: Promise<void> | null = null;

  async ensureSeeded(): Promise<void> {
    if (this.seeded) return;
    if (!this.loadingPromise) {
      this.loadingPromise = this.loadSeed();
    }
    await this.loadingPromise;
  }

  private async loadSeed(): Promise<void> {
    const file = path.join(process.cwd(), SEED_EMBEDDINGS_PATH);
    try {
      const buf = await fs.readFile(file, 'utf-8');
      const parsed = JSON.parse(buf) as DocChunkRecord[];
      this.records.push(...parsed);
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== 'ENOENT') throw err;
      // No seed file yet — run `npm run seed` to generate it.
    }
    this.seeded = true;
  }

  size(): number {
    return this.records.length;
  }

  search(queryEmbedding: number[], k: number): SearchHit[] {
    if (this.records.length === 0) return [];
    const hits = this.records.map((record) => ({
      record,
      similarity: cosineSimilarity(queryEmbedding, record.embedding),
    }));
    hits.sort((a, b) => b.similarity - a.similarity);
    return hits.slice(0, k);
  }
}

// globalThis singleton survives Next.js dev hot reloads.
const globalForStore = globalThis as unknown as { __docStore?: DocVectorStore };
export const docStore: DocVectorStore =
  globalForStore.__docStore ?? (globalForStore.__docStore = new DocVectorStore());

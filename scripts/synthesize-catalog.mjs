#!/usr/bin/env node
/**
 * Read catalog.d/*.json → write catalog.json (stable id sort).
 * Usage: node scripts/synthesize-catalog.mjs
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const shardDir = path.join(root, 'catalog.d');
const outPath = path.join(root, 'catalog.json');

const files = fs
  .readdirSync(shardDir)
  .filter((name) => name.endsWith('.json'))
  .sort((a, b) => a.localeCompare(b));

const plugins = [];
for (const name of files) {
  const entry = JSON.parse(fs.readFileSync(path.join(shardDir, name), 'utf8'));
  if (!entry?.id) throw new Error(`catalog shard missing id: ${name}`);
  const expected = `${entry.id}.json`;
  if (name !== expected) {
    throw new Error(`catalog shard filename must be {id}.json (got ${name}, id=${entry.id})`);
  }
  plugins.push(entry);
}

plugins.sort((a, b) => String(a.id).localeCompare(String(b.id)));

const catalog = {
  schemaVersion: 1,
  updatedAt: new Date().toISOString(),
  plugins,
};

fs.writeFileSync(outPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
console.log(`wrote ${outPath} (${plugins.length} plugins)`);

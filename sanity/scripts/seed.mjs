import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@sanity/client';

for (const envPath of [path.resolve('.env'), path.resolve('..', '.env')]) {
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf-8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
      }
    }
  }
}

const projectId = process.env.SANITY_PROJECT_ID || process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.SANITY_DATASET || process.env.SANITY_STUDIO_DATASET || 'production';
const token = process.env.SANITY_API_TOKEN;

if (!projectId || !token) {
  console.error('Missing SANITY_PROJECT_ID or SANITY_API_TOKEN environment variables.');
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
});

function addKeys(node) {
  if (Array.isArray(node)) {
    return node.map((item, idx) => {
      const processed = addKeys(item);
      if (processed && typeof processed === 'object' && !Array.isArray(processed) && !processed._key) {
        processed._key = `item-${idx}`;
      }
      return processed;
    });
  }
  if (node && typeof node === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      if (v !== null && v !== undefined) {
        out[k] = addKeys(v);
      }
    }
    return out;
  }
  return node;
}

const raw = JSON.parse(fs.readFileSync(path.resolve('..', 'data', 'portfolio.json'), 'utf-8'));
const doc = {
  _id: 'portfolio',
  _type: 'portfolio',
  ...addKeys(raw),
};

delete doc.legacy_stats;
delete doc.open_items;

await client.createOrReplace(doc);
console.log(`Seeded portfolio document into Sanity (${projectId}/${dataset}).`);

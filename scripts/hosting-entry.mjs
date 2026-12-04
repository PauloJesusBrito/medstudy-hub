import { access, writeFile } from 'node:fs/promises';
const server = new URL('../dist/server/', import.meta.url);
await access(new URL('index.mjs', server));
await writeFile(new URL('index.js', server), 'export * from "./index.mjs";\nexport { default } from "./index.mjs";\n');

import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
execFileSync(process.execPath, ['legacy/scripts/build.mjs'], { cwd: root, stdio: 'inherit' });
const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const catalog = await readJson('../legacy/src/content/catalog.json');
const records = await Promise.all(catalog.order.map(id => readJson(`../legacy/src/content/topics/${id}.json`)));
await mkdir(new URL('../src/generated/', import.meta.url), { recursive: true });
await mkdir(new URL('../public/', import.meta.url), { recursive: true });
await writeFile(new URL('../src/generated/content.json', import.meta.url), JSON.stringify(records));
const core = await readFile(new URL('../legacy/src/core/domain.ts', import.meta.url), 'utf8');
await writeFile(new URL('../src/generated/study-core.ts', import.meta.url), core + '\nexport { MSHCore };\n');
const standalone = new URL('../legacy/dist/MedStudy_Hub_4_4_0.html', import.meta.url);
await copyFile(standalone, new URL('../public/caderno.html', import.meta.url));

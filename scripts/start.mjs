import { cp } from 'node:fs/promises';

const directory = new URL('../.next/standalone/', import.meta.url);
await cp(new URL('../public/', import.meta.url), new URL('public/', directory), { recursive: true });
await cp(new URL('../.next/static/', import.meta.url), new URL('.next/static/', directory), { recursive: true });
process.env.HOSTNAME = process.env.MEDSTUDY_HOST || '127.0.0.1';
process.env.NODE_ENV ||= 'production';
await import(new URL('server.js', directory));

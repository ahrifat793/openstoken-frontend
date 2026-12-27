// Looks for the address of FastAPI in everything the browser can get from a build.
// Run it after "next build". It fails when it finds something.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

if (existsSync('.env')) process.loadEnvFile('.env');

const SECRETS = ['BACKEND_API_URL', '/api/v1', 'localhost:8000', '127.0.0.1:8000', 'api:8000'];
if (process.env.BACKEND_API_URL) SECRETS.push(new URL(process.env.BACKEND_API_URL).host);

const filesIn = (folder) =>
    existsSync(folder)
        ? readdirSync(folder, { recursive: true, withFileTypes: true })
              .filter((item) => item.isFile())
              .map((item) => join(item.parentPath, item.name))
        : [];

const files = [
    ...filesIn('.next/static'),
    ...filesIn('public'),
    // Pages that were made during the build are sent as they are
    ...filesIn('.next/server/app').filter((file) => /\.(html|rsc|body|meta)$/.test(file)),
];
if (!filesIn('.next/static').length) {
    console.error('There is no build. Run "npm run build" first.');
    process.exit(1);
}

const leaks = files.flatMap((file) => {
    const text = readFileSync(file, 'latin1');
    return SECRETS.filter((secret) => text.includes(secret)).map((secret) => `${file}: ${secret}`);
});
if (leaks.length) {
    console.error(`FastAPI can be seen in the browser:\n${[...new Set(leaks)].join('\n')}`);
    process.exit(1);
}
console.log(`No trace of FastAPI in ${files.length} browser files.`);

/**
 * Prints the content of an organization archive, as Extended JSON.
 *
 * Usage, with the `BETTER_AUTH_SECRET` the archive was written with:
 *   bun scripts/read-organization-archive.ts data.json.gz.enc > data.json
 */
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { decryptArchive } from '../src/utils/archiveEncryption';

const [archivePath] = process.argv.slice(2);

if (!archivePath) {
  throw new Error('Pass the path of a downloaded `data.json.gz.enc` file.');
}

process.stdout.write(gunzipSync(decryptArchive(await readFile(archivePath))));

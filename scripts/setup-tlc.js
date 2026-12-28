import {createHash} from 'node:crypto';
import {mkdir, readFile, rename, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

export const tlcSha256 = '660e7b331afbf57249801377f8352d12d953c838bf94e1dedd6b4c42bc6766c8';
export const tlcJar = fileURLToPath(new URL('../.formal-tools/tla2tools.jar',import.meta.url));
export function verifyTlc(bytes) {
  if (createHash('sha256').update(bytes).digest('hex') !== tlcSha256) {
    throw new Error('TLC 1.8.0 checksum mismatch; do not execute this artifact.');
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await mkdir(new URL('../.formal-tools/',import.meta.url),{recursive:true});
  let bytes;
  try { bytes = await readFile(tlcJar); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (bytes) verifyTlc(bytes);
  else {
    const response = await fetch('https://github.com/tlaplus/tlaplus/releases/download/v1.8.0/tla2tools.jar',{signal:AbortSignal.timeout(60000)});
    if (!response.ok) throw new Error(`TLC download failed: HTTP ${response.status}`);
    bytes = Buffer.from(await response.arrayBuffer());
    verifyTlc(bytes);
    await writeFile(`${tlcJar}.tmp`,bytes);
    await rename(`${tlcJar}.tmp`,tlcJar);
  }
  console.log(`TLC 1.8.0 verified: ${tlcJar}`);
}
